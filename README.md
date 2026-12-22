# Haruworld

ポートフォリオサイト [haruworld.nymphaea.dev](https://haruworld.nymphaea.dev)

## Tech Stack

- [Astro](https://astro.build/) - 静的サイトジェネレーター
- Vanilla CSS (グローバル CSS + CSS Variables。ビルド時に各ページへ inline)
- Vercel (Hosting。ドメインと DNS は Cloudflare)

## Fonts

セルフホストし、使う文字だけにサブセット化した woff2 を `src/assets/fonts/` に置く。

- [Archivo](https://fonts.google.com/specimen/Archivo) - 欧文 (Latin のみ、可変 1 本)
- [IBM Plex Sans JP](https://fonts.google.com/specimen/IBM+Plex+Sans+JP) - 和文を含む本文と強調 (300 / 600)

文言を変えたら `pnpm build` → `pnpm fonts` → `pnpm build` → `pnpm fonts:check` で再生成と検証をする。
経緯は [ADR 0001](docs/adr/0001-heading-font-subsetting.md) と [ADR 0002](docs/adr/0002-body-font-selfhost.md)。

## Commands

| Command | Action |
|:--|:--|
| `pnpm install` | 依存関係のインストール |
| `pnpm dev` | 開発サーバー起動 (`localhost:4321`) |
| `pnpm build` | 本番ビルド (`./dist/`) |
| `pnpm preview` | ビルド結果のプレビュー |
| `pnpm fonts` | `dist/` の文字からフォントを再生成 (要 uv) |
| `pnpm fonts:check` | 生成済みフォントが `dist/` の文字を網羅しているか検証 |
| `pnpm perf <url> <label> [latencyMs] [downMbps]` | キャッシュ無しの初回読み込みを 3 回計測して中央値を出す (`scripts/perf/serve-gzip.py` と併用) |
