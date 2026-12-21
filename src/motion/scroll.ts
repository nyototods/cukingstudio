"use client";
import Lenis from "lenis";
import { useEffect, useRef, useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

/** True when the visitor asked for less movement. Server renders the full version. */
export const useReducedMotion = () =>
  useSyncExternalStore(
    (cb) => {
      const m = matchMedia(QUERY);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(QUERY).matches,
    () => false,
  );

export type Frame = { y: number; velocity: number; dt: number; moved: boolean };
type Listener = (f: Frame) => void;

// One requestAnimationFrame loop for the page: Lenis first, then every listener.
const listeners = new Set<Listener>();
const fresh = new Set<Listener>();
let raf = 0;
let lenis: Lenis | null = null;
let last = { y: -1, w: 0, h: 0, t: 0 };

function loop(t: number) {
  raf = requestAnimationFrame(loop);
  lenis?.raf(t);
  const [y, w, h] = [scrollY, innerWidth, innerHeight];
  const dt = Math.min(0.05, (t - last.t) / 1000 || 0.016);
  const moved = y !== last.y || w !== last.w || h !== last.h;
  const velocity = last.y < 0 ? 0 : (y - last.y) / dt;
  last = { y, w, h, t };
  listeners.forEach((fn) => fn({ y, velocity, dt, moved: moved || fresh.delete(fn) }));
}

export function startSmoothScroll() {
  lenis = new Lenis({ lerp: 0.12, anchors: true });
  return () => {
    lenis?.destroy();
    lenis = null;
  };
}

export function jumpToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
}

/** Runs every frame. Check `moved` before reading layout. */
export function useFrameLoop(fn: Listener) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => {
    const listener: Listener = (f) => ref.current(f);
    listeners.add(listener);
    fresh.add(listener);
    if (listeners.size === 1) raf = requestAnimationFrame(loop);
    return () => {
      listeners.delete(listener);
      fresh.delete(listener);
      if (!listeners.size) cancelAnimationFrame(raf);
    };
  }, []);
}
