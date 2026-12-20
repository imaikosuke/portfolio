import { defineConfig } from "cf/config";

export default defineConfig(({ mode }) => ({
  worker: {
    name: "portfolio",
    compatibilityDate: "2026-12-16",
    workersDev: false,
    previewUrls: true,
    // Only the one-time domain setup needs zone permissions.
    ...(mode === "domain" && { domains: ["imaikosuke.dev"] }),
    assets: {
      htmlHandling: "drop-trailing-slash",
    },
  },
}));
