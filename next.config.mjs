const project = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const config = {
  devIndicators: false,
  poweredByHeader: false,
  images: {
    remotePatterns:
      project && dataset
        ? [
            {
              protocol: "https",
              hostname: "cdn.sanity.io",
              pathname: "/images/" + project + "/" + dataset + "/**",
            },
          ]
        : [],
  },
  async redirects() {
    return [
      {
        source: "/ar/:path*",
        destination: "/en/:path*?translate=ar",
        permanent: false,
      },
      { source: "/", destination: "/en", permanent: false },
      { source: "/admin/:path*", destination: "/studio", permanent: false },
      {
        source:
          "/:section(about|team|programmes|projects|partners|impact|news|reports|careers|contact|donate|search|gallery|safeguarding)/:path*",
        destination: "/en/:section/:path*",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "no-referrer" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};
export default config;
