# ADR 0002: 書体を Archivo と IBM Plex Sans JP のセルフホストに置き換える

ADR 0001 の書体 (DotGothic16 / Silkscreen) を置き換える。生成方式 (fonttools + 手書き @font-face) は 0001 の (b) を継続する。

## 状況

ページを白地のエディトリアル調に刷新するため、欧文は Archivo、和文を含む本文は IBM Plex Sans JP にする。
本文にも Web フォントを使うので、外部 CDN に頼らず、使う文字だけに絞った woff2 をセルフホストする。

## 比較

Archivo のファイル構成 (Latin 74 字、実測):

| 軸 | A. 部分可変 1 本 | B. 静的 4 本 | C. モックの fonts-try を流用 |
|---|---|---|---|
| サイズ | 24.7KB / 1 リクエスト | 33.5KB / 4 リクエスト | 73KB / 5 本。未使用字が多い |
| 自前コード量 | instancer 呼び出し + @font-face 1 本 | @font-face 4 本 + OUTPUTS 4 行 | 生成スクリプトから外れ再現不能 |
| AI 習熟度 | `fontTools.varLib.instancer` は定番 API | 同左 | — |
| 機械検証 | `--check` の cmap 照合が効く。軸は @font-face の descriptor で宣言 | 同左 | 不可 |

IBM Plex Sans JP のウェイト: 本文 300、強調 600 だけが使われる。400 を足すと約 51KB 増えるのに使われないので生成しない。

## 決定

- Archivo は A。wght 400–600 / wdth 100–125 に instancer で制限した可変 1 本 (Latin のみ)。制限しないと `font-weight: 300` の要素が本当に細く出る
- IBM Plex Sans JP は 300 と 600 の静的 2 本 (全文字)
- Latin / JP の unicode-range 分割は廃止する。Archivo 指定の要素に混ざる和文は Plex へのフォールバックで描画する
- トップは Archivo だけ data URI で埋め込み (`font-display: block`)。Plex も埋め込むと HTML が 100KB を超えるので外部ファイルのままにする
- 却下: 埋め込み無しで全ページが同じ preload を使う案 (HTML 5KB、3 リクエスト)。ワードマークが Archivo の到着まで描画されず、トップで狙う「初回描画で確定した見た目」にならない。トップは「1 リクエスト」を保つ方針 (0001) と合わない

## 影響

- 軸の範囲を `scripts/subset-fonts.py` の OUTPUTS と `src/components/FontFaces.astro` の 2 箇所で持つ。双方に相互参照コメントを置く
- 文言を変えたら `pnpm build` → `pnpm fonts` → `pnpm build` → `pnpm fonts:check` で再生成する
- 元フォントは Google Fonts リポジトリから取得し、ファイルごとの sha256 をスクリプトに固定する。OFL は `src/assets/fonts/` に同梱する
