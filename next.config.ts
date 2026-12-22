import type { NextConfig } from "next";

// The Chromium package finds its binary beside its own real path, which pnpm keeps under .pnpm.
const exportFiles = [
  "./public/fonts/slides/**",
  "./node_modules/.pnpm/@sparticuz+chromium@*/node_modules/@sparticuz/chromium/bin/**",
];

const nextConfig: NextConfig = {
  // Read with fs at runtime, so tracing has to be told: the v1 PNG routes read the fonts, and v2
  // export serves the slide fonts to Chrome and unpacks the serverless Chromium from its bin folder.
  outputFileTracingIncludes: {
    "/api/posts/**": ["./public/fonts/**"],
    "/api/slides/**": exportFiles,
    "/api/render-check": exportFiles,
  },
  experimental: {
    // Photos are resized in the browser to 2160px before upload, which can still pass the 1 MB
    // default. Vercel caps a request body at 4.5 MB.
    serverActions: { bodySizeLimit: "4mb" },
  },
  // Pages API routes (the v2 export) leave packages as runtime requires, so Node would load the
  // real "server-only", which throws. Bundled, Next maps it to its empty module for API routes.
  transpilePackages: ["server-only"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
};

export default nextConfig;
