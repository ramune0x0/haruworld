# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools[woff]>=4.55"]
# ///
"""
サイトの本文テキストに現れる文字だけに Archivo (Latin、可変) と IBM Plex Sans JP (全文字、300 / 600) を
サブセット化して woff2 を生成する。軸の範囲は src/components/FontFaces.astro の @font-face と一致させること。
"""

import argparse
import hashlib
import sys
import urllib.parse
import urllib.request
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from typing import NamedTuple, TypedDict

from fontTools.subset import main as subset_main
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

FONTS_RAW_URL = "https://github.com/google/fonts/raw/main/ofl"
# 初回ダウンロード時に記録した値。上流の差し替えを検知してビルドの再現性を保つ
class FontSource(TypedDict):
    files: dict[str, str]
    ofl_sha256: str


SOURCES: dict[str, FontSource] = {
    "archivo": {
        "files": {
            "Archivo[wdth,wght].ttf": "0e094a7d3c7c4c25cf1310c4b30014f1dae9332220b1c2c88f4fa996f0b05053",
        },
        "ofl_sha256": "108b4e57c9c796d3d38d0428ca7ee39de47ad93187302718d9b2d8864b9b716b",
    },
    "ibmplexsansjp": {
        "files": {
            "IBMPlexSansJP-Light.ttf": "f6390231b0ce848866d5599765897d4b882d6b29dc0484dd4d1a5435b05761ba",
            "IBMPlexSansJP-SemiBold.ttf": "5985c29d2d5d444072915cf5874dc80e0a3f5fadbf14a9e3013a03a8fe6d7ff5",
        },
        "ofl_sha256": "7e6b2818edbd8f6a01ae80641cc8f16a51080d08fb4e532be3a0b6f74adb07da",
    },
}
# 本文に現れなくても欠けると困る文字 (英数字・URL 記号・ダッシュ・実行時に組み立てる Email の @)
FIXED_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789./-—&:@"
SKIPPED_TAGS = {"style", "script", "title"}
LATIN_EXTRA = "—"
LATIN_MAX_CODEPOINT = 0xFF

AxisLimits = dict[str, tuple[int, int]]


class FontOutput(NamedTuple):
    name: str  # 出力 woff2
    family: str  # 元フォント族
    filename: str  # 元ファイル
    face: str  # 対象面 (latin / all)
    axis_limits: AxisLimits | None  # 可変軸の制限


OUTPUTS: list[FontOutput] = [
    FontOutput("archivo-latin.woff2", "archivo", "Archivo[wdth,wght].ttf", "latin", {"wght": (400, 600), "wdth": (100, 125)}),
    FontOutput("ibmplexsansjp-300.woff2", "ibmplexsansjp", "IBMPlexSansJP-Light.ttf", "all", None),
    FontOutput("ibmplexsansjp-600.woff2", "ibmplexsansjp", "IBMPlexSansJP-SemiBold.ttf", "all", None),
]


class TextCollector(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=False)
        self.chunks: list[str] = []
        self._skip_depth = 0

    def handle_starttag(self, tag: str, _attrs: list[tuple[str, str | None]]) -> None:
        if tag in SKIPPED_TAGS:
            self._skip_depth += 1

    def handle_endtag(self, tag: str) -> None:
        if tag in SKIPPED_TAGS and self._skip_depth > 0:
            self._skip_depth -= 1

    def handle_data(self, data: str) -> None:
        if self._skip_depth == 0:
            self.chunks.append(data)

    def handle_entityref(self, name: str) -> None:
        self.handle_data(f"&{name};")

    def handle_charref(self, name: str) -> None:
        self.handle_data(f"&#{name};")


def is_latin(char: str) -> bool:
    return ord(char) <= LATIN_MAX_CODEPOINT or char in LATIN_EXTRA


def collect_charset(html_dir: Path) -> tuple[str, str]:
    """(Latin 面, 全文字) を返す"""
    chars: set[str] = set(FIXED_CHARS)
    for html_path in sorted(html_dir.rglob("*.html")):
        collector = TextCollector()
        collector.feed(html_path.read_text(encoding="utf-8"))
        text = unescape("".join(collector.chunks))
        chars.update(c for c in text if not c.isspace() and c.isprintable())
    latin = "".join(sorted(c for c in chars if is_latin(c)))
    return latin, "".join(sorted(chars))


def sha256_of(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def download(url: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(url, timeout=60) as response:
        dest.write_bytes(response.read())


def verify_sha256(label: str, path: Path, expected: str) -> None:
    actual = sha256_of(path)
    if actual != expected:
        sys.exit(f"{path} ({label}) の sha256 が一致しない: {actual} != {expected}")


def ensure_ttf(family: str, filename: str, cache_dir: Path) -> Path:
    ttf_path = cache_dir / filename
    if not ttf_path.exists():
        download(f"{FONTS_RAW_URL}/{family}/{urllib.parse.quote(filename)}", ttf_path)
    verify_sha256("TTF", ttf_path, SOURCES[family]["files"][filename])
    return ttf_path


def ensure_ofl(family: str, cache_dir: Path) -> Path:
    ofl_path = cache_dir / f"OFL-{family}.txt"
    if not ofl_path.exists():
        download(f"{FONTS_RAW_URL}/{family}/OFL.txt", ofl_path)
    verify_sha256("OFL", ofl_path, SOURCES[family]["ofl_sha256"])
    return ofl_path


def charset_of(face: str, latin: str, all_chars: str) -> str:
    return latin if face == "latin" else all_chars


def restrict_axes(ttf_path: Path, limits: AxisLimits, cache_dir: Path) -> Path:
    """可変フォントの軸を制限した TTF を作る。制限しないと font-weight: 300 で本当に細く出てしまう"""
    # recalcTimestamp=False: 保存のたびに head.modified が現在時刻になり woff2 が毎回変わるのを防ぐ
    font = TTFont(ttf_path, recalcTimestamp=False)
    instantiateVariableFont(font, limits, inplace=True)
    partial_path = cache_dir / f"{ttf_path.stem}.partial.ttf"
    font.save(partial_path)
    return partial_path


def generate(html_dir: Path, out_dir: Path, cache_dir: Path) -> None:
    latin, all_chars = collect_charset(html_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "charset-latin.txt").write_text(latin + "\n", encoding="utf-8")
    (out_dir / "charset-all.txt").write_text(all_chars + "\n", encoding="utf-8")
    for family in SOURCES:
        (out_dir / f"OFL-{family}.txt").write_bytes(ensure_ofl(family, cache_dir).read_bytes())
    for output in OUTPUTS:
        source_path = ensure_ttf(output.family, output.filename, cache_dir)
        if output.axis_limits:
            source_path = restrict_axes(source_path, output.axis_limits, cache_dir)
        output_path = out_dir / output.name
        subset_main(
            [
                str(source_path),
                f"--text-file={out_dir / f'charset-{output.face}.txt'}",
                "--flavor=woff2",
                "--layout-features=*",
                f"--output-file={output_path}",
            ]
        )
        print(f"{output_path}: {output_path.stat().st_size} B")


def check(html_dir: Path, out_dir: Path, cache_dir: Path) -> bool:
    latin, all_chars = collect_charset(html_dir)
    is_ok = True
    for output in OUTPUTS:
        source_cmap = set(TTFont(ensure_ttf(output.family, output.filename, cache_dir)).getBestCmap())
        output_path = out_dir / output.name
        if not output_path.exists():
            print(f"{output_path} が無い", file=sys.stderr)
            is_ok = False
            continue
        output_cmap = set(TTFont(output_path).getBestCmap())
        # 元フォントが持たない字はサブセット化でも出せないので除外する
        missing = [c for c in charset_of(output.face, latin, all_chars) if ord(c) in source_cmap and ord(c) not in output_cmap]
        if missing:
            print(f"{output.name} に不足: {''.join(missing)}", file=sys.stderr)
            is_ok = False
    return is_ok


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--html-dir", type=Path, default=Path("dist"))
    parser.add_argument("--out-dir", type=Path, default=Path("src/assets/fonts"))
    parser.add_argument("--source-cache", type=Path, default=Path("node_modules/.cache/font-sources"))
    parser.add_argument("--check", action="store_true", help="生成済み woff2 が dist の文字を網羅しているか検証する")
    args = parser.parse_args()
    if not args.html_dir.is_dir():
        sys.exit(f"{args.html_dir} が無い。先に pnpm build を実行すること")
    if args.check:
        sys.exit(0 if check(args.html_dir, args.out_dir, args.source_cache) else 1)
    generate(args.html_dir, args.out_dir, args.source_cache)


if __name__ == "__main__":
    main()
