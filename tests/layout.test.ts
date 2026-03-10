import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { createServer } from "../src/index";

let server: ReturnType<typeof createServer>;
let baseUrl: string;

beforeAll(() => {
  server = createServer(0);
  baseUrl = `http://localhost:${server.port}`;
});

afterAll(() => {
  server.stop();
});

describe("layout", () => {
  test("index.html contains a 400x400 canvas", async () => {
    const res = await fetch(`${baseUrl}/`);
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).toContain("<canvas");
    expect(body).toContain('width="400"');
    expect(body).toContain('height="400"');
  });

  test("index.html has a score display", async () => {
    const res = await fetch(`${baseUrl}/`);
    const body = await res.text();
    expect(body).toContain('id="score-display"');
    expect(body).toContain("Score: 0");
  });

  test("index.html has a lives display", async () => {
    const res = await fetch(`${baseUrl}/`);
    const body = await res.text();
    expect(body).toContain('id="lives-display"');
    expect(body).toContain("Lives: 3");
  });

  test("style.css is served", async () => {
    const res = await fetch(`${baseUrl}/style.css`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/css");
  });

  test("style.css defines dark background", async () => {
    const res = await fetch(`${baseUrl}/style.css`);
    const body = await res.text();
    expect(body).toMatch(/background[^}]*#1a1a1a/);
  });

  test("style.css styles the canvas with border or background", async () => {
    const res = await fetch(`${baseUrl}/style.css`);
    const body = await res.text();
    expect(body).toContain("#game-canvas");
    expect(body).toMatch(/#game-canvas[^}]*(border|background)/);
  });
});
