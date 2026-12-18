import { LegalPage } from "@/components/legal/legal-page";

export default function ConfidentialitePage() {
  return (
    <LegalPage
      intro="Cette page explique simplement quelles données Nalto utilise pendant la phase de test, et pourquoi."
      sections={[
        {
          title: "Données collectées",
          paragraphs: [
            "Dans la démonstration sans compte, les informations saisies, entreprise de démonstration, client fictif, description, lignes, prix et TVA, restent dans le navigateur, sur l’appareil de l’utilisateur. Elles ne sont pas envoyées à un serveur Nalto.",
            "Nalto ne demande pas de carte bancaire pendant la phase de test.",
          ],
        },
        {
          title: "Utilisation",
          paragraphs: [
            "Ces données locales servent uniquement à préparer le devis de démonstration sur l’appareil. L’utilisateur peut les effacer avec le bouton prévu dans la démonstration, ou en effaçant les données du navigateur.",
            "La préparation des lignes de démonstration se fait localement, à partir du catalogue de démonstration. Il ne faut pas y saisir de vraies données client.",
          ],
        },
        {
          title: "Prestataires",
          paragraphs: [
            "Nalto s’appuie sur Netlify pour l’hébergement du site de démonstration.",
          ],
        },
        {
          title: "Conservation et droits",
          paragraphs: [
            "Les données de démonstration restent sur l’appareil jusqu’à leur effacement par l’utilisateur. Pour toute question, écrire à contact@thibautmarie-web.fr.",
            "Pour les informations de ses propres clients saisies dans Nalto, l’artisan reste responsable de leur collecte et de leur utilisation dans son activité.",
          ],
        },
      ]}
      title="Confidentialité"
    />
  );
}
