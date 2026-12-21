import type { FallacyCategory, FallacyType } from "./types";

export interface CategoryMeta {
  id: FallacyCategory;
  labelId: string;
  labelEn: string;
  descriptionId: string;
  descriptionEn: string;
  /** Kelas Tailwind untuk highlight yang ramah buta warna (warna + pola garis bawah berbeda) */
  highlightClass: string;
  activeHighlightClass: string;
  badgeClass: string;
  dotClass: string;
  barClass: string;
  borderAccentClass: string;
  underlinePattern: string;
}

export interface FallacyDefinition {
  type: FallacyType;
  category: FallacyCategory;
  aliasId: string;
  aliasEn: string;
  shortDescriptionId: string;
  shortDescriptionEn: string;
  fullDefinitionId: string;
  fullDefinitionEn: string;
  exampleId: string;
  exampleEn: string;
  counterExampleId: string;
  counterExampleEn: string;
  howToAvoidId: string;
  howToAvoidEn: string;
}

export const CATEGORY_META: Record<FallacyCategory, CategoryMeta> = {
  Relevance: {
    id: "Relevance",
    labelId: "Relevansi",
    labelEn: "Relevance",
    descriptionId: "Argumen bertumpu pada hal di luar substansi klaim utama.",
    descriptionEn: "Premises are logically unrelated to the claim being argued.",
    highlightClass:
      "bg-rose-100/80 text-rose-950 border-b-2 border-solid border-rose-600 hover:bg-rose-200/80",
    activeHighlightClass:
      "bg-rose-200 text-rose-950 border-b-2 border-solid border-rose-700 ring-2 ring-rose-500/40",
    badgeClass: "bg-rose-50 text-rose-800 border border-rose-200",
    dotClass: "bg-rose-600",
    barClass: "bg-rose-500",
    borderAccentClass: "border-l-rose-500",
    underlinePattern: "solid",
  },
  Presumption: {
    id: "Presumption",
    labelId: "Asumsi",
    labelEn: "Presumption",
    descriptionId: "Kesimpulan dibangun dari anggapan tak terbukti atau pilihan sempit.",
    descriptionEn: "Arguments smuggle in unproven assumptions or narrow framings.",
    highlightClass:
      "bg-amber-100/85 text-amber-950 border-b-2 border-dashed border-amber-600 hover:bg-amber-200/85",
    activeHighlightClass:
      "bg-amber-200 text-amber-950 border-b-2 border-dashed border-amber-700 ring-2 ring-amber-500/40",
    badgeClass: "bg-amber-50 text-amber-900 border border-amber-200",
    dotClass: "bg-amber-600",
    barClass: "bg-amber-500",
    borderAccentClass: "border-l-amber-500",
    underlinePattern: "dashed",
  },
  Induction: {
    id: "Induction",
    labelId: "Induksi",
    labelEn: "Induction",
    descriptionId: "Penarikan kesimpulan dari data/pola yang lemah atau bias.",
    descriptionEn: "Generalizations drawn from insufficient, skewed, or coincidental data.",
    highlightClass:
      "bg-teal-100/85 text-teal-950 border-b-2 border-dotted border-teal-700 hover:bg-teal-200/85",
    activeHighlightClass:
      "bg-teal-200 text-teal-950 border-b-2 border-dotted border-teal-800 ring-2 ring-teal-500/40",
    badgeClass: "bg-teal-50 text-teal-900 border border-teal-200",
    dotClass: "bg-teal-600",
    barClass: "bg-teal-600",
    borderAccentClass: "border-l-teal-600",
    underlinePattern: "dotted",
  },
  Ambiguity: {
    id: "Ambiguity",
    labelId: "Ambiguitas",
    labelEn: "Ambiguity",
    descriptionId: "Permainan makna kata atau frasa yang berubah di tengah argumen.",
    descriptionEn: "Key terms shift meaning mid-argument, leading to a flawed conclusion.",
    highlightClass:
      "bg-indigo-100/85 text-indigo-950 border-b-4 border-double border-indigo-600 hover:bg-indigo-200/85",
    activeHighlightClass:
      "bg-indigo-200 text-indigo-950 border-b-4 border-double border-indigo-700 ring-2 ring-indigo-500/40",
    badgeClass: "bg-indigo-50 text-indigo-900 border border-indigo-200",
    dotClass: "bg-indigo-600",
    barClass: "bg-indigo-500",
    borderAccentClass: "border-l-indigo-500",
    underlinePattern: "double",
  },
};

export const FALLACY_TAXONOMY: FallacyDefinition[] = [
  {
    type: "Ad Hominem",
    category: "Relevance",
    aliasId: "Serangan Pribadi",
    aliasEn: "Personal Attack",
    shortDescriptionId: "Menyerang pribadi pembicara, bukan argumennya.",
    shortDescriptionEn: "Attacking the person making the argument instead of the claim.",
    fullDefinitionId:
      "Terjadi ketika seseorang menolak klaim dengan menyerang karakter, latar belakang, motif, atau kekurangan pribadi penyampai argumen, alih-alih mengevaluasi bukti atau logika yang disampaikan.",
    fullDefinitionEn:
      "Occurs when a claim is dismissed by attacking the speaker's character, background, or personal traits instead of addressing the evidence or reasoning.",
    exampleId:
      "Kamu tidak pantas bicara soal ekonomi karena bisnis kamu sendiri pernah bangkrut.",
    exampleEn:
      "You have no right to talk about fiscal policy because your own business went bankrupt.",
    counterExampleId:
      "Model ekonomi yang kamu ajukan belum memperhitungkan dampak inflasi impor (kritik terhadap argumen, bukan pribadi).",
    counterExampleEn:
      "Your fiscal model overlooks imported inflation data (critiques the argument, not the speaker).",
    howToAvoidId:
      "Fokuslah pada premis, data, dan struktur penalaran yang disampaikan siapa pun pembicaranya.",
    howToAvoidEn:
      "Evaluate the premises, data, and reasoning independently of who says them.",
  },
  {
    type: "Red Herring",
    category: "Relevance",
    aliasId: "Pengalihan Isu",
    aliasEn: "Irrelevant Diversion",
    shortDescriptionId: "Mengalihkan topik ke isu lain yang tidak relevan.",
    shortDescriptionEn: "Diverting attention away from the original issue to an unrelated topic.",
    fullDefinitionId:
      "Strategi retorika yang menyisipkan topik lain yang terdengar menarik atau emosional untuk mengalihkan perhatian audiens dari pertanyaan atau perdebatan utama.",
    fullDefinitionEn:
      "Introduces an unrelated topic—often emotionally charged—to distract the audience from the original question or argument.",
    exampleId:
      "Mengapa kita sibuk membahas anggaran taman kota? Masih banyak masalah kemacetan yang jauh lebih penting!",
    exampleEn:
      "Why are we debating the park maintenance budget when traffic congestion is a much bigger problem?",
    counterExampleId:
      "Kita perlu memprioritaskan anggaran secara terukur; berikut perbandingan urgensi antara perbaikan taman dan kemacetan.",
    counterExampleEn:
      "Before allocating the budget, let's compare the cost-benefit of park maintenance and transit upgrades.",
    howToAvoidId:
      "Jawab isu utama terlebih dahulu sebelum mengusulkan pembahasan topik tambahan.",
    howToAvoidEn:
      "Address the current claim directly before proposing a separate issue to discuss.",
  },
  {
    type: "Appeal to Emotion",
    category: "Relevance",
    aliasId: "Manipulasi Emosi",
    aliasEn: "Appeal to Emotion",
    shortDescriptionId: "Memanipulasi emosi alih-alih memberi bukti logis.",
    shortDescriptionEn: "Using fear, pity, or outrage in place of valid evidence.",
    fullDefinitionId:
      "Mencoba meyakinkan pendengar dengan memicu rasa takut, kasihan, marah, atau bersalah tanpa menyajikan bukti yang mendukung validitas klaim.",
    fullDefinitionEn:
      "Attempts to persuade through fear, pity, anger, or guilt rather than presenting logical evidence that supports the conclusion.",
    exampleId:
      "Kalau kamu benar-benar peduli pada masa depan anak-anakmu, kamu pasti langsung membeli produk asuransi ini hari ini!",
    exampleEn:
      "If you truly care about your children's future, you must buy this insurance policy right now!",
    counterExampleId:
      "Data klaim menunjukkan polis ini menanggung biaya rawat inap hingga 2 miliar rupiah per tahun.",
    counterExampleEn:
      "Policy documentation shows coverage up to $200,000 per year for hospitalization.",
    howToAvoidId:
      "Pisahkan empati dari pembuktian: sertakan data objektif yang menopang klaim utama.",
    howToAvoidEn:
      "Pair empathy with verifiable facts so emotions do not replace proof.",
  },
  {
    type: "Appeal to Authority",
    category: "Relevance",
    aliasId: "Otoritas Palsu",
    aliasEn: "False Authority",
    shortDescriptionId: "Mengandalkan figur otoritas di luar bidang keahliannya.",
    shortDescriptionEn: "Citing an authority figure outside their area of expertise.",
    fullDefinitionId:
      "Menggunakan ketenaran, jabatan, atau pendapat tokoh terkenal sebagai bukti kebenaran klaim, padahal tokoh tersebut tidak memiliki keahlian relevan di bidang itu.",
    fullDefinitionEn:
      "Uses the endorsement of a celebrity or authority figure as proof even though they lack relevant expertise in that domain.",
    exampleId:
      "Suplemen herbal ini pasti menyembuhkan diabetes karena dipromosikan oleh aktor pemenang penghargaan.",
    exampleEn:
      "This herbal supplement definitely cures diabetes because an award-winning actor endorses it.",
    counterExampleId:
      "Menurut uji klinis acak yang dipublikasikan jurnal kedokteran terkemuka, terapi ini menurunkan HbA1c sebesar 0,5%.",
    counterExampleEn:
      "According to a peer-reviewed randomized trial, the therapy lowered HbA1c by 0.5%.",
    howToAvoidId:
      "Periksa apakah sumber benar-benar pakar di bidang terkait dan apakah ada konsensus bukti.",
    howToAvoidEn:
      "Check whether the cited source holds relevant domain expertise and peer-reviewed evidence.",
  },
  {
    type: "Bandwagon",
    category: "Relevance",
    aliasId: "Ikut-ikutan (Ad Populum)",
    aliasEn: "Ad Populum",
    shortDescriptionId: "Mengklaim sesuatu benar hanya karena banyak orang percaya.",
    shortDescriptionEn: "Claiming something is true or good simply because it is popular.",
    fullDefinitionId:
      "Menyimpulkan suatu ide, produk, atau kebijakan pasti benar atau tepat hanya karena didukung mayoritas orang atau sedang viral.",
    fullDefinitionEn:
      "Assumes an idea, product, or policy must be valid or right merely because many people accept or follow it.",
    exampleId:
      "Jutaan orang sudah percaya metode diet ekstrem ini, jadi pasti aman dan terbukti efektif.",
    exampleEn:
      "Millions of people are doing this extreme diet, so it must be safe and effective.",
    counterExampleId:
      "Penelitian gizi selama 12 bulan menunjukkan metode ini efektif hanya bila disertai pemantauan medis.",
    counterExampleEn:
      "A 12-month nutrition study shows this diet is safe only under medical supervision.",
    howToAvoidId:
      "Gunakan bukti kualitas dan relevansi, bukan sekadar jumlah pengikut atau popularitas.",
    howToAvoidEn:
      "Judge claims by evidence and soundness, not by popularity alone.",
  },
  {
    type: "Tu Quoque",
    category: "Relevance",
    aliasId: "Tuding Balik (Whataboutism)",
    aliasEn: "Whataboutism",
    shortDescriptionId: "Menolak kritik dengan menuding balik pihak pengkritik.",
    shortDescriptionEn: "Dismissing criticism by pointing out the critic's own hypocrisy.",
    fullDefinitionId:
      "Menjawab kritik bukan dengan membantah substansinya, melainkan dengan menuduh bahwa pengkritik pernah melakukan kesalahan serupa.",
    fullDefinitionEn:
      "Evades a criticism by pointing out that the critic is guilty of the same or a similar fault.",
    exampleId:
      "Jangan menegur kami soal sampah plastik, dulu tim kamu sendiri juga tidak pernah memilah sampah!",
    exampleEn:
      "You shouldn't lecture us about emissions—your own team flew private jets last year!",
    counterExampleId:
      "Kritik soal sampah plastik itu valid dan akan kami perbaiki melalui program pengurangan bertahap.",
    counterExampleEn:
      "The criticism about emissions is fair; here is our plan to reduce them over the next year.",
    howToAvoidId:
      "Ingat bahwa inkonsistensi pengkritik tidak otomatis membuat isi kritiknya menjadi salah.",
    howToAvoidEn:
      "Remember that a critic's hypocrisy does not invalidate the truth of their point.",
  },
  {
    type: "Strawman",
    category: "Presumption",
    aliasId: "Orang-orangan Sawah",
    aliasEn: "Strawman",
    shortDescriptionId: "Memutarbalikkan argumen lawan agar mudah diserang.",
    shortDescriptionEn: "Misrepresenting an opponent's position to make it easier to attack.",
    fullDefinitionId:
      "Menyederhanakan, melebih-lebihkan, atau memelintir pernyataan pihak lain menjadi versi ekstrem yang tidak pernah dikatakan, lalu menyerang versi palsu tersebut.",
    fullDefinitionEn:
      "Distorts, exaggerates, or oversimplifies someone's actual argument into an extreme version and attacks that distortion instead.",
    exampleId:
      "Jadi maksudmu karena kamu meminta pembatasan jam gawai anak, kamu ingin kita kembali ke zaman batu tanpa teknologi?",
    exampleEn:
      "So you want to limit kids' screen time? I guess you just want to ban all technology and go back to the Stone Age.",
    counterExampleId:
      "Pembatasan jam gawai anak bertujuan menjaga kualitas tidur; bagaimana kita menyeimbangkannya dengan kebutuhan belajar?",
    counterExampleEn:
      "Limiting screen time aims to protect sleep; how should we balance that with digital learning needs?",
    howToAvoidId:
      "Rangkum argumen lawan secara jujur (steelman) sebelum memberikan sanggahan.",
    howToAvoidEn:
      "Restate the other side accurately (steelmanning) before critiquing it.",
  },
  {
    type: "False Dilemma",
    category: "Presumption",
    aliasId: "Dilema Palsu",
    aliasEn: "False Dichotomy",
    shortDescriptionId: "Memaksa hanya ada 2 pilihan ekstrem padahal ada opsi lain.",
    shortDescriptionEn: "Presenting only two extreme options when reasonable alternatives exist.",
    fullDefinitionId:
      "Membingkai masalah kompleks seolah-olah hanya memiliki dua kemungkinan hitam-putih, sambil menyembunyikan opsi tengah atau solusi alternatif.",
    fullDefinitionEn:
      "Frames a complex issue as having only two mutually exclusive choices while ignoring middle grounds or alternatives.",
    exampleId:
      "Kamu harus pilih: setuju kebijakan ini sepenuhnya atau berarti kamu memang ingin negara ini hancur.",
    exampleEn:
      "You're either completely with this policy or you want our organization to fail.",
    counterExampleId:
      "Selain menerima atau menolak sepenuhnya, kita bisa merevisi pasal-pasal yang berisiko.",
    counterExampleEn:
      "Beyond full approval or rejection, we can amend the clauses that carry the highest risk.",
    howToAvoidId:
      "Selalu tanyakan apakah ada opsi ketiga, kompromi, atau pendekatan bertahap.",
    howToAvoidEn:
      "Ask whether a middle ground, phased rollout, or hybrid alternative exists.",
  },
  {
    type: "Slippery Slope",
    category: "Presumption",
    aliasId: "Lereng Licin",
    aliasEn: "Slippery Slope",
    shortDescriptionId: "Mengklaim satu langkah kecil pasti berujung bencana besar tanpa bukti.",
    shortDescriptionEn: "Claiming a small step will inevitably trigger an extreme disaster.",
    fullDefinitionId:
      "Menyatakan bahwa satu keputusan kecil pasti akan memicu rangkaian peristiwa ekstrem yang mengerikan tanpa bukti kausal di setiap mata rantainya.",
    fullDefinitionEn:
      "Asserts that one relatively small action will inevitably lead to a chain of extreme negative consequences without evidence for each link.",
    exampleId:
      "Jika kita mengizinkan kerja jarak jauh dua hari seminggu, sebentar lagi tidak ada yang bekerja dan perusahaan pasti bangkrut.",
    exampleEn:
      "If we allow remote work two days a week, soon nobody will work at all and the company will collapse.",
    counterExampleId:
      "Uji coba kerja hibrida bisa dievaluasi per kuartal berdasarkan KPI produktivitas tim.",
    counterExampleEn:
      "We can pilot hybrid work for one quarter and evaluate performance against clear KPIs.",
    howToAvoidId:
      "Buktikan setiap langkah dalam rantai sebab-akibat alih-alih melompat langsung ke skenario terburuk.",
    howToAvoidEn:
      "Support each causal link with evidence instead of jumping to worst-case outcomes.",
  },
  {
    type: "Circular Reasoning",
    category: "Presumption",
    aliasId: "Penalaran Melingkar",
    aliasEn: "Begging the Question",
    shortDescriptionId: "Kesimpulan hanya mengulang premis awal.",
    shortDescriptionEn: "The conclusion simply restates the premise as its own proof.",
    fullDefinitionId:
      "Argumen berputar di tempat karena bukti yang diajukan untuk mendukung kesimpulan sebenarnya adalah kesimpulan itu sendiri dengan kata-kata berbeda.",
    fullDefinitionEn:
      "An argument in which the premise assumes the very conclusion it is trying to prove, often just rephrased.",
    exampleId:
      "Kebijakan ini adalah yang terbaik karena semua langkah di dalamnya sudah paling tepat dan benar.",
    exampleEn:
      "This rule is completely fair because every regulation inside it is justified and fair.",
    counterExampleId:
      "Kebijakan ini dinilai efektif karena menurunkan keluhan pelanggan sebesar 30% dalam tiga bulan.",
    counterExampleEn:
      "This rule has been effective because customer complaints dropped 30% over three months.",
    howToAvoidId:
      "Pastikan premis didukung bukti independen di luar kesimpulan itu sendiri.",
    howToAvoidEn:
      "Provide independent evidence that does not rely on assuming the conclusion.",
  },
  {
    type: "Loaded Question",
    category: "Presumption",
    aliasId: "Pertanyaan Menjebak",
    aliasEn: "Complex Question",
    shortDescriptionId: "Pertanyaan yang sudah menyisipkan asumsi tak terbukti.",
    shortDescriptionEn: "A question containing an unproven or controversial assumption.",
    fullDefinitionId:
      "Mengajukan pertanyaan yang dirancang sedemikian rupa sehingga jawaban apa pun (ya atau tidak) secara otomatis membenarkan asumsi yang belum terbukti.",
    fullDefinitionEn:
      "Embeds an unproven accusation or assumption inside a question so any direct answer traps the respondent.",
    exampleId:
      "Kapan perusahaan Anda akan berhenti menipu konsumen dengan harga yang tidak masuk akal?",
    exampleEn:
      "When will your company finally stop ripping off customers with unfair pricing?",
    counterExampleId:
      "Bagaimana struktur penetapan harga perusahaan Anda dibandingkan dengan rata-rata industri?",
    counterExampleEn:
      "How is your pricing structure determined compared to industry benchmarks?",
    howToAvoidId:
      "Ubah pertanyaan menjadi netral dan pisahkan asumsi untuk diuji terlebih dahulu.",
    howToAvoidEn:
      "Remove embedded accusations and phrase questions neutrally.",
  },
  {
    type: "Hasty Generalization",
    category: "Induction",
    aliasId: "Generalisasi Tergesa-gesa",
    aliasEn: "Overgeneralization",
    shortDescriptionId: "Menarik kesimpulan luas dari sampel yang terlalu kecil.",
    shortDescriptionEn: "Drawing a broad conclusion from too small or biased a sample.",
    fullDefinitionId:
      "Menyimpulkan sifat seluruh populasi atau kelompok hanya berdasarkan satu, dua, atau segelintir pengalaman pribadi yang tidak representatif.",
    fullDefinitionEn:
      "Reaches a sweeping conclusion about an entire group based on one or a few anecdotal or unrepresentative cases.",
    exampleId:
      "Kemarin dua pengemudi ojol di dekat rumah saya ugal-ugalan, berarti semua pengemudi ojol tidak disiplin.",
    exampleEn:
      "Two delivery riders ran a red light near my street, so all delivery riders ignore traffic laws.",
    counterExampleId:
      "Saya melihat dua pengemudi melanggar aturan; diperlukan data lalu lintas lebih luas untuk menilai tren keseluruhan.",
    counterExampleEn:
      "I observed two violations locally; broader traffic data is needed to generalize across all riders.",
    howToAvoidId:
      "Hindari kata mutlak seperti 'semua' atau 'pasti' bila data hanya berasal dari sampel kecil.",
    howToAvoidEn:
      "Avoid sweeping words like 'all' or 'always' when relying on small samples.",
  },
  {
    type: "Post Hoc",
    category: "Induction",
    aliasId: "Sebab Akibat Palsu",
    aliasEn: "False Cause",
    shortDescriptionId: "Menganggap A menyebabkan B hanya karena A terjadi sebelum B.",
    shortDescriptionEn: "Assuming A caused B merely because A happened before B.",
    fullDefinitionId:
      "Menyamakan urutan waktu atau korelasi dengan hubungan sebab-akibat tanpa memeriksa faktor lain atau kebetulan semata.",
    fullDefinitionEn:
      "Confuses chronological sequence or correlation with causation while ignoring confounding factors or coincidence.",
    exampleId:
      "Sejak menara pemancar baru dipasang bulan lalu, hasil panen di desa langsung menurun; pasti menara itu penyebabnya.",
    exampleEn:
      "Ever since the new logo launched last month, sales went up; clearly the logo caused the growth.",
    counterExampleId:
      "Penurunan panen terjadi setelah pemasangan menara, namun kita perlu mengecek faktor curah hujan dan hama terlebih dahulu.",
    counterExampleEn:
      "Sales rose after the rebrand, though we should control for seasonality and the concurrent ad campaign.",
    howToAvoidId:
      "Periksa variabel pengganggu lain dan pastikan ada mekanisme kausal yang jelas.",
    howToAvoidEn:
      "Check for confounding variables and establish a plausible causal mechanism.",
  },
  {
    type: "Cherry Picking",
    category: "Induction",
    aliasId: "Memilih Data Sepihak",
    aliasEn: "Suppressed Evidence",
    shortDescriptionId: "Hanya memilih data yang mendukung dan mengabaikan sisanya.",
    shortDescriptionEn: "Selecting only favorable data while ignoring contradictory evidence.",
    fullDefinitionId:
      "Secara selektif menyoroti angka, testimoni, atau studi tertentu yang menguntungkan argumen sambil menyembunyikan data lebih luas yang bertentangan.",
    fullDefinitionEn:
      "Selectively cites isolated data points or anecdotes that support a claim while omitting broader contradicting evidence.",
    exampleId:
      "Laba kuartal ini naik 40%! Jadi perusahaan sangat sehat (tanpa menyebut bahwa tiga kuartal sebelumnya merugi besar).",
    exampleEn:
      "This stock jumped 15% on Tuesday—proving it's a guaranteed winner (ignoring its 40% drop over the year).",
    counterExampleId:
      "Laba kuartal ini memang naik 40%, namun kinerja tahunan secara keseluruhan masih turun 12%.",
    counterExampleEn:
      "The stock rose 15% on Tuesday, though it remains down 40% year-to-date.",
    howToAvoidId:
      "Tampilkan rentang data yang utuh dan akui bukti tandingan yang relevan.",
    howToAvoidEn:
      "Present the full dataset and explicitly acknowledge counter-evidence.",
  },
  {
    type: "Equivocation",
    category: "Ambiguity",
    aliasId: "Ambiguitas Ganda",
    aliasEn: "Equivocation",
    shortDescriptionId: "Memakai satu kata dengan makna berbeda di tengah argumen.",
    shortDescriptionEn: "Using the same word with two different meanings in one argument.",
    fullDefinitionId:
      "Mengandalkan kata atau frasa bermakna ganda dengan menggeser artinya di antara premis dan kesimpulan agar terdengar logis padahal menyesatkan.",
    fullDefinitionEn:
      "Exploits a word with multiple meanings by shifting its sense between the premise and the conclusion.",
    exampleId:
      "Hukum alam wajib dipatuhi. Tidak ada yang sempurna, jadi jika ada hukum buatan manusia yang dilanggar itu hal alami.",
    exampleEn:
      "Nothing is better than eternal happiness. A cold sandwich is better than nothing. Therefore, a sandwich beats eternal happiness.",
    counterExampleId:
      "Definisikan setiap istilah kunci secara konsisten dari awal hingga akhir argumen.",
    counterExampleEn:
      "Keep the definition of key terms consistent across every premise and the conclusion.",
    howToAvoidId:
      "Klarifikasi arti kata yang berpotensi ambigu agar tidak berubah di tengah kalimat.",
    howToAvoidEn:
      "Clarify ambiguous terms upfront so their meaning never shifts mid-reasoning.",
  },
];

export const FALLACY_BY_TYPE: Record<FallacyType, FallacyDefinition> =
  Object.fromEntries(
    FALLACY_TAXONOMY.map((item) => [item.type, item])
  ) as Record<FallacyType, FallacyDefinition>;
