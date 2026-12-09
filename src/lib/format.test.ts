import { describe, expect, it } from "vitest";
import {
  bodyToPlainText,
  escapeXml,
  firstParagraph,
  formatDate,
  formatShortDate,
  isoDate,
  readingTimeFromText,
  stripTags,
  truncate,
} from "@/lib/format";

describe("dates", () => {
  it("formats UTC dates consistently", () => {
    expect(formatDate("2026-12-08T09:00:00.000Z")).toBe("8 December 2026");
    expect(formatShortDate("2026-12-08T09:00:00.000Z")).toBe("8 Dec 2026");
    expect(isoDate("2026-12-08T09:00:00.000Z")).toBe("2026-12-08");
  });

  it("returns empty string for invalid input", () => {
    expect(formatDate("not-a-date")).toBe("");
    expect(formatShortDate("")).toBe("");
  });
});

describe("reading time", () => {
  it("is at least one minute", () => {
    expect(readingTimeFromText("")).toBe(1);
    expect(readingTimeFromText("one two three")).toBe(1);
  });

  it("approximates 220 words per minute", () => {
    const words = Array.from({ length: 660 }, () => "word").join(" ");
    expect(readingTimeFromText(words)).toBe(3);
  });
});

describe("text helpers", () => {
  it("extracts plain text from structured bodies", () => {
    const body = [
      { type: "paragraph", text: "Hello world." },
      { type: "heading", level: 2, text: "Section" },
      { type: "list", ordered: false, items: ["a", "b"] },
      { type: "quote", text: "Quoted." },
      { type: "image", src: "/x.jpg", alt: "ignored", width: 1, height: 1 },
    ];
    expect(bodyToPlainText(body)).toBe("Hello world. Section a b Quoted.");
    expect(firstParagraph(body)).toBe("Hello world.");
  });

  it("escapes XML metacharacters", () => {
    expect(escapeXml(`<&">'`)).toBe("&lt;&amp;&quot;&gt;&apos;");
  });

  it("strips tags and truncates on word boundaries", () => {
    expect(stripTags("<p>Hello <b>there</b></p>")).toBe("Hello there");
    expect(truncate("alpha beta gamma delta", 12)).toBe("alpha beta…");
    expect(truncate("short", 50)).toBe("short");
  });
});
