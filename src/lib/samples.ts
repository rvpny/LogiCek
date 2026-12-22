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
    id: "bung-tomo-1945",
    labelId: "Bung Tomo (1945)",
    labelEn: "Bung Tomo (1945)",
    tagId: "Retorika pidato bersejarah",
    tagEn: "Historical speech rhetoric",
    language: "id",
    source: "Bung Tomo — Pidato 10 November 1945, Surabaya (Wikisource)",
    sourceUrl: "https://id.wikisource.org/wiki/Pidato_Bung_Tomo_10_November_1945",
    text: "Saudara-saudara, kita semuanya, kita bangsa Indonesia yang ada di Surabaya ini akan menerima tantangan tentara Inggris itu. Tuntutan itu, walaupun kita tahu bahwa kau sekali lagi akan mengancam kita untuk menggempur kita dengan kekuatan yang ada, tetapi inilah jawaban kita: selama banteng-banteng Indonesia masih mempunyai darah merah yang dapat membikin secarik kain putih merah dan putih, maka selama itu tidak akan kita mau menyerah kepada siapapun juga. Dan untuk kita, saudara-saudara, lebih baik kita hancur lebur daripada tidak merdeka. Semboyan kita tetap: merdeka atau mati!",
  },
  {
    id: "hatta-1957",
    labelId: "Mohammad Hatta (1957)",
    labelEn: "Mohammad Hatta (1957)",
    tagId: "Pidato ilmiah tentang logika",
    tagEn: "Academic speech on logic",
    language: "id",
    source:
      "Mohammad Hatta — Pidato Dies Natalis UI, 11 Juni 1957",
    sourceUrl:
      "https://id.wikisource.org/wiki/Tanggung_Djawab_Moril_Kaum_Intelegensia",
    text: "Orang yang mengerjakan studi mempelajari sesuatunya untuk mengerti kedudukan masalahnya, mencari pengetahuan tentang sesuatunya di dalam hubungan sebab dan akibatnya, ditinjau dari jurusan yang tertentu dan dengan metode yang tertentu pula. Bukan menghafalkan dan menerima saja apa yang dibentangkan orang lain, melainkan memahamkan dengan pikiran yang kritis. Keterangannya diuji benarnya di atas dua macam batu ujian: benarkah logikanya dan sesuaikan ia dengan kenyataan?",
  },
  {
    id: "wikipedia-inflasi",
    labelId: "Wikipedia: Inflasi",
    labelEn: "Wikipedia: Inflation (ID)",
    tagId: "Kontrol negatif (objektif)",
    tagEn: "Negative control (objective)",
    language: "id",
    isControlNegative: true,
    source: "Wikipedia bahasa Indonesia — Artikel 'Inflasi' (CC BY-SA 4.0)",
    sourceUrl: "https://id.wikipedia.org/wiki/Inflasi",
    text: "Inflasi merupakan suatu proses meningkatnya harga-harga secara umum dan terus-menerus, kenaikan harga dari satu atau dua barang saja tidak dapat disebut inflasi kecuali bila kenaikan itu meluas atau mengakibatkan kenaikan harga pada barang lainnya.",
  },
  {
    id: "eisenhower-1954",
    labelId: "Eisenhower (1954)",
    labelEn: "Eisenhower (1954)",
    tagId: "Teori domino (Slippery Slope)",
    tagEn: "Domino theory excerpt",
    language: "en",
    source:
      "Dwight D. Eisenhower — 34th News Conference, April 7, 1954 (Public Domain)",
    sourceUrl:
      "https://www.presidency.ucsb.edu/documents/the-presidents-news-conference-42",
    text: "Finally, you have broader considerations that might follow what you would call the 'falling domino' principle. You have a row of dominoes set up, you knock over the first one, and what will happen to the last one is the certainty that it will go over very quickly. So you could have a beginning of a disintegration that would have the most profound influences. But when we come to the possible sequence of events, the loss of Indochina, of Burma, of Thailand, of the Peninsula, and Indonesia following, now you begin to talk about areas that not only multiply the disadvantages that you would suffer through loss of materials, but now you are talking really about millions and millions and millions of people.",
  },
  {
    id: "bush-2001",
    labelId: "Bush (2001)",
    labelEn: "Bush (2001)",
    tagId: "Retorika biner (False Dilemma)",
    tagEn: "Binary rhetoric excerpt",
    language: "en",
    source:
      "George W. Bush — Address to Joint Session of Congress, September 20, 2001 (National Archives)",
    sourceUrl:
      "https://www.archives.gov/milestone-documents/address-before-a-joint-session-of-the-congress-2001",
    text: "Every nation, in every region, now has a decision to make. Either you are with us, or you are with the terrorists. From this day forward, any nation that continues to harbor or support terrorism will be regarded by the United States as a hostile regime.",
  },
];
