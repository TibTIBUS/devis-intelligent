import Link from "next/link";

import { NaltoLogo } from "@/components/brand/nalto-logo";

export function LegalPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: { title: string; paragraphs: string[] }[];
}) {
  return (
    <main className="min-h-svh bg-background">
      <header className="bg-nalto-navy text-nalto-cream">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-5 lg:px-8">
          <Link aria-label="Nalto, accueil" href="/">
            <NaltoLogo />
          </Link>
          <Link className="text-sm font-medium underline-offset-4 hover:underline" href="/">
            Retour à l’accueil
          </Link>
        </div>
      </header>
      <article className="mx-auto w-full max-w-4xl space-y-10 px-6 py-12 lg:px-8">
        <div className="space-y-4">
          <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
          <p className="text-lg leading-8 text-muted-foreground">{intro}</p>
          <p className="text-sm text-muted-foreground">Dernière mise à jour : 18 décembre 2026.</p>
        </div>
        {sections.map((section) => (
          <section className="space-y-3" key={section.title}>
            <h2 className="text-2xl font-semibold tracking-tight">{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p className="leading-7 text-muted-foreground" key={paragraph}>
                {paragraph}
              </p>
            ))}
          </section>
        ))}
        <nav aria-label="Informations légales" className="flex flex-wrap gap-x-5 gap-y-2 border-t pt-6 text-sm">
          <Link className="underline-offset-4 hover:underline" href="/mentions-legales">Mentions légales</Link>
          <Link className="underline-offset-4 hover:underline" href="/conditions-de-test">Conditions de test</Link>
          <Link className="underline-offset-4 hover:underline" href="/confidentialite">Confidentialité</Link>
        </nav>
      </article>
    </main>
  );
}
