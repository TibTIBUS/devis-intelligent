import { LegalPage } from "@/components/legal/legal-page";

export default function ConditionsDeTestPage() {
  return (
    <LegalPage
      intro="Ces conditions simples encadrent l’accès gratuit des premiers artisans testeurs de Nalto."
      sections={[
        {
          title: "Accès gratuit pendant le test",
          paragraphs: [
            "La démonstration est gratuite et sans compte pour les premiers artisans testeurs. Aucune carte bancaire n’est demandée et aucun paiement n’est encaissé pendant cette phase. Aucun compte artisan réel n’est promis tant que le parcours complet n’a pas été retesté en direct.",
            "Le service peut évoluer, être interrompu pour correction, ou passer plus tard à une offre payante. Dans ce cas, les conditions et le prix seront annoncés avant tout engagement.",
          ],
        },
        {
          title: "Ce que Nalto fait",
          paragraphs: [
            "Nalto aide à organiser clients et catalogue, préparer des lignes de devis depuis les prestations de l’artisan, calculer les totaux et la TVA, vérifier les mentions demandées et générer un PDF.",
            "La description des travaux se saisit au clavier, ou avec le micro du téléphone si l’artisan choisit de l’utiliser. Nalto ne comprend pas de bouton micro intégré pendant cette phase.",
          ],
        },
        {
          title: "Ce que Nalto ne fait pas pendant le test",
          paragraphs: [
            "Nalto n’envoie pas le devis au client à la place de l’artisan, ne réalise pas de signature électronique et ne produit pas de factures. L’artisan transmet lui-même le PDF et conserve la preuve d’acceptation de son client.",
          ],
        },
        {
          title: "Responsabilité de l’artisan",
          paragraphs: [
            "Avant de transmettre un devis, l’artisan vérifie les lignes, quantités, prix, TVA, assurances, mentions légales et conditions de réalisation. L’assistant propose des lignes, il ne décide ni des prix ni de la TVA à la place de l’artisan.",
            "Pendant le test, l’artisan est invité à conserver une copie des PDF importants et à signaler tout problème à contact@thibautmarie-web.fr.",
          ],
        },
        {
          title: "Retours des testeurs",
          paragraphs: [
            "En échange de l’accès gratuit, les artisans testeurs sont invités à dire franchement ce qui marche, ce qui bloque et le temps réellement gagné. Aucun avis public n’est demandé sans leur accord.",
          ],
        },
      ]}
      title="Conditions de test"
    />
  );
}
