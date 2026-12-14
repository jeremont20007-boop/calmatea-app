import type { NextConfig } from 'next'

// Sitio estático para Cloudflare Pages (los headers de seguridad van en public/_headers).
const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
}

export default nextConfig
