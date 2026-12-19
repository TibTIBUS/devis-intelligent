import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getClaims: async () => ({ data: null }) },
  }),
}));

vi.mock("@/lib/auth/actions", () => ({
  signInWithGoogle: vi.fn(),
  signUp: vi.fn(),
}));

vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

import SignUpPage from "../../app/(auth)/inscription/page";

describe("sign-up page", () => {
  afterEach(cleanup);

  it("makes no unmeasured promise about the delay of the first quote", async () => {
    render(await SignUpPage());

    expect(document.body.textContent).not.toMatch(/dans la foulée/i);
    expect(document.body.textContent).not.toMatch(/premier devis/i);
  });

  it("keeps the rest of the introduction unchanged", async () => {
    render(await SignUpPage());

    expect(
      screen.getByRole("heading", { name: "Rejoignez les artisans testeurs" }),
    ).toBeTruthy();
    expect(screen.getByText(/Gratuit pendant la phase de test/).textContent?.trim()).toBe(
      "Gratuit pendant la phase de test pour les premiers artisans, sans carte bancaire. Mot de passe : 8 caractères minimum.",
    );
  });
});
