import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  // Prevent font files from being bundled into serverless functions
  outputFileTracingExcludes: {
    "*": ["fonts/**/*"],
  },
};

export default nextConfig;
