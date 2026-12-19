import { mkdtemp, rm, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { runMigrationCli } from "./helpers/migration-cli";
import {
  createTemporaryDatabase,
  queryRows,
  type TemporaryDatabase,
} from "./helpers/temporary-database";

let database: TemporaryDatabase;
let directory: string;

async function writeMigration(fileName: string, sql: string) {
  await writeFile(path.join(directory, fileName), sql, "utf8");
}

async function tableExists(tableName: string) {
  const rows = await queryRows<{ exists: boolean }>(
    database.url,
    "select to_regclass($1) is not null as exists",
    [`public.${tableName}`],
  );
  return rows[0].exists;
}

async function recordedVersions() {
  if (!(await tableExists("schema_migrations"))) return [];
  const rows = await queryRows<{ version: string }>(
    database.url,
    "select version from public.schema_migrations order by version",
  );
  return rows.map((row) => row.version);
}

beforeEach(async () => {
  database = await createTemporaryDatabase();
  directory = await mkdtemp(path.join(tmpdir(), "nalto-migrations-"));
});

afterEach(async () => {
  await database.drop();
  await rm(directory, { force: true, recursive: true });
});

describe("migration runner", () => {
  it("applies migrations in file order and records each one with its checksum", async () => {
    await writeMigration("0002_second.sql", "insert into public.ordering_probe (step) values (2);");
    await writeMigration(
      "0001_first.sql",
      "create table public.ordering_probe (id serial primary key, step integer not null);\n" +
        "insert into public.ordering_probe (step) values (1);",
    );

    await runMigrationCli(database.url, directory);

    const steps = await queryRows<{ step: number }>(
      database.url,
      "select step from public.ordering_probe order by id",
    );
    expect(steps.map((row) => row.step)).toEqual([1, 2]);

    const recorded = await queryRows<{ checksum: string; version: string }>(
      database.url,
      "select version, checksum from public.schema_migrations order by version",
    );
    expect(recorded.map((row) => row.version)).toEqual(["0001", "0002"]);
    expect(recorded.every((row) => /^[0-9a-f]{64}$/.test(row.checksum))).toBe(true);
  });

  it("does nothing on a second run", async () => {
    await writeMigration(
      "0001_first.sql",
      "create table public.ordering_probe (step integer not null);\n" +
        "insert into public.ordering_probe (step) values (1);",
    );

    await runMigrationCli(database.url, directory);
    const secondRun = await runMigrationCli(database.url, directory);

    expect(secondRun.stdout).toContain("Base à jour");
    const rows = await queryRows<{ count: string }>(
      database.url,
      "select count(*) from public.ordering_probe",
    );
    expect(rows[0].count).toBe("1");
  });

  it("refuses a migration that changed after being applied", async () => {
    await writeMigration("0001_first.sql", "create table public.ordering_probe (step integer);");
    await runMigrationCli(database.url, directory);

    await writeMigration(
      "0001_first.sql",
      "create table public.ordering_probe (step integer);\ncreate table public.sneaky (id integer);",
    );

    await expect(runMigrationCli(database.url, directory)).rejects.toMatchObject({
      stderr: expect.stringContaining("0001_first.sql a changé depuis son application"),
    });
    expect(await tableExists("sneaky")).toBe(false);
  });

  it("rolls back a failing migration entirely and does not record it", async () => {
    await writeMigration("0001_first.sql", "create table public.ordering_probe (step integer);");
    await writeMigration(
      "0002_broken.sql",
      "create table public.half_done (id integer);\nselect * from public.missing_table;",
    );

    await expect(runMigrationCli(database.url, directory)).rejects.toMatchObject({
      stderr: expect.stringContaining("Échec de la migration 0002_broken.sql"),
    });

    expect(await tableExists("ordering_probe")).toBe(true);
    expect(await tableExists("half_done")).toBe(false);
    expect(await recordedVersions()).toEqual(["0001"]);
  });

  it("refuses badly named files before touching the database", async () => {
    await writeMigration("0001_first.sql", "create table public.ordering_probe (step integer);");
    await writeMigration("migration.sql", "create table public.unexpected (id integer);");

    await expect(runMigrationCli(database.url, directory)).rejects.toMatchObject({
      stderr: expect.stringContaining("Nom de migration invalide : migration.sql"),
    });

    expect(await tableExists("ordering_probe")).toBe(false);
    expect(await recordedVersions()).toEqual([]);
  });

  it("refuses a database holding migrations that the repository no longer has", async () => {
    await writeMigration("0001_first.sql", "create table public.ordering_probe (step integer);");
    await runMigrationCli(database.url, directory);
    await unlink(path.join(directory, "0001_first.sql"));

    await expect(runMigrationCli(database.url, directory)).rejects.toMatchObject({
      stderr: expect.stringContaining("absentes du dépôt : 0001_first.sql"),
    });
  });

  it("applies each migration once when two runs start together", async () => {
    await writeMigration(
      "0001_first.sql",
      "create table public.ordering_probe (step integer not null);\n" +
        "select pg_sleep(0.5);\n" +
        "insert into public.ordering_probe (step) values (1);",
    );

    await Promise.all([
      runMigrationCli(database.url, directory),
      runMigrationCli(database.url, directory),
    ]);

    const rows = await queryRows<{ count: string }>(
      database.url,
      "select count(*) from public.ordering_probe",
    );
    expect(rows[0].count).toBe("1");
    expect(await recordedVersions()).toEqual(["0001"]);
  });
});
