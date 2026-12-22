import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The PNG routes read these with fs, so tracing has to keep them.
  outputFileTracingIncludes: { "/api/posts/**": ["./public/fonts/**"] },
  experimental: {
    // Photos are resized in the browser to 2160px before upload, which can still pass the 1 MB
    // default. Vercel caps a request body at 4.5 MB.
    serverActions: { bodySizeLimit: "4mb" },
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
};

export default nextConfig;
