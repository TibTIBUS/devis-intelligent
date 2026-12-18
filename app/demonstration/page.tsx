import Link from "next/link";

import { NaltoLogo } from "@/components/brand/nalto-logo";
import { DemoQuote } from "@/components/demo/demo-quote";

export default function DemonstrationPage() {
  return (
    <main className="min-h-svh bg-background">
      <header className="bg-nalto-navy text-nalto-cream print:hidden">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5 lg:px-8">
          <Link aria-label="Nalto, accueil" href="/"><NaltoLogo /></Link>
          <Link className="text-sm font-medium underline-offset-4 hover:underline" href="/">Retour à l’accueil</Link>
        </div>
      </header>
      <div className="mx-auto w-full max-w-5xl space-y-8 px-6 py-10 lg:px-8">
        <div className="space-y-3 print:hidden">
          <p className="text-sm font-bold uppercase tracking-wide text-primary">Artisans testeurs</p>
          <h1 className="text-4xl font-semibold tracking-tight">Essayez le parcours devis, sans compte.</h1>
          <p className="max-w-3xl text-lg leading-8 text-muted-foreground">Décrivez les travaux, vérifiez les lignes préparées depuis un catalogue de démonstration, ajustez vos prix et votre TVA, puis imprimez ou enregistrez le PDF.</p>
        </div>
        <DemoQuote />
      </div>
    </main>
  );
}
