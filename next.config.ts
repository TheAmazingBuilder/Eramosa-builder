import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep standalone for the dev sandbox. For GitHub Pages / Vercel static export,
  // change to `output: "export"` and set `images: { unoptimized: true }`.
  // See the Deploy dialog in-app for full instructions.
  output: "standalone",
  typescript: {
    ignoreBuildErrors: false,
  },
  reactStrictMode: true,
  // Allow GitHub Pages-style asset prefixes when needed (e.g. /profile-studio/)
  // assetPrefix: process.env.NEXT_PUBLIC_BASE_PATH,
  // basePath: process.env.NEXT_PUBLIC_BASE_PATH,
  images: {
    // shields.io & github-readme-stats serve images directly — no loader needed.
    unoptimized: true,
  },
};

export default nextConfig;
