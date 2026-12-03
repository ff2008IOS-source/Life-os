import { authorized, ApiError } from "@/lib/auth";
import { failure } from "@/lib/http";
import { PORTRAITS } from "@/lib/quote-portraits";

const MONTH = 60 * 60 * 24 * 30;
const AGENT =
  "LifeOS/1.0 (https://lifeos-beta-ivory.vercel.app; daily quote portraits)";

/**
 * The portrait for a quote's author, from Wikimedia Commons, passed through
 * this site so the page's image policy stays "self only". Only the checked
 * images in PORTRAITS are served.
 */
export async function GET(request: Request) {
  try {
    await authorized();
    const name = new URL(request.url).searchParams.get("name") ?? "";
    const entry = Object.hasOwn(PORTRAITS, name) ? PORTRAITS[name] : null;
    if (!entry) throw new ApiError(404, "Not found.");
    const get = (host: string) =>
      fetch(`https://${host}/${entry[0]}`, {
        headers: { "User-Agent": AGENT },
        next: { revalidate: MONTH },
        signal: AbortSignal.timeout(8000),
        redirect: "error",
      });
    // Two Wikimedia image hosts serve the same files; try the other if one
    // is busy.
    let image = await get("thumb.wikimedia.org");
    if (!image.ok) image = await get("upload.wikimedia.org");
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
    // Wikimedia unreachable: the page shows initials instead.
    if (e instanceof TypeError || (e as Error)?.name === "TimeoutError")
      return new Response(null, {
        status: 404,
        headers: { "Cache-Control": "private, max-age=600" },
      });
    return failure(e);
  }
}
