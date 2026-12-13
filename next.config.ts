import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    root: process.cwd(),
  },
  webpack: (config) => {
    config.resolve ??= {};
    config.resolve.alias = {
      ...(config.resolve.alias ?? {}),
      '@genkit-ai/firebase': false,
      '@opentelemetry/exporter-jaeger': false,
    };

    return config;
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
    optimizePackageImports: ['lucide-react', 'recharts'],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'api.dicebear.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default function config(phase: string): NextConfig {
  if (phase !== PHASE_DEVELOPMENT_SERVER) return nextConfig;

  // Webpack and Turbopack emit incompatible server runtimes.
  const bundler = process.env.TURBOPACK ? 'turbo' : 'webpack';
  const preview = process.env.CIVICLENS_PREVIEW === '1' ? '-preview' : '';
  return { ...nextConfig, distDir: `.next-${bundler}-dev${preview}` };
}
