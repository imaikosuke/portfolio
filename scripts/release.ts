import { execFileSync } from "node:child_process";
import { cancel, isCancel, outro, select } from "@clack/prompts";

function git(...args: string[]) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

function releaseTarget() {
  if (
    git("branch", "--show-current") !== "main" ||
    git("status", "--porcelain")
  ) {
    throw new Error("変更をコミットし、main に切り替えてください。");
  }

  const commit = git("rev-parse", "HEAD");
  const refs = git(
    "ls-remote",
    "--refs",
    "--sort=-version:refname",
    "origin",
    "refs/heads/main",
    "refs/tags/v*",
  ).split("\n");
  if (!refs.includes(`${commit}\trefs/heads/main`)) {
    throw new Error("main を origin/main と同期してください。");
  }

  const releaseRef = /^refs\/tags\/v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
  const tags = refs.map((ref) => ref.split("\t")[1]);
  const latest = tags.find((tag) => tag && releaseRef.test(tag));
  return { commit, version: latest?.slice("refs/tags/v".length) ?? "0.0.0" };
}

async function release() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error("対話形式のターミナルで pnpm release を実行してください。");
  }

  const { commit, version } = releaseTarget();
  const [major = "0", minor = "0", patch = "0"] = version.split(".");
  const increment = (part: string) => String(BigInt(part) + 1n);
  const nextMajor = `v${increment(major)}.0.0`;
  const nextMinor = `v${major}.${increment(minor)}.0`;
  const nextPatch = `v${major}.${minor}.${increment(patch)}`;
  const tag = await select({
    message: `現在のバージョンは ${version} です。選択したタグを push して本番リリースを開始します。`,
    options: [
      { label: `Major  ${nextMajor}  破壊的変更`, value: nextMajor },
      { label: `Minor  ${nextMinor}  機能追加`, value: nextMinor },
      { label: `Patch  ${nextPatch}  修正`, value: nextPatch },
    ],
    initialValue: version === "0.0.0" ? nextMinor : nextPatch,
  });
  if (isCancel(tag)) {
    cancel("リリースを中止しました。");
    return;
  }

  const current = releaseTarget();
  if (current.commit !== commit || current.version !== version) {
    throw new Error(
      "main または最新タグが変わりました。pnpm release を再実行してください。",
    );
  }

  const ref = `refs/tags/${tag}`;
  if (!git("tag", "--list", tag)) {
    git("tag", tag, commit);
  } else if (git("rev-parse", `${ref}^{commit}`) !== commit) {
    throw new Error(`ローカルの ${tag} は別のコミットを指しています。`);
  }
  git("push", "--no-follow-tags", "origin", ref);
  outro(
    `${tag} を push しました。GitHub Actions が本番デプロイと Release の公開を行います。`,
  );
}

await release().catch((error: unknown) => {
  cancel(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
