import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // QA fixture builds (ORINDLE_FIXTURE_BUILD=1) get their own output directory so a
  // fixtures build and a production build can run side by side on different ports.
  // Production must never set ORINDLE_ENABLE_TEST_FIXTURES or ORINDLE_FIXTURE_BUILD.
  ...(process.env.ORINDLE_FIXTURE_BUILD === "1" ? { distDir: ".next-fixtures" } : {}),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
