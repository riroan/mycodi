import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@mycodi/engine"],
  images: { unoptimized: true },
};

export default config;
