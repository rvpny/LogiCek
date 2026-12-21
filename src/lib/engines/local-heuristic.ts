import {
  FALLACY_CATEGORY_MAP,
  type FallacyType,
  type Finding,
  type LLMOutput,
  type SeverityLevel,
  type SupportedLanguage,
} from "../types";
import { detectLanguage, splitSentencesWithOffsets } from "../scoring";

interface HeuristicRule {
  fallacyType: FallacyType;
  severity: SeverityLevel;
  confidence: number;
  patternsId: RegExp[];
  patternsEn: RegExp[];
  explanationId: string;
  explanationEn: string;
  suggestionId: string;
  suggestionEn: string;
}

/**
 * Kumpulan aturan heuristik lokal untuk 15 jenis logical fallacy (ID & EN).
 * Dirancang konservatif agar teks objektif/netral tidak menghasilkan false positive.
 */
const HEURISTIC_RULES: HeuristicRule[] = [
  {
    fallacyType: "Ad Hominem",
    severity: "high",
    confidence: 0.86,
    patternsId: [
      /\b(tidak pantas|nggak pantas|gak pantas|tidak layak|nggak layak|tidak berhak|siapa (kamu|lu|lo|anda))\b.{0,40}\b(bicara|komentar|mengkritik|menilai|ceramah|soal)\b/i,
      /\b(kamu|anda|dia|mereka)\b.{0,35}\b(sendiri (pernah|juga)|bodoh|tolol|munafik|gagal|bangkrut)\b/i,
      /\bdasar\s+(bodoh|tolol|munafik|pemalas|penipu|orang gagal)\b/i,
      // Kombinasi frasa penolakan pendapat + atribut pribadi tidak relevan (urutan bebas dalam 1 kalimat)
      /(?=.*\b(nggak usah didengerin|nggak usah didengarkan|gak usah didengerin|tidak usah didengarkan|jangan dengarkan|jangan didengarkan|tidak layak bicara|nggak layak bicara|nggak usah dipercaya|tidak usah dipercaya|gak usah dipercaya|sok tahu)\b)(?=.*\b(nggak pernah lulus|tidak pernah lulus|gak pernah lulus|tidak lulus|nggak lulus|tidak berpendidikan|bodoh|miskin|pengangguran|masih muda|bukan ahli)\b)/i,
    ],
    patternsEn: [
      /\b(no right|not qualified|who are you)\s+to\s+(talk|lecture|criticize|speak|judge)\b/i,
      /\bbecause (you|your own|he|she)\b.{0,30}\b(failed|bankrupt|hypocrite|stupid|idiot|corrupt)\b/i,
      /\b(you're|you are|he's|she's)\s+(just\s+)?(an idiot|stupid|a hypocrite|ignorant|incompetent)\b/i,
    ],
    explanationId:
      "Kalimat ini cenderung menyerang pribadi, latar belakang, atau kegagalan pembicara alih-alih menanggapi substansi argumennya.",
    explanationEn:
      "This statement attacks the speaker's personal background or character rather than addressing the substance of their argument.",
    suggestionId:
      "Fokuskan sanggahan pada data, premis, atau logika klaim. Contoh: 'Argumen tersebut belum mempertimbangkan bukti pendukung terbaru.'",
    suggestionEn:
      "Focus your rebuttal on the claim's evidence or reasoning. Example: 'That proposal overlooks key data about long-term impact.'",
  },
  {
    fallacyType: "Tu Quoque",
    severity: "medium",
    confidence: 0.82,
    patternsId: [
      /\bjangan (menegur|menyalahkan|kritik|mengkritik|bicara)\b.{0,55}\b(dulu|sendiri|juga|sama saja)\b/i,
      /\b(pihak|tim|kelompok|partai) (kamu|kalian|anda|mereka) sendiri juga\b/i,
      /\blha\s+kamu\s+sendiri\b|\bbagaimana dengan (kesalahan|kasus) (kamu|kalian|mereka)\b/i,
    ],
    patternsEn: [
      /\b(don't|you shouldn't|should not)\s+(lecture|criticize|blame)\b.{0,50}\b(your own|yourself|too|last year|either)\b/i,
      /\bwhat about when (you|your|they)\b/i,
      /\byou (do|did) the exact same thing\b/i,
    ],
    explanationId:
      "Kritik ditolak dengan menuding balik bahwa pihak pengkritik juga pernah melakukan kesalahan serupa (whataboutism).",
    explanationEn:
      "This dismisses a criticism by accusing the critic of similar hypocrisy rather than addressing the point itself.",
    suggestionId:
      "Tanggapi kritik secara langsung terlebih dahulu; konsistensi pengkritik dapat dibahas terpisah setelah substansi dijawab.",
    suggestionEn:
      "Address the criticism on its merits first; any past inconsistency by the critic is a separate discussion.",
  },
  {
    fallacyType: "Red Herring",
    severity: "medium",
    confidence: 0.77,
    patternsId: [
      /\b(kenapa|mengapa)\s+(kita\s+)?sibuk\s+membahas\b.{0,55}\b(ketika|padahal|sementara)\s+masih banyak\b/i,
      /\b(yang lebih penting|masalah lain yang jauh lebih)\b.{0,35}\b(bukan|dibanding|menarik perhatian)\b/i,
      /\bmasih banyak masalah lain yang lebih\b/i,
      /\b(orang\s+)?rakyat\s+(di\s+desa|kecil|bawah)\s+(enggak|nggak|gak|tidak)\s+pakai\s+(dolar|dollar|valas|saham)\b/i,
    ],
    patternsEn: [
      /\bwhy are we (talking|debating|worrying) about\b.{0,55}\bwhen\b/i,
      /\bthere are (much )?bigger (issues|problems) to worry about\b/i,
      /\blet's not forget about\b.{0,40}\binstead\b/i,
    ],
    explanationId:
      "Kalimat ini mengalihkan perhatian dari isu utama ke topik lain yang dianggap lebih penting atau lebih menarik tanpa menjawab persoalan awal.",
    explanationEn:
      "This diverts attention away from the original issue toward a different topic without resolving the initial claim.",
    suggestionId:
      "Selesaikan pembahasan topik utama terlebih dahulu, lalu jadwalkan isu lain sebagai agenda terpisah dengan perbandingan prioritas yang jelas.",
    suggestionEn:
      "Resolve the current issue first, then raise separate topics with clear prioritization criteria.",
  },
  {
    fallacyType: "Appeal to Emotion",
    severity: "medium",
    confidence: 0.78,
    patternsId: [
      /\b(kalau|jika)\s+(kamu|anda|kalian)\s+(benar-benar\s+)?(peduli|sayang|cinta)\b/i,
      /\bpikirkanlah\s+(nasib|masa depan|anak-anak|keluarga)\b/i,
      /\b(harus|wajib|pasti langsung)\s+(beli|pilih|dukung|percaya)\b.{0,30}\b(sekarang juga|hari ini)\b/i,
      /\bkalau tidak.{0,25}(menyesal seumur hidup|hancur|celaka)\b/i,
    ],
    patternsEn: [
      /\bif you (truly|really) (care|loved|love)\b/i,
      /\bthink of the (children|future|families)\b/i,
      /\b(otherwise|or else)\s+(you will|you'll)\s+(regret|suffer|lose everything)\b/i,
    ],
    explanationId:
      "Argumen berupaya memengaruhi keputusan lewat rasa takut, bersalah, atau empati tanpa menyertakan bukti rasional yang dapat diuji.",
    explanationEn:
      "This argument relies on emotional pressure (fear, guilt, or pity) instead of verifiable evidence to compel action.",
    suggestionId:
      "Dukung ajakan dengan fakta terukur dan manfaat konkret agar pembaca dapat menilai secara rasional.",
    suggestionEn:
      "Support your appeal with concrete facts and verifiable trade-offs so readers can decide objectively.",
  },
  {
    fallacyType: "Appeal to Authority",
    severity: "medium",
    confidence: 0.81,
    patternsId: [
      /\b(dipromosikan|didukung|dipakai|direkomendasikan)\s+oleh\s+(selebriti|artis|aktor|influencer|youtuber|atlet|penyanyi|tokoh terkenal)\b/i,
      /\b(aktor|artis|selebriti|influencer|penyanyi|atlet)\b.{0,35}\b(pasti benar|pasti ampuh|bukti|menjamin|menyembuhkan)\b/i,
      /\bkata\s+(artis|selebriti|influencer)\s+(terkenal|papan atas)\b/i,
    ],
    patternsEn: [
      /\b(endorsed|promoted|recommended|used)\s+by\s+(a |an )?(celebrity|actor|actress|influencer|athlete|singer|famous)\b/i,
      /\b(celebrity|actor|influencer|athlete)\b.{0,35}\b(proves|guarantees|cures|says so)\b/i,
    ],
    explanationId:
      "Klaim bertumpu pada figur populer atau otoritas yang tidak memiliki keahlian ilmiah/profesional di bidang yang dibahas.",
    explanationEn:
      "This claim leans on a celebrity or authority figure whose expertise does not apply to the topic at hand.",
    suggestionId:
      "Rujuk sumber yang kompeten di bidangnya, seperti studi peer-reviewed, data resmi, atau konsensus pakar terkait.",
    suggestionEn:
      "Cite domain-relevant expertise, peer-reviewed research, or official data instead of celebrity endorsements.",
  },
  {
    fallacyType: "Bandwagon",
    severity: "medium",
    confidence: 0.79,
    patternsId: [
      /\b(jutaan|ratusan ribu|semua|kebanyakan|mayoritas)\s+orang\s+(sudah\s+)?(percaya|memakai|menggunakan|melakukan|memilih|setuju)\b.{0,40}\b(jadi|pasti|terbukti|berarti)\b/i,
      /\bsudah\s+viral\b.{0,25}\b(jadi pasti|berarti pasti|terbukti)\b/i,
      /\bkarena\s+semua\s+orang\s+(melakukan|percaya|pakai)\b/i,
    ],
    patternsEn: [
      /\b(millions of|everyone|most|everybody)\s+(people\s+)?(already\s+)?(believe|use|do|agree|support)\b.{0,45}\b(so it must|therefore it must|must be right|must be true)\b/i,
      /\beveryone is doing it,?\s+so\b/i,
      /\bpopular\b.{0,20}\bso it must be\b/i,
    ],
    explanationId:
      "Popularitas atau jumlah pengguna dijadikan bukti tunggal bahwa klaim pasti benar, aman, atau efektif.",
    explanationEn:
      "Popularity or mass adoption is treated as sufficient proof that a claim or solution is correct.",
    suggestionId:
      "Jelaskan alasan objektif dan bukti efektivitas klaim, bukan sekadar banyaknya orang yang memercayainya.",
    suggestionEn:
      "Provide independent evidence of effectiveness rather than pointing solely to how many people agree.",
  },
  {
    fallacyType: "Strawman",
    severity: "high",
    confidence: 0.8,
    patternsId: [
      /\bjadi\s+maksudmu\b.{0,55}\b(ingin|mau|berarti)\b.{0,30}\b(zaman batu|melarang semua|tanpa|menghapus semua|benci)\b/i,
      /\bberarti\s+kamu\s+(ingin|mau)\s+(menghapus|melarang|menghancurkan)\s+semua\b/i,
      /\bkalau\s+begitu\s+maksudnya\s+kamu\s+benci\b/i,
    ],
    patternsEn: [
      /\bso you('re| are)\s+saying\b.{0,45}\b(ban all|hate all|stone age|destroy|get rid of all)\b/i,
      /\bi guess you just want to (ban|abolish|destroy) all\b/i,
    ],
    explanationId:
      "Argumen lawan disederhanakan atau dibesar-besarkan menjadi posisi ekstrem yang tidak pernah dinyatakan agar lebih mudah diserang.",
    explanationEn:
      "This misrepresents or exaggerates an opposing view into an extreme version that is easier to attack.",
    suggestionId:
      "Rangkum posisi lawan secara akurat dan proporsional sebelum menyampaikan kritik Anda.",
    suggestionEn:
      "Restate the opposing argument accurately and fairly before responding to it.",
  },
  {
    fallacyType: "False Dilemma",
    severity: "high",
    confidence: 0.84,
    patternsId: [
      /\b(harus|cuma bisa)\s+pilih\s*:\s*.{5,80}\batau\b/i,
      /\b(dukung|setuju)\s+penuh\b.{0,45}\batau\b.{0,35}\b(ingin|berarti|hancur|musuh|penghianat|gagal)\b/i,
      /\bhanya ada dua pilihan\b.{0,50}\b(atau)\b/i,
      /\bantara\s+.{3,35}\batau\s+(hancur|gagal|musnah|bubar)\b/i,
    ],
    patternsEn: [
      /\beither\s+.{5,70}\bor\s+(you want|the entire|our whole|we fail|collapse|against us)\b/i,
      /\byou('re| are)\s+either\s+(with us|for this)\s+or\s+(against us|want)\b/i,
      /\bonly two choices\b.{0,50}\bor\b/i,
    ],
    explanationId:
      "Masalah kompleks dibingkai seolah hanya memiliki dua pilihan ekstrem, sehingga opsi tengah atau kompromi yang masuk akal terabaikan.",
    explanationEn:
      "This frames a complex issue as only two extreme alternatives while ignoring viable middle-ground options.",
    suggestionId:
      "Buka ruang bagi alternatif lain seperti revisi sebagian, uji coba bertahap, atau solusi kompromi.",
    suggestionEn:
      "Acknowledge additional options such as phased rollouts, amendments, or hybrid compromises.",
  },
  {
    fallacyType: "Slippery Slope",
    severity: "medium",
    confidence: 0.8,
    patternsId: [
      /\b(jika|kalau)\s+kita\s+(mengizinkan|membiarkan|melonggarkan)\b.{0,65}\b(sebentar lagi|lama-lama|akhirnya|pasti)\b.{0,45}\b(hancur|bangkrut|kekacauan|bencana|tidak ada yang)\b/i,
      /\blama-kelamaan\s+pasti\s+(hancur|chaos|bencana|bangkrut)\b/i,
      /\bsatu langkah ini\s+akan\s+menghancurkan\b/i,
    ],
    patternsEn: [
      /\bif we (allow|let|approve)\b.{0,65}\b(soon|eventually|next thing)\b.{0,45}\b(nobody will|collapse|bankrupt|destroy|chaos|disaster)\b/i,
      /\bwill inevitably lead to\b.{0,40}\b(collapse|disaster|ruin|bankruptcy)\b/i,
    ],
    explanationId:
      "Satu langkah kecil diasumsikan pasti memicu rangkaian akibat ekstrem tanpa bukti kausal di tiap tahapnya.",
    explanationEn:
      "A modest action is assumed to inevitably trigger a chain of catastrophic outcomes without evidence for each link.",
    suggestionId:
      "Buktikan probabilitas tiap tahap sebab-akibat atau ajukan mekanisme evaluasi agar risiko tetap terkendali.",
    suggestionEn:
      "Substantiate each causal link with evidence, or propose safeguards and periodic review milestones.",
  },
  {
    fallacyType: "Circular Reasoning",
    severity: "medium",
    confidence: 0.74,
    patternsId: [
      /\b(terbaik|benar|adil|sempurna|hebat)\s+karena\s+(memang\s+)?(paling tepat|sudah benar|selalu benar|tidak pernah salah|paling baik)\b/i,
      /\baturan ini benar karena semua isi aturannya sudah benar\b/i,
    ],
    patternsEn: [
      /\b(is|are)\s+(fair|true|best|right|perfect)\s+because\s+(it|they)\s+(is|are)\s+(justified|true|fair|best|right)\b/i,
      /\bbecause it says so\b/i,
    ],
    explanationId:
      "Kesimpulan hanya mengulang klaim awal dengan redaksi berbeda tanpa menyertakan bukti independen.",
    explanationEn:
      "The conclusion merely restates the premise in different words instead of offering independent support.",
    suggestionId:
      "Sertakan bukti atau kriteria objektif eksternal yang dapat diuji secara terpisah dari klaim utama.",
    suggestionEn:
      "Add independent evidence or external criteria that do not depend on assuming the conclusion.",
  },
  {
    fallacyType: "Loaded Question",
    severity: "medium",
    confidence: 0.76,
    patternsId: [
      /\bkapan\s+(anda|kamu|perusahaan|pemerintah)\s+(akan\s+)?berhenti\s+(menipu|membohongi|menyalahgunakan|merugikan)\b/i,
      /\bkenapa\s+(anda|kamu)\s+(masih|terus)\s+(menipu|berbohong|korupsi|curang)\b/i,
    ],
    patternsEn: [
      /\bwhen will (you|your company|they)\s+(finally\s+)?stop\s+(ripping off|lying|cheating|deceiving|hurting)\b/i,
      /\bwhy do you (still|keep)\s+(lying|cheating|stealing|ripping off)\b/i,
    ],
    explanationId:
      "Pertanyaan ini menyelipkan tuduhan atau asumsi yang belum terbukti sehingga jawaban langsung apa pun akan menjebak penjawab.",
    explanationEn:
      "This question embeds an unproven accusation, trapping the respondent into accepting the assumption.",
    suggestionId:
      "Ubah menjadi pertanyaan netral dan pisahkan asumsi untuk dibuktikan terlebih dahulu.",
    suggestionEn:
      "Rephrase neutrally so the underlying assumption can be evaluated separately.",
  },
  {
    fallacyType: "Hasty Generalization",
    severity: "medium",
    confidence: 0.81,
    patternsId: [
      /\b(kemarin|tadi|satu|dua|tiga|beberapa)\b.{0,95}\b(jadi|berarti|jelas|artinya)\s+(jelas\s+|pasti\s+)?(semua|seluruh|setiap)\b/i,
      /\bsaya\s+(pernah\s+)?(lihat|ketemu|temu)\s+(satu|dua|seorang)\b.{0,65}\b(semua|seluruh|pasti begitu)\b/i,
    ],
    patternsEn: [
      /\b(one|two|three|a couple of|a few)\b.{0,50}\b(so|therefore|proves|clearly)\s+(all|every|everyone)\b/i,
      /\bmy\s+(friend|neighbor|uncle)\b.{0,40}\b(so|therefore)\s+(all|every|always)\b/i,
    ],
    explanationId:
      "Kesimpulan luas mengenai seluruh kelompok ditarik hanya dari sampel atau pengalaman anekdotal yang terlalu kecil.",
    explanationEn:
      "A sweeping conclusion about an entire group is drawn from too small or anecdotal a sample.",
    suggestionId:
      "Persempit kesimpulan sesuai cakupan observasi Anda, atau rujuk data statistik yang lebih representatif.",
    suggestionEn:
      "Qualify the claim to match the sample you actually observed, or cite broader representative data.",
  },
  {
    fallacyType: "Post Hoc",
    severity: "medium",
    confidence: 0.82,
    patternsId: [
      /\bsejak\b.{0,65}\b(langsung|menjadi|akhirnya)\b.{0,45}\b(pasti|jelas|itulah)\s+(penyebabnya|penyebab utamanya|akibatnya|gara-gara)\b/i,
      /\bsetelah\b.{0,55}\b(pasti|jelas)\s+itu\s+penyebab\b/i,
    ],
    patternsEn: [
      /\b(ever )?since\b.{0,85}\b(clearly|obviously|therefore|must have)\b.{0,40}\b(caused|is why|the reason)\b/i,
      /\bafter\b.{0,45}\bhappened,?\s+(so|clearly|it)\s+caused\b/i,
    ],
    explanationId:
      "Urutan waktu dianggap otomatis membuktikan sebab-akibat tanpa memeriksa faktor pengganggu lain.",
    explanationEn:
      "Chronological sequence is treated as proof of causation without ruling out confounding factors.",
    suggestionId:
      "Uji kemungkinan variabel lain yang terjadi bersamaan dan jelaskan mekanisme kausal yang dapat diverifikasi.",
    suggestionEn:
      "Account for concurrent variables and establish a verifiable causal mechanism before asserting causation.",
  },
  {
    fallacyType: "Cherry Picking",
    severity: "medium",
    confidence: 0.72,
    patternsId: [
      /\b(tanpa menyebut|mengabaikan fakta|menyembunyikan data|hanya melihat satu sisi)\b/i,
      /\b(naik|turun)\s+\d+%\s*[!.]?\s*(jadi|berarti)\s+(sangat sehat|pasti sukses|dijamin)\b/i,
    ],
    patternsEn: [
      /\b(ignoring|without mentioning|leaving out)\s+(the fact|its|the drop|the losses|broader data)\b/i,
      /\bjumped\s+\d+%\b.{0,35}\bproving\s+it('s| is)\s+(guaranteed|safe|a winner)\b/i,
    ],
    explanationId:
      "Hanya sebagian data yang mendukung klaim yang ditampilkan sementara bukti relevan lain yang bertentangan diabaikan.",
    explanationEn:
      "Only isolated favorable data points are highlighted while broader contradictory evidence is omitted.",
    suggestionId:
      "Sajikan rentang data yang lengkap beserta konteks tren keseluruhan dan keterbatasan yang ada.",
    suggestionEn:
      "Present the full dataset and explicitly note counter-evidence or longer-term trends.",
  },
  {
    fallacyType: "Equivocation",
    severity: "low",
    confidence: 0.68,
    patternsId: [
      /\bhukum alam\b.{0,50}\bhukum buatan\b/i,
      /\bbebas\b.{0,35}\bgratis\b/i,
      /\bsehat\b.{0,45}\b(keuangan|tubuh)\b.{0,25}\bberarti sama\b/i,
    ],
    patternsEn: [
      /\bnothing is better than\b.{0,45}\bbetter than nothing\b/i,
      /\bfree\b.{0,35}\bfreedom\b/i,
    ],
    explanationId:
      "Satu kata berpotensi dipakai dengan dua makna berbeda di dalam premis dan kesimpulan sehingga mengaburkan logika.",
    explanationEn:
      "A key word appears to shift meaning between the premise and the conclusion, creating an ambiguous inference.",
    suggestionId:
      "Definisikan istilah kunci secara eksplisit dan gunakan makna yang konsisten sepanjang argumen.",
    suggestionEn:
      "Define key terms explicitly and keep their meaning consistent across every sentence.",
  },
];

export function runLocalHeuristicEngine(
  text: string,
  requestedLanguageMode: "auto" | SupportedLanguage,
  outputLanguage: SupportedLanguage
): LLMOutput {
  const detectedLanguage: SupportedLanguage =
    requestedLanguageMode === "auto" ? detectLanguage(text) : requestedLanguageMode;

  const sentences = splitSentencesWithOffsets(text);
  const findings: Finding[] = [];
  let counter = 1;

  for (const sentence of sentences) {
    const matchedTypes = new Set<FallacyType>();

    for (const rule of HEURISTIC_RULES) {
      if (matchedTypes.has(rule.fallacyType)) continue;

      const patterns =
        detectedLanguage === "en" ? rule.patternsEn : rule.patternsId;
      // Cek pula pola bahasa lain secara terbatas jika teks campur kode
      const secondaryPatterns =
        detectedLanguage === "en" ? rule.patternsId : rule.patternsEn;

      const hitPrimary = patterns.some((re) => re.test(sentence.text));
      const hitSecondary =
        !hitPrimary && secondaryPatterns.some((re) => re.test(sentence.text));

      if (!hitPrimary && !hitSecondary) continue;

      matchedTypes.add(rule.fallacyType);
      const confidence = hitPrimary
        ? rule.confidence
        : Math.max(0.55, Number((rule.confidence - 0.1).toFixed(2)));

      findings.push({
        id: `f-${String(counter).padStart(3, "0")}`,
        sentenceIndex: sentence.index,
        exactQuote: sentence.text,
        fallacyType: rule.fallacyType,
        category: FALLACY_CATEGORY_MAP[rule.fallacyType],
        severity: rule.severity,
        confidence,
        explanation:
          outputLanguage === "en" ? rule.explanationEn : rule.explanationId,
        suggestion:
          outputLanguage === "en" ? rule.suggestionEn : rule.suggestionId,
      });
      counter += 1;
    }
  }

  const totalSentences = Math.max(1, sentences.length);
  const summary = buildLocalSummary(findings.length, totalSentences, outputLanguage);

  return {
    language: detectedLanguage,
    summary,
    totalSentences,
    findings,
  };
}

function buildLocalSummary(
  findingCount: number,
  totalSentences: number,
  outputLanguage: SupportedLanguage
): string {
  if (outputLanguage === "en") {
    if (findingCount === 0) {
      return `No strong indicators of the 15 tracked logical fallacies were found across ${totalSentences} sentence(s) by the local heuristic engine.`;
    }
    return `The local heuristic engine flagged ${findingCount} potential fallacy pattern(s) across ${totalSentences} sentence(s). Review each highlighted quote for context.`;
  }

  if (findingCount === 0) {
    return `Mode Lokal Heuristik tidak menemukan indikator kuat dari 15 pola sesat pikir yang dipantau pada ${totalSentences} kalimat ini.`;
  }
  return `Mode Lokal Heuristik menandai ${findingCount} potensi pola sesat pikir dari ${totalSentences} kalimat. Tinjau konteks setiap kutipan yang disorot.`;
}
