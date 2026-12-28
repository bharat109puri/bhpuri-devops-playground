import { createReadStream, existsSync } from "node:fs";
import http from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)), "public");
const types = { ".css": "text/css; charset=utf-8", ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8" };
export function createServer(catalogUrl = process.env.CATALOG_API_URL || "http://catalog-api") {
  return http.createServer((request, response) => {
    if (request.url === "/api" || request.url.startsWith("/api/") || request.url.startsWith("/api?")) {
      const target = new URL(request.url, catalogUrl);
      const upstream = http.request(target, { method: request.method, headers: { ...request.headers, host: target.host } }, (upstreamResponse) => {
        response.writeHead(upstreamResponse.statusCode, upstreamResponse.headers);
        upstreamResponse.pipe(response);
      });
      upstream.on("error", () => {
        if (!response.headersSent) response.writeHead(502, { "content-type": "application/json" });
        response.end(JSON.stringify({ error: "Catalog API is unavailable." }));
      });
      request.pipe(upstream);
      return;
    }
    if (request.url === "/healthz") return response.end(JSON.stringify({ status: "healthy" }));
    const file = normalize(join(root, request.url === "/" ? "index.html" : request.url.slice(1)));
    if (!file.startsWith(`${root}/`) || !existsSync(file)) return response.writeHead(404).end();
    response.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream" });
    createReadStream(file).pipe(response);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createServer().listen(process.env.PORT || 8080, "0.0.0.0");
}
