"""Turn a plain request into the prompt an image model actually needs.

The value here is not the string: it is the structure. A good interior render prompt names the
room, the style, the light, the materials, the camera and what must not change about the source
photo. Without the last part a model happily repaints the whole flat.
"""
from __future__ import annotations

STYLES = {
    "warm minimal": "warm minimalism, plaster walls, oak and linen, one sculptural object, soft shadows",
    "japandi": "japandi, low furniture, natural oak, paper lantern, muted clay and charcoal, calm negative space",
    "mid-century": "mid-century modern, walnut, tapered legs, mustard and teal accents, brass details",
    "desert": "desert contemporary, rammed earth, terracotta, boucle, cactus, hard afternoon light",
    "coastal": "coastal calm, whitewashed timber, rattan, sea blue accents, diffused daylight",
    "industrial": "soft industrial, concrete, blackened steel, brick, leather, warm task lighting",
}
ROOMS = {
    "living room": "sofa, coffee table, rug, floor lamp, art on the wall",
    "bedroom": "bed with layered linen, two bedside tables, warm lamps, curtain",
    "kitchen": "island, stools, open shelving, stone worktop, pendant lights",
    "office": "desk, task chair, shelving, monitor, plant, pinboard",
}
LIGHT = {
    "morning": "low morning sun from the left, long soft shadows, cool shadows and warm highlights",
    "afternoon": "hard afternoon sun, defined shadow patterns, warm bounce",
    "evening": "evening interior lighting, warm pools of light, dark corners, no daylight",
    "overcast": "flat overcast daylight, even illumination, no hard shadows",
}
MATERIALS = ["oak", "walnut", "travertine", "linen", "boucle", "rattan", "brushed brass", "blackened steel", "plaster"]


def build(room: str, style: str, light: str, materials: list[str] | None = None,
          keep_layout: bool = True, camera: str = "eye level, 24mm, straight on") -> dict:
    """Return the prompt, a negative prompt, and the structured spec behind them."""
    room_key = room.lower().strip()
    style_key = style.lower().strip()
    light_key = light.lower().strip()
    if room_key not in ROOMS:
        raise ValueError(f"unknown room: {room}")
    if style_key not in STYLES:
        raise ValueError(f"unknown style: {style}")
    if light_key not in LIGHT:
        raise ValueError(f"unknown light: {light}")
    mats = [m for m in (materials or []) if m in MATERIALS][:4]

    parts = [
        f"Interior photograph of a {room_key}, {STYLES[style_key]}.",
        f"Furniture and layout: {ROOMS[room_key]}.",
        f"Lighting: {LIGHT[light_key]}.",
    ]
    if mats:
        parts.append("Materials: " + ", ".join(mats) + ".")
    parts.append(f"Camera: {camera}. Photorealistic, correct perspective, natural materials, no text.")
    if keep_layout:
        parts.append("Keep the architecture, window positions and room proportions of the source photo unchanged.")

    negative = ("cartoon, illustration, 3d render look, distorted perspective, warped furniture, "
                "extra windows, floating objects, text, watermark, oversaturated")
    spec = {"room": room_key, "style": style_key, "light": light_key,
            "materials": mats, "keep_layout": keep_layout, "camera": camera}
    return {"prompt": " ".join(parts), "negative": negative, "spec": spec}


def variants(room: str, style: str, light: str, count: int = 3) -> list[dict]:
    """A small spread for the same brief: material and camera variations, not random noise."""
    out = []
    spreads = [["oak", "linen"], ["walnut", "brass"], ["travertine", "boucle"]]
    cameras = ["eye level, 24mm, straight on", "eye level, 35mm, slight angle", "seated height, 28mm"]
    for i in range(max(1, min(count, 3))):
        out.append(build(room, style, light, spreads[i % len(spreads)], True, cameras[i % len(cameras)]))
    return out
