import { LegalPage } from "@/components/legal/legal-page";

export default function MentionsLegalesPage() {
  return (
    <LegalPage
      intro="Nalto est un service en phase de test, proposé aux artisans du bâtiment pour préparer leurs devis."
      sections={[
        {
          title: "Éditeur",
          paragraphs: [
            "Nalto est édité par Thibaut Marie, entrepreneur individuel, SIRET 892 882 796 00022.",
            "Contact : contact@thibautmarie-web.fr.",
            "Directeur de la publication : Thibaut Marie.",
          ],
        },
        {
          title: "Hébergement",
          paragraphs: [
            "Le site et l’application sont hébergés par Netlify, Inc. La démonstration testeurs fonctionne sans compte : les saisies restent dans le navigateur de l’utilisateur.",
          ],
        },
        {
          title: "Phase de test",
          paragraphs: [
            "Nalto est proposé gratuitement aux premiers artisans pendant la phase de test. Aucun paiement n’est demandé dans l’application pendant cette phase.",
            "L’artisan reste responsable de la vérification de ses devis, de ses prix, de sa TVA, de ses mentions et de la transmission du PDF à son client.",
          ],
        },
      ]}
      title="Mentions légales"
    />
  );
}
