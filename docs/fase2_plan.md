# Rencana Fase 2 LogiCek (Menyusul Setelah Fondasi Rilis)

> Dokumen ini disalin ke repositori (`docs/fase2_plan.md`) agar perencanaan Fase 2 tersimpan bersama kode, terpisah dari folder lokal `.gemini`.
> **Status:** Menunggu eksekusi setelah rilis awal GitHub/Vercel (Opsi B) selesai.

## Keputusan Desain yang Sudah Disepakati

1. **Urutan rilis:** Fondasi rilis (**Opsi B**: GitHub Actions CI, branch `main`, verifikasi keamanan `.env.local`, dan dokumentasi rilis) diselesaikan terlebih dahulu sebelum menambah fitur Fase 2.
2. **Mode Revisi Interaktif:** Tombol **"Terapkan Saran"** di `FindingCard` **tidak mengganti teks secara langsung** (karena `suggestion` kadang berupa penjelasan + contoh, bukan selalu kalimat pengganti murni). Sebagai gantinya, tombol tersebut akan memindahkan pengguna ke tab **Editor** sambil memfokuskan/menyorot kutipan terkait agar mudah diedit secara manual.

---

## Ruang Lingkup Fitur Fase 2 (Tanpa Database / LocalStorage-first)

### 1. Halaman Analitik & Pelacakan Tren (`/analitik`)
- **`src/lib/analytics.ts`:** Helper murni untuk mengagregasi `HistoryItem[]` dan `Record<string, FeedbackEntry>`:
  - `totalAnalyses`, `totalFindings`, `averageEstimatedScore`
  - `categoryDistribution` (`Relevance`, `Presumption`, `Induction`, `Ambiguity`)
  - `topFallacies` (diurutkan dari frekuensi tertinggi)
  - `feedbackStats` (`accurate`, `inaccurate`, `helpfulRatePct` mengacu KPI PRD `≥ 80%`)
- **`src/lib/analytics.test.ts`:** Unit test untuk rata-rata skor, agregasi kategori, peringkat fallacy, dan rasio feedback (termasuk kondisi riwayat kosong).
- **`src/components/AnalitikClient.tsx` & `src/app/analitik/page.tsx`:** Visualisasi batang horizontal ringan (tanpa library chart berat) yang konsisten dengan estetika editorial LogiCek.
- **`src/components/Navbar.tsx`:** Menambahkan tautan navigasi **Analitik** (`/analitik`).

### 2. Ekspor `.md`, Unggah `.txt` / `.md`, & Revisi Interaktif
- **`src/components/AnalyzerClient.tsx`:**
  - Tombol **Unduh `.md`** di samping tombol *Salin Markdown* (`logicek-laporan-YYYY-MM-DD.md`).
  - Tombol **Unggah `.txt` / `.md`** di toolbar editor (baca sisi klien, validasi ekstensi & batas 10.000 karakter, reset `activeSampleId`).
  - Handler `handleFocusQuoteInEditor(exactQuote)` yang memindahkan tampilan ke tab **Editor**, menyorot rentang teks kutipan di `<textarea>` (`setSelectionRange` + `focus`), agar pengguna dapat mengedit manual sebelum menganalisis ulang.
- **`src/components/FindingCard.tsx`:**
  - Tombol **"Edit Kutipan di Editor"** / **"Terapkan Saran"** yang memanggil handler fokus editor tersebut (bukan overwrite otomatis).

---

## Rencana Verifikasi Fase 2
```bash
npm run test
npm run typecheck
npm run lint
npm run build
```
