import { handleRequest, SERVER_PORT } from "./server";

const server = Bun.serve({
  port: SERVER_PORT,
  fetch: handleRequest,
});

console.log(`Server running on http://localhost:${server.port}`);
