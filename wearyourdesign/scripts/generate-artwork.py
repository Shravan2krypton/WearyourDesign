#!/usr/bin/env python3
"""Generate WYD Phase 1 editorial SVG artwork.

Each asset is a self-contained SVG (no external deps) in the brand palette:
Ivory #F6F1E9, Espresso #22201E, Warm grey #756F68, Warm sand #B58B62,
Soft beige #E9DFD0, Border #E8E2D9, Charcoal #282725.

Run:  python scripts/generate-artwork.py
"""

import math
import os
import random

ROOT = os.path.join(os.path.dirname(__file__), "..", "public", "images")

# (from, to, motif accent) — all warm/editorial tones
PALETTES = [
    ("#E9DFD0", "#C9B391", "#B58B62"),
    ("#F0E6D4", "#D3BF9E", "#8F744C"),
    ("#E4D5BC", "#BFA06E", "#7A5C38"),
    ("#EFE7DA", "#CBB694", "#9C7B4F"),
    ("#E8DCC8", "#C4A97E", "#6E5638"),
    ("#F2EADA", "#D8C3A5", "#A5824F"),
    ("#EDE3D0", "#D0B78F", "#96714A"),
    ("#E6D8BE", "#BE9C6C", "#5C452A"),
]

MOTIFS = ["arch", "sun", "drape", "orbit", "horizon", "grid", "petal", "column"]


def motif(name, w, h, accent, ink):
    """Return SVG shape markup centered in a w x h canvas."""
    cx, cy = w / 2, h * 0.52
    s = min(w, h)

    if name == "arch":
        r = s * 0.30
        return (
            f'<path d="M {cx - r} {cy + s * 0.18} L {cx - r} {cy - r * 0.2} '
            f'A {r} {r} 0 0 1 {cx + r} {cy - r * 0.2} L {cx + r} {cy + s * 0.18} Z" '
            f'fill="{accent}" fill-opacity="0.85"/>'
            f'<rect x="{cx - r * 0.45}" y="{cy + s * 0.18}" width="{r * 0.9}" height="{s * 0.05}" fill="{ink}" fill-opacity="0.5"/>'
        )
    if name == "sun":
        r = s * 0.26
        rays = "".join(
            f'<line x1="{cx + (r + s * 0.06) * math.cos(a):.1f}" y1="{cy + (r + s * 0.06) * math.sin(a):.1f}" '
            f'x2="{cx + (r + s * 0.14) * math.cos(a):.1f}" y2="{cy + (r + s * 0.14) * math.sin(a):.1f}" '
            f'stroke="{accent}" stroke-width="{s * 0.012}" stroke-linecap="round"/>'
            for a in [i * math.pi / 6 for i in range(12)]
        )
        return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{accent}"/>{rays}'
    if name == "drape":
        return (
            f'<path d="M {cx - s * 0.28} {cy - s * 0.28} C {cx - s * 0.05} {cy - s * 0.05}, '
            f'{cx + s * 0.02} {cy - s * 0.22}, {cx + s * 0.20} {cy - s * 0.12} '
            f'C {cx + s * 0.34} {cy - s * 0.04}, {cx + s * 0.30} {cy + s * 0.16}, {cx + s * 0.12} {cy + s * 0.26} '
            f'C {cx - s * 0.02} {cy + s * 0.34}, {cx - s * 0.20} {cy + s * 0.12}, {cx - s * 0.28} {cy - s * 0.28} Z" '
            f'fill="{accent}" fill-opacity="0.8"/>'
            f'<path d="M {cx - s * 0.28} {cy - s * 0.28} C {cx - s * 0.05} {cy - s * 0.05}, '
            f'{cx + s * 0.02} {cy - s * 0.22}, {cx + s * 0.20} {cy - s * 0.12}" '
            f'fill="none" stroke="{ink}" stroke-width="{s * 0.008}" stroke-opacity="0.4"/>'
        )
    if name == "orbit":
        r1, r2 = s * 0.20, s * 0.30
        return (
            f'<circle cx="{cx}" cy="{cy}" r="{r2}" fill="none" stroke="{accent}" stroke-width="{s * 0.01}"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r1}" fill="{accent}" fill-opacity="0.85"/>'
            f'<circle cx="{cx + r2 * 0.7}" cy="{cy - r2 * 0.5}" r="{s * 0.025}" fill="{ink}" fill-opacity="0.55"/>'
        )
    if name == "horizon":
        return (
            f'<circle cx="{cx}" cy="{cy - s * 0.08}" r="{s * 0.22}" fill="{accent}" fill-opacity="0.9"/>'
            f'<rect x="{cx - s * 0.4}" y="{cy + s * 0.10}" width="{s * 0.8}" height="{s * 0.02}" fill="{ink}" fill-opacity="0.45"/>'
            f'<rect x="{cx - s * 0.4}" y="{cy + s * 0.16}" width="{s * 0.55}" height="{s * 0.014}" fill="{ink}" fill-opacity="0.3"/>'
        )
    if name == "grid":
        step = s * 0.12
        lines = ""
        for i in range(-3, 4):
            lines += (
                f'<line x1="{cx + i * step}" y1="{cy - s * 0.3}" x2="{cx + i * step * 1.6}" y2="{cy + s * 0.3}" '
                f'stroke="{accent}" stroke-width="{s * 0.006}" stroke-opacity="0.5"/>'
            )
        return f'<circle cx="{cx}" cy="{cy}" r="{s * 0.16}" fill="{accent}"/>{lines}'
    if name == "petal":
        petals = ""
        for i in range(6):
            a = i * math.pi / 3
            px, py = cx + s * 0.13 * math.cos(a), cy + s * 0.13 * math.sin(a)
            petals += (
                f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx="{s * 0.09}" ry="{s * 0.045}" '
                f'fill="{accent}" fill-opacity="0.75" transform="rotate({math.degrees(a):.0f} {px:.1f} {py:.1f})"/>'
            )
        return f'{petals}<circle cx="{cx}" cy="{cy}" r="{s * 0.05}" fill="{ink}" fill-opacity="0.6"/>'
    # column
    return (
        f'<rect x="{cx - s * 0.09}" y="{cy - s * 0.3}" width="{s * 0.18}" height="{s * 0.6}" rx="{s * 0.02}" fill="{accent}"/>'
        f'<rect x="{cx - s * 0.16}" y="{cy - s * 0.36}" width="{s * 0.32}" height="{s * 0.05}" rx="{s * 0.02}" fill="{ink}" fill-opacity="0.4"/>'
    )


def svg(w, h, c1, c2, accent, ink, name, seed):
    rng = random.Random(seed)
    gid = f"g{seed % 100000}"
    # scattered grain dots for a textile feel
    dots = "".join(
        f'<circle cx="{rng.uniform(0, w):.0f}" cy="{rng.uniform(0, h):.0f}" r="{rng.uniform(0.8, 2.2):.1f}" fill="{ink}" fill-opacity="{rng.uniform(0.04, 0.1):.2f}"/>'
        for _ in range(40)
    )
    # soft diagonal sheen
    sheen = (
        f'<rect x="{w * -0.2:.0f}" y="{h * -0.1:.0f}" width="{w * 1.4:.0f}" height="{h * 0.5:.0f}" '
        f'fill="#FFFFFF" fill-opacity="0.10" transform="rotate(18 {w / 2} {h / 2})"/>'
    )
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img">
  <defs>
    <linearGradient id="{gid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{c1}"/>
      <stop offset="1" stop-color="{c2}"/>
    </linearGradient>
  </defs>
  <rect width="{w}" height="{h}" fill="url(#{gid})"/>
  {sheen}
  {dots}
  <g>{motif(name, w, h, accent, ink)}</g>
</svg>'''


def write(rel_dir, filename, w, h, seed):
    c1, c2, accent = PALETTES[seed % len(PALETTES)]
    name = MOTIFS[seed % len(MOTIFS)]
    path = os.path.join(ROOT, rel_dir, filename)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(svg(w, h, c1, c2, accent, "#22201E", name, seed))
    return f"/images/{rel_dir}/{filename}"


PRODUCT_SLUGS = [
    "the-loom-overshirt", "the-editorial-wrap-dress", "the-field-cargo-trousers",
    "the-blank-canvas-tee", "the-soft-architecture-cardigan", "the-second-skin-denim-jacket",
    "the-nomad-tote", "the-drape-silk-scarf", "the-craft-belt",
    "the-solstice-pendant", "the-terra-hoops", "the-layered-chain-set", "the-custom-signet-ring",
]
DESIGN_IDS = ["d-001", "d-002", "d-003", "d-004", "d-005", "d-006"]

manifest = []
seed = 11
for slug in PRODUCT_SLUGS:
    manifest.append(write("products", f"{slug}.svg", 800, 1000, seed)); seed += 3
for slug in ["clothing", "accessories", "jewellery"]:
    manifest.append(write("categories", f"{slug}.svg", 800, 1000, seed)); seed += 3
for did in DESIGN_IDS:
    manifest.append(write("community", f"{did}.svg", 800, 600, seed)); seed += 3
manifest.append(write("hero", "atelier-edit.svg", 1600, 1000, seed)); seed += 3
manifest.append(write("branding", "atelier.svg", 800, 1000, seed)); seed += 3
manifest.append(write("branding", "worn-story.svg", 800, 1000, seed)); seed += 3

print(f"Generated {len(manifest)} SVG assets under {os.path.normpath(ROOT)}")
