import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Home from "../../app/page";

describe("home page", () => {
  it("provides clear entry points to registration and login", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", {
        name: "Votre devis prêt avant de quitter le chantier.",
      }),
    ).toBeTruthy();
    expect(screen.getAllByRole("link", { name: "Essayer la démonstration sans compte" })[0].getAttribute("href")).toBe(
      "/demonstration",
    );
    expect(screen.getByRole("link", { name: "Comment se passe le test" }).getAttribute("href")).toBe(
      "/conditions-de-test",
    );
  });
});
