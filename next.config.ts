// import createNextIntlPlugin from "next-intl/plugin";

// const withNextIntlPlugin = createNextIntlPlugin();

// const nextConfig = withNextIntlPlugin({
// 	// next-intlの設定
// 	locales: ["en", "ja"],
// 	defaultLocale: "ja",
// });

// export default nextConfig;

import { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
