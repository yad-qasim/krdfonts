import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prevent font files from being bundled into serverless functions
  outputFileTracingExcludes: {
    "*": [
      "fonts/**/*",
      "**/fonts/**/*",
      "**/*.ttf",
      "**/*.otf", 
      "**/*.woff2",
      "public/fonts/**/*"
    ],
  },
  // External packages to prevent bundling
  serverExternalPackages: [],
};

export default nextConfig;
