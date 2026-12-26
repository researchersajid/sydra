# Sydra website (Next.js + React + TypeScript + Tailwind CSS v4 + Motion)

Stack (exact-pinned, latest stable 2026-12-26): Next 16.5.3, React 19.3.1,
TypeScript 7.1.2, Tailwind CSS 4.3.5 (@tailwindcss/postcss, utilities in
markup, tokens in app/globals.css @theme, dark variant on
html[data-theme="dark"]), Motion 15.0.3 (motion/react: hero entrance that
starts visible — never a blank hero — section reveal, card expand,
install OS tabs, demo switch). globals.css keeps only keyframes
(merge stream/grow/float), IDE overlay/token colours, card accent
pseudo-elements/spotlight and hero gradients.

English is the primary language everywhere. The Bengali book is only an
optional secondary link ("Book (Bengali, optional)").

## Run
npm install
npm run build
npm run start

Routes: / (home), /tutorial (14 chapters), /playground, /docs (full English
reference), /download. Downloads and the engine live in public/
(sydra-source.zip, sydra-linux-x86_64.tar.gz, sydra.py, SYDRA_BOOK.md).

## Security
- Per-request nonce CSP in proxy.ts (strict-dynamic, frame-ancestors 'none',
  object-src 'none', base-uri/form-action 'self').
- Hardening headers in next.config.ts: nosniff, Referrer-Policy,
  X-Frame-Options DENY, Permissions-Policy (camera/mic/geo/payment off),
  COOP/CORP same-origin, HSTS, X-Powered-By off.
- Only dangerouslySetInnerHTML is the hard-coded pre-paint theme script in
  layout.tsx (nonce); all code/output renders as text.
- Playground code runs only in the visitor's browser (Pyodide + Sydra safe
  mode). Nothing user-typed reaches the server. No secrets, no API routes.
- Honest tradeoff: Pyodide is loaded from a CDN on first Run, so CSP must
  allow script-src/connect-src for cdn.jsdelivr.net (primary) and unpkg.com
  (fallback), plus 'wasm-unsafe-eval' for WebAssembly. Self-hosting Pyodide
  later would remove the CDN allowance.
- Dependencies are exact-pinned in package.json; keep them updated.

## Deploy (when approved)
Push to GitHub, import in Vercel with framework preset "Next.js"
(root ./, default build/output). Do not deploy the old static files.
