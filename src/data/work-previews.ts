import { writeFile } from "node:fs/promises";
import type { AstroIntegration } from "astro";
import sharp from "sharp";
import { career } from "./career";
import { fetchOgImage } from "./document";

async function getPreview(website: string) {
  const url = await fetchOgImage(website);
  if (!url.startsWith("https://")) throw new Error("Expected HTTPS og:image");
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`HTTP ${String(response.status)}`);
  return sharp(await response.arrayBuffer())
    .resize(640, 336, { fit: "contain", background: "white" })
    .webp({ quality: 90 })
    .toBuffer();
}

export const workPreviews: AstroIntegration = {
  name: "work-previews",
  hooks: {
    "astro:build:done": async ({ dir, logger }) => {
      // Astro has already copied the fallback images from public/work.
      await Promise.all(
        career.map(async ({ id, website }) => {
          const preview = await getPreview(website).catch((error: unknown) => {
            logger.warn(`Using saved OG image for ${id}: ${String(error)}`);
          });
          if (preview)
            await writeFile(new URL(`work/${id}.webp`, dir), preview);
        }),
      );
    },
  },
};
