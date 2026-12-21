import blockhub from "./images/blockhub.json";
import financer from "./images/financer.json";
import lapakinstan from "./images/lapakinstan.json";
import moda from "./images/moda.json";
import purwakala from "./images/purwakala.json";
import sebyswap from "./images/sebyswap.json";
import tonera from "./images/tonera.json";

export type ProjectImage = { src: string; width: number; height: number };
export type ProjectImages = { cover: ProjectImage; full: ProjectImage[]; gallery: ProjectImage[] };
export type Credit = { name: string; role: string; url?: string };
export type Project = {
  slug: string;
  title: string;
  kind: string;
  summary: string;
  /** Panel colour behind the design, and the text colour that sits on it. */
  color: string;
  text: string;
  /** null = not known yet. `npm run check:publish` lists what is missing. */
  year: string | null;
  role: string | null;
  /** null = not known yet. [] = solo work. "friend" = Dan and one friend, both on UI, pages split; name to follow. */
  credits: Credit[] | "friend" | null;
  /** Where to play it, for games. */
  play?: string;
  /** Set when the gallery shows sketches instead of screens. `alts` follows the gallery order. */
  sketches?: { note: string; alts: string[] };
  images: ProjectImages;
};

export const projects: Project[] = [
  {
    slug: "purwakala",
    title: "Purwakala",
    kind: "Visual novel, class assignment",
    summary:
      "Nara walks you through Museum Ranggawarsita in Semarang to meet ten wayang suket, puppets woven from grass. Each one talks, takes questions, then quizzes you.",
    color: "#7A1B1E",
    text: "#F8E6C2",
    year: "2026",
    role: "UI and character design",
    // A friend is generating the wayang voices with AI. Mention both once that version is live.
    credits: [],
    play: "https://purwakala.netlify.app/",
    sketches: {
      note: "Nara started as my pen sketches. ChatGPT turned them into the final character art and made the menu background.",
      alts: [
        "Pen sketch of Nara from the front, with messy hair, a compass on the chest strap and a shoulder bag",
        "Pen sketch of Nara from the front, side and back",
      ],
    },
    images: purwakala,
  },
  {
    slug: "blockhub",
    title: "Blockhub",
    kind: "Minecraft event platform",
    summary:
      "A home for Minecraft tournaments, manhunts and speedruns, with live countdowns, a leaderboard and room for creators to host their own.",
    color: "#7DDC4B",
    text: "#1C2A12",
    year: null,
    role: "UI design",
    credits: [],
    images: blockhub,
  },
  {
    slug: "lapakinstan",
    title: "lapakinstan",
    kind: "AI website builder for small shops",
    summary:
      "Small shop owners answer five short questions and get an online store. This covers the whole trip: landing page, setup, payment and the dashboard they run the shop from.",
    color: "#2355E3",
    text: "#FFFFFF",
    year: null,
    role: "UI design",
    credits: [],
    images: lapakinstan,
  },
  {
    slug: "tonera",
    title: "Tonera",
    kind: "Fitness app website",
    summary: "A landing page for a workout assistant that builds a plan around you, then keeps score of your progress.",
    color: "#D8FF00",
    text: "#1E211F",
    year: null,
    role: "UI design",
    credits: "friend",
    images: tonera,
  },
  {
    slug: "moda",
    title: "MØDA",
    kind: "Furniture store",
    summary: "A quiet storefront for furniture and everyday objects, where the photography does the selling.",
    color: "#D9582F",
    text: "#FFF6EC",
    year: null,
    role: "UI design",
    credits: "friend",
    images: moda,
  },
  {
    slug: "sebyswap",
    title: "SebySwap",
    kind: "Crypto swap app",
    summary: "A landing page and a trading screen for swapping tokens, with price, fees and slippage visible before you commit.",
    color: "#5CE6B8",
    text: "#0B2A20",
    year: null,
    role: "UI design",
    credits: [],
    images: sebyswap,
  },
  {
    slug: "financer",
    title: "Financer",
    kind: "Personal finance website",
    summary: "A landing page for keeping every account, transaction and exchange rate in one place.",
    color: "#8DB4FF",
    text: "#14213D",
    year: null,
    role: "UI design",
    credits: "friend",
    images: financer,
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export function getNextProject(slug: string): Project {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
}

export function missingForPublish(list: Project[]): string[] {
  return list.flatMap((p) => [
    ...(p.role === null ? [`${p.slug}: role`] : []),
    ...(p.credits === null ? [`${p.slug}: credits`] : []),
  ]);
}
