import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

const supabaseAdminEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
});

// Better Auth et PostgreSQL (migration Neon) : variables serveur uniquement,
// jamais préfixées NEXT_PUBLIC_.
const authEnvSchema = z.object({
  BETTER_AUTH_SECRET: z
    .string()
    .min(32, "BETTER_AUTH_SECRET doit contenir au moins 32 caractères aléatoires."),
  DATABASE_URL: z
    .url()
    .refine(
      (value) => /^postgres(ql)?:\/\//.test(value),
      "DATABASE_URL doit être une URL PostgreSQL.",
    ),
  NEXT_PUBLIC_APP_URL: z.url(),
});

const openAIEnvSchema = z.object({
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_TEXT_MODEL: z.string().min(1),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type SupabaseAdminEnv = z.infer<typeof supabaseAdminEnvSchema>;
export type OpenAIEnv = z.infer<typeof openAIEnvSchema>;
export type AuthEnv = z.infer<typeof authEnvSchema>;

type Environment = Record<string, string | undefined>;

export function parsePublicEnv(env: Environment): PublicEnv {
  return publicEnvSchema.parse({
    NEXT_PUBLIC_APP_URL: env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_SUPABASE_URL: env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
}

export function parseSupabaseAdminEnv(env: Environment): SupabaseAdminEnv {
  return supabaseAdminEnvSchema.parse({
    NEXT_PUBLIC_SUPABASE_URL: env.NEXT_PUBLIC_SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: env.SUPABASE_SERVICE_ROLE_KEY,
  });
}

export function parseAuthEnv(env: Environment): AuthEnv {
  return authEnvSchema.parse({
    BETTER_AUTH_SECRET: env.BETTER_AUTH_SECRET,
    DATABASE_URL: env.DATABASE_URL,
    NEXT_PUBLIC_APP_URL: env.NEXT_PUBLIC_APP_URL,
  });
}

export function parseOpenAIEnv(env: Environment): OpenAIEnv {
  return openAIEnvSchema.parse({
    OPENAI_API_KEY: env.OPENAI_API_KEY,
    OPENAI_TEXT_MODEL: env.OPENAI_TEXT_MODEL,
  });
}
