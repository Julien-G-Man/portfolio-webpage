/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // The playground pauses training from the page while Python is busy in a
  // worker, which needs SharedArrayBuffer, which browsers only allow on
  // cross-origin isolated pages. Scoped to /playground so the rest of the site
  // is unaffected.
  async headers() {
    return [
      {
        source: '/playground/:path*',
        headers: [
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Cross-Origin-Embedder-Policy', value: 'require-corp' },
        ],
      },
    ]
  },
}

export default nextConfig
