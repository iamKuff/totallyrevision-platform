/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost', 'totallyrevision.com'],
  },
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  },
  experimental: {
    outputFileTracingExcludes: {
      '*': [
        'supabase/.temp/**/*',
        'tests/**/*',
        'scripts/**/*',
        'docker-compose.yml',
        'Dockerfile',
        'nginx.conf',
        'setup.sh',
      ],
    },
  },
}

module.exports = nextConfig
