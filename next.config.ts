import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/api/sales": ["./data/sales_data.csv"],
  },
};

export default nextConfig;
