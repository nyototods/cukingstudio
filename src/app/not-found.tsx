import Link from "next/link";
import { CukingFace } from "@/console/CukingFace";

export default function NotFound() {
  return (
    <main id="main" style={{ minHeight: "100svh", display: "grid", placeContent: "center", justifyItems: "center", gap: 24, padding: 24, textAlign: "center" }}>
      <div style={{ width: "min(320px, 70vw)" }}><CukingFace mood="annoyed" /></div>
      <h1 style={{ fontSize: "clamp(44px, 8vw, 110px)" }}>No cartridge here</h1>
      <p>This page does not exist. Your saved progress is fine.</p>
      <Link className="pill" href="/">Back to the console</Link>
    </main>
  );
}
