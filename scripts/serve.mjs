// Serves the built site in out/ the way Netlify does: /page goes to /page/, unknown paths get 404.html.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../out", import.meta.url));
const port = Number(process.argv[2] ?? 3000);
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2",
};
const isFile = (f) => existsSync(f) && statSync(f).isFile();

if (!isFile(join(root, "index.html"))) {
  console.error("Nothing to serve yet. Run `npm run build` first.");
  process.exit(1);
}

createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  let path;
  try {
    path = normalize(decodeURIComponent(url.pathname));
  } catch {
    return res.writeHead(400).end();
  }
  let file = join(root, path);
  if (!isFile(file) && isFile(join(file, "index.html"))) {
    if (!path.endsWith("/")) return res.writeHead(301, { location: `${path}/${url.search}` }).end();
    file = join(file, "index.html");
  }
  const found = isFile(file);
  if (!found) file = join(root, "404.html");
  res.writeHead(found ? 200 : 404, { "content-type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`Serving out/ on http://localhost:${port}`));
