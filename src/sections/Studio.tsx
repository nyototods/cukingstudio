import css from "./Studio.module.css";

export function Studio() {
  return (
    <section className={css.studio} aria-label="Cuking Studio">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/cuking.svg" alt="Cuking Studio logo: an unimpressed cat" width={665} height={488} loading="lazy" />
      <h2>Cuking Studio</h2>
      <p>Future game studio. Currently one person and a grumpy cat logo.</p>
    </section>
  );
}
