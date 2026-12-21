import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // `npm run build` writes a plain folder, out/, ready to drop on Netlify.
  output: "export",
  // Netlify adds the slash anyway; matching it avoids a redirect on every page.
  trailingSlash: true,
};

export default nextConfig;
