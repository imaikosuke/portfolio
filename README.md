# imaikosuke.dev

Astroで作る個人サイトです。トップページは `src/pages/index.astro` にあります。

## ローカル開発

Node.jsとpnpmのバージョンは `mise.toml` に定義しています。miseを使う場合は、先に `mise install` を実行してください。

```sh
pnpm install
pnpm dev
```

開発サーバーは `http://localhost:4321` で起動します。

- `pnpm check` でAstroとTypeScriptを型チェック
- `pnpm format` でフォーマットを確認
- `pnpm build` で `dist/` に出力し、`pnpm preview` でビルド結果を確認
