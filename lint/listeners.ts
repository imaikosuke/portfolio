import type { Rule } from "eslint";

type Call = Extract<Rule.Node, { type: "CallExpression" }>;
type Argument = Call["arguments"][number] | undefined;

function property(node: Argument, name: string) {
  if (node?.type !== "ObjectExpression") return;
  for (const prop of node.properties) {
    if (prop.type !== "Property" || prop.computed) continue;
    const key = prop.key;
    if (
      (key.type === "Identifier" && key.name === name) ||
      (key.type === "Literal" && key.value === name)
    )
      return prop.value;
  }
  return undefined;
}

function hasCleanup(options: Argument) {
  const once = property(options, "once");
  if (once?.type === "Literal" && once.value === true) return true;
  const signal = property(options, "signal");
  return (
    signal &&
    signal.type !== "Literal" &&
    !(signal.type === "Identifier" && signal.name === "undefined")
  );
}

function isRouterHook(node: Call, name: unknown) {
  return (
    (name === "astro:page-load" || name === "astro:after-swap") &&
    node.parent.type === "ExpressionStatement" &&
    node.parent.parent.type === "Program"
  );
}

export const listeners: Rule.RuleModule = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      lifecycle:
        "Use { signal } and abort on teardown, or { once: true } for a one-shot global listener.",
      passive:
        "Set passive explicitly for wheel and touch listeners. Use true unless the gesture needs preventDefault().",
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        const {
          callee,
          arguments: [event, , options],
        } = node;
        const target =
          callee.type === "MemberExpression" ? callee.object : undefined;
        const method =
          callee.type === "MemberExpression" ? callee.property : callee;
        if (method.type !== "Identifier" || method.name !== "addEventListener")
          return;
        const name = event?.type === "Literal" ? event.value : undefined;
        if (name === "wheel" || name === "touchstart" || name === "touchmove") {
          const passive = property(options, "passive");
          if (passive?.type !== "Literal" || typeof passive.value !== "boolean")
            context.report({ node, messageId: "passive" });
        }
        if (
          target &&
          (target.type !== "Identifier" ||
            !["window", "document", "globalThis"].includes(target.name))
        )
          return;
        // App-wide router hooks are registered once at module scope.
        if (!isRouterHook(node, name) && !hasCleanup(options))
          context.report({ node, messageId: "lifecycle" });
      },
    };
  },
};
