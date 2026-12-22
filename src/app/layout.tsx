import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Newsreader, JetBrains_Mono } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-newsreader",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://logicek.vercel.app"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "LogiCek — Deteksi & Pelacakan Logical Fallacy",
    template: "%s | LogiCek",
  },
  description:
    "Analisis, sorot, bandingkan, dan pahami potensi logical fallacy (sesat pikir) dalam teks Bahasa Indonesia dan Inggris dengan mode hybrid lokal heuristik & AI opsional.",
  openGraph: {
    title: "LogiCek — Deteksi & Pelacakan Logical Fallacy",
    description:
      "Analisis struktur logika argumen Bahasa Indonesia & Inggris secara hybrid (Mode Lokal Heuristik + Mode AI opsional).",
    type: "website",
    locale: "id_ID",
    siteName: "LogiCek",
  },
  twitter: {
    card: "summary_large_image",
    title: "LogiCek — Deteksi & Pelacakan Logical Fallacy",
    description:
      "Sorot, pahami, dan bandingkan potensi logical fallacy dengan estimasi heuristik & AI opsional.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-canvas text-ink">
        <Navbar />
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
        <footer className="border-t border-line bg-surface/60 mt-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-ink-muted">
            <p>
              <strong className="font-semibold text-ink">LogiCek</strong> —
              Alat bantu analisis struktur logika argumen (bukan fact-checker kebenaran faktual).
            </p>
            <p>
              Skor kualitas & tingkat keyakinan merupakan{" "}
              <span className="font-medium text-ink">estimasi heuristik/AI</span>,
              bukan ukuran pasti.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
