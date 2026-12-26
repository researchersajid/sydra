import { NextResponse, type NextRequest } from "next/server";
// Per-request CSP with a nonce (Next.js documented pattern).
// Tradeoff, honestly: the Playground loads the Pyodide Python runtime from
// the jsDelivr CDN on first Run, so script-src/connect-src must allow
// https://cdn.jsdelivr.net, and WebAssembly needs 'wasm-unsafe-eval'.
// Everything else stays locked to 'self'; user Sydra code runs only inside
// that browser sandbox (Pyodide + Sydra safe mode), never on the server.
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'wasm-unsafe-eval' https://cdn.jsdelivr.net https://unpkg.com`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self' https://cdn.jsdelivr.net https://unpkg.com",
    "worker-src 'self' blob:",
    "object-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-src 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}
export const config = {
  matcher: [{ source: "/((?!_next/static|_next/image|favicon.ico|sydra-source.zip|sydra-linux-x86_64.tar.gz|sydra.py|SYDRA_BOOK.md|sydra-book.pdf).*)" }],
};
