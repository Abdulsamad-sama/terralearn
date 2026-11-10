import dns from "node:dns";
import type { NextConfig } from "next";
import withPayload from "@payloadcms/next/withPayload";

dns.setDefaultResultOrder("ipv4first");

const nextConfig: NextConfig = {
  experimental: {
    cpus: 2,
  },
};

export default withPayload(nextConfig);
