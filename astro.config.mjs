import { defineConfig, fontProviders } from "astro/config";
import { workPreviews } from "./src/data/work-previews.ts";

export default defineConfig({
  site: "https://imaikosuke.dev",
  integrations: [
    workPreviews,
    {
      name: "brick-preview",
      hooks: {
        "astro:config:setup": ({ command, injectRoute }) => {
          if (command === "dev")
            injectRoute({
              pattern: "/dev/lego",
              entrypoint: "./src/components/lego/BrickPreview.astro",
            });
        },
      },
    },
  ],
  vite: {
    build: {
      // Inline small route styles while keeping scripts external for script-src 'self'.
      assetsInlineLimit: (path, content) =>
        path.endsWith(".css") && content.length < 4096,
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
