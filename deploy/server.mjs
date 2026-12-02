import http from "node:http";
import fs from "node:fs";
import path from "node:path";
// Load .env (if present) before the app starts. Real environment variables win.
if (fs.existsSync(".env") && typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile(".env");
  } catch (err) {
    console.warn("Could not read .env:", err);
  }
}

const { default: serverEntry } = await import("../dist/server/server.js");

const PORT = Number(process.env.PORT || 3000);
const CLIENT_DIR = path.resolve(process.cwd(), "dist", "client");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
};

const server = http.createServer(async (req, res) => {
  try {
    const urlPath = (req.url || "/").split("?")[0];
    if (urlPath && urlPath !== "/") {
      const candidate = path.normalize(path.join(CLIENT_DIR, urlPath));
      if (
        candidate.startsWith(CLIENT_DIR) &&
        fs.existsSync(candidate) &&
        fs.statSync(candidate).isFile()
      ) {
        const ext = path.extname(candidate).toLowerCase();
        res.writeHead(200, { "content-type": MIME_TYPES[ext] || "application/octet-stream" });
        fs.createReadStream(candidate).pipe(res);
        return;
      }
    }

    const protocol = req.headers["x-forwarded-proto"] || "http";
    const host = req.headers.host || `localhost:${PORT}`;
    const fullUrl = `${protocol}://${host}${req.url || "/"}`;

    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body =
      chunks.length > 0 && req.method !== "GET" && req.method !== "HEAD"
        ? Buffer.concat(chunks)
        : undefined;

    const webRequest = new Request(fullUrl, {
      method: req.method || "GET",
      headers: req.headers,
      body,
    });

    const webResponse = await serverEntry.fetch(webRequest, {}, {});
    const headers = {};
    webResponse.headers.forEach((value, key) => {
      headers[key] = value;
    });
    res.writeHead(webResponse.status, headers);
    const arrayBuffer = await webResponse.arrayBuffer();
    res.end(Buffer.from(arrayBuffer));
  } catch (err) {
    console.error(err);
    res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    res.end("Internal Server Error");
  }
});

server.listen(PORT, () => {
  console.log(`THE CANDLE JAR production server running on http://localhost:${PORT}`);
});
