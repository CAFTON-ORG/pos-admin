import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Docker image runs .next/standalone/server.js (see Dockerfile).
  output: "standalone",
};

export default nextConfig;
