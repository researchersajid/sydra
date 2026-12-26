import type { NextConfig } from "next";
// Security headers applied to every response. The Content-Security-Policy
// (with a per-request nonce) is set in proxy.ts; the static hardening
// headers live here. poweredByHeader off so we don't advertise the stack.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];
const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The book PDF is embedded in an iframe on /book so visitors can
      // scroll/read it inside the site (download stays optional).
      // Same-origin framing only; every other page stays DENY.
      { source: "/sydra-book.pdf", headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }] },
    ];
  },
};
export default nextConfig;
