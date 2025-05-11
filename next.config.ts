// import createNextIntlPlugin from "next-intl/plugin";

// const withNextIntlPlugin = createNextIntlPlugin();

// const nextConfig = withNextIntlPlugin({
// 	// next-intlの設定
// 	locales: ["en", "ja"],
// 	defaultLocale: "ja",
// });

// export default nextConfig;

import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "placehold.jp",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
