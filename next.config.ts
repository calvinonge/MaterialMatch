import type { NextConfig } from 'next'
const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  allowedDevOrigins: ['127.0.0.1', '*.paradev.com', '*.preview.paradev.com'],
  outputFileTracingIncludes: { '/api/*': ['./migrations/*.sql'] },
  experimental: { cpus: 3 },
}
export default config
