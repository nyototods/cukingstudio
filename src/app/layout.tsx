import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Jersey_10 } from "next/font/google";
import { site } from "@/content/site";
import { CartridgeProvider } from "@/motion/Cartridge";
import { SmoothScroll } from "@/motion/SmoothScroll";
import "./globals.css";

const sans = Bricolage_Grotesque({ subsets: ["latin", "latin-ext"], axes: ["wdth", "opsz"], variable: "--font-sans" });
const pixel = Jersey_10({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-pixel" });

export const metadata: Metadata = {
  // Set this to the real address when the site goes live, so link previews work.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: site.name, template: `%s by ${site.name}` },
  description: site.tagline,
  openGraph: { title: site.name, description: site.tagline, type: "website" },
};
export const viewport: Viewport = { themeColor: "#F8F4E9" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Browser extensions add attributes to <html> before React loads; ignore those.
  return (
    <html lang="en" className={`${sans.variable} ${pixel.variable}`} suppressHydrationWarning>
      <body>
        <SmoothScroll />
        <CartridgeProvider>{children}</CartridgeProvider>
      </body>
    </html>
  );
}
