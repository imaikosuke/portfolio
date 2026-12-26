import { decodeXML } from "entities";
import {
  DOCUMENT_NODE,
  ELEMENT_NODE,
  parse,
  type DocumentNode,
} from "ultrahtml";
import { querySelectorAll } from "ultrahtml/selector";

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

export async function fetchDocument(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`${url}: HTTP ${String(response.status)}`);
  const document: unknown = parse(await response.text());
  if (!isDocument(document)) throw new Error("Invalid document");
  return { document, url: response.url };
}

export async function fetchOgImage(href: string) {
  const { document, url } = await fetchDocument(href);
  const image = querySelectorAll(document, 'meta[property="og:image"]')[0];
  const content =
    image?.type === ELEMENT_NODE && image.attributes.content?.trim();
  if (!content) throw new Error("Missing og:image");
  return new URL(decodeXML(content), url).href;
}
