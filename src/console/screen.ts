import { SCREEN } from "./parts";
import type { ConsoleState, Mood } from "./state";

const W = SCREEN.w * 4;
const H = SCREEN.h * 4;
const PX = 8; // one "console pixel"
const COLS = W / PX;
const ROWS = Math.floor(H / PX);

const DARK = "#1d1513";
const LIGHT = "#f8f4e9";
const PEACH = "#fdc186";

export type ScreenFrame = {
  state: Pick<ConsoleState, "mood" | "view" | "projectIndex">;
  gazeX: number;
  gazeY: number;
  time: number;
  cover: HTMLImageElement | null;
  title: string;
  count: number;
  /** Zooming in: show only the design, no console chrome. */
  bare: boolean;
};

/** Draws CUKING-01's screen: a chunky pixel face, or the current project. */
export function createScreen(pixelFont: string) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const dot = (x: number, y: number, w = 1, h = 1) =>
    ctx.fillRect(Math.round(x) * PX, Math.round(y) * PX, w * PX, h * PX);

  function eye(cx: number, cy: number, w: number, h: number, mood: Mood, slant: number, blink: boolean) {
    const l = Math.round(cx - w / 2);
    if (mood === "asleep" || blink) {
      dot(l - 1, cy + h / 2 - 6, w + 2, 3);
      return;
    }
    if (mood === "happy") {
      for (let i = 0; i <= w + 3; i++) {
        const u = i / (w + 3);
        dot(l - 2 + i, cy + 6 - Math.sin(u * Math.PI) * 13, 2, 5);
      }
      return;
    }
    const top = cy - h / 2 + (mood === "annoyed" ? h * 0.5 : 0);
    for (let i = 0; i < w; i++) {
      // Lids slope towards the nose, like the logo.
      const u = i / (w - 1);
      const lid = (slant > 0 ? u : 1 - u) * (mood === "annoyed" ? 9 : 6);
      const round = i === 0 || i === w - 1 ? 3 : i === 1 || i === w - 2 ? 1 : 0;
      const y0 = Math.round(top + lid);
      dot(l + i, y0, 1, Math.round(cy + h / 2) - round - y0);
    }
    for (let i = -4; i < w + 2; i++) {
      const u = (i + 4) / (w + 5);
      dot(l + i, top - 5 + (slant > 0 ? u : 1 - u) * (mood === "annoyed" ? 11 : 7), 1, 3);
    }
  }

  function face({ state, gazeX, gazeY, time }: ScreenFrame) {
    ctx.fillStyle = DARK;
    ctx.fillRect(0, 0, W, H);
    const { mood } = state;
    const still = mood === "asleep";
    const gx = still ? 0 : gazeX * 11;
    const gy = still ? 2 + Math.sin(time * 1.6) * 1.2 : gazeY * 7;
    const blink = mood === "grumpy" && time % 4.3 < 0.13;
    const cx = COLS / 2 + gx;
    const cy = ROWS / 2 + gy;

    ctx.fillStyle = LIGHT;
    eye(cx - 27, cy - 3, 15, 42, mood, 1, blink);
    eye(cx + 20, cy + 3, 17, 40, mood, -1, blink);
    // Cheek whiskers
    dot(cx + 41, cy + 13, 15, 4);
    for (let i = 0; i < 13; i++) dot(cx + 40 + i, cy + 22 + i * 0.5, 1, 4);
    for (let i = 0; i < 9; i++) dot(cx - 53 + i, cy + 18 - i * 0.4, 1, 3);

    if (mood === "annoyed") {
      ctx.fillStyle = PEACH;
      const [vx, vy] = [COLS - 20, 9];
      for (const [x, y, w, h] of [[0, 4, 4, 2], [4, 0, 2, 4], [8, 4, 4, 2], [6, 8, 2, 4]]) dot(vx + x, vy + y, w, h);
    }
    if (still) {
      ctx.fillStyle = PEACH;
      for (const [i, s] of [5, 7, 9].entries()) {
        const t = (time * 0.5 + i / 3) % 1;
        ctx.globalAlpha = Math.sin(t * Math.PI);
        const [x, y] = [cx + 30 + i * 11, cy - 20 - t * 10 - i * 3];
        dot(x, y, s, 1);
        dot(x, y + s - 1, s, 1);
        for (let k = 1; k < s - 1; k++) dot(x + s - 1 - k, y + k);
      }
      ctx.globalAlpha = 1;
    }
    scanlines(0.22);
  }

  function scanlines(alpha: number) {
    ctx.fillStyle = `rgba(0,0,0,${alpha})`;
    for (let y = 0; y < H; y += PX) ctx.fillRect(0, y + PX - 2, W, 2);
  }

  function project({ cover, title, state, count, bare }: ScreenFrame) {
    ctx.fillStyle = DARK;
    ctx.fillRect(0, 0, W, H);
    if (cover?.complete && cover.naturalWidth) {
      const scale = Math.max(W / cover.naturalWidth, H / cover.naturalHeight);
      const [w, h] = [cover.naturalWidth * scale, cover.naturalHeight * scale];
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(cover, (W - w) / 2, (H - h) / 2, w, h);
    }
    if (bare) return;
    scanlines(0.1);
    ctx.fillStyle = DARK;
    ctx.fillRect(0, H - 104, W, 104);
    ctx.fillStyle = LIGHT;
    ctx.font = `400 84px ${pixelFont}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText(title, 40, H - 54);
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = i === state.projectIndex ? PEACH : "#6b5752";
      ctx.fillRect(W - 40 - (count - i) * 34, H - 64, 24, 24);
    }
  }

  return {
    canvas,
    draw(frame: ScreenFrame) {
      if (frame.bare || frame.state.view === "project") project(frame);
      else face(frame);
    },
  };
}

/** Small printed labels: cartridge stickers and the plate on the back. */
export function createLabel(w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext("2d")!);
  return canvas;
}
