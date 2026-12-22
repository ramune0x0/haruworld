# ページ仕様

## 方針

- 白地のエディトリアル調。静的サイト (Astro) で、ページは トップ / About / Projects / Contact の 4 つ
- 実行時 JS は Contact の Email 組み立て (inline script) だけ
- CSS は共通の `global.css` と、ページ別の `title.css` / `about.css` / `projects.css` / `contact.css` に分け、各ページの `<style>` に inline する。外部オリジンへのリクエストは無い
- 書体は 3 層。欧文は Archivo、和文を含む本文と強調は IBM Plex Sans JP (ウェイト 300 / 600)、フォールバックは OS の和文フォント。どれもサブセット化してセルフホストする
- 全リンクは末尾スラッシュ付きの絶対パス (ビルド出力が `/x/index.html` で、ホスティングが `/x/` に正規化するため)
- Skills ページは無い。`/skills/` へのリダイレクトも置かない

```mermaid
flowchart LR
  Title["/"] --> About["/about/"]
  Title --> Projects["/projects/"]
  Title --> Contact["/contact/"]
  About -- Close --> Title
  Projects -- Close --> Title
  Contact -- Close --> Title
```

## ルート

| パス | 内容 | `<title>` |
|---|---|---|
| `/` | ワードマークと入口 3 つ (About me / Projects / Contact) | `峯村 春 — Haru Minemura` |
| `/about/` | プロフィール 2 列と横タイムライン | `About me — 峯村 春` |
| `/projects/` | 1 画面 1 件のスライド | `Projects — 峯村 春` |
| `/contact/` | Email と SNS | `Contact — 峯村 春` |
| `/works/` | `astro.config.mjs` の `redirects` で `/projects/` へ転送 (meta refresh + canonical のページ) | — |

下層 3 ページは左上に固定のページ名ラベル (`PageHead`)、末尾に Close (トップへ戻る) を持つ。

## トップ

- 入口 3 つの `h2` は 1 文字 1 `span` (空白は NBSP) に分け、flex の `space-between` で幅いっぱいに揃える。読み上げ用に `aria-label` を付ける
- hover と focus で背景が左から 0.35s で 100% まで広がる。reduced-motion では遷移なし
- Archivo だけを data URI で HTML に埋め込み (`font-display: block`)、ワードマークの FOUT を避ける。Plex は外部ファイル

## About

- 上段にプロフィール 2 列 (NAME / BASED / SCHOOL / ROLE と、LANGUAGES / CLOUD / CI / SERVER / WEB / APP)
- タイムラインは `about/_timeline.ts` が正本。項目は 1 本の線の上下に交互に置く
- 年ごとの帯・年号ボタン (radio + label)・keyframes は `about/_timelineAnimation.ts` が項目から生成する。項目を 1 件足すだけで揃う
- 自動送りは年ごとに 4.5s 停車、0.7s で次の年へ移動し、最後に 1.0s で先頭へ戻る。ループする。タイムライン上にマウスを置くと一時停止
- 年号ボタンを押すとその年で固定し、自動送りを止める。JS は使わない
- reduced-motion では自動送りを止め、タイムラインを横スクロールにする。全件を横スクロールで見られるので年号ボタンは出さない

## Projects

- `projects/_entries.ts` の掲載データを `date` (YYYY.MM) の新しい順に並べ、1 画面 1 件のスライドにする。最後に Close のスライドが付く。縦の scroll-snap (`html` に `scroll-snap-type: y mandatory`)
- 画面は左 1/3 が文字 (題字・年月・技術と人数・説明・リンク)、右 2/3 がビジュアル。右側は薄灰の台
- 説明文は 1 要素 = 1 行。行内の `{ nowrap }` 断片は途中で折らない
- ビジュアルは動画か画像
  - 動画は `src/assets/projects/` の mp4 を import した URL を `<video muted autoplay loop playsinline poster>` で再生する。素材は再エンコードしない。ポスターは同じディレクトリの jpg
  - 画像は同ディレクトリの PNG を import し、astro:assets が WebP に変換する。先頭のスライドだけ eager、他は lazy
- reduced-motion では `video` を隠し、同じポスターの `<img class="slide-poster">` を出す。通常時は `display: none` かつ lazy なので読み込まれない
- 最後の Close のスライドも右 2/3 の台を残す (760px 以下も)
- 760px 以下は縦積み (スライドの高さは内容次第)。それ以外のモバイル対応は未実施
- 右上に GitHub と Zenn へのリンク (アイコンは Simple Icons の path を同梱)

## Contact

- 一言、Email (主役の 1 行)、SNS 4 件 (X / Discord / Instagram / LinkedIn) を中央寄りの 1 ブロックに置く
- SNS は `contact/_sns.ts` が正本 (service / href / handle / icon)。X は `@_haruworld`

### Email

`href` と表示文字列を inline script で `h.minemura.0x@gmail.com` に組み立てる。
Cloudflare のプロキシを通すと Email Obfuscation が HTML 中のアドレス文字列に反応して JS を注入するため、dist の HTML にアドレスのリテラルを残さない (現在はプロキシ無しで Vercel が直接配信しているが、再び通しても壊れないようにしておく)。
JS 無効時は `h.minemura.0x [at] gmail.com` と表示され、リンク先は `#` のまま。

## 性能予算

キャッシュ空・3G 相当 (300ms / 1.6Mbps)・favicon 除外・3 回中央値。`/projects/` はポスター画像と動画をどう予算に含めるかが未決で、予算を置かず実測値だけ載せる。

| ページ | リクエスト数 | 転送量 (gzip) | 実測 2026-12-22 (リクエスト / gzip / first paint) |
|---|---|---|---|
| `/` | 2 以下 | 95KB 以下 | 2 / 77KB / 580ms |
| `/about/` | 4 以下 | 140KB 以下 | 4 / 130KB / 460ms |
| `/contact/` | 3 以下 | 90KB 以下 | 3 / 79KB / 460ms |
| `/projects/` | 未決 | 未決 | 7 / 266KB / 464ms。内訳は HTML、woff2 3 本、ポスター jpg 2 枚、webp 1 枚。mp4 2 本 2.1MB は計測外 |

first paint は全ページ 600ms 以下。woff2 はハッシュ付きファイル名で `/_astro/` 配下に出力され、Vercel が `immutable` で配信する。

## フォントの再生成

文言を変えると、サブセットに無い文字が OS フォントで描画される。変更したら次を実行する。

```bash
pnpm build
pnpm fonts
pnpm build
pnpm fonts:check
```

- `pnpm fonts` は `dist/` の HTML から文字を集め、`src/assets/fonts/` の woff2 と `charset-*.txt` を更新する
- 生成物は `archivo-latin.woff2` (Latin のみ、wght 400–600 / wdth 100–125 の可変 1 本)、`ibmplexsansjp-300.woff2`、`ibmplexsansjp-600.woff2` (全文字)
- 元フォントは初回に `node_modules/.cache/font-sources/` へダウンロードされる。sha256 は `scripts/subset-fonts.py` に固定している
- 軸の範囲と文字集合は `scripts/subset-fonts.py` の `OUTPUTS` と `src/components/FontFaces.astro` で一致させる
- 方式の選定理由は [ADR 0001](../adr/0001-heading-font-subsetting.md)、書体の置き換えは [ADR 0002](../adr/0002-body-font-selfhost.md)

## 計測手順

Chrome (インストール済み) を使う。

```bash
pnpm build
python3 scripts/perf/serve-gzip.py dist 8801 &
pnpm perf http://127.0.0.1:8801/about/ about 300 1.6
```

引数は `<url> <label> [latencyMs] [downMbps]`。出力は JSON で、`runs` に 3 回分、他の項目に中央値が入る。
`serve-gzip.py` は HTML を gzip -9 で返し、全応答に `Cache-Control: no-store` を付ける。
