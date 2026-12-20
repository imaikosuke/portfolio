import { decodeXML } from "entities";
import {
  DOCUMENT_NODE,
  ELEMENT_NODE,
  parse,
  type DocumentNode,
} from "ultrahtml";
import { querySelector, querySelectorAll } from "ultrahtml/selector";
import snapshot from "./blog-snapshot.json";
import { site } from "./site";

const postCount = 3;

function isDocument(value: unknown): value is DocumentNode {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    value.type === DOCUMENT_NODE &&
    "children" in value &&
    Array.isArray(value.children)
  );
}

async function fetchDocument(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  const document: unknown = parse(await response.text());
  if (!isDocument(document)) throw new Error("Invalid blog document");
  return document;
}

async function getCover(href: string) {
  try {
    const page = await fetchDocument(href);
    const image = querySelector(page, 'meta[property="og:image"]');
    if (image?.type === ELEMENT_NODE && image.attributes.content)
      return decodeXML(image.attributes.content);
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
