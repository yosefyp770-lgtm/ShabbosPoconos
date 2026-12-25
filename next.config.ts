import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* This site is mostly dynamic (live prices, live availability, admin data),
   * so we don't opt into Cache Components / static prerendering. */
  images: {
    remotePatterns: [],
  },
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
