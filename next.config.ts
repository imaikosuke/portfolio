import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "books.google.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "music.imaikosuke.dev",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
