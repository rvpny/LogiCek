import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-2xl bg-surface border border-line p-8 text-center space-y-4 shadow-xs">
        <div className="w-12 h-12 mx-auto rounded-xl bg-accent-soft text-accent flex items-center justify-center">
          <Compass className="w-6 h-6" />
        </div>
        <div className="font-mono text-xs uppercase tracking-wider text-ink-muted">
          Error 404
        </div>
        <h1 className="text-2xl font-bold text-ink">Halaman Tidak Ditemukan</h1>
        <p className="text-sm text-ink-muted leading-relaxed">
          Tautan yang kamu buka tidak tersedia atau sudah dipindahkan. Kembali ke
          halaman analisis untuk memeriksa argumen.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center px-4 py-2 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-hover transition-colors"
          >
            Kembali ke Analisis
          </Link>
        </div>
      </div>
    </div>
  );
}
