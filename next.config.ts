import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdf-parse", "@napi-rs/canvas", "tesseract.js"],
  outputFileTracingIncludes: {
    "/api/documents/parse": ["./eng.traineddata"],
  },
};

export default nextConfig;
