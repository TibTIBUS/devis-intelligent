import { betterAuth } from "better-auth";

import { createAuthOptions, type AuthSettings } from "./auth-options";

// Domaine réservé « .test » (RFC 2606) : il ne peut appartenir à personne.
// Le script ne peut donc créer que des comptes fictifs (décision Muse'tte,
// 19/12/2026 : comptes de test fictifs créés par script, inscription fermée).
const FICTITIOUS_EMAIL = /^[a-z0-9._+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.test$/;

export type FictitiousAccount = {
  email: string;
  name: string;
  password: string;
};

export function isFictitiousEmail(email: string): boolean {
  return FICTITIOUS_EMAIL.test(email.trim().toLowerCase());
}

export async function createFictitiousTestAccount(
  settings: AuthSettings,
  account: FictitiousAccount,
): Promise<{ email: string; id: string }> {
  const email = account.email.trim().toLowerCase();
  if (!isFictitiousEmail(email)) {
    throw new Error(
      "Seuls les comptes de test fictifs sont autorisés : adresse en .test, par exemple artisan-a@nalto.test.",
    );
  }

  // Instance dédiée au script : seule cette instance peut créer un compte,
  // l'application garde l'inscription fermée.
  const scriptAuth = betterAuth(createAuthOptions(settings, { allowSignUp: true }));
  const { user } = await scriptAuth.api.signUpEmail({
    body: { email, name: account.name, password: account.password },
  });

  // Compte fictif créé par l'équipe : aucune boîte à vérifier.
  const context = await scriptAuth.$context;
  await context.internalAdapter.updateUser(user.id, { emailVerified: true });

  return { email, id: user.id };
}
