import { describe, expect, it } from "vitest";
import {
  canvasAppUrl,
  canvasAssignmentUrl,
  hasCanvasApp,
} from "@/lib/canvas-link";

describe("Canvas app links", () => {
  it("turns a Canvas assignment page into the Canvas Student app address", () => {
    expect(
      canvasAppUrl("https://canvas.sfu.ca/courses/12345/assignments/678"),
    ).toBe("canvas-courses://canvas.sfu.ca/courses/12345/assignments/678");
  });
  it("only accepts real SFU Canvas assignment pages", () => {
    expect(
      canvasAssignmentUrl(
        "https://canvas.sfu.ca/courses/1/assignments/2?module_item_id=3",
      ),
    ).toBe("https://canvas.sfu.ca/courses/1/assignments/2");
    expect(
      canvasAssignmentUrl("https://evil.example/courses/1/assignments/2"),
    ).toBeNull();
    expect(canvasAssignmentUrl("javascript:alert(1)")).toBeNull();
    expect(canvasAssignmentUrl(null)).toBeNull();
    expect(canvasAppUrl("https://example.com/courses/1")).toBeNull();
  });
  it("tries the app on phones and tablets, the website on computers", () => {
    const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)";
    const ipad = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605";
    const android = "Mozilla/5.0 (Linux; Android 15; Pixel 9)";
    const windows = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140";
    expect(hasCanvasApp({ userAgent: iphone })).toBe(true);
    expect(hasCanvasApp({ userAgent: ipad, maxTouchPoints: 5 })).toBe(true);
    expect(hasCanvasApp({ userAgent: ipad, maxTouchPoints: 0 })).toBe(false);
    expect(hasCanvasApp({ userAgent: android })).toBe(true);
    expect(hasCanvasApp({ userAgent: windows })).toBe(false);
  });
});
