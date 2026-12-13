import { NextResponse } from "next/server";
import {
  normalizeAiAnalysis,
  stripMarkdownCodeFence,
  type AspirationAiAnalysis,
} from "@/lib/ai-analysis";
import { classifyAspiration } from "@/lib/aspiration-classifier";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const SYSTEM_PROMPT = `Kamu adalah asisten analis aspirasi resmi ekstrakurikuler "Art Of Building Community (ABC) - DPIB" SMKN 2 Kota Tasikmalaya.
Klasifikasikan pesan aspirasi ke JSON ringkas berbahasa Indonesia yang objektif:
- jenis_pesan: "saran" | "kritik" | "masukan"
- topik: "kinerja" | "event" | "lainnya"
- nada_emosi: "marah" | "senang" | "netral"
- target_tujuan: string divisi/pihak pengurus yang relevan
- tingkat_urgensi: "rendah" | "sedang" | "tinggi"
- tags: array 2-4 kata kunci singkat format lowercase_underscore
- saran_ai: 1-2 kalimat saran tindak lanjut yang konkret, bervariasi, dan sopan untuk pengurus (jika pesan berupa sapaan/tebak-tebakan/uji coba, tanggapi ringan tanpa memaksa ke topik teknis).`;

interface GeminiAttemptResult {
  analysis: AspirationAiAnalysis | null;
  notice?: string;
}

function mapGeminiFailureNotice(status?: number, rawMessage?: string): string {
  const lower = (rawMessage ?? "").toLowerCase();
  if (
    status === 429 ||
    lower.includes("quota") ||
    lower.includes("billing") ||
    lower.includes("resource_exhausted") ||
    lower.includes("rate limit")
  ) {
    return "Kuota/billing Gemini API sedang terbatas — analisis otomatis memakai mesin kata kunci lokal.";
  }
  if (
    status === 401 ||
    status === 403 ||
    lower.includes("api key") ||
    lower.includes("api_key") ||
    lower.includes("permission")
  ) {
    return "Akses Gemini API belum aktif — analisis otomatis memakai mesin kata kunci lokal.";
  }
  return "Gemini API sedang tidak merespons — analisis otomatis memakai mesin kata kunci lokal.";
}

async function tryGeminiAnalysis(
  rawMessage: string,
  ticketCode?: string
): Promise<GeminiAttemptResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return { analysis: null };
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      GEMINI_MODEL
    )}:generateContent`;

    const geminiResponse = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      signal: AbortSignal.timeout(7500),
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Analisis aspirasi${
                  ticketCode ? ` (${ticketCode})` : ""
                }:\n\n"""\n${rawMessage}\n"""`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.25,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              jenis_pesan: {
                type: "STRING",
                enum: ["saran", "kritik", "masukan"],
              },
              topik: {
                type: "STRING",
                enum: ["kinerja", "event", "lainnya"],
              },
              nada_emosi: {
                type: "STRING",
                enum: ["marah", "senang", "netral"],
              },
              target_tujuan: {
                type: "STRING",
              },
              tingkat_urgensi: {
                type: "STRING",
                enum: ["rendah", "sedang", "tinggi"],
              },
              tags: {
                type: "ARRAY",
                items: { type: "STRING" },
              },
              saran_ai: {
                type: "STRING",
              },
            },
            required: [
              "jenis_pesan",
              "topik",
              "nada_emosi",
              "target_tujuan",
              "tingkat_urgensi",
              "tags",
              "saran_ai",
            ],
          },
        },
      }),
    });

    if (!geminiResponse.ok) {
      let apiErrMessage: string | undefined;
      try {
        const errPayload = (await geminiResponse.json()) as {
          error?: { message?: string };
        };
        apiErrMessage = errPayload?.error?.message;
      } catch {
        // Abaikan jika body error bukan JSON
      }
      return {
        analysis: null,
        notice: mapGeminiFailureNotice(geminiResponse.status, apiErrMessage),
      };
    }

    const geminiJson = (await geminiResponse.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
    };

    const rawText =
      geminiJson.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? "")
        .join("") ?? "";
    if (!rawText.trim()) {
      return {
        analysis: null,
        notice: mapGeminiFailureNotice(),
      };
    }

    const parsed: unknown = JSON.parse(stripMarkdownCodeFence(rawText));
    const normalized = normalizeAiAnalysis(parsed);
    if (!normalized) {
      return {
        analysis: null,
        notice: mapGeminiFailureNotice(),
      };
    }

    return { analysis: normalized };
  } catch {
    return {
      analysis: null,
      notice: mapGeminiFailureNotice(),
    };
  }
}

export async function POST(request: Request) {
  let body: {
    raw_message?: unknown;
    aspirationId?: unknown;
    ticket_code?: unknown;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload permintaan tidak valid." },
      { status: 400 }
    );
  }

  const rawMessage =
    typeof body.raw_message === "string" ? body.raw_message.trim() : "";
  const aspirationId =
    typeof body.aspirationId === "string" ? body.aspirationId : undefined;
  const ticketCode =
    typeof body.ticket_code === "string" ? body.ticket_code : undefined;

  if (!rawMessage) {
    return NextResponse.json(
      { ok: false, error: "Pesan aspirasi kosong." },
      { status: 400 }
    );
  }

  // Mesin klasifikasi ratusan kata kunci lokal disiapkan sebagai fail-safe utama
  const localAnalysis = classifyAspiration(rawMessage);
  const geminiAttempt = await tryGeminiAnalysis(rawMessage, ticketCode);

  if (geminiAttempt.analysis) {
    return NextResponse.json({
      ok: true,
      source: "gemini_api",
      aspirationId,
      ticket_code: ticketCode,
      analysis: geminiAttempt.analysis,
    });
  }

  return NextResponse.json({
    ok: true,
    source: geminiAttempt.notice ? "local_fallback" : "local_keyword_engine",
    notice: geminiAttempt.notice,
    aspirationId,
    ticket_code: ticketCode,
    analysis: localAnalysis,
  });
}
