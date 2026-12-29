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
| `pnpm test:lint`  | 実際の ESLint 設定で正常例と違反例を検証                                | —                 |
| `pnpm format`     | Oxfmt による書式の検査                                                  | `pnpm format:fix` |
| `pnpm check`      | Astro と TypeScript の型チェック                                        | —                 |
| `pnpm secretlint` | 機密情報の混入チェック                                                  | —                 |

[ESLint 設定](eslint.config.mjs) は TypeScript と `src/` 内の JavaScript に型情報付きの strict ルールを適用します。`.astro` は構文とアクセシビリティを ESLint で検査し、型は `astro check` で検査します。型設定は [tsconfig.json](tsconfig.json) で `astro/tsconfigs/strictest` を継承しています。

### ページやブラウザ処理を追加するとき

- 各ページで `SiteLayout` に固有の `title` と `description` を渡します。canonical は共通レイアウトで生成します。本文には `main` と、その中に空でない `h1` を1つずつ置きます。
- `img`、`video`、`iframe` には正の整数の `width` と `height` を指定します。優先画像には `loading="lazy"` を併用しません。`iframe` は遅延読み込み、音声と動画は `preload="none"` または `"metadata"` にします。
- ブラウザ処理は `src/scripts/` の `.ts` に置き、相対パスの `<script src="../scripts/example.ts"></script>` で読み込みます。初回描画前に必要な Home の `home-intro-init.js` だけ同期実行します。`client:load` と `client:only` は禁止し、Three.js の描画処理は必要なときに `import()` します。
- `window` と `document` へのイベント登録は `{ signal }` で解除できるようにし、ページ遷移時や要素の切断時に `abort()` します。単発なら `{ once: true }` を使います。モジュール直下の `astro:page-load` と `astro:after-swap` はアプリ全体で使うため対象外です。`wheel`、`touchstart`、`touchmove` は `passive` を明示します。
- `src/data/` は静的 import に限定し、ブラウザの DOM や UI のモジュールから独立させます。

独自ルールは [Astro](lint/astro.ts) と [イベント登録](lint/listeners.ts) にあります。ルールを変更するときは [回帰テスト](lint/rules.test.ts) に正常例と違反例を追加します。

ローカルの依存関係をインストールすると Lefthook が pre-commit フックを登録します。コミット時は未ステージの変更を含むプロジェクト全体に `pnpm verify` が走ります。自動修正や再ステージは行いません。フックの再登録には `pnpm exec lefthook install`、手動実行には `pnpm exec lefthook run pre-commit --force` を使います。

### ブラウザで表示と操作を検査する

[Playwright](playwright.config.ts) で本番ビルドを検査します。ローカルでもCIでも、Docker上のLinuxとChromiumだけを使います。

```sh
pnpm build
pnpm test:e2e
```

テストは `dist/` を `127.0.0.1:4329` で一時的に配信します。ソースを編集したら再ビルドしてください。[実行スクリプト](tests/docker.sh) は `@playwright/test` と同じバージョンの公式Playwrightイメージ（Ubuntu 24.04、linux/arm64）を選び、Chromium だけで [基準画像](tests/snapshots/) と比較します。CI のブラウザ検査も同じ linux/arm64 環境です。

- [表示](tests/visual.spec.ts) は時刻とWorkのプレビュー画像を固定し、動きを減らす設定で撮影します。3ページを縦横のスマホとPCで比較し、メニュー、Work、Healthの展開も確認します。画像比較から除外するのはリングの描画領域だけです。
- [SEO と初期表示](tests/quality.spec.ts) は `dist/**/index.html` を列挙し、JavaScript 無効時の見出し、タイトルと説明の重複、canonical、意図しない noindex、メディアの寸法を検査します。幅390pxと1440pxで初期読み込みの非圧縮 JS を40 KiB以下、画像を Home では1,100 KiB以下、その他では80 KiB以下に制限します。Home の上限には既存の約1 MiBの PNG を含みます。
- 動きを減らした Chromium で初期表示中のユーザー入力によらないレイアウトシフトを合計し、0.1を超えると失敗します。これらは回帰検出用の基準です。実ユーザーの LCP、INP、CLS は別途計測が必要です。
- [画面幅の境界](tests/layout.spec.ts)、[タッチとキーボード操作](tests/input.spec.ts)、[動きを有効にした初回表示とページ遷移](tests/motion.spec.ts) は別途検査します。リングの回転は操作前後の画像を比較します。
- 失敗時は `test-results/` のスクリーンショットとトレースを確認します。画像不一致なら `*-expected.png`、`*-actual.png`、`*-diff.png` が残ります。操作の再生には `pnpm exec playwright show-trace test-results/<テスト名>/trace.zip` を使います。

意図した表示変更に限り、対象を絞って基準画像を更新します。例えば `pnpm test:e2e visual --grep '390×844' --update-snapshots=changed` を実行し、画像の差分を確認してから `pnpm test:e2e` を再実行します。

## 依存関係の更新

[Renovate](.github/renovate.json) は日本時間の土曜日の7時台から23時台まで、公開から3日以上経過したバージョンの更新PRを作成します。GitHub Appは通常約1時間ごとに実行され、起票時刻はその実行タイミングに依存します。同時に開くPR数と1時間あたりの作成数に上限はありません。Node.js、pnpm、Three.jsと型定義はそれぞれ関連する更新をまとめます。Playwrightの更新ではDockerイメージも自動で切り替わります。

GitHubのDependabotアラートに基づく脆弱性修正は、Renovateが検知した時点で起票します。土曜日や公開から3日後まで待つ必要はありません。

通常の更新も脆弱性修正も、Renovateが最新の `main` にリベースし、GitHubが `check-and-build` と `browser-tests` の成功を確認してから自動マージします。ほかのPRが先にマージされた場合は、更新を組み合わせた状態で再検査します。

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

[CI](.github/workflows/continuous-integration.yml) はブランチとタグのpushで検査、ビルド、ドライランを実行します。Docker内で同じビルドの `dist/` をブラウザ検査し、失敗時は `browser-test-results` を7日間保存します。

ブラウザ検査では、Docker内で使うnpmのダウンロードキャッシュとpnpmのストアを再利用します。Playwrightとpnpmのバージョンを含む `package.json`、ロックファイル、ワークスペース設定、実行スクリプトからキャッシュキーを作ります。毎回 `pnpm install --frozen-lockfile` で依存関係を検証します。

本番リリースは、変更をコミットして `origin/main` と同期した `main` で実行します。GitHub CLI（`gh`）でログインし、Actions を実行できる権限を用意してください。

```sh
pnpm release
```

上下キーでバージョンを選び、Enter を押すと選択したバージョンで Production を起動します。Ctrl+C で選択を中止できます。初回は **Minor** が選択済みで、Enter を押すと `v0.1.0` になります。

候補は [Semantic Versioning](https://semver.org/lang/ja/) に従い、GitHub Releases の最新の正式リリースから計算します。初回は `0.0.0` を起点にします。たとえば最新が `v0.1.0` なら、Major は `v1.0.0`、Minor は `v0.2.0`、Patch は `v0.1.1` です。`package.json` のバージョン更新は不要です。

コマンドはワークフローの起動を確認すると終了します。その後の進捗は [GitHub Actions](https://github.com/imaikosuke/portfolio/actions) で確認できます。

[Production](.github/workflows/production.yml) は選択時のコミットが `main` の実行対象と一致することを確認し、CI を実行します。検査とビルドがすべて成功したら、そのコミットにタグを作成します。CI の成果物を `pnpm deploy:production` で配信し、成功後に GitHub Release を公開します。

CI が失敗した場合は、修正を `main` に反映して `pnpm release` で同じバージョンを選び直せます。タグ作成後に失敗した場合は、該当する Production 実行で **Re-run failed jobs** を選びます。

初回のリリースノートは [Astro への移行コミット](https://github.com/imaikosuke/portfolio/commit/15258426c7f07eecb85c76aaa240eab513e5245f) を含め、そこから今回のタグまでのマージ済み PR と `main` への直接コミットを掲載します。2回目以降は前回の正式リリースからの変更を対象に、GitHub が生成する PR 一覧に直接コミットの件名とリンクを追加します。スカッシュやリベースで取り込んだコミットは、GitHub API で関連する PR を確認して重複を防ぎます。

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
