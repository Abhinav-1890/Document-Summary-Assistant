import type { NextConfig } from "next";

// Document processing (PDF parsing, OCR) must never run on the Edge runtime,
// so no `runtime: "edge"` config appears anywhere in this project. The
// summarize route explicitly opts into the Node.js runtime itself.
const nextConfig: NextConfig = {
  eslint: {
    dirs: ["app", "components", "lib", "types", "tests"],
  },
};

export default nextConfig;
