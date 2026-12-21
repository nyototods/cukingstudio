import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getNextProject, getProject, projects, type Project } from "@/content/projects";
import { CartridgeLink } from "@/motion/Cartridge";
import { Contact } from "@/sections/Contact";
import { LongPage, Shot } from "@/sections/LongPage";
import { Nav } from "@/sections/Nav";
import { slotFor } from "@/sections/slot";
import css from "./page.module.css";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  return { title: p.title, description: p.summary, openGraph: { title: p.title, description: p.summary, images: [p.images.cover.src] } };
}

function Credits({ project }: { project: Project }) {
  const { credits } = project;
  if (credits === null) return <p>Credits coming soon</p>;
  if (credits === "friend")
    return (
      <>
        <p>Made with a friend. Same job, different pages.</p>
        <p>Their name goes here once they have a website to link.</p>
      </>
    );
  if (credits.length === 0) return <p>Solo project</p>;
  return (
    <ul>
      {credits.map((c) => (
        <li key={c.name}>{c.url ? <a href={c.url}>{c.name}</a> : c.name}, {c.role}</li>
      ))}
    </ul>
  );
}

export default async function ProjectPage({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const next = getNextProject(project.slug);
  const { full, gallery } = project.images;

  return (
    <>
      <Nav />
      <main id="main" className={css.page} style={{ background: project.color, color: project.text }}>
        <header className={css.head}>
          <h1>{project.title}</h1>
          <div className={css.facts}>
            <p className={css.kind}>{[project.kind, project.year].filter(Boolean).join(", ")}</p>
            {project.role && <p>{project.role}</p>}
            <Credits project={project} />
            {project.play && (
              <a className={css.play} href={project.play} target="_blank" rel="noreferrer">
                Play it (in Indonesian)
              </a>
            )}
          </div>
          <p className={css.summary}>{project.summary}</p>
        </header>
        <div className={css.full}>
          <LongPage images={full} alt={`Full ${project.title} design, top to bottom`} sizes="(max-width: 1300px) 96vw, 1240px" />
        </div>
        {gallery.length > 0 && (
          <section className={css.gallery} aria-label={project.sketches ? "Sketches" : "More screens"} data-count={gallery.length}>
            {project.sketches && <p className={css.note}>{project.sketches.note}</p>}
            {gallery.map((g, i) => (
              <div key={g.src} className={g.height > g.width ? css.tall : undefined}><Shot image={g} alt={project.sketches?.alts[i] ?? `${project.title} screen ${i + 1} of ${gallery.length}`} sizes="(max-width: 800px) 94vw, 47vw" /></div>
            ))}
          </section>
        )}
      </main>
      <CartridgeLink slot={slotFor(next)} className={css.next} label={`Next project: ${next.title}`}>
        <span className={css.nextInner} style={{ background: next.color, color: next.text }}>
          <span>Next project</span>
          <strong>{next.title}</strong>
        </span>
      </CartridgeLink>
      <Contact />
    </>
  );
}
