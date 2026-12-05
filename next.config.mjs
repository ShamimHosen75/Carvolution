/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  output: process.env.STATIC_EXPORT ? "export" : undefined,
  images: { unoptimized: true },
  transpilePackages: ["three"],
};
export default nextConfig;
