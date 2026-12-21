// Local preview server that mimics Netlify's _redirects.
// Run:  node tools/serve.mjs   then open http://localhost:4321
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
const PORT = Number(process.env.PORT) || 4321;
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon", ".json": "application/json" };

const rules = (await readFile(join(ROOT, "_redirects"), "utf8"))
  .split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"))
  .map((l) => l.split(/\s+/)).map(([from, to, status]) => ({ from, to, status: Number(status) || 200 }));

const matches = (from, path) => (from.endsWith("/*") ? path.startsWith(from.slice(0, -1)) : path === from || path === from + "/");

// Mimics Cloudflare: the first matching _redirects rule wins, then "/page" → "page.html"
function rewrite(path) {
  const rule = rules.find((r) => matches(r.from, path));
  if (rule && rule.status === 200) path = rule.to;
  if (path === "/") return "/index.html";
  return extname(path) ? path : path.replace(/\/$/, "") + ".html";
}

createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const redirect = rules.find((r) => matches(r.from, url.pathname));
  if (redirect && (redirect.status === 301 || redirect.status === 302)) { res.writeHead(redirect.status, { Location: redirect.to }); return res.end(); }
  const target = normalize(join(ROOT, decodeURIComponent(rewrite(url.pathname)))).replace(/[\\/]+$/, "");
  try {
    if (!target.startsWith(ROOT)) throw new Error("outside");
    const s = await stat(target);
    if (!s.isFile()) throw new Error("not file");
    res.writeHead(200, { "Content-Type": TYPES[extname(target)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(await readFile(target));
  } catch {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end(await readFile(join(ROOT, "404.html")));
  }
}).listen(PORT, () => console.log(`Silya preview: http://localhost:${PORT}`));
