import { randomBytes } from "node:crypto";

import pg from "pg";

export type TemporaryDatabase = {
  drop: () => Promise<void>;
  name: string;
  url: string;
};

export function getAdminDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_ADMIN_URL;
  if (!url) {
    throw new Error(
      "TEST_DATABASE_ADMIN_URL est obligatoire : serveur PostgreSQL 17 jetable, autorisé à créer des bases.",
    );
  }
  return url;
}

async function runAsAdmin(sql: string) {
  const client = new pg.Client({ connectionString: getAdminDatabaseUrl() });
  await client.connect();
  try {
    await client.query(sql);
  } finally {
    await client.end();
  }
}

// Chaque test reçoit sa propre base vide, supprimée ensuite : aucun test ne
// dépend des données d'un autre.
export async function createTemporaryDatabase(): Promise<TemporaryDatabase> {
  const name = `nalto_test_${randomBytes(6).toString("hex")}`;
  await runAsAdmin(`create database "${name}"`);

  const url = new URL(getAdminDatabaseUrl());
  url.pathname = `/${name}`;

  return {
    drop: () => runAsAdmin(`drop database if exists "${name}" with (force)`),
    name,
    url: url.toString(),
  };
}

export async function queryRows<Row extends pg.QueryResultRow>(
  connectionString: string,
  sql: string,
  values: unknown[] = [],
): Promise<Row[]> {
  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    return (await client.query<Row>(sql, values)).rows;
  } finally {
    await client.end();
  }
}
