import "server-only";
import { serverAdmin } from "../supabase/admin";

export type AiFeature =
  | "weekly_review"
  | "ask"
  | "people_research"
  | "people_chat"
  | "study_topics"
  | "mark_reader";
export type AiProvider = "gemini" | "groq";

/**
 * Runs one AI request and records that it happened (feature, service,
 * whether it worked; never the text). Logging never blocks or breaks the
 * request itself.
 */
export async function loggedAi<T>(
  userId: string,
  feature: AiFeature,
  provider: AiProvider,
  run: () => Promise<T>,
): Promise<T> {
  let ok = false;
  try {
    const out = await run();
    ok = true;
    return out;
  } finally {
    try {
      await serverAdmin()
        .from("ai_calls")
        .insert({ user_id: userId, feature, provider, ok });
    } catch {
      // The count is a convenience; the answer still goes back.
    }
  }
}
