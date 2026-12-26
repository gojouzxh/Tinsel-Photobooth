/* The 10 full-sheet frame designs. Everything is drawn in code (no image files needed).

   Each design makes ONE finished sheet with all the photos:
     3 photos = 1 column | 6 photos = 2 columns of 3 | 8 photos = 2 columns of 4
   Portrait and landscape photos each get windows of their own shape, so nothing is cropped.
   "shots" says which shot counts show the design. Add 3, 6 or 8 to a list to use it there too.
   Text in quotes (titles, captions) is safe to change. */

/* ---------- Small drawing tools ---------- */
const FONT = {
  cond: (s) => `400 ${s}px Anton, Impact, sans-serif`,
  script: (s) => `400 ${s}px Pacifico, "Brush Script MT", cursive`,
  hand: (s) => `700 ${s}px Caveat, "Comic Sans MS", cursive`,
  serif: (s) => `900 ${s}px "Playfair Display", Georgia, serif`,
  italic: (s) => `italic 400 ${s}px "Instrument Serif", Georgia, serif`,
  sans: (s) => `600 ${s}px "DM Sans", Arial, sans-serif`,
};
const loadDesignFonts = () => Promise.all(Object.values(FONT).map((f) => document.fonts.load(f(40)).catch(() => {})));

function rr(x, X, Y, W, H, r = 0) {
  r = Math.min(r, W / 2, H / 2);
  x.beginPath();
  x.moveTo(X + r, Y);
  x.arcTo(X + W, Y, X + W, Y + H, r);
  x.arcTo(X + W, Y + H, X, Y + H, r);
  x.arcTo(X, Y + H, X, Y, r);
  x.arcTo(X, Y, X + W, Y, r);
  x.closePath();
}
function box(x, X, Y, W, H, fill, r = 0) {
  x.fillStyle = fill;
  rr(x, X, Y, W, H, r);
  x.fill();
}
function dot(x, cx, cy, r, fill) {
  x.fillStyle = fill;
  x.beginPath();
  x.arc(cx, cy, r, 0, Math.PI * 2);
  x.fill();
}
function line(x, pts, color, width, dash = []) {
  x.save();
  x.strokeStyle = color;
  x.lineWidth = width;
  x.lineCap = x.lineJoin = "round";
  x.setLineDash(dash);
  x.beginPath();
  pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  x.stroke();
  x.restore();
}
function shadow(x, L, draw, blur = 28, alpha = 0.35) {
  x.save();
  x.shadowColor = `rgba(0,0,0,${alpha})`;
  x.shadowBlur = blur * L.s;
  x.shadowOffsetY = 10 * L.s;
  draw();
  x.restore();
}
// Text that shrinks until it fits maxW.
function write(x, str, cx, cy, font, size, color, maxW = 1e4, align = "center") {
  x.font = font(size);
  const w = x.measureText(str).width;
  if (w > maxW) x.font = font((size * maxW) / w);
  x.fillStyle = color;
  x.textAlign = align;
  x.textBaseline = "middle";
  x.fillText(str, cx, cy);
}
// Same "random" numbers every time, so the preview and the download match.
function rng(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}
function speckle(x, X, Y, W, H, colors, size = 3, every = 700, seed = 7) {
  const r = rng(seed);
  for (let i = 0, n = (W * H) / every; i < n; i++) {
    x.fillStyle = colors[i % colors.length];
    x.fillRect(X + r() * W, Y + r() * H, size * (0.5 + r()), size * (0.5 + r()));
  }
}
function clipped(x, X, Y, W, H, draw) {
  x.save();
  x.beginPath();
  x.rect(X, Y, W, H);
  x.clip();
  draw();
  x.restore();
}
function twill(x, X, Y, W, H, color, step = 9) {
  clipped(x, X, Y, W, H, () => {
    for (let i = -H; i < W; i += step) line(x, [[X + i, Y + H], [X + i + H, Y]], color, 3);
  });
}
function gingham(x, X, Y, W, H, cell, color) {
  clipped(x, X, Y, W, H, () => {
    x.fillStyle = color;
    for (let i = 0; i < W; i += cell * 2) x.fillRect(X + i, Y, cell, H);
    for (let i = 0; i < H; i += cell * 2) x.fillRect(X, Y + i, W, cell);
  });
}
function star(x, cx, cy, r, fill, edge, points = 5, inner = 0.45) {
  x.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points - Math.PI / 2,
      d = i % 2 ? r * inner : r;
    x.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d);
  }
  x.closePath();
  if (fill) {
    x.fillStyle = fill;
    x.fill();
  }
  if (edge) {
    x.strokeStyle = edge;
    x.lineWidth = r * 0.14;
    x.lineJoin = "round";
    x.stroke();
  }
}
function heart(x, cx, cy, s, fill, edge) {
  x.beginPath();
  x.moveTo(cx, cy + s * 0.8);
  x.bezierCurveTo(cx - s * 1.5, cy - s * 0.2, cx - s * 0.7, cy - s * 1.2, cx, cy - s * 0.4);
  x.bezierCurveTo(cx + s * 0.7, cy - s * 1.2, cx + s * 1.5, cy - s * 0.2, cx, cy + s * 0.8);
  x.fillStyle = fill;
  x.fill();
  if (edge) {
    x.strokeStyle = edge;
    x.lineWidth = s * 0.16;
    x.stroke();
  }
}
function berry(x, cx, cy, s, a = 0) {
  x.save();
  x.translate(cx, cy);
  x.rotate(a);
  const body = () => {
    x.beginPath();
    x.moveTo(0, s);
    x.bezierCurveTo(-s * 1.3, s * 0.1, -s * 0.9, -s * 0.9, 0, -s * 0.55);
    x.bezierCurveTo(s * 0.9, -s * 0.9, s * 1.3, s * 0.1, 0, s);
  };
  body();
  x.strokeStyle = "#fff";
  x.lineWidth = s * 0.3;
  x.stroke();
  x.fillStyle = "#e3344d";
  x.fill();
  [[-0.45, -0.2], [0, -0.05], [0.45, -0.2], [-0.25, 0.3], [0.25, 0.3], [0, 0.62]].forEach(([u, v]) =>
    dot(x, u * s, v * s, s * 0.055, "#ffe08a"),
  );
  for (let i = -2; i <= 2; i++) {
    x.save();
    x.translate(0, -s * 0.55);
    x.rotate(i * 0.6);
    x.fillStyle = "#3f9b4b";
    x.beginPath();
    x.ellipse(0, -s * 0.24, s * 0.13, s * 0.32, 0, 0, Math.PI * 2);
    x.fill();
    x.restore();
  }
  x.restore();
}
function cherries(x, cx, cy, s) {
  line(x, [[cx - s * 0.5, cy + s * 0.3], [cx + s * 0.2, cy - s]], "#4d7c3a", s * 0.14);
  line(x, [[cx + s * 0.6, cy + s * 0.4], [cx + s * 0.2, cy - s]], "#4d7c3a", s * 0.14);
  [[-0.5, 0.35], [0.6, 0.45]].forEach(([u, v]) => {
    dot(x, cx + u * s, cy + v * s, s * 0.52, "#c7162f");
    dot(x, cx + u * s - s * 0.16, cy + v * s - s * 0.18, s * 0.12, "#ffd7dc");
  });
}
function flower(x, cx, cy, s, petal, heartColor) {
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    dot(x, cx + Math.cos(a) * s * 0.55, cy + Math.sin(a) * s * 0.55, s * 0.45, petal);
  }
  dot(x, cx, cy, s * 0.34, heartColor);
}
function bow(x, cx, cy, s, color) {
  x.fillStyle = color;
  [-1, 1].forEach((d) => {
    x.beginPath();
    x.moveTo(cx, cy);
    x.bezierCurveTo(cx + d * s, cy - s * 0.9, cx + d * s * 1.5, cy + s * 0.4, cx, cy);
    x.fill();
    line(x, [[cx, cy], [cx + d * s * 0.55, cy + s]], color, s * 0.2);
  });
  dot(x, cx, cy, s * 0.2, color);
}
function note(x, cx, cy, s, color) {
  dot(x, cx, cy, s * 0.3, color);
  line(x, [[cx + s * 0.27, cy], [cx + s * 0.27, cy - s], [cx + s * 0.75, cy - s * 0.7]], color, s * 0.13);
}
function barcode(x, X, Y, W, H, color, seed = 11) {
  const r = rng(seed);
  x.fillStyle = color;
  for (let i = X; i < X + W - 8; ) {
    const w = 3 + Math.floor(r() * 3) * 3;
    x.fillRect(i, Y, w, H);
    i += w + 4 + Math.floor(r() * 2) * 4;
  }
}
function tape(x, str, cx, cy, a, bg, fg, size = 40) {
  x.save();
  x.translate(cx, cy);
  x.rotate(a);
  x.font = FONT.hand(size);
  const w = x.measureText(str).width + size;
  box(x, -w / 2, -size * 0.65, w, size * 1.3, bg);
  write(x, str, 0, 2, FONT.hand, size, fg);
  x.restore();
}
function camIcon(x, cx, cy, s, body, lens) {
  box(x, cx - s * 0.45, cy - s * 0.85, s * 0.75, s * 0.4, body, s * 0.1);
  box(x, cx - s, cy - s * 0.6, s * 2, s * 1.3, body, s * 0.2);
  dot(x, cx, cy + s * 0.08, s * 0.45, lens);
  dot(x, cx, cy + s * 0.08, s * 0.27, body);
}
// The column the c-th strip of photos sits in, widened by m on each side.
const col = (L, c, m = 0) => ({ x: L.pad + c * (L.w + L.cg) - m, w: L.w + 2 * m });

/* ---------- The designs ---------- */
const DESIGNS = [
  {
    id: "denim",
    name: "Denim Days",
    shots: [8],
    pad: 90, cg: 54, rg: 26, head: 260, foot: 230,
    back(x, L) {
      box(x, 0, 0, L.W, L.H, "#1f3154");
      twill(x, 0, 0, L.W, L.H, "rgba(255,255,255,.07)");
      speckle(x, 0, 0, L.W, L.H, ["rgba(255,255,255,.16)", "rgba(0,0,0,.2)"]);
      const X = 40, Y = 190, W = L.W - 80, H = L.H - 340;
      shadow(x, L, () => box(x, X, Y, W, H, "#587098", 14));
      twill(x, X, Y, W, H, "rgba(255,255,255,.09)", 8);
      [16, 32].forEach((i) => {
        x.save();
        x.strokeStyle = "#d9ac63";
        x.lineWidth = 4;
        x.setLineDash([18, 12]);
        rr(x, X + i, Y + i, W - 2 * i, H - 2 * i, 10);
        x.stroke();
        x.restore();
      });
    },
    slot(x, r) {
      box(x, r.x - 8, r.y - 8, r.w + 16, r.h + 16, "#eef1f6", 4);
    },
    front(x, L) {
      shadow(x, L, () => write(x, "denim days", L.W / 2, 100, FONT.script, 100, "#fff", L.W - 320));
      star(x, L.W - 100, 92, 58, "#2c4a7c", "#fff");
      star(x, L.W - 185, 150, 34, "#8fa8cf", "#fff");
      shadow(x, L, () => heart(x, 105, 100, 56, "#2c4a7c", "#fff"));
      heart(x, L.W - 90, L.H - 180, 42, "#d8343f", "#fff");
      write(x, "TINSEL PHOTOBOOTH", L.W / 2, L.H - 98, FONT.cond, 52, "#fff", L.W - 100);
      write(x, L.date, L.W / 2, L.H - 42, FONT.sans, 30, "#c8d4ea");
    },
  },
  {
    id: "mono",
    name: "Mono",
    shots: [8],
    pad: 60, cg: 60, rg: 26, head: 60, foot: 250,
    back(x, L) {
      box(x, 0, 0, L.W, L.H, "#050505");
    },
    front(x, L) {
      write(x, "tinsel.", L.W / 2, L.H - 138, FONT.cond, 128, "#fff", L.W - 120);
      write(x, "SELF PHOTO BOOTH  •  " + L.date, L.W / 2, L.H - 50, FONT.sans, 28, "#bdbdbd", L.W - 80);
    },
  },
  {
    id: "berry",
    name: "Berry Sweet",
    shots: [6],
    pad: 80, cg: 76, rg: 70, head: 230, foot: 330,
    back(x, L) {
      box(x, 0, 0, L.W, L.H, "#f6a9bb");
      for (let j = 0; j * 70 < L.H; j++)
        for (let i = 0; i * 70 < L.W; i++) dot(x, i * 70 + (j % 2) * 35, j * 70, 9, "#fbc6d2");
      box(x, 0, L.H - 120, L.W, 120, "#fff5f0");
      gingham(x, 0, L.H - 120, L.W, 120, 30, "rgba(214,40,70,.35)");
    },
    slot(x, r, L) {
      const m = 24;
      shadow(x, L, () => box(x, r.x - m, r.y - m, r.w + 2 * m, r.h + 2 * m, "#fff"), 22, 0.25);
      const edge = (n, f) => {
        for (let i = 0; i <= n; i++) f(i / n);
      };
      edge(Math.round((r.w + 2 * m) / 30), (t) => {
        dot(x, r.x - m + t * (r.w + 2 * m), r.y - m, 8, "#f6a9bb");
        dot(x, r.x - m + t * (r.w + 2 * m), r.y + r.h + m, 8, "#f6a9bb");
      });
      edge(Math.round((r.h + 2 * m) / 30), (t) => {
        dot(x, r.x - m, r.y - m + t * (r.h + 2 * m), 8, "#f6a9bb");
        dot(x, r.x + r.w + m, r.y - m + t * (r.h + 2 * m), 8, "#f6a9bb");
      });
    },
    over(x, r) {
      // one berry per photo, always on the outer edge so the two columns never collide
      const right = r.col === 1,
        low = r.i % 3 === 1;
      berry(x, right ? r.x + r.w + 16 : r.x - 16, low ? r.y + r.h - 20 : r.y + 10, 42, right ? 0.3 : -0.3);
    },
    front(x, L) {
      shadow(x, L, () => write(x, "photo booth", L.W / 2, 100, FONT.script, 82, "#a5183a", L.W - 300), 8, 0.2);
      flower(x, 110, 100, 46, "#fff", "#ffd45c");
      flower(x, L.W - 110, 100, 46, "#fff", "#ffd45c");
      const cy = L.H - 180,
        rx = Math.min(430, L.W / 2 - 60);
      const oval = (a, b, fill) => {
        x.fillStyle = fill;
        x.beginPath();
        x.ellipse(L.W / 2, cy, a, b, 0, 0, Math.PI * 2);
        x.fill();
      };
      shadow(x, L, () => oval(rx, 118, "#fff"));
      oval(rx - 14, 104, "#7fbf6a");
      oval(rx - 22, 96, "#fff");
      write(x, "Berry Sweet", L.W / 2, cy - 8, FONT.script, 100, "#d62846", rx * 1.65);
      berry(x, L.W / 2, cy - 118, 46);
      write(x, "tinsel  •  " + L.date, L.W / 2, cy + 68, FONT.sans, 24, "#8a3c4a");
    },
  },
  {
    id: "melody",
    name: "Melody Ticket",
    shots: [3],
    pad: 210, cg: 0, rg: 44, head: 440, foot: 290,
    back(x, L) {
      box(x, 0, 0, L.W, L.H, "#ece2d3");
      speckle(x, 0, 0, L.W, L.H, ["rgba(255,255,255,.7)", "rgba(140,110,80,.14)"], 4, 260);
      box(x, 0, 0, 120, L.H, "#5a121c");
      twill(x, 0, 0, 120, L.H, "rgba(255,255,255,.06)", 7);
      const X = L.pad - 55, W = L.w + 110, Y = 250, H = L.H - 420;
      shadow(x, L, () => box(x, X, Y, W, H, "#f8f1df", 18));
      for (let i = X + 40; i < X + W - 20; i += 62) {
        dot(x, i, Y, 17, "#ece2d3");
        dot(x, i, Y + H, 17, "#ece2d3");
      }
      line(x, [[X + 30, L.head - 46], [X + W - 30, L.head - 46]], "#b9a98c", 5, [2, 18]);
    },
    front(x, L) {
      write(x, "our moment", L.W / 2 + 30, 140, FONT.script, 110, "#6d1423", L.W - 220);
      write(x, "tinsel " + L.date.slice(0, 4), L.W - 55, 50, FONT.italic, 46, "#1b1512", 500, "right");
      barcode(x, L.W / 2 - 220, 285, 440, 70, "#211b18");
      for (let k = 0; k < 5; k++) {
        x.strokeStyle = "#3b2a22";
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(0, L.H - 145 + k * 17);
        x.bezierCurveTo(L.W * 0.3, L.H - 215 + k * 17, L.W * 0.6, L.H - 60 + k * 17, L.W, L.H - 140 + k * 17);
        x.stroke();
      }
      [[0.2, 118], [0.36, 92], [0.55, 70], [0.72, 82], [0.87, 96]].forEach(([u, v]) =>
        note(x, L.W * u, L.H - v, 58, "#3b2a22"),
      );
      x.save();
      x.translate(70, L.H - 260);
      x.rotate(-0.2);
      shadow(x, L, () => box(x, -90, -80, 180, 170, "#f6eee2"));
      gingham(x, -90, -80, 180, 170, 22, "rgba(110,25,35,.5)");
      x.restore();
    },
  },
  {
    id: "camera",
    name: "Retro Cam",
    shots: [3],
    // landscape: buttons beside the screen. portrait: buttons under it.
    pad: (p) => (p ? 150 : 110), cg: 0, rg: (p) => (p ? 290 : 120), head: 290, foot: (p) => (p ? 380 : 220),
    side: (p) => (p ? 0 : 230),
    turn: (r) => [r.x + r.w / 2, r.y + r.h / 2, [-0.022, 0.018, -0.015][r.i % 3]],
    back(x, L) {
      box(x, 0, 0, L.W, L.H, "#f4e9e2");
      gingham(x, 0, 0, L.W, L.H, 46, "rgba(178,18,38,.55)");
      shadow(x, L, () => box(x, 42, 205, L.W - 84, L.H - 290, "#d9cbb4", 6));
      speckle(x, 42, 205, L.W - 84, L.H - 290, ["rgba(255,255,255,.55)", "rgba(90,60,40,.18)"], 3, 180);
    },
    slot(x, r, L) {
      const side = L.side,
        below = L.portrait ? 170 : 0;
      const X = r.x - 40, Y = r.y - 40, W = r.w + 80 + side, H = r.h + 80 + below;
      box(x, X + W - 250, Y - 18, 150, 40, "#c9c9cc", 8);
      shadow(x, L, () => box(x, X, Y, W, H, "#b71329", 36));
      const g = x.createLinearGradient(X, Y, X, Y + H);
      g.addColorStop(0, "rgba(255,255,255,.28)");
      g.addColorStop(0.35, "rgba(255,255,255,0)");
      g.addColorStop(1, "rgba(0,0,0,.28)");
      box(x, X, Y, W, H, g, 36);
      box(x, r.x - 14, r.y - 14, r.w + 28, r.h + 28, "#0c0c0e", 10);
      const cx = L.portrait ? X + W / 2 : r.x + r.w + side / 2 + 26,
        cy = L.portrait ? r.y + r.h + 105 : r.y + r.h / 2 + 30;
      dot(x, cx, cy, 72, "#d9d9dd");
      dot(x, cx, cy, 34, "#8d8d93");
      write(x, "OK", cx, cy, FONT.sans, 26, "#fff");
      [[0, -52], [52, 0], [0, 52], [-52, 0]].forEach(([u, v]) => dot(x, cx + u, cy + v, 7, "#6b6b72"));
      const b = L.portrait ? [[-200, 0], [200, 0], [-290, 0], [290, 0]] : [[-42, -130], [42, -130], [-42, 125], [42, 125]];
      b.forEach(([u, v], k) => dot(x, cx + u, cy + v, 24, k === 1 ? "#ff5a5a" : "#d9d9dd"));
    },
    front(x, L) {
      shadow(x, L, () => write(x, "say cheese", L.W / 2 + 40, 105, FONT.script, 112, "#fff", L.W - 300));
      shadow(x, L, () => bow(x, 120, 195, 90, "#c4142b"));
      shadow(x, L, () => flower(x, L.W - 105, L.H - 120, 90, "#ee6b93", "#f7c948"));
      dot(x, 105, L.H - 85, 56, "#8f1020");
      heart(x, 105, L.H - 87, 24, "#c43a4b");
      write(x, "tinsel  •  " + L.date, L.W / 2, L.H - 42, FONT.sans, 30, "#fff", L.W - 400);
    },
  },
  {
    id: "bluehour",
    name: "Blue Hour",
    shots: [6],
    pad: 80, cg: 64, rg: 44, head: 320, foot: 250, radius: 56,
    back(x, L) {
      const g = x.createLinearGradient(0, 0, 0, L.H);
      g.addColorStop(0, "#1747b8");
      g.addColorStop(1, "#5b8ee6");
      box(x, 0, 0, L.W, L.H, g);
      speckle(x, 0, 0, L.W, L.H, ["rgba(255,255,255,.2)", "rgba(0,20,80,.18)"], 3, 420);
      box(x, 36, L.H - L.foot + 30, L.W - 72, L.foot - 66, "#f2f5fb", 30);
    },
    slot(x, r) {
      box(x, r.x - 10, r.y - 10, r.w + 20, r.h + 20, "#f2f5fb", 64);
    },
    front(x, L) {
      write(x, "GOOD TIMES", L.W / 2, 170, FONT.cond, 160, "#fff", L.W - 100);
      write(x, "only, always", L.W / 2 + 70, 262, FONT.script, 66, "#bfe0ff", L.W - 300);
      line(x, [[210, 44], [L.W - 210, 44]], "#fff", 5);
      star(x, 130, 44, 30, "#fff", null, 8, 0.3);
      write(x, "1.0", L.W - 130, 44, FONT.cond, 50, "#fff");
      const y = L.H - L.foot + 60;
      barcode(x, L.W / 2 - 230, y, 460, 70, "#1747b8", 23);
      write(x, "tinsel photobooth  •  " + L.date, L.W / 2, y + 112, FONT.sans, 32, "#1747b8", L.W - 120);
    },
  },
  {
    id: "airmail",
    name: "Air Mail",
    shots: [8],
    pad: 96, cg: 110, rg: 20, head: 310, foot: 260,
    back(x, L) {
      box(x, 0, 0, L.W, L.H, "#efe0c2");
      speckle(x, 0, 0, L.W, L.H, ["rgba(130,90,40,.25)", "rgba(255,255,255,.6)"], 3, 500);
      [0, L.H - 36].forEach((y) =>
        clipped(x, 0, y, L.W, 36, () => {
          for (let i = -60, k = 0; i < L.W + 60; i += 90, k++) {
            x.fillStyle = k % 2 ? "#2b4c9b" : "#c23b34";
            x.beginPath();
            [[i, y + 36], [i + 36, y], [i + 96, y], [i + 60, y + 36]].forEach((p) => x.lineTo(...p));
            x.fill();
          }
        }),
      );
      for (let c = 0; c < L.cols; c++) {
        const k = col(L, c, 46),
          Y = L.head - 44,
          H = L.H - L.head - L.foot + 88;
        shadow(x, L, () => box(x, k.x, Y, k.w, H, "#241a16", 6));
        for (let y = Y + 18; y < Y + H - 30; y += 58) {
          box(x, k.x + 11, y, 24, 32, "#efe0c2", 5);
          box(x, k.x + k.w - 35, y, 24, 32, "#efe0c2", 5);
        }
      }
    },
    front(x, L) {
      write(x, "tinsel post", 60, 140, FONT.script, 82, "#1d3f37", L.W - 400, "left");
      write(x, "BY AIR MAIL  •  " + L.date, 64, 218, FONT.sans, 28, "#8c2f28", L.W - 400, "left");
      x.strokeStyle = "#a83a32";
      x.lineWidth = 5;
      [112, 82].forEach((r) => {
        x.beginPath();
        x.arc(L.W - 160, 150, r, 0, Math.PI * 2);
        x.stroke();
      });
      star(x, L.W - 160, 150, 42, "#a83a32");
      write(x, "PHOTO CLUB", L.W - 160, 214, FONT.sans, 17, "#a83a32");
      [[95, 135, 55], [200, 100, 34], [265, 160, 22]].forEach(([u, v, r]) => star(x, u, L.H - v, r, null, "#a83a32"));
      write(x, "with love", L.W - 70, L.H - 125, FONT.script, 66, "#a83a32", L.W - 420, "right");
    },
  },
  {
    id: "diary",
    name: "Sticker Diary",
    shots: [6],
    pad: 70, cg: 80, rg: 90, head: 190, foot: 270, radius: 30,
    captions: ["say cheese!", "so cute", "no retakes", "bestie mode", "main characters", "core memory", "one more!", "love this"],
    back(x, L) {
      box(x, 0, 0, L.W, L.H, "#fbfcff");
      for (let j = 22; j < L.H; j += 30) for (let i = 22; i < L.W; i += 30) dot(x, i, j, 3, "#c9dcef");
      for (let c = 1; c < L.cols; c++)
        line(x, [[col(L, c).x - L.cg / 2, L.head], [col(L, c).x - L.cg / 2, L.H - L.foot]], "#c23b4b", 4, [4, 16]);
    },
    slot(x, r, L) {
      shadow(x, L, () => box(x, r.x - 6, r.y - 6, r.w + 12, r.h + 12, "#202a52", 36), 18, 0.2);
    },
    over(x, r, L) {
      const left = r.i % 2 === 0,
        colors = [["#2456b3", "#fff"], ["#b9243c", "#fff"], ["#f4efe2", "#b4361c"]][r.i % 3];
      tape(x, this.captions[r.i], left ? r.x + 140 : r.x + r.w - 140, r.y + r.h + 16, left ? -0.07 : 0.07, ...colors, 46);
      if (r.i % 3 === 1) cherries(x, left ? r.x + r.w - 4 : r.x + 4, r.y + r.h + 4, 40);
      if (r.i % 3 === 0) star(x, left ? r.x - 4 : r.x + r.w + 4, r.y, 40, "#ffd45c", "#202a52", 4, 0.3);
    },
    front(x, L) {
      write(x, "today's mood: happy", L.W / 2, 105, FONT.hand, 90, "#202a52", L.W - 280);
      heart(x, 90, 95, 34, "#d8343f");
      star(x, L.W - 90, 95, 46, "#2456b3", null, 8, 0.4);
      write(x, "TINSEL", L.W / 2, L.H - 140, FONT.cond, 112, "#2456b3", L.W - 140);
      write(x, "studio  •  " + L.date, L.W / 2, L.H - 52, FONT.italic, 48, "#b9243c", L.W - 100);
    },
  },
  {
    id: "news",
    name: "Daily Tinsel",
    shots: [6],
    pad: 100, cg: 130, rg: 30, head: 380, foot: 300,
    turn: (r, L) => [col(L, r.col).x + L.w / 2, L.H / 2, L.cols > 1 ? (r.col ? 0.012 : -0.012) : 0],
    back(x, L) {
      box(x, 0, 0, L.W, L.H, "#4d0f15");
      for (let i = 0; i < L.W; i += 16) box(x, i, 0, 6, L.H, "rgba(255,255,255,.055)");
      for (let c = 0; c < L.cols; c++) {
        const k = col(L, c, 40),
          mid = k.x + k.w / 2,
          [cx, cy, a] = this.turn({ col: c }, L);
        x.save();
        x.translate(cx, cy);
        x.rotate(a);
        x.translate(-cx, -cy);
        shadow(x, L, () => box(x, k.x, 70, k.w, L.H - 130, "#f1ede4"), 40, 0.5);
        const ink = "#1c1b1a";
        line(x, [[k.x + 24, 118], [k.x + k.w - 24, 118]], ink, 3);
        write(x, "THE DAILY TINSEL", mid, 160, FONT.serif, 48, ink, k.w - 60);
        box(x, k.x + 24, 192, k.w - 48, 36, ink);
        write(x, "SPECIAL EDITION  •  " + L.date, mid, 211, FONT.sans, 20, "#f1ede4", k.w - 70);
        write(x, c ? "Best day" : "Big news:", mid, 262, FONT.italic, 56, ink, k.w - 60);
        write(x, c ? "EVER!" : "WE'RE HERE", mid, 320, FONT.serif, 64, ink, k.w - 60);
        const y = L.H - L.foot + 20;
        line(x, [[k.x + 24, y + 10], [k.x + k.w - 24, y + 10]], ink, 5);
        const story = c
          ? ["Witnesses report loud laughter", "and at least one silly face.", "Friends say they would do it", "all over again tomorrow."]
          : ["A small group walked into the", "booth and came out with proof", "that good company still makes", "the very best kind of story."];
        story.forEach((s, i) => write(x, s, mid, y + 48 + i * 34, FONT.italic, 32, ink, k.w - 60));
        box(x, k.x + 24, y + 186, k.w - 48, 34, ink);
        write(x, "PHOTOBOOTH  *  TINSEL  *  PRESS", mid, y + 204, FONT.sans, 19, "#f1ede4", k.w - 70);
        dot(x, mid, 74, 24, "#b3121f");
        dot(x, mid - 7, 66, 7, "#ff8a90");
        x.restore();
      }
    },
  },
  {
    id: "admit",
    name: "Admit One",
    shots: [6],
    pad: 100, cg: 120, rg: 30, head: 420, foot: 390,
    back(x, L) {
      const wine = "#4a0a12";
      box(x, 0, 0, L.W, L.H, wine);
      for (let c = 0; c < L.cols; c++) {
        const k = col(L, c, 46),
          mid = k.x + k.w / 2,
          Y = 90,
          H = L.H - 180;
        shadow(x, L, () => box(x, k.x, Y, k.w, H, "#fffdf9", 40));
        const top = L.head - 50,
          bottom = L.H - L.foot + 50;
        [top, bottom].forEach((y) => {
          dot(x, k.x, y, 34, wine);
          dot(x, k.x + k.w, y, 34, wine);
          line(x, [[k.x + 60, y], [k.x + k.w - 60, y]], wine, 6, [18, 16]);
        });
        dot(x, mid, Y, 30, wine);
        dot(x, mid, Y + H, 30, wine);
        const stub = (y, words) => {
          if (words) {
            write(x, "Best", mid - 40, y + 40, FONT.script, 82, wine, k.w - 100);
            write(x, "Night", mid + 40, y + 140, FONT.script, 82, wine, k.w - 100);
          } else barcode(x, k.x + 50, y + 25, k.w - 100, 140, wine, 31);
        };
        stub(150, c === 1);
        stub(bottom + 45, c === 0);
        camIcon(x, c ? k.x + k.w - 75 : k.x + 75, c ? 150 : L.H - 155, 42, wine, "#f3d9d3");
        write(x, "TINSEL BOOTH", mid, c ? L.H - 45 : 48, FONT.sans, 34, "#fff", k.w);
        write(x, L.date, mid, c ? 48 : L.H - 45, FONT.sans, 28, "#e8c9c4", k.w);
      }
    },
  },
];

/* ---------- Build one finished sheet ---------- */
// photos = canvases (all the same size). scale 1 = full size for the download.
function drawSheet(D, photos, scale = 1, when = new Date()) {
  const n = photos.length,
    portrait = photos[0].height > photos[0].width,
    val = (v) => (typeof v === "function" ? v(portrait) : v || 0),
    cols = n === 3 ? 1 : 2,
    rows = n / cols,
    w = cols === 1 ? (portrait ? 760 : 880) : portrait ? 540 : 600,
    h = Math.round(portrait ? (w * 4) / 3 : (w * 3) / 4),
    L = {
      n, cols, rows, portrait, w, h,
      pad: val(D.pad), cg: val(D.cg), rg: val(D.rg), head: val(D.head), foot: val(D.foot), side: val(D.side),
      s: scale,
      date: [when.getFullYear(), when.getMonth() + 1, when.getDate()].map((v) => String(v).padStart(2, "0")).join("."),
    };
  L.W = L.pad * 2 + cols * w + (cols - 1) * L.cg + L.side;
  L.H = L.head + rows * h + (rows - 1) * L.rg + L.foot;
  const c = document.createElement("canvas");
  c.width = Math.round(L.W * scale);
  c.height = Math.round(L.H * scale);
  const x = c.getContext("2d");
  x.scale(scale, scale);
  x.imageSmoothingQuality = "high";
  D.back.call(D, x, L);
  photos.forEach((im, i) => {
    const column = Math.floor(i / rows),
      r = { i, col: column, x: L.pad + column * (w + L.cg), y: L.head + (i % rows) * (h + L.rg), w, h };
    x.save();
    if (D.turn) {
      const [cx, cy, a] = D.turn(r, L);
      x.translate(cx, cy);
      x.rotate(a);
      x.translate(-cx, -cy);
    }
    if (D.slot) D.slot(x, r, L);
    x.save();
    rr(x, r.x, r.y, r.w, r.h, D.radius || 0);
    x.clip();
    // fill the window (the shapes match, so this trims a pixel at most)
    const s = Math.max(w / im.width, h / im.height);
    x.drawImage(im, r.x + (w - im.width * s) / 2, r.y + (h - im.height * s) / 2, im.width * s, im.height * s);
    x.restore();
    if (D.over) D.over(x, r, L);
    x.restore();
  });
  if (D.front) D.front(x, L);
  return c;
}