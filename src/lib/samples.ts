import type { SupportedLanguage } from "./types";

export interface SampleText {
  id: string;
  labelId: string;
  labelEn: string;
  tagId: string;
  tagEn: string;
  language: SupportedLanguage;
  text: string;
  source: string;
  sourceUrl?: string;
  isControlNegative?: boolean;
}

export const SAMPLE_TEXTS: SampleText[] = [
  {
    id: "prabowo-dolar-2026",
    labelId: "Prabowo: Dolar (2026)",
    labelEn: "Prabowo: Dollar (2026)",
    tagId: "Red Herring — politik ID terbaru",
    tagEn: "Red Herring — recent ID politics",
    language: "id",
    source:
      "Prabowo Subianto — Peresmian Museum Marsinah, Nganjuk, 16 Mei 2026",
    sourceUrl: "https://www.cnnindonesia.com/",
    text: "Jadi, saya yakin sekarang ada yang selalu entah apa saya enggak mengerti ya. Sebentar-sebentar Indonesia akan collapse, akan chaos, akan apa ya kan? Rupiah begini, rupiah begitu apa? Dolar begini, dolar. Orang rakyat di desa enggak pakai dolar kok. Pangan aman, energi aman. Ya, banyak negara panik, Indonesia masih oke.",
  },
  {
    id: "prabowo-antek-asing-2025",
    labelId: "Prabowo: Antek Asing (2025)",
    labelEn: "Prabowo: Foreign Agents (2025)",
    tagId: "Ad Hominem — politik ID terbaru",
    tagEn: "Ad Hominem — recent ID politics",
    language: "id",
    source:
      "Prabowo Subianto — Pembekalan Guru & Kepala Sekolah Rakyat, 22 Agustus 2025",
    sourceUrl: "https://www.cnbcindonesia.com/",
    text: "Ada segelintir orang entah sadar atau tidak mereka sudah jadi antek-antek asing. Mereka sadar mereka antek asing, mereka tidak suka Indonesia bangkit, tapi kita akan bangkit. Biar anjing menggonggong kafilah akan terus. Percaya sama saya, kita percaya di jalan benar, kita menuju kebangkitan karena kita akan kuasai kekayaan bangsa Indonesia untuk rakyat.",
  },
  {
    id: "wikipedia-ai",
    labelId: "Wikipedia: AI",
    labelEn: "Wikipedia: AI (ID)",
    tagId: "Kontrol negatif (objektif)",
    tagEn: "Negative control (objective)",
    language: "id",
    isControlNegative: true,
    source: "Wikipedia bahasa Indonesia — Artikel 'Kecerdasan buatan' (CC BY-SA 4.0)",
    sourceUrl: "https://id.wikipedia.org/wiki/Kecerdasan_buatan",
    text: "Kecerdasan buatan atau Akal Imitasi (dari bahasa Inggris: artificial intelligence atau AI) adalah kemampuan sistem komputasi untuk melakukan tugas-tugas yang biasanya berkaitan dengan kecerdasan manusia, seperti belajar, penalaran, pemecahan masalah, persepsi, dan pengambilan keputusan.",
  },
  {
    id: "hinton-ai-risk",
    labelId: "Geoffrey Hinton: AI",
    labelEn: "Geoffrey Hinton: AI",
    tagId: "Appeal to Emotion / Slippery Slope",
    tagEn: "AI existential risk rhetoric",
    language: "en",
    source: "Geoffrey Hinton — Wawancara Risiko Kecerdasan Buatan (TechRadar)",
    sourceUrl: "https://www.techradar.com/",
    text: "If we don't figure out how to make it safe, there's a real possibility it could destroy us. Nobody knows how to estimate the probability of that—the point is we've never been in this situation before. We've never made things that are smarter than ourselves.",
  },
  {
    id: "bush-2001",
    labelId: "Bush (2001)",
    labelEn: "Bush (2001)",
    tagId: "Contoh klasik False Dilemma",
    tagEn: "Classic False Dilemma",
    language: "en",
    source:
      "George W. Bush — Address to Joint Session of Congress, September 20, 2001 (National Archives)",
    sourceUrl:
      "https://www.archives.gov/milestone-documents/address-before-a-joint-session-of-the-congress-2001",
    text: "Every nation, in every region, now has a decision to make. Either you are with us, or you are with the terrorists. From this day forward, any nation that continues to harbor or support terrorism will be regarded by the United States as a hostile regime.",
  },
];
