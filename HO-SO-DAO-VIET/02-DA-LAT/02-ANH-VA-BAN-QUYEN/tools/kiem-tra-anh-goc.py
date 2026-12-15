#!/usr/bin/env python3
"""Validate original image binaries and compare Commons SHA-1 when known.

Read-only: never modifies or converts input files. Requires Pillow:
    python3 -m pip install Pillow
"""
from __future__ import annotations

import argparse
import hashlib
import sys
from pathlib import Path

try:
    from PIL import Image, UnidentifiedImageError
except ImportError as exc:  # pragma: no cover - environment-dependent
    print(
        "ERROR: Pillow is required to validate/decode images. Install with: "
        "python3 -m pip install Pillow",
        file=sys.stderr,
    )
    raise SystemExit(2) from exc

# Source SHA-1 values reported by Wikimedia Commons imageinfo. These are
# expected digests of the original file bytes, not SHA-256 and not local hashes.
# Keys are the exact planned local basenames in HUONG-DAN-TAI-ANH-GOC.md.
COMMONS_SHA1_BY_BASENAME: dict[str, str] = {
    "Phường_Xuân_Hương_-_Đà_Lạt.jpg": "341e08678b814622125781627e20ecba82130ece",
    "Ga_Đà_Lạt_2022.jpg": "6cacecb528fbe625a70fb2703ccba3cccdf5500f",
    "Datanla_Waterfall.jpg": "c6700af1e9d7b310a4478921c54ed1ba175c8e14",
    "Thac_Datanla.jpg": "ebcff13d00a7fc3a7d548157b8617b60319f50f5",
    "Ho_Xuan_Huong_-_panoramio.jpg": "dc755b127d8eddde998149bf16193d2aaa90ff40",
    "Langbiang_Mountain_Tilamdong.JPG": "89db5221036f8e2c19f3521687fa3805c5a26abe",
    "Langbiang_Mountain_Damian_Vo.jpg": "849dffe33b39161572c3aa876f3ba3ff41d032f2",
    "CauDat_2011_1.jpg": "d903c4ccaa20367608820f5ad6ef9dc7fa53a4b2",
    "Da_Lat_Railway_Station-1.JPG": "5ef21b3be771c6f175564f4c50d23c0a8f2cd7ef",
    "Da_Lat_-_Train_Station.jpg": "989ec48b05645d67dc11ff0429e847a72b6dc90c",
    "Thiền_viện_Trúc_Lâm_(lầu_chuông_nhìn_thẳng)_(1).jpg": "d4c7e2f19a196e629b901365a742ea20abff15a7",
    "Dinh_Bảo_Đại_Đà_Lạt.jpg": "9ba4f5abab87c2fa9d5f15c63d648b335042588a",
    "Dinh_Bao_Dai_III_23047655302.jpg": "b7319f5daf910ddd53e20e238e5e24a0341a4499",
    "Truc_Lam_Zen_Monastery_14.jpg": "741ab8eef76e27e55c208b5d8b2817d4b8b1129e",
}


def sha_file(path: Path, algorithm: str) -> str:
    digest = hashlib.new(algorithm)
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def check(path: Path, explicit_sha1: str | None = None) -> bool:
    errors: list[str] = []
    if not path.is_file():
        print(f"FAIL {path}: not a regular file")
        return False
    try:
        byte_size = path.stat().st_size
        if byte_size == 0:
            raise ValueError("file is empty")
        # Verify structure, then reopen and decode pixels to catch truncated or
        # corrupt files that only have a plausible header.
        with Image.open(path) as probe:
            image_format = probe.format
            probe.verify()
        with Image.open(path) as decoded:
            dimensions = decoded.size
            decoded.load()
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError) as exc:
        print(f"FAIL {path}: invalid/unreadable image: {exc}")
        return False

    sha256 = sha_file(path, "sha256")
    sha1 = sha_file(path, "sha1")
    expected = explicit_sha1 or COMMONS_SHA1_BY_BASENAME.get(path.name)
    print(f"FILE: {path}")
    print(f"  format: {image_format}")
    print(f"  dimensions: {dimensions[0]}x{dimensions[1]} px")
    print(f"  file size: {byte_size} bytes")
    print(f"  SHA-256: {sha256}")
    print(f"  SHA-1: {sha1}")
    if expected:
        if sha1.lower() != expected.lower():
            errors.append(f"Commons SHA-1 mismatch: expected {expected}, got {sha1}")
            print(f"  Commons SHA-1: MISMATCH (expected {expected})")
        else:
            print(f"  Commons SHA-1: MATCH ({expected})")
    else:
        print("  Commons SHA-1: not available for this filename/source")
    if errors:
        for error in errors:
            print(f"  ERROR: {error}", file=sys.stderr)
        return False
    print("  validation: PASS (image decodes; source digest check passed or unavailable)")
    return True


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Validate downloaded original image binaries without modifying them."
    )
    parser.add_argument("files", nargs="+", type=Path, help="Image file(s) to inspect")
    parser.add_argument(
        "--expected-sha1",
        help="Override expected SHA-1 for exactly one file; comparison is case-insensitive",
    )
    args = parser.parse_args()
    if args.expected_sha1 and len(args.files) != 1:
        parser.error("--expected-sha1 can only be used with exactly one file")
    if args.expected_sha1 and (
        len(args.expected_sha1) != 40
        or any(ch not in "0123456789abcdefABCDEF" for ch in args.expected_sha1)
    ):
        parser.error("--expected-sha1 must be a 40-character hexadecimal SHA-1")

    results = [
        check(path, args.expected_sha1 if index == 0 else None)
        for index, path in enumerate(args.files)
    ]
    passed = sum(results)
    print(f"\nSummary: {passed}/{len(results)} file(s) passed")
    return 0 if all(results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
