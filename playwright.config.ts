import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4329";

export default defineConfig({
  testDir: "./tests",
  snapshotPathTemplate: "{testDir}/snapshots/{arg}{ext}",
  updateSnapshots: "none",
  workers: 2,
  reporter: "list",
  expect: {
    timeout: 10_000,
    toHaveScreenshot: { maxDiffPixels: 0, threshold: 0 },
  },
  projects: [
    {
      name: "chromium",
      use: { browserName: "chromium" },
    },
  ],
  use: {
    baseURL,
    viewport: { width: 1440, height: 900 },
    locale: "ja-JP",
    timezoneId: "Asia/Tokyo",
    contextOptions: { reducedMotion: "reduce" },
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: {
      // Repainting only dirty tiles produced different pixels along rounded edges.
      args: [
        "--disable-gpu",
        "--disable-partial-raster",
        "--force-color-profile=srgb",
      ],
    },
  },
  webServer: {
    command: "pnpm preview --ignore-lock --host 127.0.0.1 --port 4329",
    url: baseURL,
  },
});
