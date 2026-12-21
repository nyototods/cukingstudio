"use client";
import { useRef, useState } from "react";
import { CukingFace } from "@/console/CukingFace";
import { useConsole } from "@/console/useConsole";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import css from "./Contact.module.css";

export function Contact() {
  const { state, send } = useConsole(projects.length, "asleep");
  const address = useRef<HTMLAnchorElement>(null);
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setStatus("copied");
      send("emailCopied");
    } catch {
      // Clipboard blocked: select the address so Cmd/Ctrl+C still works.
      getSelection()?.selectAllChildren(address.current!);
      setStatus("manual");
    }
  }

  return (
    <footer id="contact" className={css.contact}>
      <h2>Got something worth waking the cat for?</h2>
      <div className={css.row}>
        <a ref={address} href={`mailto:${site.email}`} className={css.email}>{site.email}</a>
        <button onClick={copy} className={`pill ${css.copy}`}>Copy email</button>
        <p role="status" className={css.status}>
          {status === "copied" && "Copied"}
          {status === "manual" && "Address selected. Press Ctrl+C or Cmd+C."}
        </p>
      </div>
      {site.openForWork && (
        <div className={css.hire}>
          <p>I&apos;m open for freelance UI work.</p>
          <a href={site.fastwork} target="_blank" rel="noreferrer" className={`pill ${css.fastwork}`}>Hire me on Fastwork</a>
        </div>
      )}
      <p className={css.social}>
        {site.socials.map((s) => <a key={s.name} href={s.url} target="_blank" rel="noreferrer">{s.name}</a>)}
      </p>
      <button className={css.cat} data-mood={state.mood} onClick={() => send("poke")} aria-label="Poke the cat">
        <CukingFace mood={state.mood} />
      </button>
    </footer>
  );
}
