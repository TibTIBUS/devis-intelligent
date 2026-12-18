import Link from "next/link";

import { NaltoLogo } from "@/components/brand/nalto-logo";
import { Button } from "@/components/ui/button";

const benefits = [
  {
    title: "Votre catalogue, vos tarifs",
    description:
      "Nalto prépare les lignes depuis vos prestations. Aucun prix inventé : vous confirmez quantités, prix et TVA.",
  },
  {
    title: "La conformité, automatique",
    description:
      "Mentions, assurances, TVA et numérotation sont vérifiées avant finalisation, en français simple.",
  },
  {
    title: "Un PDF propre, prêt à transmettre",
    description:
      "Un devis clair et professionnel, généré dès que vous avez vérifié les lignes, à transmettre vous-même à votre client.",
  },
];

const steps = [
  {
    title: "Décrivez",
    description: "Décrivez les travaux en sortant de chez le client, au clavier ou avec le micro de votre téléphone.",
  },
  {
    title: "Vérifiez",
    description: "Relisez les lignes préparées depuis votre catalogue et confirmez vos prix.",
  },
  {
    title: "Transmettez",
    description: "Générez le PDF propre et transmettez-le vous-même à votre client, sans repasser au bureau.",
  },
];

export default function Home() {
  return (
    <main className="min-h-svh bg-background">
      <header className="bg-nalto-navy text-nalto-cream">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5 lg:px-8">
          <Link aria-label="Nalto, accueil" href="/">
            <NaltoLogo />
          </Link>
          <Button
            asChild
            className="border-white/30 bg-transparent text-nalto-cream hover:bg-white/10 hover:text-nalto-cream"
            variant="outline"
          >
            <Link href="/demonstration">Démonstration</Link>
          </Button>
        </div>
      </header>

      <section className="mx-auto grid w-full max-w-6xl gap-12 px-6 pb-20 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8 lg:pb-28 lg:pt-20">
        <div className="max-w-2xl space-y-8">
          <div className="space-y-5">
            <p className="text-sm font-bold tracking-wide text-primary uppercase">
              Décrivez. Vérifiez. Transmettez.
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-6xl">
              Votre devis prêt avant de quitter le chantier.
            </h1>
            <p className="max-w-xl text-lg leading-8 text-muted-foreground">
              Décrivez les travaux, au clavier ou avec le micro de votre
              téléphone. Nalto prépare les lignes depuis votre catalogue et
              vos tarifs, vous vérifiez, puis vous transmettez le PDF. Aucun
              prix inventé, jamais.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/demonstration">Essayer la démonstration sans compte</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/conditions-de-test">Comment se passe le test</Link>
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Démonstration gratuite, sans compte et sans carte bancaire.
            Vos saisies restent dans votre navigateur. Les premiers artisans
            testeurs nous disent ensuite franchement ce qui doit changer.
          </p>
        </div>

        <div className="rounded-2xl border bg-background p-6 shadow-sm sm:p-8">
          <div className="flex items-center justify-between border-b pb-5">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Votre espace</p>
              <p className="mt-1 text-xl font-semibold">Devis du jour</p>
            </div>
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
              En préparation
            </span>
          </div>
          <div className="space-y-4 py-6">
            {[
              ["Client", "Maison Martin"],
              ["Prestation", "Rénovation de salle de bains"],
              ["Total HT", "2 480,00 €"],
            ].map(([label, value]) => (
              <div className="flex items-start justify-between gap-4" key={label}>
                <span className="text-sm text-muted-foreground">{label}</span>
                <span className="text-right text-sm font-medium">{value}</span>
              </div>
            ))}
          </div>
          <div className="rounded-lg bg-muted/60 p-4 text-sm text-muted-foreground">
            Vos informations restent organisées pour vous aider à avancer plus vite.
          </div>
        </div>
      </section>

      <section className="border-t bg-background">
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-6 py-14 sm:grid-cols-3 lg:px-8 lg:py-16">
          {benefits.map((benefit) => (
            <article className="space-y-2" key={benefit.title}>
              <h2 className="font-semibold tracking-tight">{benefit.title}</h2>
              <p className="text-sm leading-6 text-muted-foreground">{benefit.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-nalto-navy text-nalto-cream">
        <div className="mx-auto w-full max-w-6xl px-6 py-14 lg:px-8 lg:py-16">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Comment ça marche
          </h2>
          <div className="mt-8 grid gap-8 sm:grid-cols-3">
            {steps.map((step, index) => (
              <article className="space-y-2" key={step.title}>
                <p className="text-sm font-bold text-nalto-orange-bright uppercase">
                  Étape {index + 1}
                </p>
                <h3 className="text-xl font-semibold">{step.title}</h3>
                <p className="text-sm leading-6 text-nalto-cream/80">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
          <div className="mt-12 flex flex-col gap-4 border-t border-white/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-base leading-7">
              <strong>Démonstration gratuite, sans compte</strong>, pour les
              premiers artisans testeurs. Essayez le parcours devis avec un
              client fictif, puis dites-nous franchement ce qui doit changer.
            </p>
            <Button asChild size="lg">
              <Link href="/demonstration">Essayer la démonstration sans compte</Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-6 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <p>Nalto — Décrivez. Vérifiez. Transmettez.</p>
        <nav aria-label="Informations légales" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link className="underline-offset-4 hover:underline" href="/mentions-legales">Mentions légales</Link>
          <Link className="underline-offset-4 hover:underline" href="/conditions-de-test">Conditions de test</Link>
          <Link className="underline-offset-4 hover:underline" href="/confidentialite">Confidentialité</Link>
        </nav>
      </footer>
    </main>
  );
}
