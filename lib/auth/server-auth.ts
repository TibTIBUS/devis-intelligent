import "server-only";

import { betterAuth } from "better-auth";
import pg from "pg";

import { createAuthOptions } from "@/lib/auth/auth-options";
import { parseAuthEnv } from "@/lib/validation/env";

type NaltoAuth = ReturnType<typeof betterAuth>;

let auth: NaltoAuth | undefined;

// Instance créée au premier appel : la compilation (CI, Netlify) ne demande
// ainsi ni base ni secret. La base n'est jamais accessible depuis le
// navigateur : ce module est réservé au serveur.
export function getAuth(): NaltoAuth {
  if (!auth) {
    const env = parseAuthEnv(process.env);
    const pool = new pg.Pool({ connectionString: env.DATABASE_URL, max: 5 });
    auth = betterAuth(
      createAuthOptions({
        baseURL: env.NEXT_PUBLIC_APP_URL,
        pool,
        secret: env.BETTER_AUTH_SECRET,
      }),
    );
  }
  return auth;
}
