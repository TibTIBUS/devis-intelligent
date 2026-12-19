import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { betterAuth } from "better-auth";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AUTH_COOKIE_PREFIX,
  createAuthOptions,
  SESSION_LIFETIME_SECONDS,
  type AuthSettings,
} from "@/lib/auth/auth-options";
import { createFictitiousTestAccount } from "@/lib/auth/test-accounts";

import { runMigrationCli } from "./helpers/migration-cli";
import {
  createTemporaryDatabase,
  queryRows,
  type TemporaryDatabase,
} from "./helpers/temporary-database";

const execFileAsync = promisify(execFile);

const BASE_URL = "https://nalto.test";
const SECRET = "integration-tests-only-secret-0123456789abcdef";
const SESSION_COOKIE = `__Secure-${AUTH_COOKIE_PREFIX}.session_token`;
const ARTISAN = { email: "artisan-a@nalto.test", name: "Artisan test A", password: "Mot-de-passe-test-A-2026" };

let database: TemporaryDatabase;
let pool: pg.Pool;
let settings: AuthSettings;
let auth: ReturnType<typeof betterAuth>;
let ipCounter = 0;

// Une adresse IP différente par appel, sauf mention contraire : la limitation
// des tentatives (3 connexions par 10 secondes et par adresse) ne doit gêner
// que le test qui la vérifie.
function nextIp() {
  ipCounter += 1;
  return `198.51.100.${ipCounter}`;
}

function callAuth(
  path: string,
  { body, cookie, ip = nextIp(), method = "POST" }: {
    body?: unknown;
    cookie?: string;
    ip?: string;
    method?: "GET" | "POST";
  } = {},
) {
  const headers = new Headers({ origin: BASE_URL, "x-forwarded-for": ip });
  if (body !== undefined) headers.set("content-type", "application/json");
  if (cookie) headers.set("cookie", cookie);
  return auth.handler(
    new Request(`${BASE_URL}/api/auth${path}`, {
      body: body === undefined ? undefined : JSON.stringify(body),
      headers,
      method,
    }),
  );
}

function sessionCookieFrom(response: Response) {
  const header = response.headers
    .getSetCookie()
    .find((value) => value.startsWith(`${SESSION_COOKIE}=`));
  if (!header) throw new Error("Aucun cookie de session dans la réponse.");
  return { cookie: header.split(";")[0], header };
}

async function signIn(email = ARTISAN.email, password = ARTISAN.password) {
  return callAuth("/sign-in/email", { body: { email, password } });
}

async function currentSession(cookie: string) {
  const response = await callAuth("/get-session", { cookie, method: "GET" });
  expect(response.status).toBe(200);
  return (await response.json()) as null | { session: { token: string }; user: { email: string } };
}

async function userCount() {
  const rows = await queryRows<{ count: string }>(database.url, "select count(*) from auth.users");
  return Number(rows[0].count);
}

beforeAll(async () => {
  database = await createTemporaryDatabase();
  await runMigrationCli(database.url);
  pool = new pg.Pool({ connectionString: database.url, max: 4 });
  settings = { baseURL: BASE_URL, pool, secret: SECRET };
  auth = betterAuth(createAuthOptions(settings));
  await createFictitiousTestAccount(settings, ARTISAN);
});

afterAll(async () => {
  await pool.end();
  await database.drop();
});

describe("Better Auth (L1)", () => {
  it("stores identities in the auth schema with UUID identifiers", async () => {
    const columns = await queryRows<{ data_type: string }>(
      database.url,
      "select data_type from information_schema.columns where table_schema = 'auth' and table_name = 'users' and column_name = 'id'",
    );
    expect(columns[0].data_type).toBe("uuid");

    const users = await queryRows<{ email: string; email_verified: boolean; id: string }>(
      database.url,
      "select id, email, email_verified from auth.users",
    );
    expect(users).toHaveLength(1);
    expect(users[0]).toMatchObject({ email: ARTISAN.email, email_verified: true });
    expect(users[0].id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  });

  it("signs in a test account with a secure, http-only cookie that lasts 400 days", async () => {
    const response = await signIn();
    expect(response.status).toBe(200);

    const { header } = sessionCookieFrom(response);
    expect(header).toMatch(/;\s*HttpOnly/i);
    expect(header).toMatch(/;\s*Secure/i);
    expect(header).toMatch(/;\s*SameSite=Lax/i);
    expect(header).toContain(`Max-Age=${SESSION_LIFETIME_SECONDS}`);

    const passwords = await queryRows<{ password: string }>(
      database.url,
      "select password from auth.accounts where provider_id = 'credential'",
    );
    expect(passwords[0].password).not.toContain(ARTISAN.password);
  });

  it("gives the same neutral answer for a wrong password and an unknown email", async () => {
    const wrongPassword = await signIn(ARTISAN.email, "pas-le-bon-mot-de-passe");
    const unknownEmail = await signIn("personne@nalto.test", "pas-le-bon-mot-de-passe");

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(await wrongPassword.json()).toEqual(await unknownEmail.json());
    expect(wrongPassword.headers.getSetCookie()).toEqual([]);
  });

  it("refuses public sign-up through the API and from server code", async () => {
    const before = await userCount();

    // Barrière 1 : la route d'inscription n'existe pas dans l'API publique.
    const response = await callAuth("/sign-up/email", {
      body: { email: "intrus@nalto.test", name: "Intrus", password: "Mot-de-passe-intrus-1" },
    });
    expect(response.status).toBe(404);

    // Barrière 2 : même appelée depuis le code serveur, l'inscription est fermée.
    await expect(
      auth.api.signUpEmail({
        body: { email: "intrus2@nalto.test", name: "Intrus", password: "Mot-de-passe-intrus-2" },
      }),
    ).rejects.toThrow("sign up is not enabled");

    expect(await userCount()).toBe(before);
  });

  it("returns the session for a valid cookie and nothing after sign-out", async () => {
    const { cookie } = sessionCookieFrom(await signIn());

    expect((await currentSession(cookie))?.user.email).toBe(ARTISAN.email);

    const signOut = await callAuth("/sign-out", { cookie });
    expect(signOut.status).toBe(200);
    expect(await currentSession(cookie)).toBeNull();
  });

  it("rejects an expired session", async () => {
    const { cookie } = sessionCookieFrom(await signIn());
    const token = (await currentSession(cookie))?.session.token;

    await queryRows(
      database.url,
      "update auth.sessions set expires_at = now() - interval '1 minute' where token = $1",
      [token],
    );

    expect(await currentSession(cookie)).toBeNull();
  });

  it("rejects forged and tampered cookies", async () => {
    const { cookie } = sessionCookieFrom(await signIn());
    const tampered = `${cookie.slice(0, -2)}${cookie.endsWith("A") ? "B" : "A"}=`;

    expect(await currentSession(`${SESSION_COOKIE}=fausse-session.fausse-signature`)).toBeNull();
    expect(await currentSession(tampered)).toBeNull();
  });

  it("keeps a used session alive: each day of use pushes the expiry 400 days ahead", async () => {
    const { cookie } = sessionCookieFrom(await signIn());
    const token = (await currentSession(cookie))?.session.token;

    // Session vieille de 2 jours : il lui reste 398 jours.
    await queryRows(
      database.url,
      "update auth.sessions set expires_at = now() + interval '398 days' where token = $1",
      [token],
    );

    expect((await currentSession(cookie))?.user.email).toBe(ARTISAN.email);

    const rows = await queryRows<{ days_left: number }>(
      database.url,
      "select extract(epoch from (expires_at - now())) / 86400 as days_left from auth.sessions where token = $1",
      [token],
    );
    expect(Number(rows[0].days_left)).toBeGreaterThan(399.9);
  });

  it("does not offer Google sign-in", async () => {
    const response = await callAuth("/sign-in/social", {
      body: { callbackURL: "/tableau-de-bord", provider: "google" },
    });
    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({ code: "PROVIDER_NOT_FOUND" });
    expect(response.headers.get("location")).toBeNull();
  });

  it("slows down repeated sign-in attempts from the same address", async () => {
    const ip = "203.0.113.77";
    const statuses: number[] = [];
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const response = await callAuth("/sign-in/email", {
        body: { email: ARTISAN.email, password: "mauvais-mot-de-passe" },
        ip,
      });
      statuses.push(response.status);
    }
    expect(statuses.slice(0, 3)).toEqual([401, 401, 401]);
    expect(statuses[3]).toBe(429);
  });

  it("refuses to sign in an account whose email is not verified", async () => {
    const signUpAuth = betterAuth(createAuthOptions(settings, { allowSignUp: true }));
    await signUpAuth.api.signUpEmail({
      body: { email: "non-verifie@nalto.test", name: "Non vérifié", password: "Mot-de-passe-test-B-2026" },
    });

    const response = await signIn("non-verifie@nalto.test", "Mot-de-passe-test-B-2026");
    expect(response.status).toBe(403);
    expect(response.headers.getSetCookie()).toEqual([]);
  });
});

describe("test account script", () => {
  const scriptEnv = () => ({
    ...process.env,
    BETTER_AUTH_SECRET: SECRET,
    DATABASE_URL: database.url,
    NEXT_PUBLIC_APP_URL: BASE_URL,
  });

  function runScript(args: string[], env: NodeJS.ProcessEnv) {
    return execFileAsync(
      process.execPath,
      ["--import", "tsx", "scripts/auth/create-test-account.mts", ...args],
      { cwd: process.cwd(), env },
    );
  }

  it("creates a verified fictitious account that can sign in", async () => {
    const result = await runScript(["--email", "artisan-c@nalto.test", "--name", "Artisan test C"], {
      ...scriptEnv(),
      TEST_ACCOUNT_PASSWORD: "Mot-de-passe-test-C-2026",
    });

    expect(result.stdout).toContain("Compte de test créé : artisan-c@nalto.test");
    expect(result.stdout).not.toContain("Mot-de-passe-test-C-2026");
    expect((await signIn("artisan-c@nalto.test", "Mot-de-passe-test-C-2026")).status).toBe(200);
  });

  it("generates and shows a password once when none is given", async () => {
    const result = await runScript(["--email", "artisan-d@nalto.test"], scriptEnv());
    const password = /Mot de passe \(affiché une seule fois\) : (\S+)/.exec(result.stdout)?.[1];

    expect(password).toBeDefined();
    expect((await signIn("artisan-d@nalto.test", password)).status).toBe(200);
  });

  it("refuses a real-looking address and creates nothing", async () => {
    const before = await userCount();

    await expect(
      runScript(["--email", "quelqu.un@gmail.com"], {
        ...scriptEnv(),
        TEST_ACCOUNT_PASSWORD: "Mot-de-passe-test-E-2026",
      }),
    ).rejects.toMatchObject({ stderr: expect.stringContaining("comptes de test fictifs") });

    expect(await userCount()).toBe(before);
  });
});
