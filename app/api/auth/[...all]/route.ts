import { getAuth } from "@/lib/auth/server-auth";

// Point d'entrée Better Auth (migration Neon, L1). Les écrans de connexion
// utilisent encore Supabase : ils seront rebranchés à l'étape 3.
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return getAuth().handler(request);
}

export function POST(request: Request) {
  return getAuth().handler(request);
}
