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
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000",
        pathname: "/api/media/file/**",
      },
      {
        protocol: "https",
        hostname: "terralearn.org",
        pathname: "/api/media/file/**",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/cms",
        destination: "/admin",
        permanent: false,
      },
      {
        source: "/cms/:path*",
        destination: "/admin/:path*",
        permanent: false,
      },
    ];
  },
};

export default withPayload(nextConfig);
