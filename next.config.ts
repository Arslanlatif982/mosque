import type { NextConfig } from "next";

const config: NextConfig = {
  // The server build carries everything it needs to run. Vercel does its own packaging.
  output: process.env.SERVER_BUILD ? "standalone" : undefined,
  async redirects() {
    return [
      { source: "/volunteering", destination: "/official-imc-volunteering", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};
export default config;
