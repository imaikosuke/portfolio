import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
  site: "https://imaikosuke.dev",
  redirects: {
    "/works": "/work",
    "/contacts": "/contact",
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: "LINE Seed JP",
      cssVariable: "--font-line-seed-jp",
      weights: [400, 700],
      styles: ["normal"],
      subsets: ["latin", "japanese"],
    },
  ],
});
