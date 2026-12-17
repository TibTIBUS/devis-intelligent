import { Mic } from "lucide-react";

import { cn } from "@/lib/utils";

type NaltoLogoProps = {
  className?: string;
  compact?: boolean;
};

/**
 * Logo Nalto, direction A : micro blanc sur carré orange chantier arrondi,
 * mot Nalto en lettres grasses, o final orange vif lisible sur bleu nuit.
 */
export function NaltoLogo({ className, compact = false }: NaltoLogoProps) {
  return (
    <span
      aria-label="Nalto"
      className={cn("inline-flex items-center gap-2.5", className)}
      role="img"
    >
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-nalto-orange text-white shadow-sm"
      >
        <Mic className="size-5" strokeWidth={2.5} />
      </span>
      {compact ? null : (
        <span
          aria-hidden="true"
          className="text-xl font-extrabold tracking-tight"
        >
          Nalt<span className="text-nalto-orange-bright">o</span>
        </span>
      )}
    </span>
  );
}
