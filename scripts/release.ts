import { execFileSync } from "node:child_process";
import { cancel, isCancel, outro, select } from "@clack/prompts";

function command(program: string, ...args: string[]) {
  return execFileSync(program, args, { encoding: "utf8" }).trim();
}

function git(...args: string[]) {
  return command("git", ...args);
}

function releaseTarget() {
  if (
    git("branch", "--show-current") !== "main" ||
    git("status", "--porcelain")
  ) {
    throw new Error("変更をコミットし、main に切り替えてください。");
  }

  const commit = git("rev-parse", "HEAD");
  if (
    git("ls-remote", "origin", "refs/heads/main") !==
    `${commit}\trefs/heads/main`
  ) {
    throw new Error("main を origin/main と同期してください。");
  }

  const latest = command(
    "gh",
    "release",
    "list",
    "--exclude-drafts",
    "--exclude-pre-releases",
    "--limit",
    "1",
    "--json",
    "tagName",
    "--jq",
    ".[0].tagName // empty",
  );
  if (latest && !/^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(latest)) {
    throw new Error(
      `最新の正式リリース ${latest} のバージョンを解釈できません。`,
    );
  }
  return { commit, version: latest.slice(1) || "0.0.0" };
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
    message: `現在のバージョンは ${version} です。選択したバージョンの本番リリースを開始します。`,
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
      "main または最新の正式リリースが変わりました。pnpm release を再実行してください。",
    );
  }

  const run = command(
    "gh",
    "workflow",
    "run",
    "production.yml",
    "--ref",
    "main",
    "--raw-field",
    `tag=${tag}`,
    "--raw-field",
    `commit=${commit}`,
  );
  outro(
    `${tag} のリリースを開始しました。CI 成功後にタグを作成します。\n${run}`,
  );
}

await release().catch((error: unknown) => {
  cancel(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
