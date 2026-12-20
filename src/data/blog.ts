import { decodeXML } from "entities";
import { parse } from "ultrahtml";
import { querySelector, querySelectorAll } from "ultrahtml/selector";
import snapshot from "./blog-snapshot.json";
import { site } from "./site";

const postCount = 3;

async function fetchDocument(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return parse(await response.text());
}

async function getCover(href: string) {
  try {
    const page = await fetchDocument(href);
    const image = querySelector(page, 'meta[property="og:image"]');
    if (image?.attributes.content) return decodeXML(image.attributes.content);
  } catch (error) {
    console.warn("Blog thumbnail unavailable", href, error);
  }
  return snapshot.find((post) => post.href === href)?.cover ?? "/favicon.png";
}

export async function latestPosts() {
  try {
    const feed = await fetchDocument(site.blogRssUrl);
    const posts = querySelectorAll(feed, "item").slice(0, postCount);
    if (!posts.length) throw new Error("Empty blog feed");

    return await Promise.all(
      posts.map(async (item) => {
        const read = (tag: string) =>
          decodeXML(querySelector(item, tag).children[0].value);
        // The blog uses the permalink as the RSS GUID.
        const href = read("guid");
        if (new URL(href).origin !== new URL(site.blogUrl).origin) {
          throw new Error("Unexpected blog origin");
        }
        return {
          title: read("title"),
          href,
          date: new Date(read("pubDate")).toISOString(),
          cover: await getCover(href),
        };
      }),
    );
  } catch (error) {
    console.warn("Using the saved blog posts", error);
    return snapshot.slice(0, postCount);
  }
}
