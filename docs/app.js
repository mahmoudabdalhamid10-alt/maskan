/* maskan: a structured brief -> a prompt + a deterministic SVG scene.
   The scene is a real renderer (shapes, palette, light from the brief), not a neural render.
   The photoreal path lives in src/render.py. */

const $ = (s) => document.querySelector(s);
const STYLES = {
  "warm minimal": { wall:"#e9dfd1", floor:"#c8b096", wood:"#b08968", textile:"#dccfbb", accent:"#8a6f4e", metal:"#b9a58f" },
  "japandi":      { wall:"#ddd6ca", floor:"#a89684", wood:"#b08d5f", textile:"#cfc8bb", accent:"#5d6b5f", metal:"#9a938a" },
  "mid-century":  { wall:"#e3d9c6", floor:"#9a7350", wood:"#7a4f2c", textile:"#c9a227", accent:"#2f6f6a", metal:"#b08d57" },
  "desert":       { wall:"#e8caa9", floor:"#c98f63", wood:"#9c6242", textile:"#d8bda2", accent:"#7d8a5c", metal:"#a9805c" },
  "coastal":      { wall:"#eef1ee", floor:"#d9ccb7", wood:"#c2a179", textile:"#cfe0e4", accent:"#4b7f8c", metal:"#a8b0ad" },
  "industrial":   { wall:"#b8b2aa", floor:"#8b8680", wood:"#6b4a35", textile:"#4a4642", accent:"#a8703c", metal:"#7c7a76" },
};
const ROOMS = ["living room", "bedroom", "kitchen", "office"];
const LIGHTS = ["morning", "afternoon", "evening", "overcast"];
const MATERIALS = ["oak", "walnut", "travertine", "linen", "boucle", "rattan", "brushed brass", "blackened steel"];
const state = { room: "living room", style: "japandi", light: "morning", materials: ["oak", "linen"], keep: true };

const sh = (c, o = 0.18) => `<ellipse cx="0" cy="0" rx="120" ry="16" fill="${c}" opacity="${o}" filter="url(#soft)"/>`;

function plant(c) {
  return `<g transform="translate(0,0)">
    <path d="M0 0 L-14 -46 L14 -46 Z" fill="${c.accent}" opacity=".85"/>
    <path d="M-14 -46 q-26 -30 -6 -66 q22 26 6 66" fill="${c.wood}" opacity=".9"/>
    <path d="M14 -46 q26 -26 8 -60 q-24 22 -8 60" fill="${c.accent}" opacity=".7"/>
    <path d="M0 -46 q-6 -44 4 -72 q12 34 -4 72" fill="${c.wood}" opacity=".8"/>
  </g>`;
}

function furniture(room, c) {
  if (room === "living room") {
    return `
      <g transform="translate(500,392)">
        ${sh(c.metal, 0.22)}
        <rect x="-150" y="-86" width="300" height="86" rx="12" fill="${c.textile}"/>
        <rect x="-140" y="-76" width="280" height="30" rx="10" fill="${c.wall}" opacity=".55"/>
        <rect x="-150" y="-118" width="300" height="40" rx="10" fill="${c.textile}" opacity=".92"/>
        <rect x="-120" y="-108" width="86" height="26" rx="8" fill="${c.wall}" opacity=".7"/>
        <rect x="30" y="-108" width="86" height="26" rx="8" fill="${c.wall}" opacity=".7"/>
        <rect x="-132" y="0" width="10" height="16" fill="${c.wood}"/><rect x="122" y="0" width="10" height="16" fill="${c.wood}"/>
      </g>
      <g transform="translate(500,468)">
        ${sh(c.wood, 0.16)}
        <rect x="-84" y="-14" width="168" height="12" rx="6" fill="${c.wood}"/>
        <rect x="-70" y="-2" width="8" height="26" fill="${c.wood}"/><rect x="62" y="-2" width="8" height="26" fill="${c.wood}"/>
        <ellipse cx="0" cy="-18" rx="22" ry="6" fill="${c.accent}" opacity=".8"/>
      </g>
      <g transform="translate(760,470)">${plant(c)}</g>
      <g transform="translate(236,360)">
        <rect x="-3" y="-96" width="6" height="96" fill="${c.metal}"/>
        <path d="M-3 -96 q30 -18 30 -44 q-34 8 -30 44" fill="${c.wall}" opacity=".9"/>
        <ellipse cx="0" cy="0" rx="20" ry="5" fill="${c.metal}" opacity=".7"/>
      </g>`;
  }
  if (room === "bedroom") {
    return `
      <g transform="translate(500,410)">
        ${sh(c.metal, 0.22)}
        <rect x="-170" y="-140" width="340" height="60" rx="10" fill="${c.wood}"/>
        <rect x="-160" y="-84" width="320" height="84" rx="12" fill="${c.textile}"/>
        <rect x="-160" y="-84" width="320" height="34" rx="10" fill="${c.wall}" opacity=".6"/>
        <rect x="-140" y="-104" width="96" height="28" rx="10" fill="${c.wall}"/>
        <rect x="44" y="-104" width="96" height="28" rx="10" fill="${c.wall}"/>
        <rect x="-160" y="0" width="10" height="14" fill="${c.wood}"/><rect x="150" y="0" width="10" height="14" fill="${c.wood}"/>
      </g>
      <g transform="translate(272,430)">
        <rect x="-30" y="-56" width="60" height="56" rx="6" fill="${c.wood}"/>
        <path d="M0 -56 L-16 -92 L16 -92 Z" fill="${c.wall}" opacity=".95"/>
      </g>
      <g transform="translate(728,430)">
        <rect x="-30" y="-56" width="60" height="56" rx="6" fill="${c.wood}"/>
        <circle cx="0" cy="-66" r="10" fill="${c.accent}" opacity=".9"/>
      </g>
      <g transform="translate(848,470) scale(.85)">${plant(c)}</g>`;
  }
  if (room === "kitchen") {
    return `
      <g transform="translate(500,400)">
        ${sh(c.metal, 0.2)}
        <rect x="-210" y="-58" width="420" height="58" rx="6" fill="${c.wood}"/>
        <rect x="-210" y="-66" width="420" height="10" rx="4" fill="${c.wall}"/>
        <rect x="-150" y="0" width="300" height="8" fill="${c.metal}" opacity=".4"/>
      </g>
      <g transform="translate(360,470)"><circle cx="0" cy="-40" r="16" fill="${c.textile}"/><rect x="-3" y="-40" width="6" height="40" fill="${c.metal}"/></g>
      <g transform="translate(500,470)"><circle cx="0" cy="-40" r="16" fill="${c.textile}"/><rect x="-3" y="-40" width="6" height="40" fill="${c.metal}"/></g>
      <g transform="translate(640,470)"><circle cx="0" cy="-40" r="16" fill="${c.textile}"/><rect x="-3" y="-40" width="6" height="40" fill="${c.metal}"/></g>
      <g transform="translate(330,250)">
        <path d="M-22 0 L0 -18 L22 0 Z" fill="${c.accent}"/><rect x="-2" y="0" width="4" height="26" fill="${c.metal}"/>
      </g>
      <g transform="translate(500,250)"><path d="M-22 0 L0 -18 L22 0 Z" fill="${c.accent}"/><rect x="-2" y="0" width="4" height="26" fill="${c.metal}"/></g>
      <g transform="translate(670,250)"><path d="M-22 0 L0 -18 L22 0 Z" fill="${c.accent}"/><rect x="-2" y="0" width="4" height="26" fill="${c.metal}"/></g>
      <g transform="translate(806,300)">
        <rect x="0" y="0" width="120" height="6" fill="${c.wood}"/>
        <rect x="10" y="-24" width="10" height="24" fill="${c.textile}"/><rect x="34" y="-30" width="12" height="30" fill="${c.accent}"/>
        <rect x="58" y="-22" width="10" height="22" fill="${c.textile}"/><rect x="82" y="-28" width="12" height="28" fill="${c.wall}"/>
      </g>`;
  }
  return `
    <g transform="translate(500,420)">
      ${sh(c.metal, 0.2)}
      <rect x="-190" y="-16" width="380" height="14" rx="4" fill="${c.wood}"/>
      <rect x="-176" y="-2" width="10" height="70" fill="${c.metal}"/><rect x="166" y="-2" width="10" height="70" fill="${c.metal}"/>
      <rect x="-40" y="-92" width="120" height="76" rx="5" fill="${c.wall}" stroke="${c.metal}" stroke-width="4"/>
      <rect x="-30" y="-82" width="100" height="56" fill="${c.accent}" opacity=".35"/>
      <rect x="-4" y="-16" width="8" height="16" fill="${c.metal}"/>
    </g>
    <g transform="translate(500,520)">
      <rect x="-44" y="-30" width="88" height="30" rx="8" fill="${c.textile}"/>
      <rect x="-38" y="-66" width="76" height="38" rx="8" fill="${c.textile}" opacity=".85"/>
      <rect x="-4" y="0" width="8" height="26" fill="${c.metal}"/>
      <path d="M-4 26 q-26 6 -34 22 M4 26 q26 6 34 22" stroke="${c.metal}" stroke-width="5" fill="none"/>
    </g>
    <g transform="translate(766,330)">
      <rect x="0" y="0" width="140" height="8" fill="${c.wood}"/>
      <rect x="14" y="-34" width="14" height="34" fill="${c.textile}"/><rect x="40" y="-42" width="12" height="42" fill="${c.accent}"/>
      <rect x="62" y="-30" width="16" height="30" fill="${c.wall}"/><rect x="92" y="-38" width="12" height="38" fill="${c.textile}"/>
    </g>
    <g transform="translate(232,470) scale(.9)">${plant(c)}</g>`;
}

function scene(spec) {
  const c = STYLES[spec.style];
  const evening = spec.light === "evening";
  const morning = spec.light === "morning";
  const overcast = spec.light === "overcast";
  const sky = evening ? "#1d2531" : morning ? "#ffd9a8" : overcast ? "#dfe4e6" : "#fff0cf";
  const shaft = evening ? 0.05 : morning ? 0.5 : overcast ? 0.16 : 0.34;

  return `<svg viewBox="0 0 1000 620" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Procedural interior scene: ${spec.room}, ${spec.style}, ${spec.light}">
  <defs>
    <linearGradient id="wallg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c.wall}"/><stop offset="1" stop-color="${c.wall}" stop-opacity=".82"/>
    </linearGradient>
    <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c.floor}"/><stop offset="1" stop-color="${c.floor}" stop-opacity=".78"/>
    </linearGradient>
    <linearGradient id="lightg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${sky}" stop-opacity="${shaft}"/><stop offset="1" stop-color="${sky}" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="vig" cx=".5" cy=".45" r=".78">
      <stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${evening ? 0.5 : 0.22}"/>
    </radialGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="10"/></filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.05"/></feComponentTransfer></filter>
  </defs>

  <rect width="1000" height="620" fill="url(#wallg)"/>
  <rect y="404" width="1000" height="216" fill="url(#floorg)"/>
  <path d="M0 404 H1000" stroke="${c.wood}" stroke-opacity=".35" stroke-width="2"/>
  <g stroke="${c.wood}" stroke-opacity=".16" stroke-width="1.5">
    <path d="M420 404 L330 620 M560 404 L640 620 M700 404 L860 620"/>
    <path d="M120 470 H880 M60 530 H940"/>
  </g>

  <!-- window and light -->
  <g>
    <rect x="92" y="96" width="212" height="238" rx="6" fill="${sky}" opacity="${evening ? 0.25 : 0.95}"/>
    <rect x="92" y="96" width="212" height="238" rx="6" fill="none" stroke="${c.wood}" stroke-width="8"/>
    <path d="M198 96 V334 M92 215 H304" stroke="${c.wood}" stroke-width="6"/>
  </g>
  <path d="M304 334 L640 620 L980 620 L520 334 Z" fill="url(#lightg)"/>

  ${furniture(spec.room, c)}

  <!-- art on the wall -->
  <g transform="translate(700,150)">
    <rect x="0" y="0" width="112" height="140" rx="3" fill="none" stroke="${c.metal}" stroke-width="5"/>
    <rect x="10" y="12" width="92" height="116" fill="${c.accent}" opacity=".45"/>
    <circle cx="56" cy="70" r="26" fill="${c.textile}" opacity=".8"/>
  </g>

  ${evening ? `<g><circle cx="236" cy="352" r="70" fill="${sky}" opacity=".28" filter="url(#soft)"/></g>` : ""}
  <rect width="1000" height="620" fill="url(#vig)"/>
  <rect width="1000" height="620" filter="url(#grain)" opacity=".5"/>
</svg>`;
}

/* ---------- prompt builder, mirrors src/prompt.py ---------- */
const STYLE_TEXT = {
  "warm minimal": "warm minimalism, plaster walls, oak and linen, one sculptural object, soft shadows",
  "japandi": "japandi, low furniture, natural oak, paper lantern, muted clay and charcoal, calm negative space",
  "mid-century": "mid-century modern, walnut, tapered legs, mustard and teal accents, brass details",
  "desert": "desert contemporary, rammed earth, terracotta, boucle, cactus, hard afternoon light",
  "coastal": "coastal calm, whitewashed timber, rattan, sea blue accents, diffused daylight",
  "industrial": "soft industrial, concrete, blackened steel, brick, leather, warm task lighting",
};
const ROOM_TEXT = {
  "living room": "sofa, coffee table, rug, floor lamp, art on the wall",
  "bedroom": "bed with layered linen, two bedside tables, warm lamps, curtain",
  "kitchen": "island, stools, open shelving, stone worktop, pendant lights",
  "office": "desk, task chair, shelving, monitor, plant, pinboard",
};
const LIGHT_TEXT = {
  morning: "low morning sun from the left, long soft shadows, cool shadows and warm highlights",
  afternoon: "hard afternoon sun, defined shadow patterns, warm bounce",
  evening: "evening interior lighting, warm pools of light, dark corners, no daylight",
  overcast: "flat overcast daylight, even illumination, no hard shadows",
};
const CAMERA = "eye level, 24mm, straight on";

function promptFor(spec) {
  const parts = [
    `Interior photograph of a ${spec.room}, ${STYLE_TEXT[spec.style]}.`,
    `Furniture and layout: ${ROOM_TEXT[spec.room]}.`,
    `Lighting: ${LIGHT_TEXT[spec.light]}.`,
  ];
  if (spec.materials.length) parts.push("Materials: " + spec.materials.join(", ") + ".");
  parts.push(`Camera: ${CAMERA}. Photorealistic, correct perspective, natural materials, no text.`);
  if (spec.keep) parts.push("Keep the architecture, window positions and room proportions of the source photo unchanged.");
  return parts.join(" ");
}
const NEGATIVE = "cartoon, illustration, 3d render look, distorted perspective, warped furniture, extra windows, floating objects, text, watermark, oversaturated";

/* ---------- ui ---------- */
function chipRow(el, values, key, multi = false) {
  el.innerHTML = values.map((v) => `<button data-v="${v}" class="${(multi ? state[key].includes(v) : state[key] === v) ? "on" : ""}">${v}</button>`).join("");
  el.onclick = (e) => {
    const v = e.target.dataset.v;
    if (!v) return;
    if (multi) {
      const i = state[key].indexOf(v);
      if (i >= 0) state[key].splice(i, 1);
      else if (state[key].length < 4) state[key].push(v);
    } else state[key] = v;
    render();
  };
}

function render() {
  chipRow($("#rooms"), ROOMS, "room");
  chipRow($("#styles"), Object.keys(STYLES), "style");
  chipRow($("#lights"), LIGHTS, "light");
  chipRow($("#materials"), MATERIALS, "materials", true);

  const spec = { ...state, materials: [...state.materials] };
  $("#frame").innerHTML = scene(spec);
  $("#prompt-text").textContent = promptFor(spec);
  $("#negative").textContent = NEGATIVE;
  $("#spec-line").textContent = `${spec.room} · ${spec.style} · ${spec.light}`;
  const c = STYLES[spec.style];
  $("#palette").innerHTML = ["wall", "floor", "wood", "textile", "accent"]
    .map((k) => `<i style="background:${c[k]}" title="${k} ${c[k]}"></i>`).join("") +
    `<span>${spec.materials.join(" · ") || "no materials"}</span>`;
  $("#stage-note").textContent = spec.keep ? "layout locked" : "layout free";
}

$("#keep").onchange = (e) => { state.keep = e.target.checked; render(); };
$("#copy").onclick = async () => {
  const text = promptFor(state);
  try {
    await navigator.clipboard.writeText(text);
    $("#copy").textContent = "Copied";
    setTimeout(() => ($("#copy").textContent = "Copy prompt"), 1400);
  } catch {
    $("#copy").textContent = "Select the text below";
  }
};
$("#download").onclick = () => {
  const svg = $("#frame").innerHTML;
  const blob = new Blob([svg], { type: "image/svg+xml" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `maskan-${state.room.replace(" ", "-")}-${state.style.replace(" ", "-")}.svg`;
  a.click();
  URL.revokeObjectURL(a.href);
};

/* deep link for sharing a brief: ?room=bedroom&style=desert&light=afternoon */
const q = new URLSearchParams(location.search);
if (ROOMS.includes(q.get("room"))) state.room = q.get("room");
if (STYLES[q.get("style")]) state.style = q.get("style");
if (LIGHTS.includes(q.get("light"))) state.light = q.get("light");

render();
