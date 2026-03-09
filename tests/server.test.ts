import { afterAll, describe, expect, test } from "bun:test";
import fs from "fs";
import path from "path";
import { handleRequest, SERVER_PORT } from "../src/server";

describe("server", () => {
  test("SERVER_PORT is 4200", () => {
    expect(SERVER_PORT).toBe(4200);
  });

  test("handleRequest returns index.html for GET /", async () => {
    const req = new Request("http://localhost:4200/");
    const res = await handleRequest(req);
    expect(res.status).toBe(200);
    const contentType = res.headers.get("content-type");
    expect(contentType).toContain("text/html");
    const body = await res.text();
    expect(body).toContain("<!DOCTYPE html>");
  });

  test("handleRequest returns 404 for missing files", async () => {
    const req = new Request("http://localhost:4200/nonexistent-file-xyz.txt");
    const res = await handleRequest(req);
    expect(res.status).toBe(404);
  });

  test("handleRequest serves static files from public/", async () => {
    // Write a temporary test asset into src/public/
    const publicDir = path.join(import.meta.dir, "../src/public");
    const tmpFile = path.join(publicDir, "_test_asset.txt");
    fs.writeFileSync(tmpFile, "hello-static");
    try {
      const req = new Request("http://localhost:4200/_test_asset.txt");
      const res = await handleRequest(req);
      expect(res.status).toBe(200);
      const body = await res.text();
      expect(body).toBe("hello-static");
    } finally {
      fs.unlinkSync(tmpFile);
    }
  });

  test("handleRequest is safe against path traversal (URL normalises /../ to /)", async () => {
    // The URL spec normalises "/../package.json" → "/package.json".
    // That file doesn't exist in public/, so we get 404 — never 400.
    // The path-traversal guard in handleRequest provides defence-in-depth
    // for any edge case where the resolved path escapes PUBLIC_DIR.
    const req = new Request("http://localhost:4200/../package.json");
    const url = new URL(req.url);
    expect(url.pathname).toBe("/package.json"); // confirms normalisation
    const res = await handleRequest(req);
    // Safe: file is not served (404), attacker cannot read package.json
    expect(res.status).toBe(404);
  });
});

// Integration test: start real server, hit it over HTTP, stop it
describe("server integration", () => {
  let server: ReturnType<typeof Bun.serve>;

  test("real server responds with HTML on GET /", async () => {
    const { handleRequest: handler } = await import("../src/server");
    // Use port 0 so the OS picks an available port (avoids conflicts with other processes)
    server = Bun.serve({ port: 0, fetch: handler });
    const res = await fetch(`http://localhost:${server.port}/`);
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).toContain("<!DOCTYPE html>");
    server.stop();
  });
});
