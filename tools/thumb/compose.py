"""
背景の絵に記事のタイトルを重ねて、サムネの試作を out/<記事のファイル名>.png に書き出す。
本体では apps/share/image_render.py の折り返し処理を使う想定で、ここでは同じ考え方を小さく書き直している。
使い方(本体の開発イメージで): python compose.py knot safety
"""
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
WIKI = Path("/wiki")
FONTS = Path("/fonts")
LOGO = Path("/img/logo_512.png")

WIDTH, HEIGHT = 1200, 630
# タイトルは枠の内側いっぱいに大きく置く。上下はカテゴリ名の札とロゴに重ならない範囲
TITLE_LEFT, TITLE_RIGHT = 160, 1040
TITLE_TOP, TITLE_BOTTOM = 128, 506
TITLE_SIZE = 128
# 行数ごとの字の大きさの上限。行が増えても字の塊が画面を埋め尽くさず、背景の絵が見える余白を残す
SIZE_CAP_BY_LINES = {1: 128, 2: 104, 3: 82}
TITLE_MAX_LINES = 3
# 語を割らずに置くために字を小さくしてよい下限。これより小さくなるなら語の途中で折る
SEGMENT_MIN_SIZE = 76
# 複数の語から成る長い題だけに許す下限。「マイクロプラスチック問題」のような区切りの無い12字を1行に収めるため。
# 1語だけの題(「トラウトルアーフィッシング」)は、ここまで小さくするより語の途中で折るほうが読みやすい
SEGMENT_MIN_SIZE_LONG = 64
# 行が1つ増えるごとに、字の大きさから引く点。大きい字で3行より、少し小さい字で2行を選ばせる
LINE_PENALTY = 14
SUB_SIZE = 38
# タイトルのベースラインから副題の帯の上端まで。字の下にはみ出す部分と縁取りの分を空ける
SUB_GAP = 48
# 副題の帯の上下・左右の余白
SUB_PAD_Y, SUB_PAD_X = 12, 28
LINE_HEIGHT = 1.18
# 字の縁取りと影の太さ・ずれ(字の大きさに対する比)
OUTLINE_RATIO = 0.11
SHADOW_RATIO = 0.06

NAVY = "#141a6b"
WHITE = "#ffffff"
# beginner の札の左半分の色(初心者マークの黄)
BEGINNER_YELLOW = "#ffd100"

# (表示名, カテゴリの色, その上に置く字の色)。カテゴリの色は draw_bg.mjs の TONES の枠線と合わせ、札・副題の帯・タイトルの影に使う。
# 表示名は本体の WikiFormConst.CATEGORY に合わせる。ropework は本体にまだ無いので仮の名前
CATEGORY = {
    "knot": ("ノット・結び方", "#1c93e5", WHITE),
    "safety": ("安全・海の危険", "#ef8a17", NAVY),
    "ropework": ("ロープワーク", "#7650b8", WHITE),
    "species": ("魚種図鑑", "#4a6076", WHITE),
    "category": ("釣種", "#0b8577", WHITE),
    "manner": ("マナー・ルール", "#cc3f70", WHITE),
    "beginner": ("初心者ガイド", "#2e9e46", NAVY),
}

NO_LINE_START = "、。，．・：；？！ー－～）」』】〕］｝)]}ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ/"
NO_LINE_END = "（「『【〔［｛([{"
# 「・」の後ろでは折り返してよい(「熱中症対策・低体温症対策」のような並びを語の切れ目で折るため)
BREAK_AFTER = "・"


def font(name, size, weight=None):
    loaded = ImageFont.truetype(str(FONTS / name), size)
    if weight:
        loaded.set_variation_by_axes([weight])
    return loaded


def heading(size):
    return font("mplus2/MPLUS2-VF.ttf", size, 800)


def split_title(title):
    """末尾の括弧の中を副題に分ける。「ブラッドノット(アメリカ結び)」→ ("ブラッドノット", "アメリカ結び")"""
    match = re.fullmatch(r"(.+?)[(（]([^()（）]+)[)）]", title)
    return (match[1], match[2]) if match else (title, None)


def break_units(text):
    """
    折り返してよい位置で区切る。英数字の続きと、行頭・行末に置かない文字は前後の字から離さない。
    括弧の中も折らない(「(ワー/ム)」のように割れるのを防ぐ)
    """
    units = []
    depth = 0
    for char in text:
        prev = units[-1][-1] if units else ""
        if prev and (depth > 0 or prev not in BREAK_AFTER and (
            (char.isascii() and prev.isascii() and char not in NO_LINE_END)
            or char in NO_LINE_START or prev in NO_LINE_END
        )):
            units[-1] += char
        else:
            units.append(char)
        if char in "(（":
            depth += 1
        elif char in ")）" and depth > 0:
            depth -= 1
    return units


def wrap(draw, text, loaded, max_width):
    lines = [""]
    for unit in break_units(text):
        if draw.textlength(lines[-1] + unit, font=loaded) <= max_width or not lines[-1]:
            lines[-1] += unit
        else:
            lines.append(unit)
    return lines


def balance(draw, text, loaded, max_width, count):
    """count 行のまま、行の長さがいちばんそろう幅で折り返す"""
    best = None
    width = max_width
    while width > 0:
        lines = wrap(draw, text, loaded, width)
        if len(lines) > count:
            break
        if len(lines) == count:
            longest = max(draw.textlength(line, font=loaded) for line in lines)
            if best is None or longest < best[0]:
                best = (longest, lines)
        width -= 4
    return best[1] if best else wrap(draw, text, loaded, max_width)


def fits(size, lines, max_height):
    return (len(lines) <= TITLE_MAX_LINES and size <= SIZE_CAP_BY_LINES[len(lines)]
            and size * (1 + (len(lines) - 1) * LINE_HEIGHT) <= max_height)


# 語の区切り: 「・」の後、括弧の前後、漢字の後の「と」。「との」は1語として扱い、「と」と「の」の間では折らない
BREAKS = r"(?<=[・)）])|(?=[(（])|(?<=[一-龥々）)]と)(?!の)"
# 上の区切りで収まらないときだけ、漢字・カタカナの後の「の」でも折る。
# いつも使うと「撮影・動画配信の/マナー」のように「・」より先に「の」で折れる。前を漢字・カタカナに限るのは「8の字」を割らないため
BREAKS_WITH_NO = BREAKS + r"|(?<=[一-龥々ァ-ヴー]の)"


def fit_by_segments(draw, segments, max_width, max_height, min_size):
    """
    区切りで分けた語を割らずに行へ詰める。
    字の大きさごとに詰め方を試し、「字の大きさ − 行が増える分の減点」がいちばん大きいものを選ぶ。
    min_size まで小さくしても入らなければ None。改行が項目の区切りを兼ねるので、行末の「・」は落とす
    """
    best = None
    for size in range(TITLE_SIZE, min_size - 1, -2):
        loaded = heading(size)
        lines = [""]
        for segment in segments:
            if lines[-1] and draw.textlength(lines[-1] + segment, font=loaded) > max_width:
                lines.append("")
            lines[-1] += segment
        lines = [line.rstrip("・") for line in lines]
        if all(draw.textlength(line, font=loaded) <= max_width for line in lines) and fits(size, lines, max_height):
            score = size - LINE_PENALTY * (len(lines) - 1)
            if best is None or score > best[0]:
                best = (score, lines, loaded)
    return best[1:] if best else None


def fit_title(draw, text, max_width, max_height):
    for pattern, min_size in ((BREAKS, SEGMENT_MIN_SIZE), (BREAKS_WITH_NO, SEGMENT_MIN_SIZE),
                              (BREAKS_WITH_NO, SEGMENT_MIN_SIZE_LONG)):
        segments = [part for part in re.split(pattern, text) if part]
        if min_size < SEGMENT_MIN_SIZE and len(segments) == 1:
            break
        if fitted := fit_by_segments(draw, segments, max_width, max_height, min_size):
            return fitted
    size = TITLE_SIZE
    while True:
        loaded = heading(size)
        lines = wrap(draw, text, loaded, max_width)
        if fits(size, lines, max_height) or size <= 2:
            break
        size -= 2
    if len(lines) > 1:
        lines = balance(draw, text, loaded, max_width, len(lines))
    return lines, loaded


def draw_title(image, lines, loaded, center, y, step, shadow_color):
    """
    タイトルを、カテゴリの色の影 → 白い縁取り → ネイビーの字の順に重ねる。
    影は縁取りの形ごと右下へずらし、少しぼかして字を背景から浮かせる
    """
    outline = round(loaded.size * OUTLINE_RATIO)
    offset = round(loaded.size * SHADOW_RATIO)
    shadow = Image.new("RGBA", image.size, (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow)
    for i, line in enumerate(lines):
        shadow_draw.text((center + offset, y + step * i + offset), line, font=loaded, fill=shadow_color,
                         anchor="ms", stroke_width=outline, stroke_fill=shadow_color)
    image.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(1.5)))
    draw = ImageDraw.Draw(image)
    for i, line in enumerate(lines):
        draw.text((center, y + step * i), line, font=loaded, fill=NAVY, anchor="ms", stroke_width=outline, stroke_fill=WHITE)


def render(category, title):
    label, color, on_color = CATEGORY[category]
    image = Image.open(OUT / "bg" / f"{category}.png").convert("RGBA")
    draw = ImageDraw.Draw(image)
    width = TITLE_RIGHT - TITLE_LEFT
    center = (TITLE_LEFT + TITLE_RIGHT) / 2
    bold = "bizudpgothic/BIZUDPGothic-Bold.ttf"

    main, sub = split_title(title)
    sub_size = SUB_SIZE
    sub_font = font(bold, sub_size)
    while sub and draw.textlength(sub, font=sub_font) > width - SUB_PAD_X * 2:
        sub_size -= 2
        sub_font = font(bold, sub_size)
    sub_height = SUB_GAP + SUB_SIZE + SUB_PAD_Y * 2 if sub else 0
    lines, title_font = fit_title(draw, main, width, TITLE_BOTTOM - TITLE_TOP - sub_height)

    step = title_font.size * LINE_HEIGHT
    block = title_font.size + step * (len(lines) - 1) + sub_height
    y = TITLE_TOP + (TITLE_BOTTOM - TITLE_TOP - block) / 2 + title_font.size
    draw_title(image, lines, title_font, center, y, step, color)

    # 副題は括弧を外し、カテゴリの色の帯に白抜き(または濃い字)で置く
    draw = ImageDraw.Draw(image)
    if sub:
        top = y + step * (len(lines) - 1) + SUB_GAP
        half = draw.textlength(sub, font=sub_font) / 2 + SUB_PAD_X
        box_height = SUB_SIZE + SUB_PAD_Y * 2
        draw.rounded_rectangle([center - half, top, center + half, top + box_height], radius=box_height / 2, fill=color)
        draw.text((center, top + box_height / 2), sub, font=sub_font, fill=on_color, anchor="mm")

    # 枠の内側の左上にカテゴリ名
    chip_font = font(bold, 28)
    chip_width = draw.textlength(label, font=chip_font) + 40
    chip = [52, 50, 52 + chip_width, 50 + 50]
    draw.rounded_rectangle(chip, radius=25, fill=color)
    if category == "beginner":
        half_mask = Image.new("L", image.size, 0)
        ImageDraw.Draw(half_mask).rounded_rectangle(chip, radius=25, fill=255)
        half_mask.paste(0, (int(52 + chip_width / 2), 0, WIDTH, HEIGHT))
        image.paste(BEGINNER_YELLOW, (0, 0), half_mask)
        draw = ImageDraw.Draw(image)
    # 2色の札は緑の上で字が沈むので、白い縁取りを付ける
    rim = 3 if category == "beginner" else 0
    draw.text((52 + chip_width / 2, 50 + 25), label, font=chip_font, fill=on_color, anchor="mm", stroke_width=rim, stroke_fill=WHITE)

    # 枠の内側の右下にロゴとサイト名
    brand_font = font("exo2/Exo2-Italic-VF.ttf", 30, 900)
    brand = "TSURI ONE"
    brand_width = draw.textlength(brand, font=brand_font)
    logo = Image.open(LOGO).convert("RGBA").resize((34, 34), Image.LANCZOS)
    x = WIDTH - 56 - brand_width
    draw.text((x, 576), brand, font=brand_font, fill=NAVY, anchor="ls")
    image.alpha_composite(logo, (int(x - 44), 548))
    return image.convert("RGB")


def title_of(path):
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.startswith("# "):
            return line[2:].strip()
    raise ValueError(f"見出し1が無い: {path}")


def contact_sheet(images, columns=3, scale=3):
    w, h = WIDTH // scale, HEIGHT // scale
    rows = -(-len(images) // columns)
    sheet = Image.new("RGB", (columns * w + (columns + 1) * 8, rows * h + (rows + 1) * 8), "#888888")
    for i, image in enumerate(images):
        sheet.paste(image.resize((w, h), Image.LANCZOS), (8 + (i % columns) * (w + 8), 8 + (i // columns) * (h + 8)))
    return sheet


def main():
    for category in sys.argv[1:]:
        images = []
        for path in sorted((WIKI / category).glob(f"{category}_*.md")):
            image = render(category, title_of(path))
            image.save(OUT / f"{path.stem}.png", optimize=True)
            images.append(image)
        contact_sheet(images).save(OUT / f"sheet_{category}.png")
        print(f"out/sheet_{category}.png ({len(images)}件)")


if __name__ == "__main__":
    main()
