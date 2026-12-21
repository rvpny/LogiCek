import { describe, expect, it } from "vitest";
import { filterBySensitivity } from "../scoring";
import { runLocalHeuristicEngine } from "./local-heuristic";
import type { FallacyCategory, FallacyType } from "../types";

interface PositiveCase {
  name: string;
  text: string;
  expectedCategory?: FallacyCategory;
  expectedType?: FallacyType;
}

const POSITIVE_CASES: PositiveCase[] = [
  {
    name: "[WAJIB] Ad Hominem kasual bahasa Indonesia (lolos Seimbang)",
    text: "Pendapatmu soal tata kota nggak usah didengerin, wong kamu aja nggak pernah lulus kuliah.",
    expectedType: "Ad Hominem",
    expectedCategory: "Relevance",
  },
  {
    name: "[WAJIB] Red Herring konteks dolar vs rakyat desa",
    text: "Sebentar-sebentar Indonesia akan kolaps, akan chaos. Rupiah begini, dolar begitu. Orang rakyat di desa enggak pakai dolar kok.",
    expectedCategory: "Relevance",
  },
  {
    name: "Ad Hominem serangan karakter langsung",
    text: "Kamu tidak pantas bicara soal transparansi keuangan karena bisnis kamu sendiri pernah bangkrut.",
    expectedType: "Ad Hominem",
    expectedCategory: "Relevance",
  },
  {
    name: "Tu Quoque / Whataboutism",
    text: "Jangan menegur kami soal efisiensi anggaran, dulu tim kamu sendiri juga tidak pernah terbuka soal biaya dinas.",
    expectedType: "Tu Quoque",
    expectedCategory: "Relevance",
  },
  {
    name: "Appeal to Emotion",
    text: "Kalau kamu benar-benar peduli pada masa depan anak-anakmu, kamu pasti langsung membeli polis ini sekarang juga!",
    expectedType: "Appeal to Emotion",
    expectedCategory: "Relevance",
  },
  {
    name: "Appeal to Authority (False)",
    text: "Suplemen ini pasti menyembuhkan kolesterol karena dipromosikan oleh selebriti terkenal di media sosial.",
    expectedType: "Appeal to Authority",
    expectedCategory: "Relevance",
  },
  {
    name: "Bandwagon",
    text: "Jutaan orang sudah memakai produk diet ekstrem ini setiap pagi, jadi pasti aman dan terbukti efektif.",
    expectedType: "Bandwagon",
    expectedCategory: "Relevance",
  },
  {
    name: "Strawman",
    text: "Jadi maksudmu karena meminta jam gawai anak dibatasi, kamu ingin kita kembali ke zaman batu tanpa teknologi?",
    expectedType: "Strawman",
    expectedCategory: "Presumption",
  },
  {
    name: "False Dilemma",
    text: "Kamu harus pilih: dukung penuh kebijakan ini atau berarti kamu memang ingin proyek kota ini gagal.",
    expectedType: "False Dilemma",
    expectedCategory: "Presumption",
  },
  {
    name: "Slippery Slope",
    text: "Jika kita mengizinkan kerja jarak jauh dua hari seminggu, sebentar lagi tidak ada yang bekerja dan perusahaan pasti bangkrut.",
    expectedType: "Slippery Slope",
    expectedCategory: "Presumption",
  },
  {
    name: "Hasty Generalization",
    text: "Kemarin dua pengemudi di persimpangan dekat rumah saya menerobos lampu merah, jadi jelas semua pengemudi memang tidak disiplin.",
    expectedType: "Hasty Generalization",
    expectedCategory: "Induction",
  },
  {
    name: "Post Hoc (EN)",
    text: "Ever since the new homepage launched last Tuesday, signups rose, so clearly the banner color caused the growth.",
    expectedType: "Post Hoc",
    expectedCategory: "Induction",
  },
];

const NEGATIVE_CONTROLS: Array<{ name: string; text: string }> = [
  {
    name: "[WAJIB] Fakta pribadi netral + data BPS (bukan Ad Hominem)",
    text: "Dia tidak lulus kuliah, tetapi argumennya didukung data BPS.",
  },
  {
    name: "Laporan evaluasi kebijakan objektif",
    text: "Berdasarkan laporan evaluasi kuartalan, penerapan kerja hibrida meningkatkan kepuasan karyawan sebesar 14 persen tanpa menurunkan tingkat penyelesaian proyek.",
  },
  {
    name: "Kritik substantif terhadap metode riset",
    text: "Metodologi survei tersebut memiliki ukuran sampel yang terbatas sehingga hasil temuan perlu diuji ulang di beberapa provinsi.",
  },
  {
    name: "Opini wajar dengan alasan jelas",
    text: "Menurut saya jam buka perpustakaan daerah sebaiknya diperpanjang hingga pukul delapan malam agar mahasiswa pekerja memiliki ruang belajar yang memadai.",
  },
  {
    name: "Diskusi anggaran seimbang",
    text: "Sebelum menetapkan alokasi anggaran taman kota dan perbaikan jalan, kita perlu membandingkan urgensi serta estimasi manfaat bagi warga sekitar.",
  },
  {
    name: "Pengamatan korelasi tanpa klaim kausal mutlak",
    text: "Jumlah pengunjung kafe meningkat setelah acara musik berakhir, namun kami perlu membandingkan data penjualan bulan sebelumnya.",
  },
  {
    name: "Sarkasme ringan / percakapan sehari-hari",
    text: "Cuaca siang ini panas sekali seperti berada di dalam oven, jadi sebaiknya kita membawa botol minum saat berjalan kaki.",
  },
  {
    name: "Pernyataan ketidaksetujuan sopan",
    text: "Saya menghargai usulan tersebut, tetapi data inflasi kuartal kedua menunjukkan risiko kenaikan biaya distribusi yang belum diperhitungkan.",
  },
  {
    name: "Rekomendasi berbasis uji klinis",
    text: "Menurut hasil uji klinis yang dipublikasikan di jurnal kedokteran terkemuka, terapi ini menurunkan gejala pada sebagian besar peserta.",
  },
  {
    name: "Pertanyaan klarifikasi netral",
    text: "Bagaimana mekanisme penetapan harga layanan ini jika dibandingkan dengan rata-rata penyedia serupa di pasar domestik?",
  },
  {
    name: "Objective English technical note",
    text: "The quarterly infrastructure report shows average API latency dropped by 18 percent after caching was introduced on read-heavy endpoints.",
  },
  {
    name: "Balanced English policy opinion",
    text: "Pilot programs allow schools to measure learning outcomes and gather teacher feedback before deciding on district-wide adoption.",
  },
];

describe("Evaluation dataset (24 teks: 12 positif + 12 kontrol negatif)", () => {
  it("memiliki tepat 24 kasus uji", () => {
    expect(POSITIVE_CASES).toHaveLength(12);
    expect(NEGATIVE_CONTROLS).toHaveLength(12);
  });

  it("mendeteksi seluruh 12 kasus positif pada sensitivitas Seimbang (balanced)", () => {
    for (const testCase of POSITIVE_CASES) {
      const output = runLocalHeuristicEngine(testCase.text, "auto", "id");
      const balanced = filterBySensitivity(output.findings, "balanced");

      expect(balanced.length, `Gagal mendeteksi kasus: ${testCase.name}`).toBeGreaterThanOrEqual(1);

      if (testCase.expectedType) {
        expect(
          balanced.map((f) => f.fallacyType),
          `Jenis fallacy tidak sesuai pada: ${testCase.name}`
        ).toContain(testCase.expectedType);
      }
      if (testCase.expectedCategory) {
        expect(
          balanced.map((f) => f.category),
          `Kategori tidak sesuai pada: ${testCase.name}`
        ).toContain(testCase.expectedCategory);
      }
    }
  });

  it("menjaga 0 false positive pada seluruh 12 kontrol negatif (termasuk kasus BPS)", () => {
    for (const control of NEGATIVE_CONTROLS) {
      const output = runLocalHeuristicEngine(control.text, "auto", "id");
      const balanced = filterBySensitivity(output.findings, "balanced");

      expect(
        balanced,
        `False positive pada kontrol negatif: ${control.name} -> ${JSON.stringify(
          balanced.map((f) => f.fallacyType)
        )}`
      ).toHaveLength(0);
    }
  });
});
