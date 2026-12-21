import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";

// Outlines lifted from public/brand/cuking.svg. The whiskers and tail are cut
// out of the body so they can move on their own.
const BODY =
  "M83.9916 444.917C71.9778 433.715 65.6228 426.828 54.6563 413.953L46.5077 399.285C42.3884 391.353 40.4154 386.669 38.359 377.284L33.4698 360.171C31.1262 321.327 31.0253 304.76 34.2847 266.462C55.8556 239.362 68.7433 224.517 95.3998 199.643C103.245 131.053 109.115 92.9598 127.18 26.8907C131.19 12.223 135.328 -12.223 174.442 18.742C200.174 39.1136 238.816 74.1529 276.3 114.896C304.411 114.015 319.611 114.657 345.564 118.156C376.529 64.3745 413.198 2.4446 431.94 0C463.72 5.70407 517.501 138.527 541.132 220.829L614.47 365.875C614.47 394.396 604.692 418.027 583.505 431.879C547.363 455.511 464.535 476.697 413.198 482.401C351.268 489.282 319.488 488.105 253.484 482.401C221.704 479.655 147.551 465.289 83.9916 444.917Z";
const FACE =
  "M503.648 262.387C553.355 304.76 604.691 352.022 564.763 404.989C508.537 440.028 425.421 458.77 338.23 461.214C240.446 456.325 191.554 445.732 99.4737 422.101C90.5102 415.582 84.8061 409.063 76.6575 400.914L61.175 375.653L57.9155 360.986C56.8958 326.997 57.4437 308.324 61.9899 276.24C109.824 217.12 136.143 188.234 202.147 157.269C179.331 155.639 166.567 160.887 144.291 168.677C146.483 116.238 145.921 87.1905 157.329 35.8539C203.777 71.708 225.232 95.455 259.188 142.602C285.309 141.402 299.434 142.042 323.562 145.861C334.97 155.639 338.23 164.603 350.453 171.937C361.046 162.158 395.27 88.0054 431.939 37.4836C480.017 93.7094 500.388 175.196 503.648 262.387Z";
const EAR_RIGHT =
  "M446.607 224.903C422.763 204.466 403.419 195.568 383.048 180.086C377.344 175.751 387.122 156.454 388.752 143.417C390.382 130.379 409.938 65.1894 431.94 37.4839C446.607 102.673 452.311 148.306 452.311 218.384C452.311 222.459 449.867 227.697 446.607 224.903Z";
const EAR_LEFT =
  "M213.555 152.38L202.147 157.269L144.292 168.677C145.128 117.464 146.602 88.5955 157.329 35.8539C182.311 79.7 194.61 105.231 213.555 152.38Z";
const TAIL =
  "M541.132 220.829C549.281 194.753 551.156 164.351 582.69 159.714C610.396 155.64 663.362 157.269 664.992 204.532C665.554 220.829 637.286 315.354 614.47 365.875L560 330Z";
const TAIL_TIP =
  "M567.208 255.868L618.544 258.313L634.842 202.902C636.471 198.013 625.878 190.815 620.174 189.864C610.396 188.234 601.798 188.871 590.024 188.234C582.69 188.234 576.986 193.938 576.171 198.828L567.208 255.868Z";

const ORIGIN = { x: 300, y: 244 };
const SCALE = 1 / 100;
/** Logo pixels to scene units, y up, centred on the head. */
export const at = (x: number, y: number) => new THREE.Vector2((x - ORIGIN.x) * SCALE, (ORIGIN.y - y) * SCALE);

export const SCREEN = { x: 124, y: 234, w: 276, h: 172 };
export const SCREEN_SIZE = { w: SCREEN.w * SCALE, h: SCREEN.h * SCALE };
export const SCREEN_CENTER = at(SCREEN.x + SCREEN.w / 2, SCREEN.y + SCREEN.h / 2);
export const SCREEN_Z = 0.5;
export const TAIL_PIVOT = at(574, 298);
export const SLOT = at(309, 118);
export const FACE_Z = 0.46;

function outline(d: string): THREE.Vector2[] {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  const pts = paths[0].subPaths[0].getPoints(18).map((p) => at(p.x, p.y));
  const clean = pts.filter((p, i) => i === 0 || p.distanceTo(pts[i - 1]) > 1e-3);
  if (clean[0].distanceTo(clean[clean.length - 1]) < 1e-3) clean.pop();
  return clean;
}

export function roundedRect(cx: number, cy: number, w: number, h: number, r: number, target: THREE.Path = new THREE.Path()) {
  const [l, b] = [cx - w / 2, cy - h / 2];
  target.moveTo(l + r, b);
  target.lineTo(l + w - r, b).quadraticCurveTo(l + w, b, l + w, b + r);
  target.lineTo(l + w, b + h - r).quadraticCurveTo(l + w, b + h, l + w - r, b + h);
  target.lineTo(l + r, b + h).quadraticCurveTo(l, b + h, l, b + h - r);
  target.lineTo(l, b + r).quadraticCurveTo(l, b, l + r, b);
  return target;
}

/** Keeps the part of a polygon to the right of the line a→b (logo's sand chin). */
function clipRight(points: THREE.Vector2[], a: THREE.Vector2, b: THREE.Vector2) {
  const side = (p: THREE.Vector2) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
  const out: THREE.Vector2[] = [];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    const [sp, sq] = [side(p), side(q)];
    if (sp <= 0) out.push(p);
    if (sp * sq < 0) out.push(p.clone().lerp(q, sp / (sp - sq)));
  });
  return out;
}

const extrude = (shape: THREE.Shape, depth: number, bevel: number, segments: number, inset = bevel) =>
  new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: inset,
    bevelOffset: -inset,
    bevelSegments: segments,
    curveSegments: 24,
  });

export function buildGeometry() {
  const facePoints = outline(FACE);
  const face = new THREE.Shape(facePoints);
  const hole = (grow: number) =>
    roundedRect(SCREEN_CENTER.x, SCREEN_CENTER.y, SCREEN_SIZE.w + grow, SCREEN_SIZE.h + grow, 0.2);
  face.holes.push(hole(0.12));

  const chin = new THREE.Shape(clipRight(facePoints, at(427.865, 452.251), at(520.76, 277.87)));

  const bezel = roundedRect(
    SCREEN_CENTER.x, SCREEN_CENTER.y, SCREEN_SIZE.w + 0.24, SCREEN_SIZE.h + 0.24, 0.24, new THREE.Shape(),
  ) as THREE.Shape;
  bezel.holes.push(hole(-0.02));

  const pad = new THREE.Shape();
  pad.moveTo(0, 0.3).bezierCurveTo(0.2, 0.3, 0.42, 0.02, 0.38, -0.16);
  pad.bezierCurveTo(0.34, -0.33, 0.14, -0.2, 0, -0.2);
  pad.bezierCurveTo(-0.14, -0.2, -0.34, -0.33, -0.38, -0.16).bezierCurveTo(-0.42, 0.02, -0.2, 0.3, 0, 0.3);

  const body = extrude(new THREE.Shape(outline(BODY)), 0.62, 0.15, 7, 0.1);
  body.translate(0, 0, -0.31);

  // Tail is modelled around its own pivot so it can crank.
  const tail = extrude(new THREE.Shape(outline(TAIL)), 0.26, 0.11, 6, 0.09);
  tail.translate(-TAIL_PIVOT.x, -TAIL_PIVOT.y, -0.13);
  const tailTip = extrude(new THREE.Shape(outline(TAIL_TIP)), 0.02, 0.03, 3, 0.02);
  tailTip.translate(-TAIL_PIVOT.x, -TAIL_PIVOT.y, 0.22);

  return {
    body,
    face: extrude(face, 0.05, 0.05, 4, 0.035),
    chin: new THREE.ShapeGeometry(chin),
    bezel: extrude(bezel, 0.05, 0.03, 3, 0.02),
    earLeft: extrude(new THREE.Shape(outline(EAR_LEFT)), 0.08, 0.06, 5, 0.05),
    earRight: extrude(new THREE.Shape(outline(EAR_RIGHT)), 0.08, 0.06, 5, 0.05),
    tail,
    tailTip,
    pad: extrude(pad, 0.06, 0.07, 6, 0.05),
  };
}
