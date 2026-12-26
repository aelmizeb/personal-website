import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",       // Static export for GitHub Pages
  trailingSlash: true,    // Pages are written as /path/index.html, so /path and /path/ both resolve
  images: {
    unoptimized: true,    // No image optimization server in a static export
  },
};

export default nextConfig;
