# imaikosuke.dev

[imaikosuke.dev](https://imaikosuke.dev/) は Astro で静的に生成し、Cloudflare Workers の Static Assets で配信する個人サイトです。Worker 名は `portfolio` です。ローカル開発とビルドに環境変数や Cloudflare の認証は不要です。

## ローカル開発

Node.js と pnpm のバージョンは [mise.toml](mise.toml) に定義しています。mise を使う場合は、最初に `mise install` を実行します。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

開発サーバーは [localhost:4321](http://localhost:4321) で起動します。静的出力を確認するには、`pnpm build` で `dist/` を生成してから `pnpm preview` を実行します。

## 編集するファイル

| 変更内容                          | ファイル                                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------------------------- |
| トップページと各ページ            | [index.astro](src/pages/index.astro)、[src/pages/](src/pages/)                                          |
| 共通レイアウトと UI               | [SiteLayout.astro](src/layouts/SiteLayout.astro)、[src/components/](src/components/)                    |
| ナビゲーション、SNS、サイト情報   | [src/data/site.ts](src/data/site.ts)                                                                    |
| ブラウザでの動作、Three.js の描画 | [src/scripts/](src/scripts/)                                                                            |
| スタイル                          | 各部品の `<style>` と [共通CSS](src/styles/)。[変更先の決め方](docs/css-architecture.md#変更先の決め方) |
| フォントとビルド設定              | [astro.config.mjs](astro.config.mjs)                                                                    |
| Worker と本番の配信設定           | [cloudflare.config.ts](cloudflare.config.ts)、[public/_headers](public/_headers)                        |

現在は `/`、`/about`、`/contact` の本文に [ComingSoon.astro](src/components/ComingSoon.astro) を表示しています。ヘッダーのWorkを押すと、同じページ内に [WorkPanel.astro](src/components/WorkPanel.astro) が開きます。ヘッダーの体調スコアは [Health.astro](src/components/Health.astro) の固定値です。

## 品質チェック

`pnpm verify` または `make check` で次の検査を順に実行します。

| コマンド          | 検査内容                                                                | 自動修正          |
| ----------------- | ----------------------------------------------------------------------- | ----------------- |
| `pnpm lint`       | ESLint による TypeScript、Astro、アクセシビリティの検査。警告も失敗扱い | `pnpm lint:fix`   |
| `pnpm format`     | Oxfmt による書式の検査                                                  | `pnpm format:fix` |
| `pnpm check`      | Astro と TypeScript の型チェック                                        | —                 |
| `pnpm secretlint` | 機密情報の混入チェック                                                  | —                 |

TypeScript ファイルには型情報を使った ESLint ルールを適用します。`.astro` のテンプレートと埋め込みスクリプトは ESLint で検査し、型チェックは `astro check` で行います。型設定は [tsconfig.json](tsconfig.json) で `astro/tsconfigs/strictest` を継承しています。

ローカルの依存関係をインストールすると Lefthook が pre-commit フックを登録します。コミット時は未ステージの変更を含むプロジェクト全体に `pnpm verify` が走ります。自動修正や再ステージは行いません。フックの再登録には `pnpm exec lefthook install`、手動実行には `pnpm exec lefthook run pre-commit --force` を使います。

### ブラウザで表示と操作を検査する

[Playwright](playwright.config.ts) で本番ビルドを検査します。初回とPlaywrightの更新時は `pnpm exec playwright install --only-shell chromium` でブラウザを用意します。

```sh
pnpm build
pnpm test:e2e
```

テストは `dist/` を `127.0.0.1:4329` で一時的に配信します。ソースを編集したら再ビルドしてください。基準画像の環境は Apple Silicon の macOS 26 とロックファイルで固定した Chromium です。別環境ではフォントや描画の差が出ることがあります。

- [表示](tests/visual.spec.ts) は時刻とWorkのプレビュー画像を固定し、動きを減らす設定で撮影します。3ページを縦横のスマホとPCで比較し、メニュー、Work、Healthの展開も確認します。画像比較から除外するのはリングの描画領域だけです。
- [画面幅の境界](tests/layout.spec.ts)、[タッチとキーボード操作](tests/input.spec.ts)、[動きを有効にした初回表示とページ遷移](tests/motion.spec.ts) は別途検査します。リングの回転は操作前後の画像を比較します。
- 失敗時は `test-results/` のスクリーンショットとトレースを確認します。画像不一致なら `*-expected.png`、`*-actual.png`、`*-diff.png` が残ります。操作の再生には `pnpm exec playwright show-trace test-results/<テスト名>/trace.zip` を使います。

意図したデザイン変更に限り、対象を絞って基準画像を更新します。例えば `pnpm test:e2e visual --grep '390×844' --update-snapshots=changed` を実行し、[基準画像](tests/snapshots/) の差分を確認してから通常の `pnpm test:e2e` を再実行します。CSSの整理中は基準画像を維持します。

## ビルドと公開

### 公開前の確認

```sh
pnpm verify
pnpm build
pnpm test:e2e
pnpm deploy:check
```

`pnpm deploy:check` は `dist/` を Secretlint で検査し、Cloudflare CLI のドライランで `.astro/.cloudflare/output/` に配信用の成果物を作ります。この段階では公開されません。

### ブランチのプレビュー

Cloudflare 上で表示や HTTP ヘッダーを確認したい場合は、上の手順でビルドした後に次を実行します。初回のみ `pnpm exec cf auth login` で認証してください。

```sh
pnpm deploy:preview
```

現在のブランチ用に `workers.dev` のプレビュー URL が発行されます。URL を知っている人は閲覧できるため、非公開データを含めないでください。

### 本番デプロイ

[GitHub Actions のワークフロー](.github/workflows/continuous-integration.yml) がすべてのブランチへの push で検査、ビルド、ドライランを実行します。macOS のジョブで同じビルドの `dist/` をブラウザ検査し、失敗時は `browser-test-results` を7日間保存します。検査に合格した `main` のみ、別ジョブが同じ実行の成果物を取得し、`pnpm deploy:production` で再ビルドせずに公開します。再デプロイする場合は GitHub の **Actions → Continuous Integration → Run workflow** で `main` を選択します。

GitHub の `Production` 環境はデプロイ元を `main` に限定しています。以下の値は本番デプロイのステップだけに渡します。

| 種別                 | 名前                    | 設定内容                                                                                                                                              |
| -------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Environment variable | `CLOUDFLARE_ACCOUNT_ID` | Worker が属するアカウントの ID                                                                                                                        |
| Environment secret   | `CLOUDFLARE_API_TOKEN`  | [Account API token](https://developers.cloudflare.com/fundamentals/api/get-started/account-owned-tokens/) の Specified Workers → `portfolio` → Editor |

トークンの更新時も `Production` 環境にのみ登録し、DNS、R2、他の Worker への権限は付与しません。

## 配信設定

- 本番は Worker の Custom Domain `imaikosuke.dev` で配信します。本番用の `workers.dev` は無効です。通常のデプロイではドメイン設定を変更しません。
- Cloudflare のゾーンルールで `imaikosuke.dev` の HTTP リクエストを HTTPS に 308 転送し、パスとクエリを保持します。同じホストで Web Analytics のスクリプト自動挿入を無効にしています。
- `public/_headers` の CSP は同一オリジンの外部 JavaScript のみを許可します。Astro が小さなスクリプトをインライン化しないよう、`astro.config.mjs` で `assetsInlineLimit` を `0` にしています。
- ブログは [blog.imaikosuke.dev](https://blog.imaikosuke.dev/)、画像と音楽は R2 の公開ホスト `media.imaikosuke.dev` と `music.imaikosuke.dev` を使います。サイトの Worker に R2 バインディングはありません。

### ドメインの設定

Custom Domain を再設定する場合だけ、ゾーンの管理権限を持つアカウントで `pnpm build` の後に次を実行します。

```sh
pnpm deploy:check --mode domain
(cd .astro && ../node_modules/.bin/cf workers triggers deploy --prebuilt --dry-run)
```

対象が `imaikosuke.dev` だけであることと、既存の DNS レコードに競合がないことを確認してから、2 行目の `--dry-run` を外して適用します。

### 公開後の確認と復旧

3 ページの表示と存在しないパスの 404 を確認します。不具合がある場合は Cloudflare の **Workers & Pages → portfolio → Deployments** で正常なバージョンにロールバックし、次のデプロイまでに `main` も修正してください。
