import { NextResponse } from "next/server";
import { authorized } from "@/lib/auth";
import { dbError, failure } from "@/lib/http";
import { aiUsage, type AiCallRow } from "@/lib/ai/usage";

/** How many AI requests Life OS sent for you, per day and where they went. */
export async function GET() {
  try {
    const { db, user } = await authorized();
    const since = new Date(Date.now() - 15 * 86_400_000).toISOString();
    const rows = await db
      .from("ai_calls")
      .select("called_at,feature,provider,ok")
      .eq("user_id", user.id)
      .gte("called_at", since)
      .order("called_at", { ascending: false })
      .limit(5000);
    dbError(rows.error);
    return NextResponse.json(
      aiUsage((rows.data ?? []) as AiCallRow[], new Date()),
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return failure(e);
  }
}
