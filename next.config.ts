import dns from "node:dns";
import net from "node:net";
import type { NextConfig } from "next";
import withPayload from "@payloadcms/next/withPayload";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamily === "function") {
  net.setDefaultAutoSelectFamily(false);
}

const nextConfig: NextConfig = {
  experimental: {
    cpus: 2,
  },
};

export default withPayload(nextConfig);
