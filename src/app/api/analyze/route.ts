import { NextResponse } from "next/server";
import { AnalyzeRequestSchema, countWords, WORD_LIMITS } from "@/lib/types";
import { analyzeTextHybrid } from "@/lib/engines/analyze";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const rateLimit = checkRateLimit(ip);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak permintaan. Silakan coba lagi dalam ${rateLimit.resetInSeconds} detik.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.resetInSeconds),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Body request harus berupa JSON yang valid." },
      { status: 400 }
    );
  }

  const parsed = AnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Input tidak valid.";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  const wordCount = countWords(parsed.data.text);
  if (wordCount < WORD_LIMITS.min) {
    return NextResponse.json(
      {
        error: `Teks terlalu pendek (${wordCount} kata). Masukkan minimal ${WORD_LIMITS.min} kata agar struktur argumen dapat dianalisis.`,
      },
      { status: 400 }
    );
  }

  if (wordCount > WORD_LIMITS.max) {
    return NextResponse.json(
      {
        error: `Teks terlalu panjang (${wordCount} kata). Maksimal ${WORD_LIMITS.max} kata per analisis.`,
      },
      { status: 400 }
    );
  }

  try {
    const result = await analyzeTextHybrid(parsed.data);
    return NextResponse.json(result, {
      headers: {
        "X-RateLimit-Remaining": String(rateLimit.remaining),
      },
    });
  } catch (error) {
    console.error("Analyze API error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menganalisis teks. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
