import type { SupportedLanguage } from "./types";

export interface SampleText {
  id: string;
  labelId: string;
  labelEn: string;
  tagId: string;
  tagEn: string;
  language: SupportedLanguage;
  text: string;
  isControlNegative?: boolean;
}

export const SAMPLE_TEXTS: SampleText[] = [
  {
    id: "debat-politik",
    labelId: "Debat Politik",
    labelEn: "Political Debate",
    tagId: "3–4 potensi sesat pikir",
    tagEn: "3–4 likely fallacies",
    language: "id",
    text: "Kamu tidak pantas bicara soal kebijakan ekonomi karena bisnis kamu sendiri pernah bangkrut lima tahun lalu. Lagipula, kenapa kita sibuk membahas inflasi pangan ketika masih banyak masalah lain yang lebih menarik perhatian? Kamu harus pilih: dukung penuh paket kebijakan ini atau berarti kamu ingin negara ini hancur. Jangan menegur kami soal anggaran perjalanan dinas, dulu pihak kamu sendiri juga melakukan hal yang sama.",
  },
  {
    id: "iklan-manipulatif",
    labelId: "Iklan Manipulatif",
    labelEn: "Manipulative Ad",
    tagId: "Emosi & otoritas",
    tagEn: "Emotion & authority",
    language: "id",
    text: "Kalau kamu benar-benar peduli pada masa depan keluargamu, kamu pasti langsung membeli paket vitamin super ini sekarang juga! Jutaan orang sudah memakainya setiap pagi, jadi pasti aman dan terbukti paling ampuh untuk semua penyakit. Produk ini bahkan dipromosikan oleh selebriti terkenal yang kemarin memenangkan penghargaan film nasional.",
  },
  {
    id: "komentar-medsos",
    labelId: "Komentar Medsos",
    labelEn: "Social Media Thread",
    tagId: "Generalisasi & kausalitas",
    tagEn: "Generalization & false cause",
    language: "id",
    text: "Kemarin dua pengemudi motor di dekat rumah saya menerobos lampu merah, jadi jelas semua pengendara motor memang tidak peduli aturan. Sejak aplikasi parkir baru dipasang bulan lalu, pengunjung kafe langsung sepi; pasti aplikasi itu penyebab utamanya. Jika kita membiarkan aturan jam malam dilonggarkan sedikit saja, sebentar lagi kekacauan pasti terjadi di seluruh kota.",
  },
  {
    id: "teks-objektif",
    labelId: "Teks Objektif",
    labelEn: "Objective Text",
    tagId: "Kontrol negatif (sehat)",
    tagEn: "Negative control (clean)",
    language: "id",
    isControlNegative: true,
    text: "Berdasarkan laporan evaluasi kuartalan, penerapan jam kerja hibrida menunjukkan peningkatan kepuasan karyawan sebesar 14 persen tanpa menurunkan tingkat penyelesaian proyek. Meski demikian, tim operasional mencatat adanya tantangan koordinasi pada jadwal rapat lintas divisi. Sebagai langkah lanjutan, perusahaan berencana menguji coba pedoman komunikasi asinkron selama tiga bulan sebelum menetapkan kebijakan permanen.",
  },
  {
    id: "en-debate",
    labelId: "Debat (EN)",
    labelEn: "Public Debate (EN)",
    tagId: "English sample",
    tagEn: "3–4 likely fallacies",
    language: "en",
    text: "You have no right to lecture anyone on fiscal policy because your own startup failed last year. Either you support this proposal completely or you want the entire economy to collapse. Millions of people already believe this quick-fix plan works, so it must be the right solution. If we allow remote work two days a week, soon nobody will work at all and the whole company will go bankrupt.",
  },
];
