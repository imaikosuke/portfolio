import { AST_NODE_TYPES } from "@typescript-eslint/types";
import { dirname, resolve, sep } from "node:path";
import type { AST } from "astro-eslint-parser";
import type { Rule } from "eslint";

type Tag = AST.JSXOpeningElement;

function attribute(tag: Tag, name: string) {
  for (const attr of tag.attributes) {
    if (attr.type === "JSXSpreadAttribute") continue;
    const key =
      attr.name.type === "JSXNamespacedName"
        ? `${attr.name.namespace.name}:${attr.name.name.name}`
        : attr.name.name;
    if (key.toLowerCase() === name) return attr;
  }
  return undefined;
}

// Keep dynamic expressions distinct from absent and empty attributes.
// The browser tests check the actual values after Astro has rendered them.
function value(tag: Tag, name: string) {
  const attr = attribute(tag, name);
  if (!attr) return undefined;
  const node = attr.value;
  if (node === null) return "";
  const expr = node.type === "JSXExpressionContainer" ? node.expression : node;
  if (expr.type === AST_NODE_TYPES.Literal)
    return String(expr.value ?? "").trim();
  if (expr.type === AST_NODE_TYPES.UnaryExpression && expr.operator === "-")
    return "";
  if (expr.type === AST_NODE_TYPES.Identifier && expr.name === "undefined")
    return "";
  if (expr.type === AST_NODE_TYPES.TemplateLiteral && !expr.expressions.length)
    return expr.quasis[0]?.value.raw.trim();
  return null;
}

function hasSize(tag: Tag, name: string) {
  const size = value(tag, name);
  return size === null || (size !== undefined && /^[1-9]\d*$/.test(size));
}

export const media = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      size: "Reserve space with positive width and height on <{{tag}}> to avoid layout shifts.",
      priority: "Do not lazy-load a high-priority image.",
      frame: 'Use loading="lazy" for embedded frames.',
      preload:
        "Set preload to none or metadata to avoid downloading media on page load.",
    },
  },
  create(context: Rule.RuleContext) {
    return {
      JSXOpeningElement(node: Tag) {
        if (node.name.type !== "JSXIdentifier") return;
        const tag = node.name.name;
        if (
          ["img", "video", "iframe"].includes(tag) &&
          (!hasSize(node, "width") || !hasSize(node, "height"))
        )
          context.report({ loc: node.loc, messageId: "size", data: { tag } });
        const lazy = value(node, "loading")?.toLowerCase() === "lazy";
        if (tag === "iframe" && !lazy)
          context.report({ loc: node.loc, messageId: "frame" });
        if (
          ["img", "Image", "Picture"].includes(tag) &&
          lazy &&
          (value(node, "fetchpriority")?.toLowerCase() === "high" ||
            attribute(node, "priority"))
        )
          context.report({ loc: node.loc, messageId: "priority" });
        if (
          (tag === "audio" || tag === "video") &&
          !["none", "metadata"].includes(value(node, "preload") ?? "")
        )
          context.report({ loc: node.loc, messageId: "preload" });
      },
    };
  },
};

export const scripts = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      entry:
        'Use <script src="../scripts/example.ts"></script> so Astro bundles the script and ESLint checks its types.',
    },
  },
  create(context: Rule.RuleContext) {
    const scriptsDir = resolve(context.cwd, "src/scripts");
    return {
      'JSXOpeningElement[name.name="script"]'(node: Tag) {
        const src = attribute(node, "src")?.value;
        const bundled =
          node.attributes.length === 1 &&
          src?.type === AST_NODE_TYPES.Literal &&
          typeof src.value === "string" &&
          /^\.\.?\/.+\.ts$/.test(src.value) &&
          resolve(dirname(context.filename), src.value).startsWith(
            scriptsDir + sep,
          );
        // This tiny external script must run before the first Home paint.
        const intro =
          context.filename ===
            resolve(context.cwd, "src/layouts/SiteLayout.astro") &&
          node.attributes.length === 2 &&
          attribute(node, "is:inline") &&
          src?.type === "JSXExpressionContainer" &&
          src.expression.type === AST_NODE_TYPES.Identifier &&
          src.expression.name === "introScript";
        if ((!bundled && !intro) || node.parent?.children.length)
          context.report({ loc: node.loc, messageId: "entry" });
      },
    };
  },
};

export const pageMetadata = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      layout:
        "Render the page in SiteLayout with a non-empty title and description.",
    },
  },
  create(context: Rule.RuleContext) {
    let found = false;
    return {
      'JSXOpeningElement[name.name="SiteLayout"]'(node: Tag) {
        found = true;
        const fields = [value(node, "title"), value(node, "description")];
        if (fields.includes(undefined) || fields.includes(""))
          context.report({ loc: node.loc, messageId: "layout" });
      },
      "Program:exit"(node: Rule.Node) {
        if (!found) context.report({ node, messageId: "layout" });
      },
    };
  },
};

export const documentHead = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      missing:
        "SiteLayout must have exactly one <head> with one title, viewport, description and canonical link.",
    },
  },
  create(context: Rule.RuleContext) {
    let heads = 0;
    return {
      'JSXOpeningElement[name.name="head"]'(head: Tag) {
        heads++;
        const tags =
          head.parent?.children.flatMap((child) =>
            child.type === "JSXElement" ? [child.openingElement] : [],
          ) ?? [];
        function count(name: string, attr?: string, expected?: string) {
          return tags.filter(
            (tag) =>
              tag.name.type === "JSXIdentifier" &&
              tag.name.name === name &&
              (!attr || value(tag, attr) === expected),
          ).length;
        }
        if (
          count("title") !== 1 ||
          count("meta", "name", "viewport") !== 1 ||
          count("meta", "name", "description") !== 1 ||
          count("link", "rel", "canonical") !== 1
        )
          context.report({ loc: head.loc, messageId: "missing" });
      },
      "Program:exit"(node: Rule.Node) {
        if (heads !== 1) context.report({ node, messageId: "missing" });
      },
    };
  },
};
