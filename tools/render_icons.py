"""Render the favicon's signal-wave mark as square PNG app icons using only the standard library."""
import argparse
import struct
import zlib
from pathlib import Path

BACKGROUND = (0x79, 0xED, 0xC3)
INK = (0x10, 0x19, 0x23)
VIEWBOX = 32
STROKE = 3
# The favicon path "M4 20h6v-8h5v13h5V7h5v6h3", shrunk toward the centre so it clears the platform's icon mask.
WAVE = [(4, 20), (10, 20), (10, 12), (15, 12), (15, 25), (20, 25), (20, 7), (25, 7), (25, 13), (28, 13)]
SAFE_SCALE = 0.8


def ink_boxes():
    def place(x, y):
        centre = VIEWBOX / 2
        return centre + (x - centre) * SAFE_SCALE, centre + (y - centre) * SAFE_SCALE
    half = STROKE * SAFE_SCALE / 2
    boxes = []
    for (x0, y0), (x1, y1) in zip(WAVE, WAVE[1:]):
        (ax, ay), (bx, by) = place(x0, y0), place(x1, y1)
        boxes.append((min(ax, bx) - half, min(ay, by) - half, max(ax, bx) + half, max(ay, by) + half))
    return boxes


def render(size):
    boxes, scale = ink_boxes(), size / VIEWBOX
    rows = []
    for row in range(size):
        y = (row + 0.5) / scale
        line = bytearray([0])
        for column in range(size):
            x = (column + 0.5) / scale
            inked = any(left <= x <= right and top <= y <= bottom for left, top, right, bottom in boxes)
            line.extend(INK if inked else BACKGROUND)
        rows.append(bytes(line))
    return png(size, b"".join(rows))


def png(size, raw):
    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))
    header = struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    for name, size in [("icon-192.png", 192), ("icon-512.png", 512), ("apple-touch-icon.png", 180)]:
        (args.destination / name).write_bytes(render(size))


if __name__ == "__main__":
    main()
