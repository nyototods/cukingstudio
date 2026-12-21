// Turns the raw Figma exports into web-ready WebP files.
//   npm run images            everything
//   npm run images -- tonera  one project (or: posters, book)
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

sharp.cache(false);
const MAX_SLICE = 4000;
const RAW = { limitInputPixels: false };
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const web = (f) => path.join(root, "projectWebApp", f);

/** Resize to `maxWidth` (never up), then cut into slices no taller than 4000px. */
export async function processImage(input, outDir, name, opts = {}) {
  const { crop, cropTop = 0, maxWidth = 2400, background = "#ffffff", quality = 84 } = opts;
  await fs.mkdir(outDir, { recursive: true });
  const meta = await sharp(input, RAW).metadata();
  const area = crop ?? { left: 0, top: cropTop, width: meta.width, height: meta.height - cropTop };
  const width = Math.min(maxWidth, area.width);
  const { data, info } = await sharp(input, RAW)
    .extract(area)
    .resize({ width, height: Math.round((area.height * width) / area.width), fit: "fill" })
    .flatten({ background })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const raw = { width: info.width, height: info.height, channels: info.channels };
  const count = Math.ceil(info.height / MAX_SLICE);
  const jobs = Array.from({ length: count }, async (_, i) => {
    const top = i * MAX_SLICE;
    const height = Math.min(MAX_SLICE, info.height - top);
    const file = path.join(outDir, count === 1 ? `${name}.webp` : `${name}-${i + 1}.webp`);
    const slice = () =>
      sharp(data, { raw, ...RAW }).extract({ left: 0, top, width: info.width, height });
    await slice().webp({ quality }).toFile(file);
    if (info.width > 1200)
      await slice().resize({ width: 1200 }).webp({ quality }).toFile(file.replace(/\.webp$/, "@sm.webp"));
    return { file, width: info.width, height };
  });
  return Promise.all(jobs);
}

const lapak = (f, name) => ({ file: `lapakinstant/${f}.png`, name });

/** `page` is stitched top to bottom and becomes the long scrollable design. */
export const PROJECTS = {
  purwakala: {
    page: [{ file: "purwakala/board.png" }],
    // Cropped to the paper: no screen, no timestamp.
    gallery: [
      { file: "purwakala/sketch-front.png", name: "sketch-front", crop: { left: 0, top: 425, width: 1156, height: 820 } },
      { file: "purwakala/sketch-turnaround.png", name: "sketch-turnaround", crop: { left: 190, top: 670, width: 790, height: 560 } },
    ],
  },
  blockhub: { page: [{ file: "blockhub/desktop blockhub.png" }] },
  lapakinstan: {
    page: [{ file: "lapakinstant/web Lapakinstan home.png", crop: { left: 120, top: 0, width: 5760, height: 17556 } }],
    gallery: [
      lapak("wizard page 1", "wizard-1"),
      lapak("wizard page 2", "wizard-2"),
      lapak("wizard page 3", "wizard-3"),
      lapak("wizard page 4", "wizard-4"),
      lapak("wizard page 5", "wizard-5"),
      lapak("AI generating page", "generating"),
      lapak("payment", "payment"),
      lapak("payment success", "success"),
      lapak("dashboard", "dashboard"),
      lapak("products", "products"),
      lapak("cashinout", "cash"),
      lapak("brand kit", "brand-kit"),
      lapak("web lapakinstan login", "login"),
      lapak("error page", "404"),
    ],
  },
  tonera: {
    page: [{ file: "tonera/tonera full page.png", crop: { left: 194, top: 364, width: 5758, height: 28660 }, background: "#1e211f" }],
  },
  moda: {
    // Three overlapping screenshots of one page, joined where the sections repeat.
    page: [
      { file: "moda/moda 1.png", crop: { left: 0, top: 0, width: 3840, height: 2533 } },
      { file: "moda/moda 2.png", crop: { left: 0, top: 0, width: 3840, height: 2231 } },
      { file: "moda/moda 3.png", crop: { left: 0, top: 0, width: 3840, height: 3072 } },
    ],
  },
  sebyswap: {
    page: [{ file: "seby/seby 2.png" }],
    gallery: [{ file: "seby/seby 1.png", name: "swap" }],
  },
  financer: {
    page: [{ file: "financer/financer full page.png", crop: { left: 362, top: 434, width: 5756, height: 23380 }, background: "#1e1e1e" }],
  },
};

const POSTERS = [
  ["chitato-collage", "Constructivist x anti design chitato.png"],
  ["chitato-grid", "swiss chitato.png"],
  ["not-worth-it", "narkoba.png"],
  ["jalan-gombel", "typography jalan gombel.png"],
  ["ranggawarsita", "infografis museum.png"],
];

const publicSrc = (file) => "/" + path.relative(path.join(root, "public"), file).split(path.sep).join("/");
const toEntry = ({ file, width, height }) => ({ src: publicSrc(file), width, height });

async function mustExist(file, slug) {
  await fs.access(file).catch(() => {
    throw new Error(`${slug}: missing source image ${path.relative(root, file)}`);
  });
}

async function buildProject(slug) {
  const { page, gallery = [] } = PROJECTS[slug];
  const out = path.join(root, "public/work", slug);
  for (const p of [...page, ...gallery]) await mustExist(web(p.file), slug);
  await fs.rm(out, { recursive: true, force: true });

  const full = [];
  for (const [i, p] of page.entries())
    full.push(...(await processImage(web(p.file), out, page.length > 1 ? `page-${i + 1}` : "page", p)));

  const first = page[0];
  const meta = await sharp(web(first.file), RAW).metadata();
  const area = first.crop ?? { left: 0, top: 0, width: meta.width, height: meta.height };
  const crop = { ...area, height: Math.min(area.height, Math.round(area.width * 0.64)) };
  const [cover] = await processImage(web(first.file), out, "cover", { ...first, crop, maxWidth: 2400 });
  const shots = [];
  for (const g of gallery) shots.push(...(await processImage(web(g.file), out, g.name, { crop: g.crop, maxWidth: 1800 })));
  return { cover: toEntry(cover), full: full.map(toEntry), gallery: shots.map(toEntry) };
}

async function buildPosters() {
  const out = path.join(root, "public/work/posters");
  const list = [];
  for (const [name, file] of POSTERS) {
    const src = path.join(root, "projectPoster", file);
    await mustExist(src, "posters");
    list.push(toEntry((await processImage(src, out, name, { maxWidth: 1600 }))[0]));
  }
  return list;
}

async function buildBook() {
  const dir = path.join(root, "projectBook/dokumentasi nelayan");
  const out = path.join(root, "public/work/book");
  const pages = ["foto cover 1", ...Array.from({ length: 21 }, (_, i) => `foto ${i + 1}`), "foto cover 2"];
  const list = [];
  for (const [i, p] of pages.entries()) {
    const src = path.join(dir, `${p}.png`);
    await mustExist(src, "book");
    list.push(toEntry((await processImage(src, out, String(i).padStart(2, "0"), { maxWidth: 1100, quality: 80 }))[0]));
  }
  return list;
}

async function main(only) {
  const all = [...Object.keys(PROJECTS), "posters", "book"];
  const unknown = only.filter((k) => !all.includes(k));
  if (unknown.length) throw new Error(`Unknown target: ${unknown.join(", ")}. Use one of: ${all.join(", ")}`);
  for (const key of only.length ? only : all) {
    const entry = key === "posters" ? await buildPosters() : key === "book" ? await buildBook() : await buildProject(key);
    const file = path.join(root, "src/content/images", `${key}.json`);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, JSON.stringify(entry, null, 2) + "\n");
    console.log(`✓ ${key}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
