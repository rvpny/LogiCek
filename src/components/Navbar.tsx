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
  Sparkles,
  Cpu,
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
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2.5 group shrink-0"
            aria-label="LogiCek Beranda"
          >
            <span className="w-8 h-8 rounded-lg bg-accent text-white flex items-center justify-center shadow-xs group-hover:bg-accent-hover transition-colors">
              <Scale className="w-4 h-4" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-bold text-base tracking-tight text-ink">
                LogiCek
              </span>
              <span className="text-[10px] font-medium text-ink-muted hidden sm:inline">
                Audit Logika Argumen
              </span>
            </span>
          </Link>

          <nav className="flex items-center gap-1" aria-label="Navigasi utama">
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
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-accent-soft text-accent"
                      : "text-ink-muted hover:text-ink hover:bg-surface-muted"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden md:flex items-center">
          {config?.aiConfigured ? (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-accent-soft text-accent border border-accent/20"
              title={`Provider: ${config.provider} (${config.model})`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Siap ({config.provider === "gemini" ? "Gemini" : "OpenAI"})</span>
            </span>
          ) : (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-surface-muted text-ink-muted border border-line"
              title="Berjalan penuh tanpa API key. Mode AI opsional dapat diaktifkan via .env.local."
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Mode Lokal Heuristik</span>
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
