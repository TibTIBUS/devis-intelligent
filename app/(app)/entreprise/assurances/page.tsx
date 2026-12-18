import Link from "next/link";
import { redirect } from "next/navigation";

import { InsuranceForm } from "@/components/company/insurance-form";
import {
  deleteCompanyInsurance,
  saveCompanyInsurance,
} from "@/lib/company/insurance-actions";
import { getCompanyInsurances } from "@/lib/company/insurance-queries";
import { getCurrentOrganizationId } from "@/lib/organizations/queries";
import { createClient } from "@/lib/supabase/server";

export default async function CompanyInsurancesPage() {
  const supabase = await createClient();
  const organizationId = await getCurrentOrganizationId(supabase);

  if (!organizationId) {
    redirect("/onboarding");
  }

  const insurances = await getCompanyInsurances(supabase, organizationId);

  return (
    <main className="flex min-h-svh justify-center px-6 py-12">
      <section className="w-full max-w-2xl space-y-8">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Nalto — étape 3 sur 3</p>
          <h1 className="text-3xl font-semibold tracking-tight">Votre assurance, en deux champs</h1>
          <p className="text-sm text-muted-foreground">
            L’essentiel : le type d’assurance et le numéro de police. Le reste est facultatif, et vous pourrez compléter plus tard, avant votre premier envoi.
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight">Ajouter une assurance</h2>
          <p className="text-sm text-muted-foreground">Pas sous la main ? <Link className="font-medium text-foreground underline" href="/devis/nouveau">Passez cette étape et créez votre premier devis</Link>, on vous le rappellera avant l’envoi.</p>
          <InsuranceForm action={saveCompanyInsurance} />
        </section>

        {insurances.length ? (
          <section className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight">Assurances enregistrées</h2>
            {insurances.map((insurance) => (
              <InsuranceForm
                action={saveCompanyInsurance}
                deleteAction={deleteCompanyInsurance}
                insurance={insurance}
                key={insurance.id}
              />
            ))}
          </section>
        ) : null}
      </section>
    </main>
  );
}
