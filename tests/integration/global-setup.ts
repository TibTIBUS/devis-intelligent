import pg from "pg";

import { getAdminDatabaseUrl } from "./helpers/temporary-database";

// Échoue tout de suite si la base de test manque ou n'est pas en version 17 :
// un test d'intégration ne doit jamais être sauté en silence.
export default async function setup() {
  const client = new pg.Client({ connectionString: getAdminDatabaseUrl() });
  await client.connect();
  try {
    const { rows } = await client.query<{ version: number }>(
      "select current_setting('server_version_num')::integer as version",
    );
    if (rows[0].version < 170000) {
      throw new Error(`PostgreSQL 17 requis pour les tests d'intégration (trouvé : ${rows[0].version}).`);
    }
  } finally {
    await client.end();
  }
}
