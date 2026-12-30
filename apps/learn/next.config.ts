import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  transpilePackages: [
    "@terralearn/auth",
    "@terralearn/db",
    "@terralearn/config",
    "@terralearn/lms",
  ],
  // Ship the Prisma query engine with every server route; Next.js can't
  // see that the bundled client loads it (packages/db/src/query-engine.ts).
  outputFileTracingIncludes: {
    "/**": [
      "../../packages/db/src/generated/client/*.node",
      "../../packages/db/src/generated/client/schema.prisma",
    ],
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
