import path from "path";

export const SERVER_PORT = 4200;
export const PUBLIC_DIR = path.join(import.meta.dir, "public");

export async function handleRequest(req: Request): Promise<Response> {
  const url = new URL(req.url);
  let pathname = url.pathname;

  // Rewrite root to index.html
  if (pathname === "/") {
    pathname = "/index.html";
  }

  // Resolve to an absolute path inside PUBLIC_DIR
  const resolved = path.resolve(path.join(PUBLIC_DIR, pathname));

  // Guard against path traversal
  if (!resolved.startsWith(PUBLIC_DIR + path.sep) && resolved !== PUBLIC_DIR) {
    return new Response("Bad Request", { status: 400 });
  }

  const file = Bun.file(resolved);
  if (!(await file.exists())) {
    return new Response("Not Found", { status: 404 });
  }

  return new Response(file);
}
