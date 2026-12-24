/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  env: {
    NEXT_PUBLIC_VERCEL_ENV: process.env.VERCEL_ENV || "",
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.aibyfaraz.com",
      },
    ],
  },
  transpilePackages: ["framer-motion", "lucide-react"],
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  webpack: (config) => {
    config.resolve.symlinks = false;
    return config;
  },
  async redirects() {
    return [
      // Consolidate duplicate /services/video-editing alias into established /video-editing
      {
        source: "/services/video-editing",
        destination: "/video-editing",
        permanent: true,
      },
    ];
  },
  async headers() {
    const isPreview =
      process.env.VERCEL_ENV === "preview" ||
      process.env.NEXT_PUBLIC_IS_PREVIEW === "true";

    const reportOnlyCsp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.clarity.ms https://challenges.cloudflare.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://www.aibyfaraz.com https://www.google-analytics.com",
      "media-src 'self' blob:",
      "font-src 'self' data:",
      "connect-src 'self' https://api.web3forms.com https://www.google-analytics.com https://region1.google-analytics.com https://www.clarity.ms https://challenges.cloudflare.com",
      "frame-src 'self' https://challenges.cloudflare.com https://cal.com https://app.cal.com https://calendly.com",
      "worker-src 'self' blob:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
    ].join("; ");

    const globalHeaders = [
      {
        key: "X-Content-Type-Options",
        value: "nosniff",
      },
      {
        key: "Referrer-Policy",
        value: "strict-origin-when-cross-origin",
      },
      {
        key: "X-Frame-Options",
        value: "SAMEORIGIN",
      },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=()",
      },
      {
        key: "Strict-Transport-Security",
        value: "max-age=31536000; includeSubDomains",
      },
      {
        key: "Content-Security-Policy-Report-Only",
        value: reportOnlyCsp,
      },
    ];

    if (isPreview) {
      globalHeaders.push({
        key: "X-Robots-Tag",
        value: "noindex, nofollow",
      });
    }

    const privateNoIndexHeaders = [
      {
        key: "X-Robots-Tag",
        value: "noindex, nofollow",
      },
      {
        key: "Cache-Control",
        value: "private, no-store, max-age=0",
      },
    ];

    return [
      {
        source: "/images/:all*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/admin/:path*",
        headers: privateNoIndexHeaders,
      },
      {
        source: "/api/:path*",
        headers: privateNoIndexHeaders,
      },
      {
        source: "/login",
        headers: privateNoIndexHeaders,
      },
      {
        source: "/thank-you",
        headers: privateNoIndexHeaders,
      },
      {
        source: "/(.*)",
        headers: globalHeaders,
      },
    ];
  },
};

export default nextConfig;
