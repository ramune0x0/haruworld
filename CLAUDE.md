# haruworld

nymphaea.dev のポートフォリオサイト。白地のエディトリアル調の 4 ページ構成 (トップ / About / Projects / Contact)。

## 技術スタック

- **フレームワーク**: Astro 6.x (静的サイト)
- **スタイル**: Vanilla CSS (`src/styles/` のグローバル CSS を各ページに inline。Astro のスコープド CSS は使わない)
- **フォント**: Archivo (欧文) と IBM Plex Sans JP (本文・強調) のサブセットをセルフホスト (`src/assets/fonts/`)
- **ホスティング**: Vercel (GitHub 連携で main を自動デプロイ)。ドメインと DNS は Cloudflare
- **パッケージマネージャ**: pnpm / Python スクリプトは uv

## コマンド

```bash
pnpm dev          # 開発サーバー起動 (http://localhost:4321)
pnpm build        # 本番ビルド (dist/ に出力)
pnpm preview      # ビルド結果のプレビュー
pnpm fonts        # dist/ の文字からフォントを再生成
pnpm fonts:check  # フォントが dist/ の文字を網羅しているか検証
```

## ディレクトリ構成

```
src/
├── assets/fonts/    # サブセット済み woff2 (scripts/subset-fonts.py の生成物。手で編集しない)
├── assets/projects/ # Projects の動画 (mp4) とポスター (jpg) と画像 (png)。動画は import して使い、画像はビルド時に WebP 化
├── components/      # FontFaces, PageHead, CloseLink, SimpleIcon (.astro) / simpleIconPaths.ts
├── layouts/         # 共通レイアウト (Layout.astro)
├── pages/           # index, about/, projects/, contact/ (各ページ横に _timeline.ts / _entries.ts / _sns.ts のデータ)
└── styles/          # global.css (共通) と、ページ別の title / about / projects / contact .css
scripts/          # フォント生成 (subset-fonts.py) / 速度計測 (perf/)
```

## 守ること

- 実行時 JS を足さない。例外は Contact の Email 組み立て (inline script) のみ
- 外部オリジンへのリクエストを足さない
- 文言を変えたら push 前に `pnpm build` → `pnpm fonts` → `pnpm build` → `pnpm fonts:check`

## デザイン

- カラー: 白地 `#FFFFFF`、墨 `#16161A`、アクセントの紺 `#1E3A5F`
- フォント 3 層: Archivo (欧文) / IBM Plex Sans JP (和文・本文) / OS の和文 (フォールバック)
- Skills ページは無い。Projects の動画は `src/assets/projects/` に置いて import する
