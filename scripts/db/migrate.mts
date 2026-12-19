// Lanceur de migrations PostgreSQL standard (migration Neon en cours).
//
// Règles :
// - les fichiers de db/migrations s'appellent NNNN_nom.sql et s'appliquent
//   dans l'ordre, une seule fois chacun ;
// - chaque fichier s'exécute dans une transaction : il ne doit contenir ni
//   BEGIN ni COMMIT ;
// - une migration déjà appliquée ne doit plus jamais changer : son empreinte
//   SHA-256 est enregistrée et contrôlée à chaque exécution ;
// - la connexion doit être directe (non mutualisée), avec le rôle
//   propriétaire du schéma, car le verrou consultatif tient pour la session.
//
// Usage : DATABASE_MIGRATION_URL=postgresql://… node scripts/db/migrate.mts [--dir db/migrations]

import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";

const MIGRATION_FILE_NAME = /^(\d{4})_[a-z0-9_]+\.sql$/;
const ADVISORY_LOCK_KEY = 74_221_806;

export type Migration = {
  checksum: string;
  name: string;
  sql: string;
  version: string;
};

type AppliedMigration = {
  checksum: string;
  name: string;
  version: string;
};

export async function readMigrations(directory: string): Promise<Migration[]> {
  const fileNames = (await readdir(directory))
    .filter((fileName) => fileName.endsWith(".sql"))
    .sort();
  const migrations: Migration[] = [];
  const seenVersions = new Set<string>();

  for (const fileName of fileNames) {
    const match = MIGRATION_FILE_NAME.exec(fileName);
    if (!match) {
      throw new Error(
        `Nom de migration invalide : ${fileName} (format attendu : NNNN_nom.sql, minuscules).`,
      );
    }
    const version = match[1];
    if (seenVersions.has(version)) {
      throw new Error(`Numéro de migration en double : ${version}.`);
    }
    seenVersions.add(version);

    const sql = await readFile(path.join(directory, fileName), "utf8");
    migrations.push({
      checksum: createHash("sha256").update(sql).digest("hex"),
      name: fileName,
      sql,
      version,
    });
  }

  return migrations;
}

export async function migrate({
  connectionString,
  directory,
  log = (message: string) => console.log(message),
}: {
  connectionString: string;
  directory: string;
  log?: (message: string) => void;
}): Promise<string[]> {
  const migrations = await readMigrations(directory);
  const client = new pg.Client({ connectionString });
  const appliedNow: string[] = [];

  await client.connect();
  try {
    await client.query("select pg_advisory_lock($1)", [ADVISORY_LOCK_KEY]);
    await client.query(`
      create table if not exists public.schema_migrations (
        version text primary key,
        name text not null,
        checksum text not null,
        applied_at timestamptz not null default now()
      )
    `);

    const { rows } = await client.query<AppliedMigration>(
      "select version, name, checksum from public.schema_migrations",
    );
    const applied = new Map(rows.map((row) => [row.version, row]));
    const known = new Set(migrations.map((migration) => migration.version));
    const unknown = rows.filter((row) => !known.has(row.version));
    if (unknown.length > 0) {
      throw new Error(
        `La base contient des migrations absentes du dépôt : ${unknown
          .map((row) => row.name)
          .join(", ")}.`,
      );
    }

    for (const migration of migrations) {
      const existing = applied.get(migration.version);
      if (existing) {
        if (existing.checksum !== migration.checksum || existing.name !== migration.name) {
          throw new Error(
            `La migration ${migration.name} a changé depuis son application : ` +
              "une migration appliquée ne se modifie pas, il faut en ajouter une nouvelle.",
          );
        }
        continue;
      }

      await client.query("begin");
      try {
        await client.query(migration.sql);
        await client.query(
          "insert into public.schema_migrations (version, name, checksum) values ($1, $2, $3)",
          [migration.version, migration.name, migration.checksum],
        );
        await client.query("commit");
      } catch (error) {
        await client.query("rollback");
        const reason = error instanceof Error ? error.message : String(error);
        throw new Error(`Échec de la migration ${migration.name} : ${reason}`, {
          cause: error,
        });
      }
      appliedNow.push(migration.name);
      log(`Migration appliquée : ${migration.name}`);
    }

    if (appliedNow.length === 0) {
      log("Base à jour : aucune migration à appliquer.");
    }
    return appliedNow;
  } finally {
    await client
      .query("select pg_advisory_unlock($1)", [ADVISORY_LOCK_KEY])
      .catch(() => undefined);
    await client.end();
  }
}

function readDirectoryArgument(argv: string[]): string {
  const index = argv.indexOf("--dir");
  if (index === -1) return path.resolve("db/migrations");
  const value = argv[index + 1];
  if (!value) throw new Error("L'option --dir attend un chemin.");
  return path.resolve(value);
}

const isEntryPoint =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntryPoint) {
  const connectionString = process.env.DATABASE_MIGRATION_URL;
  if (!connectionString) {
    console.error("DATABASE_MIGRATION_URL est obligatoire (connexion directe, rôle propriétaire).");
    process.exit(1);
  }
  try {
    await migrate({ connectionString, directory: readDirectoryArgument(process.argv) });
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
