# imaikosuke.dev

Astroで作る個人サイトです。トップページは `src/pages/index.astro` にあります。

## ローカル開発

Node.jsとpnpmのバージョンは `mise.toml` に定義しています。miseを使う場合は、先に `mise install` を実行してください。

```sh
pnpm install
pnpm dev
```

開発サーバーは `http://localhost:4321` で起動します。

`pnpm build` で `dist/` に出力し、`pnpm preview` でビルド結果を確認できます。

## 品質チェック

`pnpm verify` または `make check` で以下を順に実行します。CIとCloudflare Workersへのデプロイ前にも同じ検査が走ります。

| コマンド          | 検査内容                                                              | 自動修正          |
| ----------------- | --------------------------------------------------------------------- | ----------------- |
| `pnpm lint`       | ESLint 10、typescript-eslint、Astro、アクセシビリティ。警告も失敗扱い | `pnpm lint:fix`   |
| `pnpm format`     | Oxfmtによる整形                                                       | `pnpm format:fix` |
| `pnpm check`      | AstroとTypeScriptの型チェック（`astro/tsconfigs/strictest`）          | —                 |
| `pnpm secretlint` | 機密情報の混入                                                        | —                 |

TypeScriptファイルには型情報を使うESLintルールを適用します。`.astro` のテンプレートと埋め込みスクリプトはESLintで構文と実装を検査し、型チェックには `astro check` を使います。

## コミット時の検査

ローカルの `pnpm install` でLefthookがpre-commitを登録します。フックはプロジェクト全体に対して `pnpm verify` を実行し、自動修正や再ステージは行いません。他のファイルの未コミット変更も検査対象になります。

フックを再登録するには `pnpm exec lefthook install`、手動で確認するには `pnpm exec lefthook run pre-commit --force` を実行してください。

## Cloudflare Workers

Astroの静的出力をWorker `portfolio` のStatic Assetsとして配信します。実行時の環境変数やR2バインディングは不要です。音楽と画像は既存の公開ホストを参照します。ヘッダーは `public/_headers`、旧URLの301転送は `public/_redirects` で管理します。CSPでインラインのJavaScriptを禁止しているため、初回描画前に必要なスクリプトも外部ファイルにします。

### プレビュー

```sh
pnpm verify
pnpm build
pnpm deploy:check
pnpm deploy:preview
```

`deploy:check` は配信ファイルをSecretlintで検査し、Cloudflare CLIのドライランで `.astro/.cloudflare/output/` に公開用ファイルをまとめます。ここまではCloudflareの認証なしで実行できます。

`deploy:preview` は認証済みのCLIで現在のブランチ専用の公開URLを作ります。初回は `pnpm exec cf auth login` を実行してください。プレビューは検索対象外でもURLを知っていれば閲覧できるため、非公開データを含めないでください。

### 本番

GitHub Actionsは各ブランチへのpushで検査とビルドを行います。`main` のみ、別ジョブで同じ実行の成果物を取得し、`pnpm deploy:production` で公開します。再実行は「Continuous Integration」の「Run workflow」で `main` を指定します。PRのコードに本番の認証情報を渡さないため、ブランチのプレビュー公開は手動です。

GitHubの環境 `Production` はデプロイ元を `main` ブランチに限定し、以下を設定します。

| 種別                 | 名前                    | 値                                                                                                                                                    |
| -------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Environment variable | `CLOUDFLARE_ACCOUNT_ID` | 対象のアカウントID                                                                                                                                    |
| Environment secret   | `CLOUDFLARE_API_TOKEN`  | [Account API token](https://developers.cloudflare.com/fundamentals/api/get-started/account-owned-tokens/) の Specified Workers → `portfolio` → Editor |

トークンにDNS、R2、他のWorkerの権限は付与しません。初回は管理者が検証済みのビルドからWorkerを作成します。本番の `workers.dev` は無効です。`imaikosuke.dev` のCustom Domainの設定は通常のデプロイから分離しています。

### ドメイン設定と復旧

ドメインを初めて接続するときだけ、既存のDNSレコードと復旧先を確認し、ゾーンの権限を持つ管理者がビルド後に次を実行します。対象は `imaikosuke.dev` だけです。競合するDNSレコードが置き換わることがあります。

```sh
pnpm deploy:check --mode domain
(cd .astro && ../node_modules/.bin/cf workers triggers deploy --prebuilt)
```

更新後はトップと各ページ、`/works` と `/contacts` の転送、存在しないパスの404を確認します。不具合があればCloudflareのWorkers & Pages → portfolio → Deploymentsから正常なバージョンにロールバックし、`main` も修正してください。初回移行時に旧サイトへ戻す場合は、Custom Domainを解除して保存した旧CNAMEを復元します。
