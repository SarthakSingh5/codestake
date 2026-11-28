import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  turbopack: {},
  async redirects() {
    return [
      {
        source: "/wallet",
        destination: "/ledger",
        permanent: true,
      },
      {
        source: "/wallet/:path*",
        destination: "/ledger/:path*",
        permanent: true,
      },
    ];
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = { type: 'memory' };
    }
    return config;
  },
};

export default nextConfig;
