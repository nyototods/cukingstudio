"use client";
import { useRef } from "react";
import { clamp01 } from "@/console/math";
import { projects, type Project } from "@/content/projects";
import { CartridgeLink } from "@/motion/Cartridge";
import { useFrameLoop, useReducedMotion } from "@/motion/scroll";
import { LongPage } from "./LongPage";
import { slotFor } from "./slot";
import css from "./Work.module.css";

export function Work() {
  return (
    <section className={css.work} aria-label="Work">
      <span id="work" className={css.anchor} />
      {projects.map((p, i) => (
        <Panel key={p.slug} project={p} index={i} />
      ))}
    </section>
  );
}

function Panel({ project, index }: { project: Project; index: number }) {
  const reduced = useReducedMotion();
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);

  useFrameLoop(({ moved }) => {
    if (!moved || reduced || !track.current || !stage.current || !page.current) return;
    const box = track.current.getBoundingClientRect();
    const vh = stage.current.clientHeight;
    if (box.top > vh || box.bottom < 0) return;
    // The first panel waits half a screen while the hero hands over its picture.
    const start = index === 0 ? vh * 0.5 : 0;
    const read = clamp01((-box.top - start) / (box.height - vh - start));
    const frame = page.current.parentElement!;
    page.current.style.transform = `translate3d(0, ${-read * (page.current.offsetHeight - frame.clientHeight) * 0.62}px, 0)`;
    const covered = clamp01((vh * 2 - box.bottom) / vh);
    stage.current.style.setProperty("--covered", index === projects.length - 1 ? "0" : String(covered));
  });

  return (
    <article ref={track} id={`work-${project.slug}`} className={css.track} style={{ zIndex: index }}>
      <div ref={stage} className={css.stage} style={{ background: project.color, color: project.text }}>
        <div className={css.info}>
          <h2 style={{ "--fit": `${Math.min(29, 180 / project.title.length)}cqw` } as React.CSSProperties}>{project.title}</h2>
          <div>
            <p className={css.kind}>{project.kind}</p>
            <p className={css.summary}>{project.summary}</p>
            <CartridgeLink slot={slotFor(project)} className={css.open} label={`See the project: ${project.title}`}>
              See the project
            </CartridgeLink>
          </div>
        </div>
        <CartridgeLink slot={slotFor(project)} className={css.frame} label={`${project.title}, full design`}>
          <span data-frame={index} className={css.window}>
            <LongPage ref={page} images={project.images.full} alt={`${project.title} website design`} sizes="(max-width: 800px) 100vw, 60vw" />
          </span>
        </CartridgeLink>
      </div>
    </article>
  );
}
