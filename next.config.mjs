/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ['dashboard.localhost'],
  // never package private files with the app
  outputFileTracingExcludes: {
    '/*': ['./generate_formats/**', './data/**', './.env*', './*firebase-adminsdk*.json'],
  },
  experimental: {
    serverActions: { bodySizeLimit: '4mb' },
  },
}

export default nextConfig
