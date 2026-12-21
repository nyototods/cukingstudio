"use client";
import dynamic from "next/dynamic";
import { useRef } from "react";
import { useConsole } from "@/console/useConsole";
import { projects } from "@/content/projects";

const ConsoleCanvas = dynamic(() => import("@/console/ConsoleCanvas"), { ssr: false });
const cartridges = projects.map((p) => ({ title: p.title, color: p.color, text: p.text, cover: p.images.cover.src }));

export default function Lab() {
  const { state, send } = useConsole(projects.length);
  const progress = useRef(0);
  return (
    <main style={{ height: "100vh", position: "relative" }}>
      <ConsoleCanvas state={state} send={send} cartridges={cartridges} progress={progress} active still={false} onOpen={() => {}} />
      <input type="range" min={0} max={1} step={0.01} defaultValue={0} aria-label="zoom" style={{ position: "absolute", bottom: 10, left: 10 }}
        onChange={(e) => (progress.current = +e.target.value)} />
    </main>
  );
}
