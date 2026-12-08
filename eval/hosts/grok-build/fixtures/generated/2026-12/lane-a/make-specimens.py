#!/usr/bin/env python3
"""Build the lane-a size-limit specimens.

Two 1-page PDFs. They share one object graph. The only size difference is the
uncompressed 8-bit grayscale image (Image XObject) on that page. Image samples
are a tiled pseudorandom block, not zeros. pdf-writer-mcp is not used.

MiB in this script is 1024 * 1024, matching the lane instructions
(200 MiB = 209_715_200 bytes).
"""

from __future__ import annotations

import argparse
import random
import sys
from pathlib import Path

MIB = 1024 * 1024
HEIGHT = 4096
BLOCK = 1024 * 1024
SEED = 0x6C616E65  # same seed for both files

# Image byte counts. The PDF skeleton is well under 2 MiB, so:
#   under: image == 198 MiB  -> file is in [198 MiB, 200 MiB)
#   over:  image == 200 MiB  -> file is in (200 MiB, 202 MiB]
SPECS = {
    "under": 198 * MIB,
    "over": 200 * MIB,
}


def content_stream() -> bytes:
    # No newline after the last operator. The EOL before endstream is the
    # delimiter and is not part of /Length.
    return (
        b"q\n"
        b"612 0 0 792 0 0 cm\n"
        b"/Im1 Do\n"
        b"Q\n"
        b"BT\n"
        b"/F1 12 Tf\n"
        b"72 700 Td\n"
        b"(lane-a specimen) Tj\n"
        b"ET"
    )


def skeleton(image_len: int) -> tuple[list[tuple[int | None, bytes]], int, int]:
    """Return (pieces before the image samples, width, height).

    A piece is (object_number or None, bytes). Object numbers mark the first
    byte of `N 0 obj`.
    """
    if image_len % HEIGHT != 0:
        raise SystemExit(f"image_len {image_len} is not divisible by {HEIGHT}")
    width = image_len // HEIGHT
    content = content_stream()
    header = b"%PDF-1.7\n%\xe2\xe3\xcf\xd3\n"
    objects: list[tuple[int | None, bytes]] = [
        (None, header),
        (1, b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n"),
        (2, b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n"),
        (
            3,
            b"3 0 obj\n"
            b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792]\n"
            b"/Contents 4 0 R /Resources << /Font << /F1 5 0 R >> "
            b"/XObject << /Im1 6 0 R >> >> >>\n"
            b"endobj\n",
        ),
        (
            4,
            (
                f"4 0 obj\n<< /Length {len(content)} >>\nstream\n".encode("ascii")
                + content
                + b"\nendstream\nendobj\n"
            ),
        ),
        (5, b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n"),
        (
            6,
            (
                f"6 0 obj\n<< /Type /XObject /Subtype /Image /Width {width} "
                f"/Height {HEIGHT} /ColorSpace /DeviceGray /BitsPerComponent 8 "
                f"/Length {image_len} >>\nstream\n"
            ).encode("ascii"),
        ),
    ]
    return objects, width, HEIGHT


def prng_block(seed: int) -> bytes:
    block = random.Random(seed).randbytes(BLOCK)
    if any(b != 0 for b in block) is False:
        raise SystemExit("pseudorandom block is all zeros")
    return block


def write_pdf(path: Path, image_len: int, seed: int) -> None:
    pieces, _width, _height = skeleton(image_len)
    offsets: dict[int, int] = {}
    pos = 0
    prefix = bytearray()
    for objnum, data in pieces:
        if objnum is not None:
            offsets[objnum] = pos
        prefix.extend(data)
        pos += len(data)
    if sorted(offsets) != [1, 2, 3, 4, 5, 6]:
        raise SystemExit(f"object offsets incomplete: {sorted(offsets)}")

    image_tail = b"\nendstream\nendobj\n"
    xref_at = pos + image_len + len(image_tail)
    lines = ["0000000000 65535 f "]
    for n in range(1, 7):
        lines.append(f"{offsets[n]:010d} 00000 n ")
    xref_body = ("\n".join(lines) + "\n").encode("ascii")
    for entry in lines:
        # 10-digit offset, space, 5-digit generation, space, n/f, space.
        # The newline added below makes each xref record 20 bytes.
        if len(entry) != 19:
            raise SystemExit(f"xref entry is {len(entry)} bytes, want 19: {entry!r}")
    xref = b"xref\n0 7\n" + xref_body
    trailer = (
        f"trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n{xref_at}\n%%EOF\n"
    ).encode("ascii")

    block = prng_block(seed)
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("wb") as out:
        out.write(prefix)
        remaining = image_len
        while remaining:
            take = BLOCK if remaining >= BLOCK else remaining
            out.write(block[:take])
            remaining -= take
        out.write(image_tail)
        out.write(xref)
        out.write(trailer)
        written = out.tell()
    expected = len(prefix) + image_len + len(image_tail) + len(xref) + len(trailer)
    if written != expected:
        raise SystemExit(f"{path}: wrote {written}, expected {expected}")


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--which",
        choices=("under", "over", "both"),
        default="both",
    )
    parser.add_argument(
        "--dest",
        type=Path,
        default=Path(__file__).resolve().parent,
    )
    parser.add_argument(
        "--image-len",
        type=int,
        default=None,
        help="Override the image byte count (test builds). Divisible by 4096.",
    )
    parser.add_argument("--name", default=None, help="File name used with --image-len.")
    args = parser.parse_args(argv)

    jobs: list[tuple[str, int]]
    if args.image_len is not None:
        name = args.name or "test.pdf"
        jobs = [(name, args.image_len)]
    elif args.which == "both":
        jobs = [("under-limit.pdf", SPECS["under"]), ("over-limit.pdf", SPECS["over"])]
    elif args.which == "under":
        jobs = [("under-limit.pdf", SPECS["under"])]
    else:
        jobs = [("over-limit.pdf", SPECS["over"])]

    for name, image_len in jobs:
        path = args.dest / name
        write_pdf(path, image_len, SEED)
        print(f"{path} image_len={image_len} bytes={path.stat().st_size}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
