import { beforeAll, describe, expect, test } from "bun:test";
import { existsSync } from "fs";

describe("layout", () => {
  let html: string;
  let css: string;

  beforeAll(async () => {
    html = await Bun.file("src/public/index.html").text();
    css = await Bun.file("src/public/style.css").text();
  });

  test("canvas is 400x400", () => {
    expect(html).toContain("<canvas");
    expect(html).toContain('width="400"');
    expect(html).toContain('height="400"');
  });

  test("score display exists with default value", () => {
    expect(html).toContain('id="score-display"');
    expect(html).toContain("Score: 0");
  });

  test("lives display exists with 3 lives", () => {
    expect(html).toContain('id="lives-display"');
    // Three heart characters (♥♥♥)
    expect(html).toContain("♥♥♥");
  });

  test("HTML links to style.css", () => {
    expect(html).toContain("<link");
    expect(html).toContain("style.css");
  });

  test("CSS has dark background on body", () => {
    // Should have a dark background color on the body
    expect(css).toMatch(/body\s*\{[^}]*background/);
    // Dark color (starts with #0 or similar dark values)
    expect(css).toMatch(/#0[0-9a-f]{5}/i);
  });

  test("CSS centers content with flexbox", () => {
    expect(css).toContain("display: flex");
    expect(css).toContain("justify-content: center");
    expect(css).toContain("align-items: center");
  });

  test("CSS gives canvas a visible border", () => {
    // Canvas or #game should have a border property
    expect(css).toMatch(/(canvas|#game)\s*\{[^}]*border\s*:/s);
  });
});
