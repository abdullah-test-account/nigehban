/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Static export: the app is frontend-only (no API routes / server actions),
  // so it can be hosted as plain static files on Netlify. This also avoids
  // the @netlify/plugin-nextjs server-handler upload, which kept failing
  // with a Netlify API 500 on 2026-12-07.
  output: "export",
  images: { unoptimized: true },
};
module.exports = nextConfig;
