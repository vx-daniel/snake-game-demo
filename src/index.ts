export function createServer(port: number) {
  return Bun.serve({
    port,
    async fetch(req) {
      const url = new URL(req.url);
      const pathname = url.pathname === "/" ? "/index.html" : url.pathname;
      const filePath = `${import.meta.dir}/public${pathname}`;
      const file = Bun.file(filePath);
      if (await file.exists()) {
        return new Response(file);
      }
      return new Response("Not Found", { status: 404 });
    },
  });
}

if (import.meta.main) {
  await Bun.build({
    entrypoints: ["src/main.ts"],
    outdir: "./src/public",
    naming: "bundle.[ext]",
    target: "browser",
  });
  const server = createServer(4200);
  console.log(`Server running at http://localhost:${server.port}`);
}
