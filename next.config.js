/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['motion-dom', 'motion', 'motion-utils', 'framer-motion'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
      // Essay images from the Substack feeds on /words
      { protocol: 'https', hostname: 'substack-post-media.s3.amazonaws.com' },
      { protocol: 'https', hostname: 'substackcdn.com' },
    ],
  },
  webpack: (config) => {
    config.resolve.alias.canvas = false
    return config
  },
}

module.exports = nextConfig
