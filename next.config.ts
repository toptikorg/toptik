import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/img-trim": ["./public/images/journal/brics-20261206/*", "./public/images/journal/mandarina-20261012/*", "./public/images/journal/products-20261004/*", "./public/knirps/*.jpg", "./public/editorial/bellagio-legacy-20261207/front.jpg"],
    "/api/admin/orders/automation": [
      "./node_modules/@fontsource/noto-sans-hebrew/files/noto-sans-hebrew-hebrew-400-normal.woff",
    ],
  },
  async headers() {
    return [
      {
        source: "/selection-v1.html",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors https://www.toptik.co.il" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        // Start the usual gallery read with the HTML response, before CSS.
        // A filtered document creates its own exact hint in the page instead.
        source: "/carousel",
        missing: [
          { type: "query", key: "brand" },
          { type: "query", key: "category" },
          { type: "query", key: "series" },
          { type: "header", key: "rsc" },
        ],
        headers: [{
          key: "Link",
          value: '</api/carousel/first-page>; rel=preload; as=fetch; crossorigin=anonymous; fetchpriority=high',
        }],
      },
      {
        // Keep private/admin surfaces out of search while allowing public pages.
        source: "/:path*",
        has: [{ type: "host", value: "admin.toptik.co.il" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      ...["admin", "dashboard", "settings", "setup", "login", "reset", "auth"].map((path) => ({
        source: `/${path}/:path*`,
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
      // The image route sets its own result-specific directive after validating
      // and decoding a catalog photo. A blanket API header overrides that value.
      ...["/api", "/api/:path((?!img-trim$).*)"].map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [
        {
          // Only missing public documents requested as Markdown. Existing
          // routes, ordinary navigation, assets and admin/API stay untouched.
          source: "/:missing((?!(?:api|_next|admin|auth|dashboard|login|reset|settings|setup)(?:/|$)).+)",
          has: [
            { type: "host", value: "landing.toptik.co.il" },
            { type: "header", key: "accept", value: ".*text/markdown.*" },
          ],
          destination: "/api/public-document-not-found",
        },
      ],
    };
  },
  async redirects() {
    return [
      ...([
        ["/about", "https://www.toptik.co.il/pages/%D7%90%D7%95%D7%93%D7%95%D7%AA"],
        ["/contact", "https://www.toptik.co.il/pages/contact"],
        ["/privacy", "https://www.toptik.co.il/policies/privacy-policy"],
      ] as const).map(([source, destination]) => ({
        source, destination, permanent: true,
        has: [{ type: "host" as const, value: "landing.toptik.co.il" }],
      })),
      ...["site.toptik.co.il", "toptik-iota.vercel.app"].map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host }],
        destination: "https://landing.toptik.co.il/:path*",
        permanent: true,
      })),
      // 2026-10-20: twelve single model articles were merged into three
      // comparison articles; keep the old URLs pointing at their replacement.
      // Keep in sync with src/lib/editorial/mandarina-hub-redirects.json.
      ...([
        ["mandarina-duck-mellow-leather-fzt46", "mandarina-duck-city-bags-compared"],
        ["mandarina-duck-md20-qmt39", "mandarina-duck-city-bags-compared"],
        ["mandarina-duck-revival-2-0-oxt03", "mandarina-duck-city-bags-compared"],
        ["mandarina-duck-mellow-leather-fzt10", "mandarina-duck-city-bags-compared"],
        ["mandarina-duck-md20-leather-tktv8", "mandarina-duck-city-bags-compared"],
        ["mandarina-duck-mellow-leather-fzt82", "mandarina-duck-city-bags-compared"],
        ["mandarina-duck-revival-2-0-oxt01", "mandarina-duck-city-bags-compared"],
        ["mandarina-duck-revival-2-0-oxm04", "mandarina-duck-pouches-toiletry-compared"],
        ["mandarina-duck-md20-qmmo1", "mandarina-duck-pouches-toiletry-compared"],
        ["mandarina-duck-eco-coated-osn02", "mandarina-duck-pouches-toiletry-compared"],
        ["mandarina-duck-eco-coated-osv04", "mandarina-duck-suitcase-and-weekender"],
        ["mandarina-duck-revival-2-0-oxb01", "mandarina-duck-suitcase-and-weekender"],
      ] as const).map(([from, to]) => ({
        source: `/journal/${from}`,
        destination: `/journal/${to}`,
        permanent: true,
      })),
      // 2026-10-22: thin single-model guides were consolidated into richer
      // comparison articles. Permanent redirects preserve their search value.
      ...([
        ["samsonite-pro-dlx6-17-work-trip", "samsonite-laptop-backpacks-pro-dlx-6-vs-biz2go-vs-guardit"],
        ["mandarina-md20-qmtx5-city-day", "mandarina-duck-md20-vs-md20-leather-vs-md20-lux-bags"],
        ["mandarina-fzt73-light-daily-carry", "mandarina-duck-mellow-leather-vs-revival-vs-daisy-bags"],
        ["brics-x-collection-wheeled-pilot-case-bxl38124", "underseat-and-wheeled-business-bags-urbify-vs-brics-vs-eco-coated"],
      ] as const).map(([from, to]) => ({
        source: `/journal/${from}`,
        destination: `/journal/${to}`,
        permanent: true,
      })),
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75, 85, 100],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.shopify.com', pathname: '/s/files/1/0622/8082/7130/**' },
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
    localPatterns: [
      {
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
