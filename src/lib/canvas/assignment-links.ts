import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { dbError } from "@/lib/http";
import { canvasAssignmentUrl } from "@/lib/canvas-link";

/**
 * Adds the Canvas page of each assessment synced from Canvas (`canvas_url`),
 * so clicking it can open the Canvas app. Syllabus-only records get none.
 */
export async function withCanvasUrls<T extends { id: string }>(
  db: SupabaseClient,
  userId: string,
  rows: T[],
): Promise<(T & { canvas_url?: string })[]> {
  if (!rows.length) return rows;
  const [maps, records] = await Promise.all([
    db
      .from("canvas_mappings")
      .select("canvas_id,local_id")
      .eq("user_id", userId)
      .eq("resource_type", "assignment")
      .is("conflict", null)
      .limit(5000),
    db
      .from("canvas_records")
      .select("canvas_id,url:payload->>html_url")
      .eq("user_id", userId)
      .eq("resource_type", "assignment")
      .limit(5000),
  ]);
  dbError(maps.error);
  dbError(records.error);
  const urlById = new Map<string, string>();
  for (const r of (records.data ?? []) as {
    canvas_id: unknown;
    url?: unknown;
    payload?: { html_url?: unknown };
  }[]) {
    const url = canvasAssignmentUrl(r.url ?? r.payload?.html_url);
    if (url) urlById.set(String(r.canvas_id), url);
  }
  const byLocal = new Map<string, string>();
  for (const m of (maps.data ?? []) as {
    canvas_id: unknown;
    local_id: unknown;
  }[]) {
    const url = urlById.get(String(m.canvas_id));
    if (url && m.local_id) byLocal.set(String(m.local_id), url);
  }
  return rows.map((r) =>
    byLocal.has(r.id) ? { ...r, canvas_url: byLocal.get(r.id)! } : r,
  );
}
