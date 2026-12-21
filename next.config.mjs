export default {
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
      {
        source: "/resume/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  poweredByHeader: false,
  // Keep the small portfolio routes available between local editing sessions.
  onDemandEntries: { maxInactiveAge: 30 * 60 * 1000, pagesBufferLength: 14 },
};
