# PRD — Aplikasi Web Deteksi & Pelacakan Logical Fallacy

| Atribut | Detail |
| :--- | :--- |
| **Nama Produk (Sementara)** | **LogiCek** *(atau FallacyLens)* |
| **Versi Dokumen** | 1.0 (Draft Awal) |
| **Tanggal** | 21 Desember 2026 |
| **Status** | Menunggu Review & Persetujuan |
| **Bahasa Target** | Bahasa Indonesia & Bahasa Inggris |

---

## 1. Ringkasan Eksekutif

**LogiCek** adalah aplikasi web yang membantu pengguna menganalisis, mendeteksi, dan melacak kalimat yang mengandung *logical fallacy* (sesat pikir) dalam teks apa pun—mulai dari artikel berita, esai, utas media sosial, hingga transkrip debat.

Berbeda dari sekadar memberi label "bias" atau "salah", LogiCek menyorot kalimat bermasalah secara presisi (*inline highlight*), menjelaskan *mengapa* argumen tersebut cacat secara logika, memberi skor tingkat keyakinan (*confidence score*), serta menyarankan cara menyusun ulang argumen yang lebih sehat dan objektif.

### Masalah yang Ingin Diselesaikan
- Banyak pengguna kesulitan mengenali manipulasi retorika atau sesat pikir halus dalam diskusi online, berita, maupun tulisan sendiri.
- Alat pemeriksa tata bahasa (*grammar checker*) yang ada hanya memeriksa ejaan dan gaya bahasa, bukan validitas logika argumen.
- Belum banyak alat deteksi *logical fallacy* yang akurat untuk konteks **Bahasa Indonesia** sekaligus menyediakan edukasi yang mudah dipahami.

---

## 2. Tujuan & Metrik Keberhasilan (KPI)

### Tujuan Produk
1. Memungkinkan pengguna mengidentifikasi *logical fallacy* dalam hitungan detik dari teks bebas.
2. Membantu pengguna memperbaiki kualitas argumentasi mereka melalui saran perbaikan kalimat.
3. Menyediakan pelacakan riwayat analisis agar pengguna dapat memantau pola sesat pikir yang paling sering muncul.

### Metrik Keberhasilan (Target Awal)
| Metrik | Target |
| :--- | :--- |
| **Time to First Result** (dari klik "Analisis" hingga hasil tampil) | `< 8 detik` (teks ≤ 500 kata) |
| **Tingkat Akurasi Persepsi** (rasio feedback *Helpful* vs *Not Helpful*) | `≥ 80%` |
| **Completion Rate** (pengguna yang membaca minimal 1 detail kartu fallacy setelah analisis) | `≥ 65%` |
| **Repeat Usage** (pengguna yang menganalisis > 1 teks dalam satu sesi) | `≥ 35%` |
| **JSON Parse Success Rate** (validitas *structured output* dari LLM) | `≥ 99%` |

---

## 3. Target Pengguna & Persona

1. **Mahasiswa & Akademisi**
   - *Kebutuhan:* Memeriksa esai, makalah, atau bahan debat agar bebas dari argumen lemah sebelum dikumpulkan atau dipresentasikan.
2. **Penulis, Jurnalis & Editor**
   - *Kebutuhan:* Mengaudit draf opini/artikel untuk memastikan objektivitas dan menghindari klaim yang menyesatkan.
3. **Pembaca Kritis & Publik Umum**
   - *Kebutuhan:* Memverifikasi argumen viral di media sosial, komentar, atau pidato politik untuk memahami teknik retorika yang digunakan.

---

## 4. Ruang Lingkup (Scope)

### MVP — Fase 1 (P0)
- Input teks manual (copy-paste) dengan penghitung kata/karakter dan batas wajar (mis. maks. 1.500 kata / ~10.000 karakter).
- Deteksi otomatis bahasa (Bahasa Indonesia / Inggris) atau pilihan manual.
- Deteksi dan *inline highlight* kalimat yang mengandung *logical fallacy* (mendukung > 1 fallacy dalam satu kalimat).
- Panel/kartu detail untuk setiap temuan: nama fallacy, kategori, kutipan kalimat, penjelasan kontekstual, tingkat keyakinan (*confidence*), dan saran perbaikan (*reframing*).
- Ringkasan skor kualitas argumen & distribusi jenis fallacy dalam teks tersebut.
- Dukungan 15 jenis *logical fallacy* paling umum (daftar di Bagian 5.3).
- Riwayat analisis lokal (*LocalStorage*) dengan fitur cari/filter dan hapus riwayat.
- Kamus/katalog edukasi *logical fallacy* (definisi, contoh ID/EN, cara menghindari).
- Fitur umpan balik sederhana per temuan (*Akurat* / *Kurang Tepat*) untuk evaluasi kualitas deteksi.
- Tombol coba contoh teks (*sample texts*) agar pengunjung baru bisa langsung merasakan fitur tanpa mengetik.

### Fase 2 (P1 — Post-MVP)
- Autentikasi pengguna & sinkronisasi riwayat ke database cloud.
- **Pelacakan Tren (Analytics Dashboard):** grafik pola fallacy pengguna dari waktu ke waktu atau perbandingan antar teks (mis. *Dokumen A vs Dokumen B*).
- Input via **URL artikel** (server-side readability extraction) dan unggah file `.txt` / `.md` / `.pdf`.
- Ekspor laporan analisis ke format **Markdown / PDF / Shareable Link**.
- Mode **Revisi Interaktif**: tombol "Terapkan Saran" yang langsung memperbarui teks dan menjalankan analisis ulang.

### Di Luar Ruang Lingkup (Out of Scope untuk MVP)
- **Fact-checking** kebenaran faktual eksternal (sistem ini memeriksa *struktur logika*, bukan memverifikasi apakah suatu angka/berita benar di dunia nyata).
- Ekstensi browser (Chrome/Firefox).
- Pemrosesan audio/video transkrip real-time.
- Deteksi real-time *keystroke-by-keystroke* saat mengetik (biaya API dan latensi terlalu tinggi).

---

## 5. Spesifikasi Fitur Utama

### 5.1 Editor Input & Kontrol Analisis
- Textarea bersih dengan penghitung kata, karakter, dan estimasi waktu analisis.
- Pilihan **Sensitivitas Deteksi**: *Ketat (Strict)*, *Seimbang (Balanced — default)*, atau *Ringan (Lenient)*.
- Pilihan **Bahasa Output Penjelasan**: Bahasa Indonesia / English.
- 3–4 tombol **Contoh Cepat** (mis. *Debat Politik*, *Iklan Manipulatif*, *Komentar Medsos*, *Teks Objektif* sebagai kontrol negatif).
- Validasi sisi klien & server: tolak teks kosong, teks terlalu pendek (< 10 kata), atau teks melebihi batas.

### 5.2 Visualisasi *Inline Highlight* & Panel Detail
- Teks asli ditampilkan kembali dengan **sorotan warna berdasarkan kategori fallacy** (tetap ramah buta warna dengan tambahan ikon/badge teks atau garis bawah berbeda).
- Klik pada kalimat yang disorot akan membuka/memfokuskan **Kartu Detail Temuan**:
  - Nama fallacy (contoh: *Ad Hominem*, *Strawman*).
  - Kategori & tingkat keparahan (*Low / Medium / High*).
  - Skor keyakinan (*Confidence*, 0–100%).
  - Alasan spesifik mengapa kutipan *tersebut* dianggap fallacy dalam konteks paragrafnya.
  - Contoh perbaikan kalimat (*Suggested Reframing*).
  - Tombol umpan balik (*Akurat* / *Salah Deteksi*).
- Tampilan khusus (*Empty State Positif*) jika **tidak ditemukan fallacy** pada teks—tidak memaksakan deteksi palsu.

### 5.3 Taksonomi Logical Fallacy (15 Jenis Inti MVP)
| Kategori | Jenis Fallacy | Deskripsi Singkat |
| :--- | :--- | :--- |
| **Relevance** *(Relevansi)* | Ad Hominem | Menyerang pribadi pembicara, bukan argumennya. |
| **Relevance** | Red Herring | Mengalihkan topik ke isu lain yang tidak relevan. |
| **Relevance** | Appeal to Emotion | Memanipulasi emosi alih-alih memberi bukti logis. |
| **Relevance** | Appeal to Authority *(False)* | Mengandalkan figur otoritas di luar bidang keahliannya. |
| **Relevance** | Bandwagon (*Ad Populum*) | Mengklaim sesuatu benar hanya karena banyak orang percaya. |
| **Relevance** | Tu Quoque *(Whataboutism)* | Menolak kritik dengan menuding balik pihak pengkritik. |
| **Presumption** *(Asumsi)* | Strawman | Memutarbalikkan argumen lawan agar mudah diserang. |
| **Presumption** | False Dilemma | Memaksa hanya ada 2 pilihan ekstrem padahal ada opsi lain. |
| **Presumption** | Slippery Slope | Mengklaim satu langkah kecil pasti berujung bencana besar tanpa bukti. |
| **Presumption** | Circular Reasoning | Kesimpulan hanya mengulang premis awal. |
| **Presumption** | Loaded Question | Pertanyaan yang sudah menyisipkan asumsi tak terbukti. |
| **Induction** *(Induksi)* | Hasty Generalization | Menarik kesimpulan luas dari sampel yang terlalu kecil. |
| **Induction** | Post Hoc *(False Cause)* | Menganggap A menyebabkan B hanya karena A terjadi sebelum B. |
| **Induction** | Cherry Picking | Hanya memilih data yang mendukung dan mengabaikan sisanya. |
| **Ambiguity** *(Ambiguitas)* | Equivocation | Memakai satu kata dengan makna berbeda di tengah argumen. |

### 5.4 Skor Kualitas Argumen & Pelacakan (Tracking)
- **Skor Logika (0–100):** indikator heuristik berdasarkan kepadatan fallacy, jumlah kalimat, dan tingkat keparahan (bukan penilaian kebenaran fakta).
- **Distribusi Kategori:** ringkasan jumlah temuan per kategori (mis. Relevance: 2, Presumption: 1).
- **Riwayat Analisis (MVP: LocalStorage):**
  - Menyimpan judul otomatis (cuplikan kalimat awal), tanggal analisis, bahasa, skor logika, dan jumlah temuan.
  - Dapat dibuka kembali tanpa memanggil ulang API (menghemat biaya).
  - Filter berdasarkan bahasa atau jenis fallacy yang pernah terdeteksi.
  - Hapus satu riwayat atau bersihkan semua.

---

## 6. Alur Pengguna (User Flow)

```mermaid
flowchart TD
    A["Pengguna membuka LogiCek"] --> B["Paste teks / pilih contoh teks"]
    B --> C["Atur bahasa & sensitivitas (opsional)"]
    C --> D["Klik 'Analisis Argumen'"]
    D --> E{"Validasi input lolos?"}
    E -- Tidak --> F["Tampilkan pesan error inline"]
    F --> B
    E -- Ya --> G["Panggil API Server → LLM Structured Output"]
    G --> H{"Ada fallacy terdeteksi?"}
    H -- Tidak --> I["Tampilkan skor tinggi & ringkasan argumen sehat"]
    H -- Ya --> J["Tampilkan teks dengan inline highlight + skor & ringkasan"]
    J --> K["Klik kalimat sorotan → lihat kartu penjelasan & saran"]
    K --> L["Beri feedback (Akurat / Kurang Tepat)"]
    I --> M["Simpan otomatis ke Riwayat Lokal"]
    J --> M
    M --> N["Opsional: Salin / Ekspor ringkasan atau buka Kamus Fallacy"]
```

---

## 7. Rekomendasi Arsitektur & Tech Stack

Pilihan stack ini dirancang modern, cepat dibangun untuk MVP, ramah *deployment*, dan kuat untuk portofolio:

- **Frontend & Backend (Full-stack):** Next.js (App Router) + TypeScript + Tailwind CSS
- **Komponen UI & Ikon:** shadcn/ui (opsional) atau komponen Tailwind kustom + `lucide-react`
- **Validasi Skema:** `zod` (untuk input request & output JSON dari LLM)
- **Mesin AI (Server-side):** LLM API yang mendukung *Structured Output / JSON Schema* (mis. Gemini API atau OpenAI API) dengan `temperature` rendah (`0.1`–`0.2`) untuk konsistensi deteksi.
- **Penyimpanan Data:**
  - *MVP:* Browser `localStorage` (tanpa kewajiban login, *zero-friction*).
  - *Fase 2:* PostgreSQL (Supabase / Neon) + Drizzle ORM atau Prisma.
- **Rate Limiting & Keamanan:** Upstash Redis (atau *in-memory limiter* sederhana untuk prototipe).

### Kontrak Output JSON (Structured Output)

```json
{
  "language": "id",
  "overallScore": 62,
  "summary": "Teks memiliki 2 potensi sesat pikir yang memengaruhi objektivitas argumen, terutama pada bagian penutup.",
  "totalSentences": 8,
  "findings": [
    {
      "id": "f-001",
      "sentenceIndex": 3,
      "exactQuote": "Kamu tidak pantas bicara soal ekonomi karena bisnis kamu sendiri pernah bangkrut.",
      "fallacyType": "Ad Hominem",
      "category": "Relevance",
      "severity": "high",
      "confidence": 0.94,
      "explanation": "Argumen ini menyerang riwayat pribadi pembicara alih-alih menanggapi klaim ekonominya.",
      "suggestion": "Sebaiknya fokus pada kelemahan data atau analisis ekonomi yang disampaikan, misalnya: 'Argumen tersebut belum memperhitungkan tingkat inflasi saat ini.'"
    }
  ]
}
```

> **Catatan Implementasi:** Frontend mencocokkan `exactQuote` (dengan fallback normalisasi spasi/tanda baca) terhadap teks asli agar posisi *inline highlight* selalu presisi dan tidak merusak isi teks pengguna.

---

## 8. Strategi Akurasi & Mitigasi *False Positive*

1. **System Prompt Berbasis Definisi & Kontra-Contoh:** Sertakan definisi tegas untuk 15 fallacy beserta contoh kalimat yang *mirip tapi bukan fallacy* (mis. perbedaan kritik tajam vs *Ad Hominem*).
2. **Pemisahan Fakta vs Logika:** Instruksikan model secara eksplisit untuk tidak melabeli opini wajar, lelucon/sarkasme ringan, atau ketidaksetujuan faktual sebagai *logical fallacy* jika struktur argumennya sah.
3. **Threshold Confidence:** Secara default di mode *Balanced*, hanya tampilkan temuan dengan `confidence >= 0.65` untuk mengurangi noise.
4. **Disclaimer Jelas:** Tampilkan catatan transparan bahwa hasil merupakan *analisis berbantuan AI* dan dapat memiliki kesalahan interpretasi konteks.

---

## 9. Kebutuhan Non-Fungsional (NFR)

- **Keamanan:**
  - API key LLM **hanya** berada di server (Route Handler / Server Action), tidak pernah terekspos ke klien.
  - Terapkan *rate limiting* per IP untuk mencegah penyalahgunaan kuota API.
  - Sanitasi output teks yang dirender agar aman dari XSS.
- **Performa:**
  - Respons streaming atau indikator loading bertahap yang jelas (*"Membaca konteks..."*, *"Menganalisis struktur argumen..."*).
  - Tidak ada pemanggilan API ulang saat pengguna membuka riwayat lama.
- **Privasi:**
  - Pada MVP, teks pengguna tidak disimpan permanen di server—hanya diteruskan ke penyedia LLM untuk dianalisis lalu disimpan di `localStorage` perangkat pengguna.
- **Aksesibilitas & UX:**
  - Kontras warna *highlight* memenuhi standar WCAG AA.
  - Selain warna, setiap kategori dibedakan dengan label/badge agar tetap terbaca oleh pengguna buta warna.
  - Responsif penuh pada desktop (layout 2 kolom: Teks | Panel Analisis) dan mobile (layout tab/drawer).

---

## 10. Roadmap Pengembangan

| Fase | Estimasi | Fokus Utama |
| :--- | :--- | :--- |
| **Fase 1: Fondasi & UI** | Minggu 1 | Setup proyek, design system, halaman analyzer (2 kolom), kamus 15 fallacy statis, contoh teks. |
| **Fase 2: Mesin Deteksi AI** | Minggu 2 | API route analisis, system prompt + Zod schema, *inline highlighting* presisi, scoring, penanganan error & empty state. |
| **Fase 3: Pelacakan & UX** | Minggu 3 | Riwayat di `localStorage`, filter riwayat, feedback tombol *Akurat/Kurang Tepat*, mode sensitivitas, salin/ekspor ringkasan. |
| **Fase 4: Pengujian & Rilis** | Minggu 4 | Uji dengan dataset 20–30 teks (termasuk teks tanpa fallacy & sarkasme), optimasi prompt, rate limiting, deployment. |

---

## 11. Risiko & Rencana Mitigasi

| Risiko | Dampak | Mitigasi |
| :--- | :--- | :--- |
| **False positive tinggi** (menganggap semua opini sebagai fallacy) | Kepercayaan pengguna turun | Terapkan confidence threshold, sertakan contoh kontrol negatif di pengujian, dan sediakan mode sensitivitas. |
| **Kutipan `exactQuote` tidak persis sama dengan teks asli** | Highlight gagal muncul | Gunakan algoritma pencocokan toleran (normalisasi spasi/tanda baca) + fallback tampilkan kartu tanpa sorotan. |
| **Lonjakan biaya API LLM** | Operasional membengkak | Batasi panjang karakter, aktifkan rate limiting, dan simpan hasil analisis di riwayat lokal. |
| **Bias nuansa budaya/slang Bahasa Indonesia** | Akurasi ID lebih rendah dari EN | Uji prompt dengan sampel teks berita & media sosial berbahasa Indonesia yang realistis. |

---

## 12. Pertanyaan Terbuka (Sebelum Memulai Coding)

1. **Bahasa utama aplikasi:** Apakah antarmuka (UI) ingin fokus **Bahasa Indonesia** saja dulu, atau langsung *bilingual* (ID/EN)?
2. **Penyedia LLM:** API mana yang sudah tersedia / ingin digunakan (mis. Gemini API, OpenAI API, atau lainnya)?
3. **Skema Auth & Database:** Apakah setuju MVP cukup menggunakan `localStorage` dulu agar cepat rilis, atau langsung butuh login & database (mis. Supabase)?
4. **Input tambahan:** Apakah fitur ekstraksi URL berita perlu masuk MVP atau cukup copy-paste teks dulu?
