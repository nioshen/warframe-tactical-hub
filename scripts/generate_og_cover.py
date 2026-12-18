from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

WIDTH, HEIGHT = 1200, 630
OUT_PATH = Path(__file__).resolve().parent.parent / "public" / "og-cover.png"

BG_TOP = (9, 13, 22)
BG_BOTTOM = (15, 22, 37)
CARD_BG = (19, 28, 46, 220)
OROKIN = (212, 175, 55)
OROKIN_BRIGHT = (245, 215, 127)
VOID = (56, 189, 248)
INK = (241, 245, 249)
MUTED = (148, 163, 184)


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        r"C:\Windows\Fonts\msjhbd.ttc" if bold else r"C:\Windows\Fonts\msjh.ttc",
        r"C:\Windows\Fonts\segoeuib.ttf" if bold else r"C:\Windows\Fonts\segoeui.ttf",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            try:
                return ImageFont.truetype(path, size=size)
            except OSError:
                continue
    return ImageFont.load_default()


def draw_gradient(img: Image.Image) -> None:
    draw = ImageDraw.Draw(img)
    for y in range(HEIGHT):
        t = y / (HEIGHT - 1)
        r = int(BG_TOP[0] + (BG_BOTTOM[0] - BG_TOP[0]) * t)
        g = int(BG_TOP[1] + (BG_BOTTOM[1] - BG_TOP[1]) * t)
        b = int(BG_TOP[2] + (BG_BOTTOM[2] - BG_TOP[2]) * t)
        draw.line([(0, y), (WIDTH, y)], fill=(r, g, b))


def main() -> None:
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    img = Image.new("RGBA", (WIDTH, HEIGHT), BG_TOP)
    draw_gradient(img)

    overlay = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)

    # Subtle radial-like accent glows
    od.ellipse([860, -140, 1340, 340], fill=(212, 175, 55, 28))
    od.ellipse([-140, 320, 360, 820], fill=(56, 189, 248, 24))

    # Main framed tactical card
    od.rounded_rectangle([54, 48, WIDTH - 54, HEIGHT - 48], radius=28, fill=CARD_BG, outline=(212, 175, 55, 110), width=2)
    # Top cyan accent line
    od.rounded_rectangle([96, 48, 420, 54], radius=3, fill=VOID)

    # Decorative Orokin diamond emblem on the right
    cx, cy = 995, 245
    od.polygon([(cx, cy - 86), (cx + 86, cy), (cx, cy + 86), (cx - 86, cy)], outline=(212, 175, 55, 140), width=3)
    od.polygon([(cx, cy - 54), (cx + 54, cy), (cx, cy + 54), (cx - 54, cy)], outline=(56, 189, 248, 160), width=3)
    od.polygon([(cx, cy - 22), (cx + 22, cy), (cx, cy + 22), (cx - 22, cy)], fill=(212, 175, 55, 210))

    img = Image.alpha_composite(img, overlay)
    draw = ImageDraw.Draw(img)

    f_tag = load_font(20, bold=True)
    f_title = load_font(68, bold=True)
    f_sub = load_font(28, bold=False)
    f_chip = load_font(22, bold=True)
    f_url = load_font(21, bold=False)

    # Tag pill (solid dark-gold tint so bright gold text has crisp contrast)
    tag_text = "WARFRAME BILINGUAL FIELD GUIDE  ·  PWA"
    tb = draw.textbbox((0, 0), tag_text, font=f_tag)
    tw = tb[2] - tb[0]
    draw.rounded_rectangle([96, 108, 96 + tw + 36, 148], radius=20, fill=(44, 38, 22), outline=OROKIN, width=2)
    draw.text((114, 116), tag_text, font=f_tag, fill=OROKIN_BRIGHT)

    # Heading & bilingual subtitle
    draw.text((96, 178), "Tenno Tactical Hub", font=f_title, fill=INK)
    draw.text((96, 272), "Warframe 繁體中文 / English 實戰攻略與全圖鑑配卡模擬器", font=f_sub, fill=MUTED)

    # Feature chips
    chips = [
        ("資源 & Boss 戰術卡", VOID),
        ("配卡 / 靈化 / 紫卡模擬", OROKIN_BRIGHT),
        ("遺物 & 市場行情", (52, 211, 153)),
        ("截圖 OCR & 精通追蹤", (192, 132, 252)),
    ]
    chip_x = 96
    chip_y = 352
    for label, accent in chips:
        cb = draw.textbbox((0, 0), label, font=f_chip)
        cw = cb[2] - cb[0] + 36
        if chip_x + cw > WIDTH - 96:
            chip_x = 96
            chip_y += 58
        draw.rounded_rectangle(
            [chip_x, chip_y, chip_x + cw, chip_y + 44],
            radius=12,
            fill=(9, 13, 22),
            outline=accent,
            width=2,
        )
        draw.text((chip_x + 18, chip_y + 8), label, font=f_chip, fill=INK)
        chip_x += cw + 16

    # Footer bar
    draw.line([(96, 512), (WIDTH - 96, 512)], fill=(148, 163, 184, 70), width=1)
    draw.text((96, 530), "nioshen.github.io/warframe-tactical-hub", font=f_url, fill=OROKIN_BRIGHT)
    draw.text((WIDTH - 360, 530), "100% Free  ·  Offline Ready", font=f_url, fill=MUTED)

    img.convert("RGB").save(OUT_PATH, format="PNG", optimize=True)
    print(f"Generated {OUT_PATH} ({WIDTH}x{HEIGHT})")


if __name__ == "__main__":
    main()
