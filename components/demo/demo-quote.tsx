"use client";

import { useEffect, useMemo, useState } from "react";

type Line = { id: string; label: string; qty: number; unit: string; price: number; vat: number };

const catalogue: Omit<Line, "id" | "qty">[] = [
  { label: "Dépose de l’ancien revêtement", unit: "m²", price: 18, vat: 10 },
  { label: "Pose de carrelage au sol", unit: "m²", price: 55, vat: 10 },
  { label: "Pose de faïence murale", unit: "m²", price: 48, vat: 10 },
  { label: "Remplacement du receveur de douche", unit: "forfait", price: 650, vat: 10 },
  { label: "Peinture des murs, deux couches", unit: "m²", price: 28, vat: 10 },
  { label: "Main-d’œuvre et finitions", unit: "jour", price: 320, vat: 10 },
];
const money = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const input = "w-full rounded-lg border bg-background px-3 py-2 text-base";

function savedDemo() {
  if (typeof window === "undefined") return null;
  try {
    const saved = localStorage.getItem("nalto-demo-v1");
    return saved ? JSON.parse(saved) as { company: string; client: string; description: string; lines: Line[] } : null;
  } catch { return null; }
}

export function DemoQuote() {
  const [initial] = useState(savedDemo);
  const [company, setCompany] = useState(initial?.company ?? "Entreprise de démonstration");
  const [client, setClient] = useState(initial?.client ?? "Maison Martin");
  const [description, setDescription] = useState(initial?.description ?? "Rénovation de la salle de bains : dépose de l’ancien revêtement, pose de carrelage au sol et de faïence murale, remplacement du receveur de douche.");
  const [lines, setLines] = useState<Line[]>(initial?.lines ?? []);
  const [message, setMessage] = useState("");
  useEffect(() => {
    localStorage.setItem("nalto-demo-v1", JSON.stringify({ company, client, description, lines }));
  }, [company, client, description, lines]);

  const totals = useMemo(() => {
    const ht = lines.reduce((sum, l) => sum + l.qty * l.price, 0);
    const vat = lines.reduce((sum, l) => sum + l.qty * l.price * l.vat / 100, 0);
    return { ht, vat, ttc: ht + vat };
  }, [lines]);

  function prepare() {
    const text = description.toLocaleLowerCase("fr-FR");
    const found = catalogue.filter((item) => {
      const words = item.label.toLocaleLowerCase("fr-FR").split(/[^a-zà-ÿ]+/).filter((w) => w.length > 4);
      return words.some((w) => text.includes(w));
    });
    const selected = (found.length ? found : catalogue.slice(0, 3)).map((item, i) => ({ ...item, id: `${Date.now()}-${i}`, qty: item.unit === "m²" ? 12 : 1 }));
    setLines(selected);
    setMessage(`${selected.length} lignes préparées depuis le catalogue de démonstration. Vérifiez quantités, prix et TVA : rien n’est inventé à votre place.`);
  }
  function update(id: string, patch: Partial<Line>) { setLines((all) => all.map((l) => l.id === id ? { ...l, ...patch } : l)); }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border-2 border-primary/40 bg-accent/40 p-5">
        <p className="font-semibold">Démonstration testeurs, sans compte.</p>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">Vos saisies restent dans ce navigateur, sur cet appareil. Aucune donnée n’est envoyée à un serveur, aucun compte artisan réel n’est créé. N’y saisissez pas de vraies données client.</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2"><span className="font-medium">Votre entreprise de démonstration</span><input className={input} value={company} onChange={(e) => setCompany(e.target.value)} /></label>
        <label className="space-y-2"><span className="font-medium">Client fictif</span><input className={input} value={client} onChange={(e) => setClient(e.target.value)} /></label>
      </section>

      <section className="space-y-3">
        <label className="block space-y-2"><span className="font-medium">1. Décrivez les travaux</span>
          <textarea className={`${input} min-h-32`} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <p className="text-sm text-muted-foreground">Au clavier, ou avec le micro de votre téléphone. Nalto n’a pas de bouton micro intégré pendant le test.</p>
        <button className="rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground" onClick={prepare} type="button">Préparer les lignes depuis le catalogue</button>
        {message ? <p aria-live="polite" className="text-sm font-medium">{message}</p> : null}
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">2. Vérifiez les lignes, vos prix, votre TVA</h2>
        {lines.length === 0 ? <p className="text-muted-foreground">Les lignes préparées apparaîtront ici. Vous pourrez tout modifier.</p> : lines.map((line) => (
          <div className="grid gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_90px_110px_90px_auto]" key={line.id}>
            <input aria-label="Prestation" className={input} value={line.label} onChange={(e) => update(line.id, { label: e.target.value })} />
            <label className="text-sm">Quantité<input aria-label="Quantité" className={input} min="0" step="0.5" type="number" value={line.qty} onChange={(e) => update(line.id, { qty: Number(e.target.value) })} /></label>
            <label className="text-sm">Prix HT €<input aria-label="Prix hors taxes" className={input} min="0" step="1" type="number" value={line.price} onChange={(e) => update(line.id, { price: Number(e.target.value) })} /></label>
            <label className="text-sm">TVA %<input aria-label="TVA" className={input} min="0" step="0.5" type="number" value={line.vat} onChange={(e) => update(line.id, { vat: Number(e.target.value) })} /></label>
            <button className="self-end rounded-lg border px-3 py-2" onClick={() => setLines((all) => all.filter((l) => l.id !== line.id))} type="button">Retirer</button>
            <p className="text-sm text-muted-foreground sm:col-span-5">{line.qty} {line.unit} × {money.format(line.price)} HT = <strong>{money.format(line.qty * line.price)} HT</strong></p>
          </div>
        ))}
        <button className="rounded-lg border px-4 py-2 font-medium" onClick={() => setLines((all) => [...all, { id: `${Date.now()}`, label: "Nouvelle prestation", qty: 1, unit: "forfait", price: 0, vat: 10 }])} type="button">Ajouter une ligne</button>
      </section>

      <section className="rounded-2xl bg-nalto-navy p-6 text-nalto-cream print:bg-white print:text-black">
        <p className="text-sm uppercase tracking-wide opacity-80">3. Devis de démonstration</p>
        <h2 className="mt-2 text-3xl font-semibold">{company || "Votre entreprise"}</h2>
        <p className="mt-1">Client : {client || "Client fictif"}</p>
        <div className="mt-6 space-y-2 border-t border-white/20 pt-4 print:border-black/20">
          {lines.map((l) => <p className="flex justify-between gap-4" key={l.id}><span>{l.label} — {l.qty} {l.unit}</span><strong>{money.format(l.qty * l.price)} HT</strong></p>)}
        </div>
        <div className="mt-6 space-y-1 border-t border-white/20 pt-4 text-right print:border-black/20">
          <p>Total HT : <strong>{money.format(totals.ht)}</strong></p>
          <p>TVA : <strong>{money.format(totals.vat)}</strong></p>
          <p className="text-2xl">Total TTC : <strong>{money.format(totals.ttc)}</strong></p>
        </div>
        <p className="mt-6 text-sm opacity-80">Démonstration uniquement : vérifiez mentions, assurances, prix et TVA avant tout vrai devis. Aucun envoi automatique, aucune signature électronique, aucune facture.</p>
      </section>

      <div className="flex flex-wrap gap-3 print:hidden">
        <button className="rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground" disabled={lines.length === 0} onClick={() => window.print()} type="button">Imprimer ou enregistrer en PDF</button>
        <button className="rounded-lg border px-5 py-3 font-medium" onClick={() => { localStorage.removeItem("nalto-demo-v1"); setLines([]); setMessage("Démonstration effacée de ce navigateur."); }} type="button">Effacer la démonstration de cet appareil</button>
      </div>
    </div>
  );
}
