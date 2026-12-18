import { redirect } from "next/navigation";

import { InitialOrganizationForm } from "@/components/organization/initial-organization-form";
import { createInitialOrganization } from "@/lib/organizations/actions";
import { getCurrentOrganizationId } from "@/lib/organizations/queries";
import { createClient } from "@/lib/supabase/server";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const organizationId = await getCurrentOrganizationId(supabase);

  if (organizationId) {
    redirect("/tableau-de-bord");
  }

  return (
    <main className="flex min-h-svh items-center justify-center px-6 py-12">
      <section className="w-full max-w-sm space-y-6">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Nalto — étape 1 sur 3</p>
          <h1 className="text-3xl font-semibold tracking-tight">Comment s’appelle votre entreprise ?</h1>
          <p className="text-sm text-muted-foreground">
            Juste le nom et le métier pour commencer. Le SIRET vient à l’étape suivante, le reste peut attendre.
          </p>
        </div>
        <InitialOrganizationForm action={createInitialOrganization} />
      </section>
    </main>
  );
}
