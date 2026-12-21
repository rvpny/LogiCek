# LogiCek

**LogiCek** adalah aplikasi web untuk mendeteksi, menyorot (*inline highlight*), dan melacak potensi **logical fallacy** (sesat pikir) dalam teks Bahasa Indonesia maupun Bahasa Inggris.

Dibangun dengan pendekatan **hybrid / pluggable**:
- **Mode Lokal Heuristik** langsung aktif tanpa API key, tanpa biaya, dan tanpa perlu koneksi ke layanan AI eksternal.
- **Mode AI Opsional** dapat diaktifkan lewat `.env.local` (Google Gemini API atau OpenAI-compatible API) dengan validasi skema **Zod** yang ketat dan *fallback* otomatis ke Mode Lokal bila terjadi error atau batas kuota (`HTTP 429`).

> **Catatan:** LogiCek menganalisis *struktur logika* argumen, bukan memverifikasi kebenaran faktual eksternal (*fact-checking*). Skor logika dan tingkat keyakinan ditampilkan sebagai **estimasi heuristik/AI**, bukan hasil ukur pasti.

---

## Fitur Utama (MVP)

- **Editor & Inline Highlight Presisi:** Mendukung teks hingga 1.500 kata / 10.000 karakter, sorotan ramah buta warna (kombinasi warna + pola garis bawah), dukungan >1 fallacy dalam satu kalimat, dan pencocokan kutipan toleran spasi/tanda kutip.
- **Panel Detail & Reframing:** Nama fallacy, kategori, tingkat keparahan, estimasi keyakinan, penjelasan kontekstual, saran perbaikan argumen, serta tombol umpan balik (*Akurat / Kurang Tepat*).
- **Kontrol Analisis:** Sensitivitas (*Ketat / Seimbang / Ringan*), pilihan bahasa penjelasan (*ID / EN*), dan pemilihan mesin (*Otomatis / Lokal / AI*).
- **Kamus 15 Logical Fallacy (`/kamus`):** Katalog dwibahasa ID/EN lengkap dengan definisi, contoh sesat pikir, contoh pembanding sehat, pencarian, dan filter kategori.
- **Riwayat Lokal (`/riwayat`):** Tersimpan di `localStorage` perangkat pengguna dengan pencarian, filter bahasa/jenis fallacy, buka ulang tanpa memanggil API, dan hapus riwayat.
- **Ekspor Ringkasan Markdown:** Salin hasil analisis terstruktur sekali klik.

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

## Panduan Deploy ke Vercel

1. **Push repositori ke GitHub** (pastikan `.env.local` tidak ikut ter-commit; sudah dilindungi di `.gitignore`).
2. Masuk ke [Vercel](https://vercel.com/) → **Add New Project** → impor repositori LogiCek.
3. Framework akan terdeteksi otomatis sebagai **Next.js** dengan build command `npm run build`.
4. *(Opsional)* Jika ingin mengaktifkan Mode AI di deployment, tambahkan *Environment Variables* di **Settings → Environment Variables**:
   - `GEMINI_API_KEY` (dan opsional `GEMINI_MODEL=gemini-3.5-flash-lite`)
   - atau `OPENAI_API_KEY` (dan opsional `OPENAI_MODEL`, `OPENAI_BASE_URL`)
   - Tanpa environment variable tersebut, LogiCek tetap berjalan penuh di Mode Lokal Heuristik.
5. Klik **Deploy**.
6. *(Catatan produksi)* Rate limiter bawaan bersifat *in-memory* per instance. Untuk deployment multi-instance berskala besar, disarankan mengganti backend rate limit ke Upstash Redis.
