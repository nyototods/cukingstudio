"use client";
import { useRef, useState } from "react";
import { posterList } from "@/content/print";
import { useFrameLoop, useReducedMotion } from "@/motion/scroll";
import { Book } from "./Book";
import { Shot } from "./LongPage";
import css from "./Print.module.css";

export function Print() {
  return (
    <section id="print" className={css.print} aria-label="Print work">
      <Posters />
      <Book />
    </section>
  );
}

function Posters() {
  const reduced = useReducedMotion();
  const line = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(0);
  const swing = useRef(posterList.map((_, i) => ({ a: 0, v: 0, gain: (i % 2 ? -1 : 1) * (0.8 + (i % 3) * 0.25) })));

  // Each poster is a pendulum; scrolling shoves the clothesline.
  useFrameLoop(({ velocity, dt }) => {
    if (reduced || !line.current) return;
    [...line.current.children].forEach((li, i) => {
      const s = swing.current[i];
      const push = Math.max(-1, Math.min(1, velocity / 4500)) * 95 * s.gain;
      s.v += (push - 26 * s.a - 1.9 * s.v) * dt;
      s.a += s.v * dt;
      if (Math.abs(s.a) > 0.004 || Math.abs(s.v) > 0.004) (li as HTMLElement).style.setProperty("--swing", `${s.a.toFixed(3)}deg`);
    });
  });

  const nudge = (i: number) => (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") swing.current[i].v += Math.max(-26, Math.min(26, e.movementX * 4 || 14));
  };
  const show = (i: number) => {
    setOpen(i);
    dialog.current?.showModal();
  };
  const poster = posterList[open];

  return (
    <>
      <div className={css.head}>
        <h2>Off-screen, too</h2>
        <p>Posters with paste, grids, pills and one haunted street in Semarang.</p>
      </div>
      <ul ref={line} className={css.line} data-lenis-prevent-touch>
        {posterList.map((p, i) => (
          <li key={p.title}>
            <button onClick={() => show(i)} onPointerEnter={nudge(i)} aria-label={`View ${p.title}`} className={css.poster}>
              <Shot image={p.image} alt={p.alt} sizes="(max-width: 800px) 62vw, 22vw" />
            </button>
            <p className={css.caption}><strong>{p.title}</strong> {p.note}</p>
          </li>
        ))}
      </ul>
      {/* Clicks on the backdrop land on the dialog itself. */}
      <dialog ref={dialog} className={css.dialog} aria-label={poster.title} onClick={(e) => e.target === e.currentTarget && dialog.current?.close()} data-lenis-prevent>
        <Shot image={poster.image} alt={poster.alt} sizes="90vw" className={css.big} />
        <form method="dialog"><button className="pill">Close</button></form>
      </dialog>
    </>
  );
}
