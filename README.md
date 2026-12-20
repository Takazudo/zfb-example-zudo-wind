# ZFB zudo-wind examples

公開版 ZFB 10.0.1 の zudo-wind を使う日本語の CSS 実験帳です。トップページの一覧から順に進み、見本を操作してから、設定・JSX・生成 CSS を読み比べてください。

## 起動

Node.js 26.13.1、pnpm 12.26.0 で確認しています。認証情報は不要です。バージョンは [mise](https://mise.jdx.dev/) の `mise.toml` で固定しています。

```sh
mise install
pnpm install --frozen-lockfile
pnpm dev
```

表示された URL を開きます。生成例はコマンド開始時に作ります。設定や見本を編集したら dev を再起動してコード表示も更新してください。

## 学ぶ順番

| URL | ソース | 観察すること |
| --- | --- | --- |
| /01/ | [Grid](components/Grid.tsx) | 全幅または指定幅で 639px の1列と 640px の2列を比較。狭い端末では見本の中を横にスクロールできます。 |
| /02/ | [Colors](components/Colors.tsx) | 同じ辞書で背景・文字・枠線を指定 |
| /03/ | [Space](components/Space.tsx) | 単位の倍数、名前、左右と上下の実測値 |
| /04/ | [Type](components/Type.tsx) | 和英のサイズ・太さ・行高 |
| /05/ | [Flex](components/Flex.tsx) | 主軸と交差軸、折り返し |
| /06/ | [Cards](components/Cards.tsx) | 余白と角丸を旅程表に応用 |
| /07/ | [States](components/States.tsx) | マウスと Tab の違い、無効な操作 |
| /08/ | [Dark](components/Dark.tsx) | 属性の効く範囲 |
| /09/ | [Tokens](components/Tokens.tsx) | 色と角丸を再定義した別ビルドとの比較 |
| /10/ | [Candidates](components/Candidates.tsx) | 候補の抽出、safelist、未定義トークンの診断 |
| /11/ | [Clamp](components/Clamp.tsx) | 640px 未満は三行、640px 以上は全文 |
| /12/ | [Focus](components/Focus.tsx) | 影を残したまま、キーボードフォーカスで輪と余白を足す |
| /13/ | [Measure](components/Measure.tsx) | 画面幅を固定した親幅の変更で、container の上限と 50cqi を比較 |

[設定](zfb.config.json) の wind は spec 1、strict 有効、reset なし。たとえば spacingUnit を 0.5rem にして再ビルドすると、gap-3 は 24px になり、名前で定義した gutter は変わりません。試したら設定を戻してテストしてください。[共通 CSS](styles/global.css) はページの枠やコード表示を担当します。

## ビルドと確認

```sh
pnpm typecheck
pnpm verify:css
pnpm build
pnpm exec playwright install --with-deps chromium
pnpm test:browser
pnpm preview
```

- typecheck は zfb check を実行します。[CSS 検証](scripts/evidence.mjs) は各コンポーネントを一時プロジェクトのページとして ZFB でビルドし、`@layer` より前を捨てずに生成 CSS を残します。`@property` や container の宣言もその中にあります。09 は別設定でもビルドし、10 は safelist の有無で出力を比較します。未定義色の失敗は隔離し、ZW006 を確認します。生成した components/evidence.ts は Git 管理外です。
- [ブラウザーテスト](scripts/browser.mjs) は本番出力を 127.0.0.1:4531 で一時配信し、390・639・640・1440px で一覧から各ページへ移動します。計算値・位置・操作を検証し、.zfb-shots/ に画像を保存します。既存の Chromium を使う場合は CHROMIUM 環境変数に実行ファイルの絶対パスを指定できます。Playwright は 1.66.1 です。1.56 は Node.js 26 でブラウザの展開が終わらないため、1.66 以上を使います。
- dist/ を静的サイトのルートに配置できます。ローカルビルドは公開処理を行いません。ZFB 10 では `zfb build` が静的出力をデコード済み UTF-8 パスに書きます。このリポジトリのページパスは `/01/`–`/13/` の ASCII なので、出力ディレクトリ名は変わりません。
- pnpm の既定の公開後待機（1440 分）はそのままです。[例外](pnpm-workspace.yaml) は `@takazudo/*` だけで、バージョン固定の除外はありません。それ以外のパッケージは待機の対象です。
- ページの JSX は `tsconfig.json` の `jsxImportSource` どおり `@takazudo/zfb/zudo-react` を使います。Preact への依存はありません。
- Vite も Vitest も使っていません。ビルドは zfb、確認は TypeScript・Playwright・Prettier です。Vite+（[vite-plus 1.11.1](https://viteplus.dev/guide/migrate)）は既存の Vite プロジェクトを `vp migrate` で移す道具なので、ここには入れていません。

[公式ガイド](https://zfb.zudolab.dev/docs/zudo-wind/) · [トークン](https://zfb.zudolab.dev/docs/zudo-wind/tokens/) · [コンパイラー実装](https://github.com/Takazudo/zudo-front-builder/tree/main/crates/zudo-wind/src)

## Cloudflare Workers への公開

公開先: https://zfb-example-zudo-wind.zudolab.dev/

Cloudflare Workers Builds は、このリポジトリの `main` だけを公開対象にします。Node.js 26.13.1 と pnpm 12.26.0 を使い、ルートで `pnpm install --frozen-lockfile && pnpm build` を実行した後、`cd deploy && npm exec --yes --package=cf@1.2.0 -- cf deploy ../dist` で静的ファイルを配信します。Worker スクリプトやシークレットは不要です。Workers Builds は `mise.toml` を読まないため、Node.js の版は `.node-version` に `26.13.1` を置いています。pnpm は `package.json` の `packageManager` です。ローカルの Node.js と pnpm は `mise.toml` と `package.json` の `engines` に揃えています。

Cloudflare を使わずに動かす開発・プレビュー手順は変わりません。GitHub Actions は同じ `dist/` に対する `cf deploy ../dist --dry-run` で配信用の構成を認証情報なしで確認し、公開は行いません。
