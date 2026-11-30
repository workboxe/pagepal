import path from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  // The shared folder sits one level above this app.
  turbopack: { root: path.join(__dirname, "..") },
  outputFileTracingRoot: path.join(__dirname, ".."),
  devIndicators: false,
};

export default config;
