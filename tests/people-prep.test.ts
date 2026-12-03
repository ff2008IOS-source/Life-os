import { describe, expect, it } from "vitest";
import {
  chatRequest,
  linkedInSearch,
  parseChat,
  parseResearch,
  researchCard,
  researchRequest,
  withWebNotes,
} from "@/lib/assistant/people-prep";

const owner = { goals: ["Play pro"], career: [], skills: [], targets: [] };
const reply = (text: string, grounding?: unknown) => ({
  candidates: [
    {
      finishReason: "STOP",
      content: { parts: [{ text }] },
      groundingMetadata: grounding,
    },
  ],
});

describe("people prep", () => {
  it("asks Gemini to search the web, without forcing JSON mode", () => {
    const r = researchRequest(
      { name: "Ada Example", organization: "Acme" },
      owner,
    );
    expect(r.tools).toEqual([{ google_search: {} }]);
    expect(JSON.stringify(r)).toContain("Ada Example");
    expect(
      (r.generationConfig as Record<string, unknown>).responseMimeType,
    ).toBeUndefined();
  });
  it("reads research with its web sources", () => {
    const out = parseResearch(
      reply(
        '```json\n{"identity":"likely","identity_note":"Matched by company","summary":"Analyst at Acme.","background":["Analyst at Acme"],"talking_points":["Acme data team"]}\n```',
        {
          groundingChunks: [
            { web: { uri: "https://example.com/a", title: "linkedin.com" } },
            { web: { uri: "https://example.com/a", title: "dup" } },
            { web: { uri: "javascript:alert(1)", title: "bad" } },
          ],
          webSearchQueries: ["Ada Example Acme"],
        },
      ),
    )!;
    expect(out.research.identity).toBe("likely");
    expect(out.sources).toEqual([
      { uri: "https://example.com/a", title: "linkedin.com" },
    ]);
  });
  it("shows nothing as found when no search result backs it", () => {
    const out = parseResearch(
      reply(
        '{"identity":"confident","summary":"Made up","background":["CEO of Something"]}',
      ),
    )!;
    expect(out.research.identity).toBe("not_found");
    expect(out.research.background).toEqual([]);
  });
  it("rejects unreadable or incomplete answers", () => {
    expect(parseResearch(reply("no json here"))).toBeNull();
    expect(
      parseResearch({ candidates: [{ finishReason: "MAX_TOKENS" }] }),
    ).toBeNull();
  });
  it("reads chat replies and drops a malformed follow-up date", () => {
    const c = parseChat(
      reply(
        '{"reply":"Nice.","question":"Where did you meet?","fields":{"role":"Coach","next_follow_up_date":"next week","add_notes":["Likes analytics"]}}',
      ),
    )!;
    expect(c.fields.role).toBe("Coach");
    expect(c.fields.next_follow_up_date).toBeUndefined();
    expect(c.fields.add_notes).toEqual(["Likes analytics"]);
  });
  it("keeps the chat request bounded", () => {
    const turns = Array.from({ length: 40 }, (_, i) => ({
      role: (i % 2 ? "model" : "user") as "user" | "model",
      text: "x".repeat(9000),
    }));
    const r = chatRequest(
      { name: "A" },
      owner,
      null,
      turns,
      "hi",
      "2026-12-03",
    );
    expect(r.contents.length).toBe(25);
    expect(r.contents[0].parts[0].text.length).toBe(4000);
  });
  it("links a LinkedIn people search, not a guessed profile", () => {
    expect(linkedInSearch({ name: "Ada Example", organization: "Acme" })).toBe(
      "https://www.linkedin.com/search/results/people/?keywords=Ada%20Example%20Acme",
    );
  });
  it("reads the card fields the web found, and drops them without sources", () => {
    const body =
      '{"identity":"confident","summary":"Coach at Acme.","background":["Coach at Acme since 2020"],"card":{"organization":"Acme FC","role":"Head Coach"}}';
    const found = parseResearch(
      reply(body, {
        groundingChunks: [
          { web: { uri: "https://example.com/p", title: "x" } },
        ],
      }),
    )!;
    expect(researchCard(found.research)).toEqual({
      organization: "Acme FC",
      role: "Head Coach",
      notes: ["Coach at Acme.", "Coach at Acme since 2020"],
    });
    expect(parseResearch(reply(body))!.research.card).toEqual({});
  });
  it("replaces the web block in notes instead of piling it up", () => {
    const once = withWebNotes("Met at the career fair\n• Likes data", [
      "Coach at Acme.",
    ]);
    expect(once).toBe(
      "From the web:\n◦ Coach at Acme.\n\nMet at the career fair\n• Likes data",
    );
    const twice = withWebNotes(once + "\n• Follow up Friday", [
      "Head Coach at Acme FC.",
    ]);
    expect(twice).toBe(
      "From the web:\n◦ Head Coach at Acme FC.\n\nMet at the career fair\n• Likes data\n• Follow up Friday",
    );
  });
});
