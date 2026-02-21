import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable strict mode for better development
  reactStrictMode: true,
  
  // Optimize for production
  poweredByHeader: false,
  
  // Image optimization (if you add images later)
  images: {
    domains: [],
  },
};

export default nextConfig;