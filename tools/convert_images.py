"""
image_inbox/<カテゴリ>/<記事のファイル名>/ の元画像を縮小し、images/ の同じ場所へWebPで書き出す。
tools/convert_images.cmd から、Pillowの入ったTSURI HUB本体の開発イメージで実行する。
"""
import io
import re
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
INBOX = ROOT / "image_inbox"
OUTPUT = ROOT / "images"
EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
NAME_RE = re.compile(r"[a-z0-9_-]+")
MAX_SIDE = 1200
# 本体のimport_wiki.pyのMAX_IMAGE_SIZEと揃える
MAX_FILE_SIZE = 300 * 1024


def encode(path):
    with Image.open(path) as source:
        # スマートフォンの写真は向きをEXIFだけに持つことがあり、EXIFを捨てる前に画素へ反映する
        image = ImageOps.exif_transpose(source)
        image = image.convert("RGBA" if image.has_transparency_data else "RGB")
    image.thumbnail((MAX_SIDE, MAX_SIDE))
    # リポジトリは公開のため、撮影場所(GPS)を含むEXIFを引き継がない
    image.info.pop("exif", None)
    image.info.pop("xmp", None)
    for quality in range(80, 30, -10):
        buffer = io.BytesIO()
        image.save(buffer, "WEBP", quality=quality, method=6)
        if buffer.tell() <= MAX_FILE_SIZE:
            return buffer.getvalue()
    raise ValueError(f"{MAX_FILE_SIZE // 1024}KB以下に縮小できない")


def convert(path):
    """変換した場合は本文に貼る記法を、変換済みの場合はNoneを返す"""
    relative = path.relative_to(INBOX)
    if len(relative.parts) != 3:
        raise ValueError("image_inbox/<カテゴリ>/<記事のファイル名>/ の直下に置かれていない")
    category, article, _ = relative.parts
    if not (ROOT / category / f"{article}.md").is_file():
        raise ValueError(f"記事 {category}/{article}.md がない")
    if path.suffix.lower() not in EXTENSIONS:
        raise ValueError("対応していない形式(jpg・png・webpのみ)")
    if not NAME_RE.fullmatch(path.stem):
        raise ValueError("ファイル名に使えるのは半角の英小文字・数字・_・-のみ")

    output = OUTPUT / category / article / f"{path.stem}.webp"
    if output.exists() and output.stat().st_mtime >= path.stat().st_mtime:
        return None
    content = encode(path)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_bytes(content)
    return f"![画像の説明](../{output.relative_to(ROOT).as_posix()})  ({len(content) // 1024}KB)"


def main():
    converted, skipped, failed = 0, 0, 0
    for path in sorted(p for p in INBOX.rglob("*") if p.is_file()):
        try:
            markdown = convert(path)
        except (OSError, ValueError) as e:
            print(f"失敗: {path.relative_to(ROOT).as_posix()}: {e}")
            failed += 1
            continue
        if markdown is None:
            skipped += 1
            continue
        print(markdown)
        converted += 1
    print(f"変換{converted}件 / 変換済み{skipped}件 / 失敗{failed}件")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
