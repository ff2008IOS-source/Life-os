import { formatInTimeZone } from "date-fns-tz";
import type { AiFeature, AiProvider } from "./usage-log";

export const FEATURE_LABEL: Record<AiFeature, string> = {
  weekly_review: "Weekly review",
  ask: "Ask Life OS",
  people_research: "Prepare to meet: web research",
  people_chat: "Prepare to meet: chat",
  study_topics: "Study topics from course files",
  mark_reader: "Reading a mark from a screenshot",
};
export const PROVIDER: Record<
  AiProvider,
  { name: string; host: string; note: string }
> = {
  gemini: {
    name: "Google Gemini",
    host: "generativelanguage.googleapis.com",
    note: "Free tier: Google may use these requests to improve its products.",
  },
  groq: {
    name: "Groq",
    host: "api.groq.com",
    note: "Free tier running open models.",
  },
};

export type AiCallRow = {
  called_at: string;
  feature: AiFeature;
  provider: AiProvider;
  ok: boolean;
};
export type AiUsage = {
  today: number;
  days: { day: string; gemini: number; groq: number }[];
  features: {
    feature: AiFeature;
    provider: AiProvider;
    today: number;
    total: number;
    failed: number;
  }[];
};

/** Requests per Vancouver day (oldest first) and per feature. */
export function aiUsage(
  rows: AiCallRow[],
  now: Date,
  days = 14,
  zone = "America/Vancouver",
): AiUsage {
  const dayOf = (d: Date | string) => formatInTimeZone(d, zone, "yyyy-MM-dd");
  const today = dayOf(now);
  const list = Array.from({ length: days }, (_, i) => ({
    day: dayOf(new Date(now.getTime() - (days - 1 - i) * 86_400_000)),
    gemini: 0,
    groq: 0,
  }));
  const byDay = new Map(list.map((d) => [d.day, d]));
  const features = new Map<string, AiUsage["features"][number]>();
  let todayCount = 0;
  for (const r of rows) {
    const d = dayOf(r.called_at);
    const slot = byDay.get(d);
    if (!slot) continue;
    slot[r.provider]++;
    if (d === today) todayCount++;
    const key = `${r.feature}:${r.provider}`;
    const f = features.get(key) ?? {
      feature: r.feature,
      provider: r.provider,
      today: 0,
      total: 0,
      failed: 0,
    };
    f.total++;
    if (d === today) f.today++;
    if (!r.ok) f.failed++;
    features.set(key, f);
  }
  return {
    today: todayCount,
    days: list,
    features: [...features.values()].sort((a, b) => b.total - a.total),
  };
}
