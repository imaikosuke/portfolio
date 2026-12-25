import { defineConfig, fontProviders } from "astro/config";
import { workPreviews } from "./src/data/work-previews.ts";

export default defineConfig({
  site: "https://imaikosuke.dev",
  integrations: [workPreviews],
  vite: {
    build: {
      // Serve even small module scripts from our origin under script-src 'self'.
      assetsInlineLimit: 0,
      rolldownOptions: {
        output: {
          codeSplitting: {
            // Cache the engine independently of changes to the ring.
            groups: [
              { name: "three-core", test: /\/three\/build\/three\.core\.js$/ },
              {
                name: "three-renderer",
                test: /\/three\/build\/three\.module\.js$/,
              },
            ],
          },
        },
      },
    },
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
