import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

/**
 * What the browser may load. Pages are prerendered, so inline scripts cannot carry a per-request nonce and
 * stay allowed; everything else is limited to this site. Calendly and Loom are the only frames we show.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src https://calendly.com https://www.loom.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(dev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  // The invoice PDFs read their fonts from disk.
  serverExternalPackages: ["pdfkit", "pg"],
  outputFileTracingIncludes: { "/studio/**": ["./node_modules/@fontsource/inter/files/inter-latin-{400,500,600}-normal.woff"] },
  headers: async () => [{
    // Private area: never in a search engine, and never kept in a cache.
    source: "/studio/:path*",
    headers: [
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
      { key: "Cache-Control", value: "private, no-store" },
    ],
  }, {
    source: "/(.*)",
    headers: [
      { key: "Content-Security-Policy", value: csp },
      { key: "X-Frame-Options", value: "DENY" }, // the same rule for older browsers
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
    ],
  }],
};

export default nextConfig;
