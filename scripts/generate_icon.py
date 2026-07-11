from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
SOURCE = ASSETS / "counter-source.png"
ICON = ASSETS / "counter.ico"
SIZES = [(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)]


def build_source() -> Image.Image:
    image = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)

    draw.ellipse((72, 72, 952, 952), fill="#D8EEE4")
    draw.ellipse((108, 108, 916, 916), fill="#23845B")

    arm = 126
    length = 430
    center = 512
    radius = 54
    draw.rounded_rectangle(
        (center - arm // 2, center - length // 2, center + arm // 2, center + length // 2),
        radius=radius,
        fill="#FFFFFF",
    )
    draw.rounded_rectangle(
        (center - length // 2, center - arm // 2, center + length // 2, center + arm // 2),
        radius=radius,
        fill="#FFFFFF",
    )

    return image


def main() -> None:
    ASSETS.mkdir(parents=True, exist_ok=True)
    source = build_source()
    source.save(SOURCE, optimize=True)
    source.save(ICON, format="ICO", sizes=SIZES)


if __name__ == "__main__":
    main()
