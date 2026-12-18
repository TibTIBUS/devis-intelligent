import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: {
    default: "Nalto",
    template: "%s | Nalto",
  },
  description: "Nalto, le devis terrain des artisans du bâtiment. Décrivez, vérifiez, transmettez.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={cn("font-sans", geist.variable)}>
      <body className="min-h-svh antialiased">{children}</body>
    </html>
  );
}
