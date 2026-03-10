import { describe, test, expect, beforeAll, afterAll } from "bun:test";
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

describe("createServer", () => {
  test("starts and returns a port", () => {
    expect(typeof server.port).toBe("number");
    expect(server.port).toBeGreaterThan(0);
  });

  test("GET / returns index.html with 200", async () => {
    const res = await fetch(`${baseUrl}/`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    const body = await res.text();
    expect(body).toContain("<title>Snake Game</title>");
  });

  test("GET /index.html returns 200 with HTML content", async () => {
    const res = await fetch(`${baseUrl}/index.html`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    const body = await res.text();
    expect(body).toContain("<title>Snake Game</title>");
  });

  test("GET /nonexistent returns 404", async () => {
    const res = await fetch(`${baseUrl}/no-such-file`);
    expect(res.status).toBe(404);
  });
});
