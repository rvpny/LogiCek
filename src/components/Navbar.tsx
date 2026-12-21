"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3,
  BookOpen,
  Clock,
  GitCompareArrows,
  Scale,
} from "lucide-react";
import type { PublicAppConfig } from "@/lib/types";

const NAV_ITEMS = [
  { href: "/", label: "Analisis", icon: Scale },
  { href: "/bandingkan", label: "Bandingkan", icon: GitCompareArrows },
  { href: "/kamus", label: "Kamus", icon: BookOpen },
  { href: "/riwayat", label: "Riwayat", icon: Clock },
  { href: "/analitik", label: "Analitik", icon: BarChart3 },
];

export function Navbar() {
  const pathname = usePathname();
  const [config, setConfig] = useState<PublicAppConfig | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/config")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicAppConfig | null) => {
        if (active && data) setConfig(data);
      })
      .catch(() => {
        // Fallback aman: tetap tampilkan mode lokal
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2.5 group shrink-0"
            aria-label="LogiCek Beranda"
          >
            <span className="w-8 h-8 rounded-lg bg-accent text-white flex items-center justify-center transition-colors group-hover:bg-accent-hover">
              <Scale className="w-4 h-4" strokeWidth={1.75} />
            </span>
            <span className="flex flex-col leading-none gap-0.5">
              <span className="font-semibold text-[16px] tracking-tight text-ink">
                LogiCek
              </span>
              <span className="text-[11px] font-normal text-ink-subtle hidden sm:inline">
                Audit logika argumen
              </span>
            </span>
          </Link>

          <nav
            className="flex items-center gap-1 overflow-x-auto"
            aria-label="Navigasi utama"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg text-[14px] font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-surface-muted text-ink"
                      : "text-ink-muted hover:text-ink hover:bg-surface-muted/60"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-accent" : "text-ink-subtle"
                    }`}
                    strokeWidth={1.5}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden md:flex items-center shrink-0">
          {config?.aiConfigured ? (
            <span
              className="inline-flex items-center gap-2 px-2.5 h-7 rounded-md text-xs font-medium text-ink-muted border border-line bg-canvas"
              title={`Provider: ${config.provider} (${config.model})`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full bg-accent"
                aria-hidden="true"
              />
              <span>
                Mode AI siap ({config.provider === "gemini" ? "Gemini" : "OpenAI"})
              </span>
            </span>
          ) : (
            <span
              className="inline-flex items-center gap-2 px-2.5 h-7 rounded-md text-xs font-medium text-ink-muted border border-line bg-canvas"
              title="Berjalan penuh tanpa API key. Mode AI opsional dapat diaktifkan lewat .env.local."
            >
              <span
                className="w-1.5 h-1.5 rounded-full bg-ink-subtle"
                aria-hidden="true"
              />
              <span>Mode lokal heuristik</span>
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
