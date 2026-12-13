export type ModerationCategoryKey =
  | "umpatan_makian"
  | "vulgar_seksual"
  | "kotor_jorok"
  | "hinaan_merendahkan"
  | "slang_singkatan_kasar"
  | "frasa_kasar";

export interface ModerationCategoryMeta {
  key: ModerationCategoryKey;
  label: string;
  terms: readonly string[];
}

export interface AspirationModerationResult {
  allowed: boolean;
  flaggedCategories: ModerationCategoryKey[];
  /** Jumlah indikasi pelanggaran tanpa mengekspos kata kasar ke UI publik */
  matchCount: number;
  reason: string | null;
}

/**
 * Daftar terstruktur kata & frasa kasar/kotor/jorok per kategori.
 * Pengurus dapat menambah atau menyesuaikan entri per kelompok dengan mudah.
 */
export const MODERATION_CATEGORIES: readonly ModerationCategoryMeta[] = [
  {
    key: "umpatan_makian",
    label: "Umpatan & Makian",
    terms: [
      "anjing",
      "anjink",
      "anjeng",
      "anjir",
      "anjrit",
      "anjrot",
      "anjay",
      "anjayy",
      "njir",
      "njrit",
      "njay",
      "babi",
      "babik",
      "bangsat",
      "bangsad",
      "bajingan",
      "kampret",
      "keparat",
      "brengsek",
      "brengsekk",
      "jancok",
      "jancuk",
      "dancok",
      "dancuk",
      "janck",
      "asu",
      "pukimak",
      "kimak",
      "pantek",
      "panteq",
      "bangke",
      "sialan",
      "biadab",
      "laknat",
      "bedebah",
      "kunyuk",
      "monyet",
      "setan",
      "iblis",
      "dajal",
      "jahanam",
      "fuck",
      "fucker",
      "fucking",
      "motherfucker",
      "shit",
      "shitty",
      "bullshit",
      "bitch",
      "asshole",
      "dumbass",
      "jackass",
      "bastard",
    ],
  },
  {
    key: "vulgar_seksual",
    label: "Kata Vulgar & Seksual",
    terms: [
      "kontol",
      "kontoll",
      "memek",
      "pepek",
      "ngentot",
      "ngentod",
      "entot",
      "ngewe",
      "jembut",
      "peler",
      "pelir",
      "titit",
      "tetek",
      "toket",
      "pentil",
      "itil",
      "tempik",
      "turuk",
      "silit",
      "bokep",
      "porno",
      "porn",
      "mesum",
      "cabul",
      "sange",
      "horny",
      "coli",
      "colmek",
      "onani",
      "masturbasi",
      "ngaceng",
      "konak",
      "ngecrot",
      "crot",
      "sperma",
      "pelacur",
      "lonte",
      "perek",
      "sundal",
      "jalang",
      "lacur",
      "jablay",
      "bispak",
      "gigolo",
      "bugil",
      "telanjang",
      "perkosa",
      "pemerkosaan",
      "penis",
      "vagina",
      "zakar",
      "hentai",
      "dick",
      "cock",
      "pussy",
      "cunt",
      "whore",
      "slut",
    ],
  },
  {
    key: "kotor_jorok",
    label: "Kata Kotor & Jorok",
    terms: [
      "tai",
      "taik",
      "tahi",
      "tae",
      "tokai",
      "berak",
      "boker",
      "beol",
      "cebok",
      "eek",
      "mencret",
      "ngompol",
      "upil",
      "ingus",
      "dahak",
      "kentut",
      "dubur",
      "burit",
      "kencingin",
      "dikencingin",
    ],
  },
  {
    key: "hinaan_merendahkan",
    label: "Hinaan & Makian Merendahkan",
    terms: [
      "goblok",
      "goblog",
      "tolol",
      "bego",
      "bodoh",
      "dungu",
      "idiot",
      "oon",
      "bloon",
      "geblek",
      "sinting",
      "sarap",
      "edan",
      "pecundang",
      "banci",
      "bencong",
      "bacot",
      "bacod",
      "congor",
      "cocot",
      "mampus",
      "modar",
      "najis",
      "penjilat",
      "kampungan",
    ],
  },
  {
    key: "slang_singkatan_kasar",
    label: "Singkatan & Slang Kasar",
    terms: [
      "anjg",
      "ajg",
      "bgst",
      "bngst",
      "bjngn",
      "kntl",
      "kntol",
      "mmk",
      "ppk",
      "jmbt",
      "jnck",
      "jncok",
      "gblk",
      "tll",
      "bct",
      "pkmk",
      "pntk",
      "asw",
      "fck",
      "fuk",
      "btch",
      "stfu",
      "gtfo",
      "mofo",
      "cok",
      "cuk",
      "coeg",
    ],
  },
  {
    key: "frasa_kasar",
    label: "Frasa Kasar & Penghinaan",
    terms: [
      "anak haram",
      "anak anjing",
      "anak babi",
      "otak udang",
      "otak dengkul",
      "otak kosong",
      "gak punya otak",
      "ga punya otak",
      "nggak punya otak",
      "tidak punya otak",
      "mulut sampah",
      "mulut kotor",
      "sampah masyarakat",
      "banyak bacot",
      "tai kucing",
      "taik kucing",
      "bapak kau",
      "mak kau",
      "emak kau",
      "mati aja",
      "mati saja",
      "open bo",
      "dasar bodoh",
      "dasar goblok",
      "dasar tolol",
      "dasar bego",
      "muka dua",
    ],
  },
];

const CATEGORY_REASON_LABELS: Record<ModerationCategoryKey, string> = {
  umpatan_makian: "umpatan atau makian",
  vulgar_seksual: "kata vulgar atau bermuatan seksual",
  kotor_jorok: "kata kotor atau jorok",
  hinaan_merendahkan: "hinaan yang merendahkan",
  slang_singkatan_kasar: "singkatan atau slang kasar",
  frasa_kasar: "frasa kasar atau penghinaan",
};

const LEET_CHAR_MAP: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "6": "g",
  "7": "t",
  "8": "b",
  "9": "g",
  "@": "a",
  "$": "s",
  "!": "i",
  "+": "t",
};

/**
 * Akar kata yang tidak pernah muncul secara sah di dalam kata normal bahasa Indonesia/DPIB,
 * sehingga aman dideteksi meski diberi imbuhan tidak baku (mis. "kegoblokan", "bangsatnya").
 */
const UNAMBIGUOUS_ROOT_TERMS: readonly {
  root: string;
  category: ModerationCategoryKey;
}[] = [
  { root: "anjing", category: "umpatan_makian" },
  { root: "bangsat", category: "umpatan_makian" },
  { root: "bajingan", category: "umpatan_makian" },
  { root: "brengsek", category: "umpatan_makian" },
  { root: "kampret", category: "umpatan_makian" },
  { root: "keparat", category: "umpatan_makian" },
  { root: "jancok", category: "umpatan_makian" },
  { root: "jancuk", category: "umpatan_makian" },
  { root: "dancok", category: "umpatan_makian" },
  { root: "dancuk", category: "umpatan_makian" },
  { root: "pukimak", category: "umpatan_makian" },
  { root: "pantek", category: "umpatan_makian" },
  { root: "kontol", category: "vulgar_seksual" },
  { root: "ngentot", category: "vulgar_seksual" },
  { root: "ngentod", category: "vulgar_seksual" },
  { root: "jembut", category: "vulgar_seksual" },
  { root: "colmek", category: "vulgar_seksual" },
  { root: "goblok", category: "hinaan_merendahkan" },
  { root: "goblog", category: "hinaan_merendahkan" },
  { root: "tolol", category: "hinaan_merendahkan" },
  { root: "geblek", category: "hinaan_merendahkan" },
  { root: "bacot", category: "hinaan_merendahkan" },
];

/**
 * Imbuhan umum bahasa Indonesia untuk menangani kata turunan dari entri kamus
 * tanpa melakukan substring matching yang berisiko false positive.
 */
const INDONESIAN_PREFIXES = [
  "meng",
  "meny",
  "mem",
  "men",
  "me",
  "peng",
  "peny",
  "pem",
  "pen",
  "pe",
  "ber",
  "ter",
  "per",
  "ke",
  "se",
  "di",
  "nge",
  "ng",
];

const INDONESIAN_SUFFIXES = [
  "kannya",
  "innya",
  "annya",
  "lah",
  "kah",
  "pun",
  "nya",
  "kan",
  "an",
  "in",
  "ku",
  "mu",
];

interface TermEntry {
  term: string;
  category: ModerationCategoryKey;
}

const SINGLE_WORD_MAP = new Map<string, ModerationCategoryKey>();
const PHRASE_ENTRIES: TermEntry[] = [];
const MASKABLE_TERMS: TermEntry[] = [];

for (const categoryMeta of MODERATION_CATEGORIES) {
  for (const rawTerm of categoryMeta.terms) {
    const term = rawTerm.trim().toLowerCase();
    if (!term) continue;
    if (term.includes(" ")) {
      PHRASE_ENTRIES.push({ term, category: categoryMeta.key });
    } else {
      if (!SINGLE_WORD_MAP.has(term)) {
        SINGLE_WORD_MAP.set(term, categoryMeta.key);
      }
      if (term.length >= 4) {
        MASKABLE_TERMS.push({ term, category: categoryMeta.key });
      }
    }
  }
}

function collapseRuns(text: string, maxKeep: 1 | 2): string {
  if (maxKeep === 1) {
    return text.replace(/(.)\1+/g, "$1");
  }
  return text.replace(/(.)\1{2,}/g, "$1$1");
}

function applyLeetMap(token: string): string {
  // Jangan ubah token angka murni (mis. "2026", "100")
  if (/^\d+$/.test(token)) return token;
  let result = "";
  for (const ch of token) {
    result += LEET_CHAR_MAP[ch] ?? ch;
  }
  return result;
}

function generateTokenVariants(rawToken: string): string[] {
  const variants = new Set<string>();
  const lower = rawToken
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  // Bersihkan pemisah penyamar di dalam satu token (mis. "a.n.j.i.n.g", "k-o-n-t-o-l")
  const strippedPunct = lower.replace(/[._\-/|~`'"]+/g, "");
  const leetNormalized = applyLeetMap(strippedPunct);

  for (const candidate of [strippedPunct, leetNormalized]) {
    const alphaOnly = candidate.replace(/[^a-z]/g, "");
    if (!alphaOnly) continue;
    variants.add(alphaOnly);
    variants.add(collapseRuns(alphaOnly, 2));
    variants.add(collapseRuns(alphaOnly, 1));
  }

  return Array.from(variants);
}

function matchWithAffixes(alphaToken: string): ModerationCategoryKey | null {
  const direct = SINGLE_WORD_MAP.get(alphaToken);
  if (direct) return direct;

  // Cek akar kata yang tidak ambigu jika menempel pada variasi imbuhan panjang
  for (const { root, category } of UNAMBIGUOUS_ROOT_TERMS) {
    if (alphaToken.includes(root)) {
      return category;
    }
  }

  // Cek kombinasi prefiks & sufiks bahasa Indonesia yang wajar
  const stems = new Set<string>();
  for (const suffix of INDONESIAN_SUFFIXES) {
    if (alphaToken.length > suffix.length + 2 && alphaToken.endsWith(suffix)) {
      stems.add(alphaToken.slice(0, -suffix.length));
    }
  }

  for (const prefix of INDONESIAN_PREFIXES) {
    if (alphaToken.length > prefix.length + 2 && alphaToken.startsWith(prefix)) {
      const noPrefix = alphaToken.slice(prefix.length);
      stems.add(noPrefix);
      for (const suffix of INDONESIAN_SUFFIXES) {
        if (noPrefix.length > suffix.length + 2 && noPrefix.endsWith(suffix)) {
          stems.add(noPrefix.slice(0, -suffix.length));
        }
      }
    }
  }

  for (const stem of stems) {
    const matched = SINGLE_WORD_MAP.get(stem);
    if (matched) return matched;
  }

  return null;
}

function matchMaskedWildcardToken(rawToken: string): ModerationCategoryKey | null {
  if (!/[*#?]/.test(rawToken)) return null;

  const cleaned = rawToken
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[._\-/|~`'"]+/g, "");

  const converted = applyLeetMap(cleaned).replace(/[#?]/g, "*");
  const nonWildcardLetters = converted.replace(/[^a-z]/g, "").length;
  if (nonWildcardLetters < 2) return null;

  // Bangun pola regex aman hanya dari [a-z*]
  const patternBody = converted
    .replace(/[^a-z*]/g, "")
    .replace(/\*+/g, "[a-z]{1,3}");
  if (!patternBody || patternBody === "[a-z]{1,3}") return null;

  const matcher = new RegExp(`^${patternBody}$`);
  for (const entry of MASKABLE_TERMS) {
    if (
      Math.abs(entry.term.length - converted.length) <= 3 &&
      matcher.test(entry.term)
    ) {
      return entry.category;
    }
  }

  return null;
}

/**
 * Menormalkan teks untuk kebutuhan pemeriksaan moderasi:
 * lowercase, normalisasi unicode, hapus pemisah penyamar antar huruf tunggal,
 * dan rapikan pengulangan huruf berlebih.
 */
export function normalizeModerationText(input: string): string {
  const basic = input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[._\-/|~`'"]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!basic) return "";

  // Gabungkan rangkaian >= 3 huruf tunggal yang dipisah spasi (mis. "a n j i n g")
  const rawParts = basic.split(" ");
  const mergedParts: string[] = [];
  let singleCharBuffer: string[] = [];

  const flushSingles = () => {
    if (singleCharBuffer.length >= 3) {
      mergedParts.push(singleCharBuffer.join(""));
    } else if (singleCharBuffer.length > 0) {
      mergedParts.push(...singleCharBuffer);
    }
    singleCharBuffer = [];
  };

  for (const part of rawParts) {
    const leetSingle = applyLeetMap(part);
    if (/^[a-z]$/.test(leetSingle)) {
      singleCharBuffer.push(leetSingle);
    } else {
      flushSingles();
      mergedParts.push(part);
    }
  }
  flushSingles();

  return mergedParts
    .map((token) => {
      const leet = applyLeetMap(token).replace(/[^a-z0-9]/g, "");
      if (!leet) return "";
      if (/^\d+$/.test(leet)) return leet;
      return collapseRuns(leet, 2);
    })
    .filter(Boolean)
    .join(" ");
}

/**
 * Memvalidasi isi pesan aspirasi terhadap daftar kata kasar/kotor/jorok.
 */
export function moderateAspirationText(text: string): AspirationModerationResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      allowed: true,
      flaggedCategories: [],
      matchCount: 0,
      reason: null,
    };
  }

  const flaggedSet = new Set<ModerationCategoryKey>();
  let matchCount = 0;

  // 1. Pemeriksaan per token asli (menangkap penyamaran simbol & leet dalam kata)
  const rawTokens = trimmed.split(/\s+/).filter(Boolean);
  for (const rawToken of rawTokens) {
    const maskedHit = matchMaskedWildcardToken(rawToken);
    if (maskedHit) {
      flaggedSet.add(maskedHit);
      matchCount += 1;
      continue;
    }

    const subTokens = rawToken
      .split(/[,;:!?()[\]{}]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const subToken of subTokens) {
      const variants = generateTokenVariants(subToken);
      let tokenMatched = false;
      for (const variant of variants) {
        const hit = matchWithAffixes(variant);
        if (hit) {
          flaggedSet.add(hit);
          matchCount += 1;
          tokenMatched = true;
          break;
        }
      }
      if (tokenMatched) break;
    }
  }

  // 2. Pemeriksaan teks ternormalisasi (menangkap huruf dipisah spasi & frasa kasar)
  const normalizedText = normalizeModerationText(trimmed);
  if (normalizedText) {
    const normalizedTokens = normalizedText.split(" ");
    for (const token of normalizedTokens) {
      const collapsedOne = collapseRuns(token, 1);
      const hit =
        matchWithAffixes(token) ??
        (collapsedOne !== token ? matchWithAffixes(collapsedOne) : null);
      if (hit) {
        if (!flaggedSet.has(hit)) {
          matchCount += 1;
        }
        flaggedSet.add(hit);
      }
    }

    const paddedNormalized = ` ${normalizedText} `;
    const paddedCollapsed = ` ${collapseRuns(normalizedText, 1)} `;
    for (const phrase of PHRASE_ENTRIES) {
      const target = ` ${phrase.term} `;
      if (
        paddedNormalized.includes(target) ||
        paddedCollapsed.includes(target)
      ) {
        flaggedSet.add(phrase.category);
        matchCount += 1;
      }
    }
  }

  if (flaggedSet.size === 0) {
    return {
      allowed: true,
      flaggedCategories: [],
      matchCount: 0,
      reason: null,
    };
  }

  const flaggedCategories = Array.from(flaggedSet);
  const readableCategories = flaggedCategories
    .slice(0, 2)
    .map((key) => CATEGORY_REASON_LABELS[key])
    .join(" dan ");

  return {
    allowed: false,
    flaggedCategories,
    matchCount,
    reason: `Aspirasi ditolak karena terdeteksi mengandung ${readableCategories}. Gunakan bahasa yang sopan, konstruktif, dan sesuai etika warga DPIB agar pesan dapat dikirim.`,
  };
}
