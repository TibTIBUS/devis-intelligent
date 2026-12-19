// Crée un compte de test FICTIF (adresse en .test), déjà vérifié.
//
// Usage :
//   DATABASE_URL=… BETTER_AUTH_SECRET=… NEXT_PUBLIC_APP_URL=… \
//     npx tsx scripts/auth/create-test-account.mts --email artisan-a@nalto.test [--name "Artisan test A"]
//
// Mot de passe : TEST_ACCOUNT_PASSWORD s'il est fourni (rien n'est affiché),
// sinon un mot de passe aléatoire est généré et affiché une seule fois.

import { randomBytes } from "node:crypto";

import pg from "pg";

import { createFictitiousTestAccount } from "../../lib/auth/test-accounts";
import { parseAuthEnv } from "../../lib/validation/env";

function readOption(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
}

const email = readOption("--email");
if (!email) {
  console.error("Option --email obligatoire (adresse fictive en .test).");
  process.exit(1);
}

const env = parseAuthEnv(process.env);
const providedPassword = process.env.TEST_ACCOUNT_PASSWORD;
const password = providedPassword ?? randomBytes(18).toString("base64url");
const pool = new pg.Pool({ connectionString: env.DATABASE_URL, max: 1 });

try {
  const account = await createFictitiousTestAccount(
    { baseURL: env.NEXT_PUBLIC_APP_URL, pool, secret: env.BETTER_AUTH_SECRET },
    { email, name: readOption("--name") ?? "Artisan test", password },
  );
  console.log(`Compte de test créé : ${account.email}`);
  if (!providedPassword) console.log(`Mot de passe (affiché une seule fois) : ${password}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
