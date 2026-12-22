# LogiCek

[![CI](https://github.com/rvpny/logicek/actions/workflows/ci.yml/badge.svg)](https://github.com/rvpny/logicek/actions/workflows/ci.yml)

**LogiCek** (v1.0) adalah aplikasi web untuk mendeteksi, menyorot (*inline highlight*), membandingkan, dan melacak potensi **logical fallacy** (sesat pikir) dalam teks Bahasa Indonesia maupun Bahasa Inggris.

> **Demo Live:** Deploy aktif di Vercel — atur `NEXT_PUBLIC_SITE_URL` di **Vercel → Settings → Environment Variables** sesuai domain publik kamu agar `sitemap.xml` dan pratinjau Open Graph mengarah ke URL yang tepat.

Dibangun dengan pendekatan **hybrid / pluggable**:
- **Mode Lokal Heuristik** langsung aktif tanpa API key, tanpa biaya, dan tanpa perlu koneksi ke layanan AI eksternal.
- **Mode AI Opsional** dapat diaktifkan lewat `.env.local` (Google Gemini API atau OpenAI-compatible API) dengan validasi skema **Zod** yang ketat dan *fallback* otomatis ke Mode Lokal bila terjadi error atau batas kuota (`HTTP 429`).

> **Catatan:** LogiCek menganalisis *struktur logika* argumen, bukan memverifikasi kebenaran faktual eksternal (*fact-checking*). Skor logika dan tingkat keyakinan ditampilkan sebagai **estimasi heuristik/AI**, bukan hasil ukur pasti.

---

## Fitur Utama

- **Editor & Inline Highlight Presisi (`/`):** Mendukung teks hingga 1.500 kata / 10.000 karakter, sorotan ramah buta warna (kombinasi warna + pola garis bawah), dukungan >1 fallacy dalam satu kalimat, pencocokan kutipan toleran spasi/tanda kutip, serta **unggah file `.txt` / `.md`**.
- **Panel Detail & Mode Revisi Interaktif:** Nama fallacy, kategori, tingkat keparahan, estimasi keyakinan, penjelasan kontekstual, saran perbaikan argumen, umpan balik (*Akurat / Kurang Tepat*), serta tombol **Terapkan Saran** yang memindahkan ke tab Editor sambil memfokuskan kutipan terkait untuk diedit manual.
- **Kontrol Analisis:** Sensitivitas (*Ketat / Seimbang / Ringan*), pilihan bahasa penjelasan (*ID / EN*), dan pemilihan mesin (*Otomatis / Lokal / AI*).
- **Bandingkan Dokumen A vs B (`/bandingkan`):** Bandingkan dua teks berdampingan (atau ambil dari riwayat lokal) untuk melihat selisih estimasi skor, perubahan per kategori, serta fallacy yang berkurang atau baru muncul.
- **Kamus 15 Logical Fallacy (`/kamus`):** Katalog dwibahasa ID/EN lengkap dengan definisi, contoh sesat pikir, contoh pembanding sehat, pencarian, dan filter kategori.
- **Riwayat Lokal (`/riwayat`):** Tersimpan di `localStorage` perangkat pengguna dengan pencarian, filter bahasa/jenis fallacy, buka ulang tanpa memanggil API, dan hapus riwayat.
- **Analitik & Pelacakan Tren (`/analitik`):** Total analisis, rata-rata estimasi skor, distribusi kategori, peringkat fallacy tersering, serta rasio umpan balik *Akurat vs Kurang Tepat* (acuan KPI `≥ 80%`).
- **Ekspor Laporan Markdown:** Salin ringkasan atau unduh langsung sebagai file `.md`.

## Taksonomi 15 Logical Fallacy

| Kategori | Jenis Fallacy |
| :--- | :--- |
| **Relevance (Relevansi)** | Ad Hominem, Red Herring, Appeal to Emotion, Appeal to Authority, Bandwagon, Tu Quoque |
| **Presumption (Asumsi)** | Strawman, False Dilemma, Slippery Slope, Circular Reasoning, Loaded Question |
| **Induction (Induksi)** | Hasty Generalization, Post Hoc, Cherry Picking |
| **Ambiguity (Ambiguitas)** | Equivocation |

---

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 + `lucide-react`
- **Validasi:** Zod v4 (`fallacyType` sebagai enum 15 nilai resmi + pengecekan konsistensi `category`)
- **Testing:** Vitest

---

## Menjalankan di Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Tanpa file `.env.local`, aplikasi berjalan penuh di **Mode Lokal Heuristik**.

### Mengaktifkan Mode AI (Opsional)

Salin `.env.example` menjadi `.env.local`:

```bash
cp .env.example .env.local
```

Isi salah satu penyedia berikut (jangan pernah commit `.env.local`):

```env
# Google Gemini API (default: gemini-3.5-flash-lite agar kuota free tier lebih hemat)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite

# Atau OpenAI / OpenAI-Compatible API
# OPENAI_API_KEY=your_openai_api_key_here
# OPENAI_MODEL=gpt-4o-mini
```

Jika API membalas **`HTTP 429`** (rate limit/kuota habis), LogiCek langsung melakukan *fallback* ke Mode Lokal Heuristik **tanpa retry berulang** agar kuota tidak terbuang, disertai pemberitahuan yang jelas di UI.

---

## Verifikasi & Pengujian

```bash
npm run test       # Vitest (skema Zod, highlight, heuristic, evaluation dataset 24 teks, fallback hybrid, rate limit)
npm run typecheck  # tsc --noEmit
npm run lint       # ESLint
npm run build      # Production build Next.js
```

---

## Daftar Environment Variables

| Variable | Wajib? | Default | Keterangan |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Opsional | — | API key Google Gemini dari [Google AI Studio](https://aistudio.google.com/) untuk mengaktifkan Mode AI. Tanpa key, aplikasi berjalan penuh di Mode Lokal Heuristik. |
| `GEMINI_MODEL` | Opsional | `gemini-3.5-flash-lite` | ID model Gemini yang dipakai. Default memakai Flash-Lite terbaru agar kuota free tier lebih hemat. |
| `OPENAI_API_KEY` | Opsional | — | Alternatif jika memakai OpenAI atau penyedia OpenAI-compatible. |
| `OPENAI_BASE_URL` | Opsional | `https://api.openai.com/v1` | Endpoint dasar untuk API OpenAI-compatible. |
| `OPENAI_MODEL` | Opsional | `gpt-4o-mini` | ID model OpenAI-compatible. |
| `AI_PROVIDER` | Opsional | deteksi otomatis | Paksa provider (`gemini` atau `openai`) jika kedua API key diisi. |
| `RATE_LIMIT_MAX_REQUESTS` | Opsional | `20` | Batas permintaan `POST /api/analyze` per IP per menit. |
| `NEXT_PUBLIC_SITE_URL` | Opsional | `https://logicek.vercel.app` | URL publik deployment untuk `sitemap.xml`. |

---

## Checklist & Panduan Rilis GitHub + Vercel

### 1. Sebelum Push ke GitHub
- Pastikan branch aktif adalah `main`.
- Pastikan `.env.local` **tidak** terlacak Git (`git ls-files .env*` hanya menampilkan `.env.example`).
- Pastikan seluruh cek lulus (`npm run test`, `npm run typecheck`, `npm run lint`, `npm run build`).

### 2. Push ke Repositori GitHub Baru
```bash
git remote add origin https://github.com/<username>/<nama-repo>.git
git push -u origin main
```
Workflow GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)) akan otomatis berjalan pada setiap `push` dan `pull_request` ke branch `main` (menguji `test`, `typecheck`, `lint`, dan `build` tanpa memerlukan secret API key).

### 3. Deploy ke Vercel
1. Masuk ke [Vercel](https://vercel.com/) → **Add New Project** → impor repositori GitHub LogiCek.
2. Framework terdeteksi otomatis sebagai **Next.js** dengan build command `npm run build`.
3. *(Opsional)* Tambahkan Environment Variables dari tabel di atas di **Settings → Environment Variables** (mis. `GEMINI_API_KEY` dan `GEMINI_MODEL=gemini-3.5-flash-lite`). Tanpa variable tersebut, LogiCek tetap berjalan penuh di **Mode Lokal Heuristik**.
4. Klik **Deploy**.
5. *(Catatan produksi)* Rate limiter bawaan bersifat *in-memory* per instance. Untuk deployment multi-instance berskala besar, disarankan mengganti backend rate limit ke Upstash Redis.

### Rencana Selanjutnya
Lihat [docs/fase2_plan.md](docs/fase2_plan.md) untuk daftar fitur Fase 2 yang akan dikerjakan setelah rilis awal beres.
