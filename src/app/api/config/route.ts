import { NextResponse } from "next/server";
import { getPublicAppConfig } from "@/lib/engines/ai-provider";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getPublicAppConfig());
}
