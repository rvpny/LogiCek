"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("LogiCek runtime error:", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-2xl bg-surface border border-line p-8 text-center space-y-4 shadow-xs">
        <div className="w-12 h-12 mx-auto rounded-xl bg-rose-50 text-rose-700 border border-rose-200 flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-ink">Terjadi Kesalahan</h1>
        <p className="text-sm text-ink-muted leading-relaxed">
          Maaf, halaman mengalami kendala tak terduga. Kamu dapat mencoba memuat
          ulang bagian ini atau kembali ke halaman utama.
        </p>
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-hover transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Coba Lagi
          </button>
          <Link
            href="/"
            className="inline-flex items-center px-4 py-2 rounded-lg border border-line bg-surface text-sm font-medium text-ink hover:bg-surface-muted transition-colors"
          >
            Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
