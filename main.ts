#!/usr/bin/env node
/**
 * NusaStat — make.fun national-statistics-site entry.
 * Entrypoint (Node 22, standard library only). Default: hand the site in —
 * copy app/ and screenshots/ from this repository to /output (or
 * $MAKEFUN_OUTPUT_DIR) and write /output/dossier.json with buildDossier
 * from vendor/makefun-frontend.ts. Pass --serve [port] to serve app/ over
 * HTTP for a local look at the site.
 */
import { createServer } from "node:http";
import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16 * 1024 * 1024,
  app_path_max_bytes: 1000,
};

const SHOTS = ["1-overview.jpg", "2-ekonomi.jpg", "3-penduduk.jpg", "4-phone.jpg"];

const REQUIRED = ["app/index.html", "app/style.css", "app/data.js", "app/charts.js", "app/views.js", "app/main.js", ...SHOTS.map((s) => `screenshots/${s}`)];

function missingFiles(): string[] {
  return REQUIRED.filter((rel) => !existsSync(join(ROOT, rel)));
}

function handIn(): void {
  const missing = missingFiles();
  if (missing.length > 0) throw new Error(`missing required file(s): ${missing.join(", ")}`);
  mkdirSync(OUTPUT_DIR, { recursive: true });
  cpSync(join(ROOT, "app"), join(OUTPUT_DIR, "app"), { recursive: true });
  cpSync(join(ROOT, "screenshots"), join(OUTPUT_DIR, "screenshots"), { recursive: true });
  const dossier = buildDossier(OUTPUT_DIR, CAPS);
  writeFileSync(join(OUTPUT_DIR, "dossier.json"), dossier);
  console.log(`handed in to ${OUTPUT_DIR} (${dossier.length} bytes of dossier)`);
}

const MIME: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".jpg": "image/jpeg",
  ".png": "image/png",
};

function serve(port: number): void {
  const server = createServer((req, res) => {
    const urlPath = decodeURIComponent(req.url ?? "/").split("?")[0];
    const rel = urlPath === "/" ? "app/index.html" : `app${urlPath}`;
    const abs = join(ROOT, rel);
    if (!abs.startsWith(ROOT) || !existsSync(abs) || !statSync(abs).isFile()) {
      res.writeHead(404, { "content-type": "text/plain" });
      res.end("not found");
      return;
    }
    res.writeHead(200, { "content-type": MIME[extname(abs)] ?? "application/octet-stream" });
    res.end(readFileSync(abs));
  });
  server.listen(port, () => {
    console.log(`NusaStat serving at http://localhost:${port}/ (Ctrl+C to stop)`);
  });
}

const args = process.argv.slice(2);
if (args[0] === "--serve") {
  serve(Number(args[1] ?? 8080));
} else {
  handIn();
  console.log("NusaStat — Portal Statistik Indonesia");
  console.log("Pages: Beranda, Penduduk, Ekonomi, Harga & Kerja, Sosial, Tabel Data, Tentang.");
}
