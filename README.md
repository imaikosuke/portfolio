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

`pnpm verify` または `make check` で以下を順に実行します。CIとVercelへのデプロイ前にも同じ検査が走ります。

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
