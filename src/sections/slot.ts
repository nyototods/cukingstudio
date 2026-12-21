import type { Project } from "@/content/projects";
import type { Slot } from "@/motion/Cartridge";

export const slotFor = (p: Project): Slot => ({ href: `/work/${p.slug}/`, title: p.title, color: p.color, text: p.text });
