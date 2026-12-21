import { About } from "@/sections/About";
import { Contact } from "@/sections/Contact";
import { Hero } from "@/sections/Hero";
import { Nav } from "@/sections/Nav";
import { Print } from "@/sections/Print";
import { Studio } from "@/sections/Studio";
import { Work } from "@/sections/Work";

export default function Home() {
  return (
    <>
      <Nav home />
      <main id="main">
        <Hero />
        <Work />
        <Print />
        <About />
        <Studio />
      </main>
      <Contact />
    </>
  );
}
