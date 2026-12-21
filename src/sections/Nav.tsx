import Link from "next/link";
import css from "./Nav.module.css";

export function Nav({ home = false }: { home?: boolean }) {
  const to = (hash: string) => (home ? hash : `/${hash}`);
  return (
    <header className={css.nav}>
      <a className={`pill skip`} href="#main">Skip to content</a>
      <Link href={home ? "#top" : "/"} className={css.logo} aria-label="Dan Neo Adiyatma, home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/cuking.svg" alt="" width={46} height={34} />
      </Link>
      <nav aria-label="Main" className={css.links}>
        <a href={to("#work")}>Work</a>
        <a href={to("#print")}>Print</a>
        <a href={to("#about")}>About</a>
        <a href={to("#contact")}>Contact</a>
      </nav>
    </header>
  );
}
