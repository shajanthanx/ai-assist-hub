import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A stray lockfile in the home directory confuses Next's workspace-root
  // inference; pin tracing to this project.
  outputFileTracingRoot: process.cwd(),
  // Lint is run separately via `npm run lint`; don't block production builds on it.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
