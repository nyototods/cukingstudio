import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Newsreader, Jersey_10 } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

const sans = Bricolage_Grotesque({ subsets: ["latin", "latin-ext"], axes: ["wdth", "opsz"], variable: "--font-sans" });
const serif = Newsreader({ subsets: ["latin"], style: ["italic"], weight: ["300", "400"], variable: "--font-serif" });
const pixel = Jersey_10({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-pixel" });

export const metadata: Metadata = {
  title: { default: site.name, template: `%s by ${site.name}` },
  description: site.tagline,
  openGraph: { title: site.name, description: site.tagline, type: "website" },
};
export const viewport: Viewport = { themeColor: "#F8F4E9" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${pixel.variable}`}>
      <body>{children}</body>
    </html>
  );
}
