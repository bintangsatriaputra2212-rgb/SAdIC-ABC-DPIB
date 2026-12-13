export type JenisPesan = "saran" | "kritik" | "masukan";
export type TopikAspirasi = "kinerja" | "event" | "lainnya";
export type NadaEmosi = "marah" | "senang" | "netral";
export type TingkatUrgensi = "rendah" | "sedang" | "tinggi";

export interface AspirationAiAnalysis {
  jenis_pesan: JenisPesan;
  topik: TopikAspirasi;
  nada_emosi: NadaEmosi;
  target_tujuan: string;
  tingkat_urgensi: TingkatUrgensi;
  tags: string[];
  saran_ai: string;
}

const VALID_JENIS: readonly JenisPesan[] = ["saran", "kritik", "masukan"];
const VALID_TOPIK: readonly TopikAspirasi[] = ["kinerja", "event", "lainnya"];
const VALID_NADA: readonly NadaEmosi[] = ["marah", "senang", "netral"];
const VALID_URGENSI: readonly TingkatUrgensi[] = ["rendah", "sedang", "tinggi"];

function pickEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T
): T {
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase() as T;
    if (allowed.includes(normalized)) {
      return normalized;
    }
  }
  return fallback;
}

export function stripMarkdownCodeFence(rawText: string): string {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fencedMatch && fencedMatch[1]) {
    return fencedMatch[1].trim();
  }
  return trimmed.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
}

function normalizeTag(tag: unknown): string | null {
  if (typeof tag !== "string") return null;
  const cleaned = tag
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
  return cleaned.length > 0 ? cleaned : null;
}

function hasValidEnum<T extends string>(
  value: unknown,
  allowed: readonly T[]
): boolean {
  return (
    typeof value === "string" &&
    allowed.includes(value.trim().toLowerCase() as T)
  );
}

export function normalizeAiAnalysis(raw: unknown): AspirationAiAnalysis | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;

  const saranAi = typeof obj.saran_ai === "string" ? obj.saran_ai.trim() : "";
  const hasCoreField =
    hasValidEnum(obj.jenis_pesan, VALID_JENIS) ||
    hasValidEnum(obj.topik, VALID_TOPIK) ||
    hasValidEnum(obj.nada_emosi, VALID_NADA) ||
    hasValidEnum(obj.tingkat_urgensi, VALID_URGENSI);

  if (!saranAi || !hasCoreField) {
    return null;
  }

  const rawTags = Array.isArray(obj.tags) ? obj.tags : [];
  const uniqueTags = Array.from(
    new Set(
      rawTags
        .map(normalizeTag)
        .filter((t): t is string => Boolean(t))
    )
  ).slice(0, 4);

  const tags = uniqueTags.length > 0 ? uniqueTags : ["aspirasi_dpib"];

  const topik = pickEnum(obj.topik, VALID_TOPIK, "lainnya");
  const rawTarget =
    typeof obj.target_tujuan === "string" ? obj.target_tujuan.trim() : "";
  const defaultTarget =
    topik === "kinerja"
      ? "Pengurus Inti & Koordinator ABC - DPIB"
      : topik === "event"
      ? "Divisi Event & Kepanitiaan ABC - DPIB"
      : "Divisi Sarana, Teknis & Umum ABC - DPIB";

  return {
    jenis_pesan: pickEnum(obj.jenis_pesan, VALID_JENIS, "masukan"),
    topik,
    nada_emosi: pickEnum(obj.nada_emosi, VALID_NADA, "netral"),
    target_tujuan: rawTarget || defaultTarget,
    tingkat_urgensi: pickEnum(obj.tingkat_urgensi, VALID_URGENSI, "sedang"),
    tags,
    saran_ai: saranAi,
  };
}
