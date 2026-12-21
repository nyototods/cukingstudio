"use client";
import dynamic from "next/dynamic";
import { useCallback, useMemo, useRef, useState } from "react";
import { clamp01, lerp, smooth } from "@/console/math";
import { useConsole } from "@/console/useConsole";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { CartridgeLink, useCartridge } from "@/motion/Cartridge";
import { useFrameLoop, useReducedMotion } from "@/motion/scroll";
import { slotFor } from "./slot";
import css from "./Hero.module.css";

const ConsoleCanvas = dynamic(() => import("@/console/ConsoleCanvas"), { ssr: false });

/** Scroll distance in stage heights. Work.module.css relies on the same numbers. */
const ZOOM = 1.5;
const MORPH = 0.5;

const small = (src: string) => src.replace(".webp", "@sm.webp");

function Word({ children, from }: { children: string; from: number }) {
  return (
    <span className={css.word} aria-hidden="true">
      {[...children].map((c, i) => (
        <span className={css.clip} key={i}>
          <span className={css.letter} data-letter style={{ animationDelay: `${(from + i) * 45}ms` }}>
            {c === " " ? "\u00a0" : c}
          </span>
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  const reduced = useReducedMotion();
  const insert = useCartridge();
  const { state, send } = useConsole(projects.length);
  const cartridges = useMemo(
    () => projects.map((p) => ({ title: p.title, color: p.color, text: p.text, cover: p.images.cover.src })),
    [],
  );
  const current = projects[state.projectIndex];

  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const toy = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const aside = useRef<HTMLDivElement>(null);
  const morph = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const lastActivity = useRef(0);

  const open = useCallback((i: number) => insert(slotFor(projects[i])), [insert]);

  useFrameLoop(({ y, moved }) => {
    if (!moved || !stage.current || !track.current) return;
    const vh = stage.current.clientHeight;
    const vw = stage.current.clientWidth;
    if (reduced) {
      progress.current = 0;
      setActive(y < vh);
      return;
    }
    const z = clamp01(y / (ZOOM * vh));
    const m = clamp01((y - ZOOM * vh) / (MORPH * vh));
    progress.current = z;

    // Name steps aside for the camera.
    const part = smooth(0, 0.5, z);
    top.current!.style.transform = `translate3d(${-part * 40}vw, ${-part * 24}vh, 0) scale(${1 + part * 0.5})`;
    bottom.current!.style.transform = `translate3d(${part * 40}vw, ${part * 24}vh, 0) scale(${1 + part * 0.5})`;
    aside.current!.style.opacity = String(1 - smooth(0, 0.12, z));
    aside.current!.style.visibility = z > 0.12 ? "hidden" : "visible";

    // Camera is inside the screen: the picture becomes the first project's frame.
    const el = morph.current!;
    const cover = smooth(0.93, 1, z);
    const target = document.querySelector<HTMLElement>("[data-frame='0']")?.getBoundingClientRect();
    const e = smooth(0, 0.85, m);
    el.style.opacity = String(cover * (1 - smooth(0.85, 1, m)));
    if (target) {
      el.style.width = `${lerp(vw, target.width, e)}px`;
      el.style.height = `${lerp(vh, target.height, e)}px`;
      el.style.transform = `translate3d(${target.left * e}px, ${target.top * e}px, 0)`;
      el.style.borderRadius = `${20 * e}px`;
    }
    toy.current!.style.visibility = cover === 1 ? "hidden" : "visible";
    stage.current.style.visibility = m >= 1 ? "hidden" : "visible";
    stage.current.dataset.inside = String(cover === 1);
    setActive(z < 1);
  });

  function onPointerMove(e: React.PointerEvent) {
    const now = performance.now();
    if (now - lastActivity.current > 400) {
      lastActivity.current = now;
      send("activity");
    }
    if (e.pointerType !== "mouse" || reduced) return;
    // Letters duck when the cursor comes near.
    stage.current!.querySelectorAll<HTMLElement>("[data-letter]").forEach((l) => {
      const r = l.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      const near = 1 - smooth(0, 260, d);
      l.style.fontVariationSettings = `"wght" ${Math.round(800 - near * 560)}, "wdth" ${Math.round(100 - near * 22)}`;
    });
  }

  return (
    <section ref={track} id="top" className={css.track} data-still={reduced}>
      <div ref={stage} className={css.stage} data-testid="hero-stage" onPointerMove={onPointerMove}>
        <h1 className={css.name} aria-label={site.name}>
          <div ref={top} className={css.first}><Word from={0}>Dan Neo</Word></div>
          <div ref={bottom} className={css.last}><Word from={6}>Adiyatma</Word></div>
        </h1>

        <div ref={toy} className={css.toy} data-ready={ready}>
          <ConsoleCanvas
            state={state}
            send={send}
            cartridges={cartridges}
            progress={progress}
            active={active}
            still={reduced}
            onOpen={open}
            onReady={() => setReady(true)}
          />
        </div>

        <div ref={aside} className={css.aside}>
          <p className={css.tagline}>{site.tagline}</p>
          <div className={css.controls}>
            <button className={css.round} onClick={() => send("prev")} aria-label="Previous project"><Chevron flip /></button>
            <CartridgeLink slot={slotFor(current)} className="pill">Open {current.title}</CartridgeLink>
            <button className={css.round} onClick={() => send("next")} aria-label="Next project"><Chevron /></button>
          </div>
        </div>

        <div ref={morph} className={css.morph} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={projects[0].images.cover.src} srcSet={`${small(projects[0].images.cover.src)} 1200w, ${projects[0].images.cover.src} 2400w`} sizes="100vw" alt="" />
        </div>
      </div>
    </section>
  );
}

function Chevron({ flip }: { flip?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={flip ? { transform: "scaleX(-1)" } : undefined} aria-hidden="true">
      <path d="M7.5 4 13.5 10l-6 6" />
    </svg>
  );
}
