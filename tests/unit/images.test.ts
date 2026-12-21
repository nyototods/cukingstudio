import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { processImage } from "../../scripts/images.mjs";

let dir: string;
const make = async (width: number, height: number) => {
  const file = path.join(dir, `${width}x${height}.png`);
  await sharp({ create: { width, height, channels: 3, background: "#456" } }).png().toFile(file);
  return file;
};
beforeAll(async () => void (dir = await fs.mkdtemp(path.join(os.tmpdir(), "img-"))));
afterAll(() => fs.rm(dir, { recursive: true, force: true }));

test("slices tall pages without losing rows", async () => {
  const out = await processImage(await make(2880, 20000), dir, "full");
  expect(out.every((i) => i.width === 2400 && i.height <= 4000)).toBe(true);
  expect(out.reduce((n, i) => n + i.height, 0)).toBe(16667);
  const last = await sharp(out.at(-1)!.file).metadata();
  expect(last.height).toBe(out.at(-1)!.height);
}, 30_000);
test("never upscales", async () =>
  expect((await processImage(await make(800, 600), dir, "a"))[0]).toMatchObject({ width: 800, height: 600 }));
test("crops the top", async () =>
  expect((await processImage(await make(2880, 1800), dir, "b", { cropTop: 176 }))[0].height).toBe(1353));
