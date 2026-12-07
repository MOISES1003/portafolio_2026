import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: 'vogqeu9h844mgscu.public.blob.vercel-storage.com',
      },
      {
        protocol: "https",
        hostname: '*.public.blob.vercel-storage.com',
      }
    ]
  },
  // ← PRISMA + TURBOPACK + VERCEL
  turbopack: {
    resolveAlias: {
      "@prisma/client": "./node_modules/.prisma/client",
      ".prisma/client": "./node_modules/.prisma/client"
    }
  },
  serverExternalPackages: ["@prisma/client", "pg"]
};

export default nextConfig;