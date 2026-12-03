import { authorized, ApiError } from "@/lib/auth";
import { failure } from "@/lib/http";
import { QUOTES } from "@/lib/daily-quote";

/** Wikipedia article titles where the name alone is ambiguous. */
const TITLES: Record<string, string> = {
  Seneca: "Seneca the Younger",
  "Paul Graham": "Paul Graham (programmer)",
  "Bill Walsh": "Bill Walsh (American football coach)",
  RM: "RM (rapper)",
  Drake: "Drake (musician)",
  "The 14th Dalai Lama": "14th Dalai Lama",
  "Jesus of Nazareth": "Jesus",
  "King Solomon": "Solomon",
  "L. M. Montgomery": "Lucy Maud Montgomery",
  "Napoleon Bonaparte": "Napoleon",
  "Octavia E. Butler": "Octavia E. Butler",
};
const NAMES = new Set(QUOTES.map((q) => q.by));
const MONTH = 60 * 60 * 24 * 30;
const AGENT = "LifeOS/1.0 (personal dashboard; daily quote portraits)";

/**
 * The portrait for a quote's author: the lead image of their Wikipedia
 * article, passed through this site so the page's image policy stays
 * "self only". Only names from the quote list are looked up.
 */
export async function GET(request: Request) {
  try {
    await authorized();
    const name = new URL(request.url).searchParams.get("name") ?? "";
    if (!NAMES.has(name)) throw new ApiError(404, "Not found.");
    const title = (TITLES[name] ?? name).replaceAll(" ", "_");
    const summary = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
      {
        headers: { "User-Agent": AGENT, Accept: "application/json" },
        next: { revalidate: MONTH },
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!summary.ok) throw new ApiError(404, "No portrait.");
    const page = (await summary.json()) as {
      type?: string;
      thumbnail?: { source?: string };
    };
    const src = page.thumbnail?.source;
    if (page.type === "disambiguation" || !src)
      throw new ApiError(404, "No portrait.");
    const url = new URL(src);
    if (url.protocol !== "https:" || url.hostname !== "upload.wikimedia.org")
      throw new ApiError(404, "No portrait.");
    const image = await fetch(url, {
      headers: { "User-Agent": AGENT },
      next: { revalidate: MONTH },
      signal: AbortSignal.timeout(8000),
    });
    const type = image.headers.get("content-type") ?? "";
    if (!image.ok || !/^image\/(jpeg|png|webp|gif)$/.test(type))
      throw new ApiError(404, "No portrait.");
    const bytes = await image.arrayBuffer();
    if (bytes.byteLength > 2_000_000) throw new ApiError(404, "No portrait.");
    return new Response(bytes, {
      headers: {
        "Content-Type": type,
        "Cache-Control": `private, max-age=${MONTH}, immutable`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (e) {
    // Wikipedia unreachable: no portrait, the page shows initials instead.
    if (e instanceof TypeError || (e as Error)?.name === "TimeoutError")
      return new Response(null, {
        status: 404,
        headers: { "Cache-Control": "private, max-age=3600" },
      });
    return failure(e);
  }
}
