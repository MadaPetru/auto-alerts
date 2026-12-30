from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
IMAGES = ROOT / "assets" / "images"
PUBLIC = ROOT / "public"

TEAL = (12, 74, 92, 255)
TEAL_DARK = (8, 54, 68, 255)
WHITE = (255, 255, 255, 255)
ORANGE = (224, 122, 31, 255)
INK = (11, 31, 42, 255)


def shield_points(cx: float, cy: float, w: float, h: float):
    return [
        (cx - w * 0.42, cy - h * 0.38),
        (cx + w * 0.42, cy - h * 0.38),
        (cx + w * 0.42, cy + h * 0.02),
        (cx, cy + h * 0.48),
        (cx - w * 0.42, cy + h * 0.02),
    ]


def draw_mark(draw: ImageDraw.ImageDraw, cx: float, cy: float, scale: float, fill, check, bell, bell_dot):
    w = 420 * scale
    h = 480 * scale
    draw.polygon(shield_points(cx, cy, w, h), fill=fill)
    # Check mark
    thickness = max(10, int(28 * scale))
    draw.line(
        [
            (cx - 78 * scale, cy + 8 * scale),
            (cx - 18 * scale, cy + 72 * scale),
            (cx + 96 * scale, cy - 62 * scale),
        ],
        fill=check,
        width=thickness,
        joint="curve",
    )
    # Bell
    bx = cx + 118 * scale
    by = cy + 118 * scale
    r = 62 * scale
    draw.ellipse((bx - r, by - r, bx + r, by + r), fill=bell)
    draw.rounded_rectangle(
        (bx - 18 * scale, by + 48 * scale, bx + 18 * scale, by + 68 * scale),
        radius=6 * scale,
        fill=bell,
    )
    draw.ellipse(
        (bx - 10 * scale, by - 78 * scale, bx + 10 * scale, by - 58 * scale),
        fill=bell_dot,
    )


def make_icon(size: int, transparent: bool = False, mono: bool = False) -> Image.Image:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0) if transparent else TEAL)
    draw = ImageDraw.Draw(img)
    scale = size / 1024
    if mono:
        draw_mark(draw, size * 0.48, size * 0.46, scale * 0.92, WHITE, TEAL, WHITE, WHITE)
    else:
        fill = WHITE
        check = TEAL if not transparent else TEAL
        if transparent:
            # splash / adaptive foreground: teal shield on transparent
            draw_mark(draw, size * 0.48, size * 0.46, scale * 0.92, TEAL, WHITE, ORANGE, ORANGE)
        else:
            draw_mark(draw, size * 0.48, size * 0.46, scale * 0.92, fill, check, ORANGE, WHITE)
    return img


def make_og() -> Image.Image:
    img = Image.new("RGBA", (1200, 630), TEAL)
    draw = ImageDraw.Draw(img)
    draw.rectangle((0, 0, 18, 630), fill=ORANGE)
    mark = make_icon(280)
    img.alpha_composite(mark, (78, 175))
    try:
        title = ImageFont.truetype("arial.ttf", 78)
        sub = ImageFont.truetype("arial.ttf", 34)
        small = ImageFont.truetype("arial.ttf", 26)
    except OSError:
        title = ImageFont.load_default()
        sub = title
        small = title
    draw.text((400, 210), "Auto Alerts", font=title, fill=WHITE)
    draw.text((400, 310), "Alerte RCA si rovinieta", font=sub, fill=(213, 231, 237, 255))
    draw.text((400, 370), "RCA and vignette expiry alerts", font=small, fill=(185, 215, 225, 255))
    return img


def save(img: Image.Image, path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, "PNG")
    print(f"wrote {path}")


def main():
    IMAGES.mkdir(parents=True, exist_ok=True)
    PUBLIC.mkdir(parents=True, exist_ok=True)

    icon = make_icon(1024)
    save(icon, IMAGES / "icon.png")
    save(icon.resize((48, 48), Image.Resampling.LANCZOS), IMAGES / "favicon.png")
    save(make_icon(1024, transparent=True), IMAGES / "splash-icon.png")
    save(make_icon(1024, transparent=True), IMAGES / "android-icon-foreground.png")
    save(Image.new("RGBA", (1024, 1024), TEAL), IMAGES / "android-icon-background.png")
    save(make_icon(1024, transparent=True, mono=True), IMAGES / "android-icon-monochrome.png")
    save(make_og().convert("RGB"), PUBLIC / "og.png")
    save(icon.resize((48, 48), Image.Resampling.LANCZOS), PUBLIC / "favicon.png")
    save(icon.resize((180, 180), Image.Resampling.LANCZOS), PUBLIC / "apple-touch-icon.png")
    save(icon.resize((80, 80), Image.Resampling.LANCZOS), PUBLIC / "header-icon.png")


if __name__ == "__main__":
    main()
