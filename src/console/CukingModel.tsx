"use client";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { clamp01, crankSteps, fillDistance, lerp, smooth } from "./math";
import { at, buildGeometry, FACE_Z, SCREEN_CENTER, SCREEN_SIZE, SCREEN_Z, SLOT, TAIL_PIVOT } from "./parts";
import { createLabel, createScreen } from "./screen";
import type { ConsoleState } from "./state";
import type { Send } from "./useConsole";

export type Cartridge = { title: string; color: string; text: string; cover: string };

export type ModelProps = {
  state: ConsoleState;
  send: Send;
  cartridges: Cartridge[];
  /** 0 = resting in the hero, 1 = camera inside the screen. */
  progress: RefObject<number>;
  onOpen(index: number): void;
  still: boolean;
};

const { damp } = THREE.MathUtils;
const TAU = Math.PI * 2;
const INK = "#42312f";
const IVORY = "#f8f4e9";
const SAND = "#e8dcc8";
const PEACH = "#fdc186";
const REST = { yaw: -0.34, pitch: 0.1 };
const BEANS: [number, number, number][] = [
  [441, 339, -0.35],
  [472, 317, 0],
  [506, 325, 0.35],
];

const setCursor = (value: string) => () => void (document.body.style.cursor = value);
const hover = (value = "pointer") => ({
  onPointerOver(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation(); // the part in front wins over the body behind it
    setCursor(value)();
  },
  onPointerOut: setCursor(""),
});

export function CukingModel({ state, send, cartridges, progress, onOpen, still }: ModelProps) {
  const { camera, gl } = useThree();
  const geometry = useMemo(() => buildGeometry(), []);
  const pixelFont = useMemo(
    () => getComputedStyle(document.documentElement).getPropertyValue("--font-pixel") || "monospace",
    [],
  );
  const screen = useMemo(() => createScreen(pixelFont), [pixelFont]);
  const screenTexture = useMemo(() => {
    const t = new THREE.CanvasTexture(screen.canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [screen]);
  const covers = useMemo(
    () =>
      cartridges.map((c) => {
        const img = new Image();
        img.src = c.cover;
        return img;
      }),
    [cartridges],
  );
  const stickers = useMemo(
    () =>
      cartridges.map((c) => {
        const t = new THREE.CanvasTexture(
          createLabel(320, 256, (ctx) => {
            ctx.fillStyle = IVORY;
            ctx.fillRect(0, 0, 320, 256);
            ctx.fillStyle = c.color;
            ctx.fillRect(16, 16, 288, 224);
            ctx.fillStyle = c.text;
            ctx.font = `400 ${c.title.length > 9 ? 68 : 80}px ${pixelFont}`;
            ctx.textAlign = "center";
            ctx.fillText(c.title, 160, 92, 268);
          }),
        );
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      }),
    [cartridges, pixelFont],
  );
  const backPlate = useMemo(() => {
    const t = new THREE.CanvasTexture(
      createLabel(960, 480, (ctx) => {
        ctx.fillStyle = IVORY;
        ctx.fillRect(0, 0, 960, 480);
        ctx.fillStyle = INK;
        ctx.font = `400 170px ${pixelFont}`;
        ctx.fillText("CUKING-01", 60, 160);
        ctx.font = `400 84px ${pixelFont}`;
        ctx.fillText("Do not poke the cat.", 60, 270);
        ctx.fillText("You poked the cat.", 60, 350);
      }),
    );
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [pixelFont]);

  useEffect(
    () => () => {
      Object.values(geometry).forEach((g) => g.dispose());
      [screenTexture, backPlate, ...stickers].forEach((t) => t.dispose());
      setCursor("")();
    },
    [geometry, screenTexture, backPlate, stickers],
  );

  const root = useRef<THREE.Group>(null!);
  const tail = useRef<THREE.Group>(null!);
  const cart = useRef<THREE.Group>(null!);
  const cartBody = useRef<THREE.MeshPhysicalMaterial>(null!);
  const cartSticker = useRef<THREE.MeshBasicMaterial>(null!);
  const glass = useRef<THREE.MeshPhysicalMaterial>(null!);
  const pad = useRef<THREE.Group>(null!);
  const earLeft = useRef<THREE.Mesh>(null!);
  const earRight = useRef<THREE.Mesh>(null!);
  const whiskers = useRef<THREE.Group>(null!);
  const shadow = useRef<THREE.Mesh>(null!);

  // Everything that changes per frame lives here, outside React state.
  const live = useRef({
    pointer: new THREE.Vector2(),
    yaw: 0,
    pitch: 0,
    drag: 0,
    dragging: false,
    crank: 0,
    cranking: false,
    flick: 0,
    press: { left: 0, right: 0, pad: 0 },
    cartT: 1,
    shown: 0,
    squash: 0,
    sway: 0,
    lastDraw: -1,
    lastKey: "",
    time: 0,
    pop: 0,
  });

  useEffect(() => {
    const l = live.current;
    const move = (e: PointerEvent) => {
      l.pointer.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // A new project pops the old cartridge out and slams the next one in.
  useEffect(() => {
    const l = live.current;
    if (l.shown === state.projectIndex) return;
    l.cartT = still ? 1 : 0;
    if (!l.cranking) l.flick = 1;
    if (still) {
      l.shown = state.projectIndex;
      cartBody.current.color.set(cartridges[l.shown].color);
      cartSticker.current.map = stickers[l.shown];
    }
  }, [state.projectIndex, still, cartridges, stickers]);

  function grabBody(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation();
    if (progress.current > 0.02) return;
    const l = live.current;
    const startX = e.clientX;
    const from = l.drag;
    let moved = false;
    l.dragging = true;
    setCursor("grabbing")();
    const move = (ev: PointerEvent) => {
      if (Math.abs(ev.clientX - startX) > 6) moved = true;
      if (moved) l.drag = from + (ev.clientX - startX) * 0.009;
    };
    const end = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      l.dragging = false;
      setCursor("")();
      if (!moved && ev.type === "pointerup") {
        l.squash = 1;
        send("poke");
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }

  function grabTail(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation();
    if (progress.current > 0.02) return;
    const l = live.current;
    const hub = root.current.localToWorld(new THREE.Vector3(TAIL_PIVOT.x, TAIL_PIVOT.y, 0)).project(camera);
    const box = gl.domElement.getBoundingClientRect();
    const [hx, hy] = [box.left + ((hub.x + 1) / 2) * box.width, box.top + ((1 - hub.y) / 2) * box.height];
    const angle = (ev: { clientX: number; clientY: number }) => Math.atan2(hy - ev.clientY, ev.clientX - hx);
    let last = angle(e);
    l.cranking = true;
    l.flick = 0;
    setCursor("grabbing")();
    const move = (ev: PointerEvent) => {
      const a = angle(ev);
      const delta = ((a - last + Math.PI * 3) % TAU) - Math.PI;
      last = a;
      // Clockwise is forward.
      const steps = crankSteps(-l.crank, -(l.crank + delta));
      l.crank += delta;
      if (steps) send(steps > 0 ? "next" : "prev");
    };
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      l.cranking = false;
      l.crank -= Math.round(l.crank / TAU) * TAU;
      setCursor("")();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }

  const press = (key: "left" | "right" | "pad", action: () => void) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (progress.current > 0.02) return;
    live.current.press[key] = 1;
    action();
  };

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const l = live.current;
    l.time += dt;
    const p = clamp01(progress.current);
    const calm = 1 - smooth(0, 0.55, p);
    const asleep = state.mood === "asleep";
    const annoyed = state.mood === "annoyed";
    const breathe = still ? 0 : Math.sin(l.time * (asleep ? 1.1 : 1.5));

    // Head: follows the pointer, turns its back when annoyed.
    const look = asleep || still ? 0 : 1;
    const turn = annoyed && !still ? Math.PI * 0.98 : 0;
    if (!l.dragging) l.drag = damp(l.drag, 0, 2.6, dt);
    const speed = annoyed ? 9 : 5;
    const before = l.yaw;
    l.yaw = damp(l.yaw, REST.yaw + l.pointer.x * 0.36 * look + turn + l.drag, l.dragging ? 18 : speed, dt);
    l.pitch = damp(l.pitch, REST.pitch - l.pointer.y * 0.2 * look + (asleep ? 0.12 : 0), 5, dt);
    const spin = (l.yaw - before) / Math.max(dt, 1e-3);
    root.current.rotation.set(l.pitch * calm, l.yaw * calm, (asleep ? -0.06 : 0) * calm);
    root.current.position.y = breathe * 0.07 * calm;
    l.squash = damp(l.squash, 0, 9, dt);
    const s = Math.sin(l.squash * Math.PI) * 0.045;
    // First appearance: drops in with an overshoot.
    l.pop = still ? 1 : Math.min(1, l.pop + dt / 0.95);
    const k = l.pop - 1;
    const pop = 0.55 + 0.45 * (1 + 3.4 * k ** 3 + 2.4 * k ** 2);
    root.current.scale.set((1 + s) * pop, (1 - s) * pop, (1 + s) * pop);

    // Tail: idle wag, one flourish per project change, or driven by the hand.
    if (!l.cranking) l.crank = damp(l.crank, 0, 6, dt);
    l.flick = damp(l.flick, 0, 4, dt);
    const wag = still ? 0 : Math.sin(l.time * (annoyed ? 14 : asleep ? 0.8 : 2.1)) * (annoyed ? 0.22 : 0.07);
    tail.current.rotation.z = l.crank + (l.cranking ? 0 : wag) - (1 - (1 - l.flick) ** 2) * TAU * (l.flick > 0.001 ? 1 : 0);

    // Whiskers lag behind the turn of the head.
    l.sway = damp(l.sway, THREE.MathUtils.clamp(spin * 0.12, -0.5, 0.5), 7, dt);
    whiskers.current.children.forEach((w, i) => {
      w.rotation.y = l.sway;
      w.rotation.z = (i ? 0.28 : 0.02) + (still ? 0 : Math.sin(l.time * 2.3 + i) * 0.035) + (annoyed ? (i ? 0.2 : -0.2) : 0);
    });

    // Buttons
    for (const k of ["left", "right", "pad"] as const) l.press[k] = damp(l.press[k], 0, 10, dt);
    earLeft.current.position.z = FACE_Z + 0.03 - Math.sin(l.press.left * Math.PI) * 0.09;
    earRight.current.position.z = FACE_Z + 0.03 - Math.sin(l.press.right * Math.PI) * 0.09;
    pad.current.position.z = FACE_Z + 0.08 - Math.sin(l.press.pad * Math.PI) * 0.1;

    // Cartridge swap: up and out, change, slam in.
    if (l.cartT < 1) {
      l.cartT = Math.min(1, l.cartT + dt / 0.6);
      if (l.cartT > 0.45 && l.shown !== state.projectIndex) {
        l.shown = state.projectIndex;
        cartBody.current.color.set(cartridges[l.shown].color);
        cartSticker.current.map = stickers[l.shown];
      }
      if (l.cartT > 0.86 && l.squash < 0.05) l.squash = 0.7;
    }
    const out = l.cartT < 0.45 ? smooth(0, 0.45, l.cartT) : 1 - ((l.cartT - 0.45) / 0.55) ** 3;
    cart.current.position.y = SLOT.y + 0.3 + (l.cartT < 1 ? out * 1.9 : 0);
    cart.current.rotation.z = l.cartT < 1 ? Math.sin(l.cartT * Math.PI) * 0.16 : 0;

    // Camera: from the whole toy to nothing but its screen.
    const cam = camera as THREE.PerspectiveCamera;
    const spread = 2 * Math.tan((cam.fov * Math.PI) / 360);
    const far = Math.max(4.9 / (spread * 0.455), 6.9 / (spread * cam.aspect * 0.97));
    const near = fillDistance(SCREEN_SIZE.w, SCREEN_SIZE.h, cam.fov, cam.aspect) * 0.9;
    const t = smooth(0, 1, p);
    const d = far * (near / far) ** t;
    const drift = (far - d) / (far - near);
    cam.position.set(lerp(cam.aspect > 1 ? -0.55 : 0.25, SCREEN_CENTER.x, drift), lerp(cam.aspect > 1 ? 0.12 : 0, SCREEN_CENTER.y, drift), SCREEN_Z + d);
    glass.current.opacity = 0.16 * (1 - smooth(0.4, 0.85, p));
    (shadow.current.material as THREE.MeshBasicMaterial).opacity = 0.3 * calm;

    // Redraw the pixel screen at ~15fps; that's part of the charm.
    const bare = p > 0.42;
    const index = bare ? 0 : state.projectIndex;
    const key = `${bare}${state.view}${index}${covers[index].complete}${state.mood}`;
    if (key !== l.lastKey || (!bare && state.view === "face" && l.time - l.lastDraw > 0.066)) {
      l.lastKey = key;
      l.lastDraw = l.time;
      screen.draw({
        state: { mood: state.mood, view: state.view, projectIndex: index },
        gazeX: still ? 0 : l.pointer.x,
        gazeY: still ? 0 : -l.pointer.y,
        time: still ? 1 : l.time,
        cover: covers[index],
        title: cartridges[index].title,
        count: cartridges.length,
        bare,
      });
      screenTexture.needsUpdate = true;
    }
  });

  return (
    <>
      <mesh ref={shadow} position={[0.1, -3.05, -0.2]} rotation={[-Math.PI / 2 + 0.16, 0, 0]} scale={[7, 3, 1]}>
        <planeGeometry />
        <ShadowMaterial />
      </mesh>
      <group ref={root}>
        <mesh geometry={geometry.body} castShadow receiveShadow onPointerDown={grabBody} {...hover("grab")}>
          <Plastic color={INK} roughness={0.42} />
        </mesh>

        <group position={[0, 0, FACE_Z - 0.03]}>
          <mesh geometry={geometry.face} receiveShadow onPointerDown={grabBody} {...hover("grab")}>
            <Plastic color={IVORY} roughness={0.38} />
          </mesh>
          <mesh geometry={geometry.chin} position-z={0.104} receiveShadow raycast={() => null}>
            <Plastic color={SAND} roughness={0.5} />
          </mesh>
        </group>

        {/* Screen */}
        <mesh geometry={geometry.bezel} position-z={FACE_Z - 0.01} raycast={() => null}>
          <Plastic color="#241a18" roughness={0.3} />
        </mesh>
        <mesh position={[SCREEN_CENTER.x, SCREEN_CENTER.y, SCREEN_Z - 0.02]} onPointerDown={grabBody} {...hover("grab")}>
          <planeGeometry args={[SCREEN_SIZE.w, SCREEN_SIZE.h]} />
          <meshBasicMaterial map={screenTexture} toneMapped={false} />
        </mesh>
        <mesh position={[SCREEN_CENTER.x, SCREEN_CENTER.y, SCREEN_Z]} raycast={() => null}>
          <planeGeometry args={[SCREEN_SIZE.w, SCREEN_SIZE.h]} />
          <meshPhysicalMaterial ref={glass} color="#ffffff" metalness={1} roughness={0.12} transparent opacity={0.16} depthWrite={false} />
        </mesh>

        {/* Ears are L and R */}
        <mesh ref={earLeft} geometry={geometry.earLeft} castShadow onClick={press("left", () => send("prev"))} {...hover()}>
          <Plastic color={PEACH} roughness={0.35} />
        </mesh>
        <mesh ref={earRight} geometry={geometry.earRight} castShadow onClick={press("right", () => send("next"))} {...hover()}>
          <Plastic color={PEACH} roughness={0.35} />
        </mesh>

        {/* Paw: opens the project */}
        <group ref={pad} onClick={press("pad", () => onOpen(state.projectIndex))} {...hover()}>
          <mesh geometry={geometry.pad} position={[at(476, 384).x, at(476, 384).y, 0]} scale={1.12} castShadow>
            <Plastic color={INK} roughness={0.3} />
          </mesh>
          {BEANS.map(([x, y, tilt]) => (
            <mesh key={x} position={[at(x, y).x, at(x, y).y, 0.04]} rotation-z={-tilt} scale={[0.125, 0.165, 0.1]} castShadow>
              <sphereGeometry args={[1, 28, 20]} />
              <Plastic color={INK} roughness={0.3} />
            </mesh>
          ))}
        </group>

        {/* Tail crank */}
        <group ref={tail} position={[TAIL_PIVOT.x, TAIL_PIVOT.y, -0.12]} onPointerDown={grabTail} {...hover("grab")}>
          <mesh geometry={geometry.tail} castShadow receiveShadow>
            <Plastic color={INK} roughness={0.42} />
          </mesh>
          <mesh geometry={geometry.tailTip}>
            <Plastic color={SAND} roughness={0.45} />
          </mesh>
          <mesh rotation-x={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.46, 0.46, 0.4, 48]} />
            <Plastic color={INK} roughness={0.42} />
          </mesh>
          <mesh rotation-x={Math.PI / 2} position-z={0.36}>
            <cylinderGeometry args={[0.17, 0.19, 0.6, 48]} />
            <Plastic color={PEACH} roughness={0.35} />
          </mesh>
        </group>

        {/* Whisker antennas */}
        <group ref={whiskers}>
        {[{ y: 370, len: 0.62 }, { y: 405, len: 0.55 }].map(({ y, len }) => (
          <group key={y} position={[at(50, y).x, at(50, y).y, 0]}>
            <mesh position-x={-len / 2} rotation-z={Math.PI / 2} castShadow>
              <capsuleGeometry args={[0.085, len, 8, 18]} />
              <Plastic color={INK} roughness={0.42} />
            </mesh>
          </group>
        ))}
        </group>

        {/* Cartridge */}
        <group ref={cart} position={[SLOT.x - 0.05, SLOT.y, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.92, 1.15, 0.3]} />
            <meshPhysicalMaterial ref={cartBody} color={cartridges[0].color} roughness={0.4} clearcoat={0.5} clearcoatRoughness={0.3} />
          </mesh>
          <mesh position={[0, 0.2, 0.152]}>
            <planeGeometry args={[0.76, 0.6]} />
            <meshBasicMaterial ref={cartSticker} map={stickers[0]} />
          </mesh>
        </group>

        {/* Back plate, for people who spin it around */}
        <mesh position={[-0.1, -0.75, -0.475]} rotation-y={Math.PI}>
          <planeGeometry args={[3, 1.5]} />
          <meshPhysicalMaterial map={backPlate} roughness={0.5} />
        </mesh>
      </group>
    </>
  );
}

function Plastic({ color, roughness }: { color: string; roughness: number }) {
  return <meshPhysicalMaterial color={color} roughness={roughness} clearcoat={0.6} clearcoatRoughness={0.28} />;
}

function ShadowMaterial() {
  const map = useMemo(
    () =>
      new THREE.CanvasTexture(
        createLabel(256, 256, (ctx) => {
          const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
          g.addColorStop(0, "rgba(66,49,47,1)");
          g.addColorStop(0.45, "rgba(66,49,47,.42)");
          g.addColorStop(1, "rgba(66,49,47,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, 256, 256);
        }),
      ),
    [],
  );
  useEffect(() => () => map.dispose(), [map]);
  return <meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} />;
}
