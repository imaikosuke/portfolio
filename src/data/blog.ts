import { decodeXML } from "entities";
import { ELEMENT_NODE } from "ultrahtml";
import { querySelector, querySelectorAll } from "ultrahtml/selector";
import snapshot from "./blog-snapshot.json";
import { fetchDocument, fetchOgImage } from "./document";
import { site } from "./site";

const postCount = 3;

async function getCover(href: string) {
  try {
    return await fetchOgImage(href);
  } catch (error) {
    console.warn("Blog thumbnail unavailable", href, error);
  }
  return snapshot.find((post) => post.href === href)?.cover ?? "/favicon.png";
}

export async function latestPosts() {
  try {
    const { document: feed } = await fetchDocument(site.blogRssUrl);
    const posts = querySelectorAll(feed, "item").slice(0, postCount);
    if (!posts.length) throw new Error("Empty blog feed");

    return await Promise.all(
      posts.map(async (item) => {
        const read = (tag: string) => {
          const element = querySelector(item, tag);
          const node =
            element?.type === ELEMENT_NODE ? element.children[0] : undefined;
          if (!node || typeof node.value !== "string")
            throw new Error(`Missing RSS field: ${tag}`);
          return decodeXML(node.value);
        };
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
