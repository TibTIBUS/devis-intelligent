import { describe, expect, it } from "vitest";

import {
  createAuthOptions,
  SESSION_LIFETIME_SECONDS,
  SESSION_RENEWAL_SECONDS,
} from "@/lib/auth/auth-options";
import { isFictitiousEmail } from "@/lib/auth/test-accounts";

// Le pool n'est jamais utilisé par ces tests : seule la configuration est lue.
const settings = (baseURL: string) => ({
  baseURL,
  pool: {} as never,
  secret: "b".repeat(32),
});

describe("Better Auth configuration", () => {
  const options = createAuthOptions(settings("https://nalto.example.test"));

  it("keeps public sign-up closed by default, with two barriers", () => {
    expect(options.emailAndPassword?.disableSignUp).toBe(true);
    expect(options.disabledPaths).toContain("/sign-up/email");
  });

  it("offers no social sign-in for now", () => {
    expect(options.socialProviders).toEqual({});
  });

  it("keeps the artisan signed in: 400-day session renewed once a day of use", () => {
    expect(SESSION_LIFETIME_SECONDS).toBe(400 * 24 * 60 * 60);
    expect(options.session?.expiresIn).toBe(SESSION_LIFETIME_SECONDS);
    expect(options.session?.updateAge).toBe(SESSION_RENEWAL_SECONDS);
    expect(SESSION_RENEWAL_SECONDS).toBe(24 * 60 * 60);
  });

  it("requires verified emails and passwords of at least 8 characters", () => {
    expect(options.emailAndPassword?.requireEmailVerification).toBe(true);
    expect(options.emailAndPassword?.minPasswordLength).toBe(8);
  });

  it("stores identities in the auth schema with UUIDs and sends no telemetry", () => {
    expect(options.advanced?.database?.generateId).toBe("uuid");
    expect(options.user?.modelName).toBe("users");
    expect(options.telemetry?.enabled).toBe(false);
    expect(options.rateLimit).toMatchObject({ enabled: true, storage: "database" });
  });

  it("uses secure cookies on HTTPS only", () => {
    expect(options.advanced?.useSecureCookies).toBe(true);
    expect(createAuthOptions(settings("http://localhost:3000")).advanced?.useSecureCookies).toBe(false);
  });

  it("opens sign-up only for the test account script", () => {
    const scriptOptions = createAuthOptions(settings("https://nalto.example.test"), { allowSignUp: true });
    expect(scriptOptions.emailAndPassword?.disableSignUp).toBe(false);
    expect(scriptOptions.disabledPaths).toEqual([]);
  });
});

describe("fictitious test accounts", () => {
  it("accepts only addresses on the reserved .test domain", () => {
    expect(isFictitiousEmail("artisan-a@nalto.test")).toBe(true);
    expect(isFictitiousEmail("Artisan-B@Chantier.Nalto.TEST")).toBe(true);
    expect(isFictitiousEmail("thibaut@gmail.com")).toBe(false);
    expect(isFictitiousEmail("artisan@nalto.test.com")).toBe(false);
    expect(isFictitiousEmail("artisan@nalto.testing")).toBe(false);
  });
});
