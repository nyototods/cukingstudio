"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useReducedMotion } from "./scroll";
import css from "./Cartridge.module.css";

export type Slot = { href: string; title: string; color: string; text: string };
type Load = Slot & { phase: "in" | "out" };
const bare = (path: string) => path.replace(/\/$/, "");

const INSERT_MS = 450;
const EJECT_MS = 520;

const Loader = createContext<(slot: Slot) => void>(() => {});
export const useCartridge = () => useContext(Loader);

/** Page changes look like swapping a cartridge. */
export function CartridgeProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [load, setLoad] = useState<Load | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const insert = useCallback(
    (slot: Slot) => {
      if (reduced) return router.push(slot.href);
      router.prefetch(slot.href);
      setLoad({ ...slot, phase: "in" });
      clearTimeout(timer.current);
      timer.current = setTimeout(() => router.push(slot.href), INSERT_MS);
    },
    [reduced, router],
  );

  // Arrived (or the visitor went elsewhere): lift the cartridge away.
  if (load?.phase === "in" && bare(pathname) === bare(load.href)) setLoad({ ...load, phase: "out" });

  useEffect(() => {
    if (!load) return;
    // Never leave the page covered, even if navigation fails.
    const id = setTimeout(() => setLoad(null), load.phase === "out" ? EJECT_MS : 5000);
    return () => clearTimeout(id);
  }, [load]);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <Loader value={insert}>
      {children}
      {load && (
        <div className={css.cover} data-phase={load.phase} data-testid="cartridge" aria-hidden="true">
          <div className={css.cart} style={{ background: load.color, color: load.text }}>
            <span className={css.grip} />
            <strong>{load.title}</strong>
          </div>
        </div>
      )}
    </Loader>
  );
}

type LinkProps = { slot: Slot; className?: string; children: ReactNode; label?: string };

export function CartridgeLink({ slot, className, children, label }: LinkProps) {
  const insert = useCartridge();
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    // Leave new-tab and download clicks to the browser.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    insert(slot);
  }
  return (
    <Link href={slot.href} className={className} onClick={onClick} aria-label={label}>
      {children}
    </Link>
  );
}
