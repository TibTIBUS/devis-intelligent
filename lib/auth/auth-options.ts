// Configuration Better Auth de Nalto (migration Neon, L1).
//
// Ce module ne lit aucune variable d'environnement : il reçoit le pool, le
// secret et l'URL. L'application (lib/auth/server-auth.ts), le script de
// comptes de test et les tests l'utilisent tous, pour vérifier exactement la
// même configuration.

import type { BetterAuthOptions } from "better-auth";
import { PostgresDialect } from "kysely";
import type { Pool } from "pg";

// Comportement actuel conservé (décision Muse'tte, 19/12/2026) : l'artisan reste
// connecté tant qu'il ne se déconnecte pas. Les navigateurs plafonnent la
// durée d'un cookie à 400 jours ; c'est déjà la durée du cookie Supabase
// actuel. La session est prolongée au plus une fois par jour d'utilisation.
export const SESSION_LIFETIME_SECONDS = 400 * 24 * 60 * 60;
export const SESSION_RENEWAL_SECONDS = 24 * 60 * 60;

export const AUTH_SCHEMA = "auth";
export const AUTH_COOKIE_PREFIX = "nalto";
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;

export type AuthSettings = {
  baseURL: string;
  pool: Pool;
  secret: string;
};

export type AuthBehaviour = {
  // Réservé au script de comptes de test fictifs : l'application garde
  // toujours l'inscription fermée.
  allowSignUp?: boolean;
};

const timestamps = { createdAt: "created_at", updatedAt: "updated_at" } as const;

export function createAuthOptions(
  settings: AuthSettings,
  { allowSignUp = false }: AuthBehaviour = {},
): BetterAuthOptions {
  const usesHttps = new URL(settings.baseURL).protocol === "https:";

  return {
    account: {
      fields: {
        ...timestamps,
        accessToken: "access_token",
        accessTokenExpiresAt: "access_token_expires_at",
        accountId: "account_id",
        idToken: "id_token",
        providerId: "provider_id",
        refreshToken: "refresh_token",
        refreshTokenExpiresAt: "refresh_token_expires_at",
        userId: "user_id",
      },
      modelName: "accounts",
    },
    advanced: {
      cookiePrefix: AUTH_COOKIE_PREFIX,
      database: { generateId: "uuid" },
      ipAddress: { ipAddressHeaders: ["x-nf-client-connection-ip", "x-forwarded-for"] },
      useSecureCookies: usesHttps,
    },
    appName: "Nalto",
    baseURL: settings.baseURL,
    database: {
      dialect: new PostgresDialect({ pool: settings.pool }),
      schemaName: AUTH_SCHEMA,
      transaction: true,
      type: "postgres",
    },
    // Double barrière : l'inscription publique est fermée par l'option dédiée
    // et sa route est en plus retirée de l'API.
    disabledPaths: allowSignUp ? [] : ["/sign-up/email"],
    emailAndPassword: {
      disableSignUp: !allowSignUp,
      enabled: true,
      maxPasswordLength: MAX_PASSWORD_LENGTH,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      requireEmailVerification: true,
    },
    rateLimit: {
      enabled: true,
      fields: { lastRequest: "last_request" },
      modelName: "rate_limits",
      storage: "database",
    },
    secret: settings.secret,
    session: {
      expiresIn: SESSION_LIFETIME_SECONDS,
      fields: {
        ...timestamps,
        expiresAt: "expires_at",
        ipAddress: "ip_address",
        userAgent: "user_agent",
        userId: "user_id",
      },
      modelName: "sessions",
      updateAge: SESSION_RENEWAL_SECONDS,
    },
    // Connexion Google retirée pour l'instant (décision Muse'tte, 19/12/2026).
    socialProviders: {},
    telemetry: { enabled: false },
    user: {
      fields: { ...timestamps, emailVerified: "email_verified" },
      modelName: "users",
    },
    verification: {
      fields: { ...timestamps, expiresAt: "expires_at" },
      modelName: "verifications",
    },
  };
}
