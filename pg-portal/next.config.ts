import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
  experimental: {
    // Allows server components to use Prisma without bundling issues
  },
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
};

export default nextConfig;
