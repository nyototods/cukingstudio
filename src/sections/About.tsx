"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { useRef } from "react";
import { site } from "@/content/site";
import { useReducedMotion } from "@/motion/scroll";
import css from "./About.module.css";

gsap.registerPlugin(useGSAP, Draggable, InertiaPlugin);

const cards = [
  { title: "UI design", text: "My current save file. Six cartridges of it are up there." },
  { title: "Games", text: "Playing them all night is research now." },
  { title: "Cats", text: "Unpaid art directors. Very strict." },
  { title: "Cuking Studio", text: "Name first. Games loading." },
];

export function About() {
  const reduced = useReducedMotion();
  const pile = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      Draggable.create(gsap.utils.toArray<HTMLElement>(pile.current!.children), {
        type: "x,y",
        bounds: pile.current,
        inertia: !reduced,
        edgeResistance: 0.7,
        onPress() {
          if (!reduced) gsap.to(this.target, { scale: 1.06, duration: 0.25 });
        },
        onDrag() {
          if (!reduced) gsap.to(this.target, { rotation: gsap.utils.clamp(-16, 16, this.deltaX * 1.6), duration: 0.4, overwrite: "auto" });
        },
        onRelease() {
          if (!reduced) gsap.to(this.target, { scale: 1, rotation: gsap.utils.random(-9, 9), duration: 0.9, ease: "elastic.out(1, 0.5)" });
        },
      });
    },
    { scope: pile, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <section id="about" className={css.about} aria-label="About">
      <div className={css.bio}>
        <h2>{site.bio[0]}</h2>
        {site.bio.slice(1).map((p) => <p key={p}>{p}</p>)}
        <div className={css.writing}>
          <h3>I write about design, too</h3>
          <ul>
            {site.writing.map((w) => <li key={w.url}><a href={w.url} target="_blank" rel="noreferrer">{w.title}</a></li>)}
          </ul>
        </div>
      </div>
      <ul ref={pile} className={css.pile}>
        {cards.map((c) => (
          <li key={c.title} className={css.card}>
            <div><h3>{c.title}</h3><p>{c.text}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
