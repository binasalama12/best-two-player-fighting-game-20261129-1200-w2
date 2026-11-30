// Tiny static server for local play-testing of Ember Clash.
// Serves only files that live under game/ and refuses escapes.
import { readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const baseDir = join(dirname(fileURLToPath(import.meta.url)), "game");

let port = 8080;
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--port" && args[i + 1]) port = Number(args[i + 1]) || 8080;
}

const mimeByExt: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".txt": "text/plain; charset=utf-8",
};

function resolveInside(urlPath: string): string | null {
  const clean = normalize(decodeURIComponent(urlPath)).replace(/^[/\\]+/, "");
  const full = join(baseDir, clean === "" ? "index.html" : clean);
  if (full !== baseDir && !full.startsWith(baseDir + "/")) return null;
  return full;
}

const server = createServer((req, res) => {
  const raw = (req.url ?? "/").split("?")[0];
  const wanted = raw === "/" ? "/index.html" : raw;
  const full = resolveInside(wanted);
  if (full === null) {
    res.writeHead(403, { "content-type": "text/plain" });
    res.end("forbidden");
    return;
  }
  try {
    if (!statSync(full).isFile()) throw new Error("not a file");
    const body = readFileSync(full);
    const type = mimeByExt[extname(full).toLowerCase()] ?? "application/octet-stream";
    res.writeHead(200, { "content-type": type });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
  }
});

server.listen(port, () => {
  console.log(`Ember Clash at http://localhost:${port}`);
});
