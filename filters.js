/* Photo filters.
   These are look-alikes of popular Instagram looks (Instagram's real filters are not public),
   built from simple colour steps so they run on any phone or computer.

   ops  = colour steps, same names as CSS filter functions: brightness, contrast, saturate,
          sepia, grayscale, hue-rotate (degrees), blur (pixels)
   tint = [colour, blend mode, strength]  a colour laid over the whole photo
   vig  = how much the corners darken, 0 to 1

   To tweak a look, change the numbers. To add one, copy a line and give it a new id and name. */
const FILTERS = [
  { id: "none", name: "Original", ops: [] },
  {
    id: "softlight",
    name: "Soft light",
    ops: [["brightness", 1.06], ["contrast", 0.9], ["saturate", 1.08]],
    tint: ["rgb(255,238,224)", "soft-light", 0.4],
  },
  {
    id: "fade",
    name: "Fade",
    ops: [["contrast", 0.86], ["saturate", 0.8], ["brightness", 1.06]],
    tint: ["rgb(52,50,58)", "screen", 0.9],
  },
  {
    id: "graphite",
    name: "Graphite",
    ops: [["grayscale", 1], ["contrast", 1.2], ["brightness", 0.95]],
    vig: 0.35,
  },
  {
    id: "jakarta",
    name: "Jakarta",
    ops: [["saturate", 1.3], ["contrast", 1.06], ["sepia", 0.22], ["brightness", 1.04]],
    tint: ["rgb(255,160,70)", "soft-light", 0.3],
  },
  {
    id: "midnight",
    name: "Midnight",
    ops: [["brightness", 0.88], ["contrast", 1.15], ["saturate", 0.85], ["hue-rotate", -6]],
    tint: ["rgb(30,50,140)", "soft-light", 0.55],
    vig: 0.3,
  },
  {
    id: "paris",
    name: "Paris",
    ops: [["brightness", 1.07], ["contrast", 0.93], ["saturate", 0.9], ["sepia", 0.08]],
    tint: ["rgb(255,185,205)", "soft-light", 0.4],
  },
  {
    id: "smooth",
    name: "Smooth Blur",
    ops: [["brightness", 1.05], ["contrast", 0.94], ["saturate", 1.05], ["blur", 0.9]],
  },
  {
    id: "softwhite",
    name: "Soft White",
    ops: [["brightness", 1.16], ["contrast", 0.86], ["saturate", 0.85]],
    tint: ["rgb(255,252,248)", "soft-light", 0.5],
  },
  {
    id: "glow",
    name: "Glowing Skin",
    ops: [["brightness", 1.08], ["contrast", 0.95], ["saturate", 1.1], ["sepia", 0.1], ["blur", 0.5]],
    tint: ["rgb(255,196,150)", "soft-light", 0.42],
  },
  {
    id: "rio",
    name: "Rio de Janeiro",
    ops: [["saturate", 1.5], ["contrast", 1.12], ["brightness", 1.03]],
    tint: ["rgb(255,130,50)", "soft-light", 0.25],
  },
];

/* ---------- Showing a filter live (camera picture and the little swatches) ---------- */
const UNIT = { blur: "px", "hue-rotate": "deg" };
const cssOf = (F) =>
  F.ops.map(([k, n]) => k + "(" + n + (UNIT[k] || "") + ")").join(" ") || "none";

// el = the picture, tintEl / vigEl = two empty overlay elements sitting on top of it
function showFx(el, tintEl, vigEl, F) {
  el.style.filter = cssOf(F);
  const t = F.tint;
  tintEl.style.display = t ? "block" : "none";
  if (t) {
    tintEl.style.background = t[0];
    tintEl.style.mixBlendMode = t[1];
    tintEl.style.opacity = t[2];
  }
  vigEl.style.display = F.vig ? "block" : "none";
  if (F.vig)
    vigEl.style.background =
      "radial-gradient(ellipse farthest-corner at 50% 50%, transparent 55%, rgba(0,0,0," +
      F.vig +
      ") 100%)";
}

/* ---------- Applying a filter to a saved photo ---------- */
// Chrome, Edge and Firefox can filter a canvas directly. Safari (iPhone) can't, so there we
// do the same colour steps ourselves, one pixel at a time.
const CAN_FILTER = (() => {
  try {
    const x = document.createElement("canvas").getContext("2d");
    x.filter = "blur(1px)";
    return x.filter === "blur(1px)";
  } catch (e) {
    return false;
  }
})();

function applyOps(p, ops) {
  for (const [k, n] of ops) {
    let m = null;
    if (k === "saturate")
      m = [
        0.213 + 0.787 * n, 0.715 - 0.715 * n, 0.072 - 0.072 * n,
        0.213 - 0.213 * n, 0.715 + 0.285 * n, 0.072 - 0.072 * n,
        0.213 - 0.213 * n, 0.715 - 0.715 * n, 0.072 + 0.928 * n,
      ];
    else if (k === "sepia") {
      const s = 1 - Math.min(1, n);
      m = [
        0.393 + 0.607 * s, 0.769 - 0.769 * s, 0.189 - 0.189 * s,
        0.349 - 0.349 * s, 0.686 + 0.314 * s, 0.168 - 0.168 * s,
        0.272 - 0.272 * s, 0.534 - 0.534 * s, 0.131 + 0.869 * s,
      ];
    } else if (k === "grayscale") {
      const s = 1 - Math.min(1, n);
      m = [
        0.2126 + 0.7874 * s, 0.7152 - 0.7152 * s, 0.0722 - 0.0722 * s,
        0.2126 - 0.2126 * s, 0.7152 + 0.2848 * s, 0.0722 - 0.0722 * s,
        0.2126 - 0.2126 * s, 0.7152 - 0.7152 * s, 0.0722 + 0.9278 * s,
      ];
    } else if (k === "hue-rotate") {
      const c = Math.cos((n * Math.PI) / 180),
        s = Math.sin((n * Math.PI) / 180);
      m = [
        0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928,
        0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283,
        0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072,
      ];
    }
    for (let i = 0; i < p.length; i += 4) {
      const r = p[i],
        g = p[i + 1],
        b = p[i + 2];
      if (k === "brightness") {
        p[i] = r * n;
        p[i + 1] = g * n;
        p[i + 2] = b * n;
      } else if (k === "contrast") {
        p[i] = (r - 127.5) * n + 127.5;
        p[i + 1] = (g - 127.5) * n + 127.5;
        p[i + 2] = (b - 127.5) * n + 127.5;
      } else if (m) {
        p[i] = m[0] * r + m[1] * g + m[2] * b;
        p[i + 1] = m[3] * r + m[4] * g + m[5] * b;
        p[i + 2] = m[6] * r + m[7] * g + m[8] * b;
      } // (blur is done separately in render)
    }
  }
}

// Draw part of a picture (the live video, or any canvas) into a new canvas cw x ch:
// mirrored like a selfie, with the filter on it.
function render(src, sx, sy, sw, sh, cw, ch, F, native = CAN_FILTER) {
  const c = document.createElement("canvas");
  c.width = cw;
  c.height = ch;
  const x = c.getContext("2d", { willReadFrequently: !native });
  x.translate(cw, 0);
  x.scale(-1, 1);
  const k = Math.min(cw, ch) / 480, // bigger photos need a bigger blur to look the same
    ops = F.ops.map(([name, n]) => [name, name === "blur" ? n * k : n]);
  if (native && ops.length) x.filter = cssOf({ ops });
  // a blur makes the picture's edges see-through, so draw it a few pixels too big and let them fall outside
  const blur = (ops.find((o) => o[0] === "blur") || [0, 0])[1],
    b = blur ? Math.ceil(3 * k) : 0;
  x.drawImage(src, sx, sy, sw, sh, -b, -b, cw + 2 * b, ch + 2 * b);
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.filter = "none";
  if (!native && blur) {
    // cheap blur for Safari: shrink the picture, then stretch it back
    const t = document.createElement("canvas");
    t.width = Math.round(cw / (1 + blur));
    t.height = Math.round(ch / (1 + blur));
    const tx = t.getContext("2d");
    tx.imageSmoothingQuality = x.imageSmoothingQuality = "high";
    tx.drawImage(c, 0, 0, t.width, t.height);
    x.drawImage(t, 0, 0, cw, ch);
  }
  if (!native && F.ops.length) {
    const d = x.getImageData(0, 0, cw, ch);
    applyOps(d.data, F.ops);
    x.putImageData(d, 0, 0);
  }
  if (F.tint) {
    x.globalCompositeOperation = F.tint[1];
    x.globalAlpha = F.tint[2];
    x.fillStyle = F.tint[0];
    x.fillRect(0, 0, cw, ch);
    x.globalCompositeOperation = "source-over";
    x.globalAlpha = 1;
  }
  if (F.vig) {
    x.save();
    x.scale(cw, ch);
    const g = x.createRadialGradient(0.5, 0.5, 0, 0.5, 0.5, Math.SQRT1_2);
    g.addColorStop(0.55, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0," + F.vig + ")");
    x.fillStyle = g;
    x.fillRect(0, 0, 1, 1);
    x.restore();
  }
  return c;
}