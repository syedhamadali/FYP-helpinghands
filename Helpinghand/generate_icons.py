# -*- coding: utf-8 -*-
"""
App Icon Generator for Helping Hand
Generates all required Android mipmap and iOS app icon sizes from app_logo.png
Run from the project root: python generate_icons.py
"""
import os
import sys
import json

# Force UTF-8 output on Windows
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")

# --- Try to import Pillow ---
try:
    from PIL import Image, ImageDraw  # type: ignore[import]
except ImportError:
    print("Pillow not found. Installing...")
    import subprocess
    subprocess.check_call([sys.executable, "-m", "pip", "install", "Pillow"])
    from PIL import Image, ImageDraw  # type: ignore[import]

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
SOURCE_IMAGE = os.path.join(SCRIPT_DIR, "src", "assets", "images", "app_logo2.png")

# --- Android mipmap sizes ---
ANDROID_SIZES = {
    "mipmap-mdpi":    48,
    "mipmap-hdpi":    72,
    "mipmap-xhdpi":   96,
    "mipmap-xxhdpi":  144,
    "mipmap-xxxhdpi": 192,
}
ANDROID_RES_DIR = os.path.join(SCRIPT_DIR, "android", "app", "src", "main", "res")

# --- iOS icon sizes ---
IOS_ICONS = [
    {"idiom": "iphone",        "size": "20x20",     "scale": "2x", "pixels": 40},
    {"idiom": "iphone",        "size": "20x20",     "scale": "3x", "pixels": 60},
    {"idiom": "iphone",        "size": "29x29",     "scale": "2x", "pixels": 58},
    {"idiom": "iphone",        "size": "29x29",     "scale": "3x", "pixels": 87},
    {"idiom": "iphone",        "size": "40x40",     "scale": "2x", "pixels": 80},
    {"idiom": "iphone",        "size": "40x40",     "scale": "3x", "pixels": 120},
    {"idiom": "iphone",        "size": "60x60",     "scale": "2x", "pixels": 120},
    {"idiom": "iphone",        "size": "60x60",     "scale": "3x", "pixels": 180},
    {"idiom": "ios-marketing", "size": "1024x1024", "scale": "1x", "pixels": 1024},
]
IOS_APPICONSET_DIR = os.path.join(
    SCRIPT_DIR, "ios", "Helpinghand", "Images.xcassets", "AppIcon.appiconset"
)


def make_square(img, size):
    """High-quality resize to exact square, centered on transparent background."""
    img = img.convert("RGBA")
    img_copy = img.copy()
    img_copy.thumbnail((size, size), Image.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (255, 255, 255, 0))
    offset = ((size - img_copy.width) // 2, (size - img_copy.height) // 2)
    canvas.paste(img_copy, offset, img_copy)
    return canvas


def make_round(img, size):
    """Create a circular masked version of the icon."""
    square = make_square(img, size)
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, size - 1, size - 1), fill=255)
    result = Image.new("RGBA", (size, size), (255, 255, 255, 0))
    result.paste(square, (0, 0), mask)
    return result


def flatten_to_rgb(img):
    """Flatten RGBA onto white background for PNG saving."""
    if img.mode == "RGBA":
        bg = Image.new("RGB", img.size, (255, 255, 255))
        bg.paste(img, mask=img.split()[3])
        return bg
    return img.convert("RGB")


def save_png(img, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    flatten_to_rgb(img).save(path, "PNG", optimize=True)
    print(f"  [OK] {os.path.relpath(path, SCRIPT_DIR)}")


def generate_android_icons(source):
    print("\n[Android] Generating mipmap icons...")
    for folder, size in ANDROID_SIZES.items():
        dest_dir = os.path.join(ANDROID_RES_DIR, folder)
        save_png(make_square(source, size), os.path.join(dest_dir, "ic_launcher.png"))
        save_png(make_round(source, size),  os.path.join(dest_dir, "ic_launcher_round.png"))
    print("  [DONE] Android icons complete!")


def generate_ios_icons(source):
    print("\n[iOS] Generating app icon set...")
    os.makedirs(IOS_APPICONSET_DIR, exist_ok=True)

    contents = {"images": [], "info": {"author": "xcode", "version": 1}}
    saved = {}

    for icon in IOS_ICONS:
        pixels = icon["pixels"]
        filename = f"Icon-{pixels}x{pixels}.png"
        if pixels not in saved:
            save_png(make_square(source, pixels), os.path.join(IOS_APPICONSET_DIR, filename))
            saved[pixels] = filename
        contents["images"].append({
            "idiom":    icon["idiom"],
            "scale":    icon["scale"],
            "size":     icon["size"],
            "filename": filename,
        })

    contents_path = os.path.join(IOS_APPICONSET_DIR, "Contents.json")
    with open(contents_path, "w") as f:
        json.dump(contents, f, indent=2)
    print(f"  [OK] {os.path.relpath(contents_path, SCRIPT_DIR)}")
    print("  [DONE] iOS icons complete!")


def main():
    print("=" * 60)
    print("  Helping Hand - App Icon Generator")
    print("=" * 60)

    if not os.path.exists(SOURCE_IMAGE):
        print(f"\nERROR: Source image not found:\n  {SOURCE_IMAGE}")
        sys.exit(1)

    print(f"\nLoading: {os.path.relpath(SOURCE_IMAGE, SCRIPT_DIR)}")
    source = Image.open(SOURCE_IMAGE)
    print(f"  Size : {source.size[0]} x {source.size[1]}")
    print(f"  Mode : {source.mode}")

    if source.size[0] < 192 or source.size[1] < 192:
        print("WARNING: Source image smaller than 192x192. Quality may be degraded.")

    generate_android_icons(source)
    generate_ios_icons(source)

    print("\n" + "=" * 60)
    print("  ALL ICONS GENERATED SUCCESSFULLY!")
    print("=" * 60)
    print()
    print("Next steps:")
    print("  Android -> cd android && gradlew clean (then rebuild)")
    print("  iOS     -> Clean build in Xcode then rebuild")
    print()


if __name__ == "__main__":
    main()
