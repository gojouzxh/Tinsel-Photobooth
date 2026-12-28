/* Your five picture frames, drawn on canvas. Load after designs.js. */
(() => {
const TAU = Math.PI * 2;
// run draw() moved to (X, Y), turned and scaled
const at = (x, X, Y, a, s, draw) => { x.save(); x.translate(X, Y); x.rotate(a); x.scale(s, s); draw(); x.restore(); };
const path = (x, d, fill, stroke, w = 3) => {
  const p = new Path2D(d);
  if (fill) { x.fillStyle = fill; x.fill(p); }
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = w; x.lineCap = x.lineJoin = "round"; x.stroke(p); }
};
const grad = (x, x0, y0, x1, y1, ...c) => { const g = x.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => g.addColorStop(i / (c.length - 1), v)); return g; };
const orb = (x, cx, cy, r, light, mid, dark) => {
  const g = x.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.05, cx, cy, r);
  g.addColorStop(0, light); g.addColorStop(0.35, mid); g.addColorStop(1, dark); dot(x, cx, cy, r, g);
};
const text = (x, s, X, Y, font, color, max) => { x.font = font; x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(s, X, Y, max); };
const STAR = "M0-50L13-16L49-15L21 7L31 42L0 22L-31 42L-21 7L-49-15L-13-16Z";
const star = (x, X, Y, s, fill, a = 0, edge) => at(x, X, Y, a, s, () => path(x, STAR, fill, edge || fill, 6));
const chrome = (x) => grad(x, -40, -50, 30, 50, "#fff", "#8d9196", "#f4f5f7", "#55595f", "#cfd2d6");
const spark = (x, X, Y, s, fill) => at(x, X, Y, 0, s, () => path(x, "M0-50Q7-7 50 0Q7 7 0 50Q-7 7-50 0Q-7-7 0-50Z", fill));
const cherries = (x, X, Y, s) => at(x, X, Y, 0, s, () => {
  path(x, "M-32 20Q-20-60 30-95M34 8Q20-55 30-95", null, "#6b7a2a", 7);
  path(x, "M30-95Q70-120 96-88Q62-70 30-95Z", "#5f7d2e");
  orb(x, -36, 40, 45, "#ff8a8a", "#a80f22", "#3d0209"); orb(x, 40, 26, 41, "#ff8a8a", "#b0122a", "#43030b");
});
const lily = (x, X, Y, s, a = "#f4667c", b = "#8e0e2c") => at(x, X, Y, 0.2, s, () => {
  for (let i = 0; i < 6; i++) at(x, 0, 0, (i * TAU) / 6, 1, () => {
    path(x, "M0 0C-34-22-30-68 0-98C30-68 34-22 0 0Z", grad(x, 0, 0, 0, -98, b, a));
    path(x, "M0-8L0-78", null, "rgba(255,225,230,.55)", 2);
  });
  for (let i = 0; i < 5; i++) at(x, 0, 0, (i * TAU) / 5 + 0.5, 1, () => { path(x, "M0 0Q6-18 2-34", null, "#f7d9a0", 3); dot(x, 2, -36, 4, "#e9a21f"); });
});
const lips = (x, X, Y, s, c1, c2) => at(x, X, Y, -0.18, s, () => {
  const g = grad(x, 0, -55, 0, 60, c1, c2);
  path(x, "M-100 0C-70-18-45-55-18-48Q0-42 0-34Q0-42 18-48C45-55 70-18 100 0C60-6 30 8 0 4C-30 8-60-6-100 0Z", g);
  path(x, "M-100 0C-60 14-30 14 0 16C30 14 60 14 100 0C70 40 40 62 0 62C-40 62-70 40-100 0Z", g);
  for (let i = -70; i <= 70; i += 14) path(x, `M${i} ${18}Q${i * 1.04} 34 ${i * 0.93} ${52 - Math.abs(i) / 4}`, null, "rgba(255,255,255,.32)", 2);
});
const stub = (x, X, Y, s, a) => at(x, X, Y, a, s, () => {
  shadow(x, { s: 1 }, () => box(x, -130, -65, 260, 130, "#f3e7d3", 8), 16, 0.25);
  [-130, 130].forEach((e) => dot(x, e, 0, 15, "#fbf6ea"));
  x.strokeStyle = "#c43a3f"; x.lineWidth = 2; x.strokeRect(-112, -50, 224, 100);
  line(x, [[-72, -50], [-72, 50]], "#c43a3f", 2);
  ["good things", "are coming"].forEach((t, i) => text(x, t, 20, -16 + i * 34, FONT.sans(27), "#222", 160));
  at(x, -92, 0, -Math.PI / 2, 1, () => text(x, "48645235", 0, 0, FONT.sans(18), "#c43a3f"));
});
const slotLine = (color, w, pad = 0) => (x, r) => { x.strokeStyle = color; x.lineWidth = w; rr(x, r.x - pad, r.y - pad, r.w + pad * 2, r.h + pad * 2, 6); x.stroke(); };
const paper = (x, L, c) => box(x, 0, 0, L.W, L.H, c);
const base = { shots: [3, 6, 8], cg: 40, rg: 30, radius: 4 };

DESIGNS.push(
  { ...base, id: "cherry", name: "Cherry", pad: 70, head: 80, foot: 250,
    back: (x, L) => paper(x, L, "#fffdfc"),
    over: slotLine("#cfc8c6", 2),
    front(x, L) {
      cherries(x, 108, 112, 1.15);
      lily(x, L.W - 76, L.H * 0.43, 0.95);
      lips(x, 140, L.H - 218, 1.05, "#c8202f", "#6e0712");
      text(x, "Beautiful moments", L.W / 2, L.H - 90, FONT.serif(68), "#8d1420", L.W - 140);
    } },
  { ...base, id: "film", name: "Film", pad: 80, head: 80, foot: 270, rg: 26, radius: 0,
    back(x, L) {
      paper(x, L, "#0b0b0c");
      for (let y = 180, i = 0; y < L.H - 300; y += 330, i++) [34, L.W - 34].forEach((X, k) =>
        at(x, X, y + k * 140, -Math.PI / 2, 1, () => text(x, `◀ ${(i * 3 + k * 4) % 10} ▶`, 0, 0, FONT.sans(24), "#fff")));
    },
    front(x, L) {
      [[92, 40, -0.9], [62, 74, -1.2], [44, 122, -1.55]].forEach(([X, Y, a]) => at(x, X, Y, a, 1, () => path(x, "M10-9L76-15L76 15L10 9Z", "#fff", "#111", 5)));
      at(x, L.W - 74, L.head + L.h + 14, 0.1, 1.2, () => {
        path(x, "M0 34C-60-6-40-52 0-24C40-52 60-6 0 34Z", "#fff", "#111", 8);
        path(x, "M-62-14L-48-8M-52 32L-40 22M52-34L42-24M60 18L46 14", null, "#fff", 6);
      });
      at(x, 70, L.H * 0.44, -0.2, 1, () => box(x, -110, -26, 220, 52, "rgba(214,212,204,.82)"));
      const y = L.H - 140;
      path(x, `M30 ${y + 20}Q${L.W * 0.2} ${y - 80} ${L.W * 0.55} ${y - 62}T${L.W - 30} ${y - 30}Q${L.W * 0.8} ${y + 78} ${L.W * 0.42} ${y + 70}T30 ${y + 20}Z`, "#fff");
      text(x, "tinsel", L.W / 2, y - 6, FONT.script(96), "#0b0b0c");
      spark(x, L.W - 80, L.H - 260, 0.9, "#fff"); spark(x, L.W - 140, L.H - 215, 0.45, "#fff");
    } },
  { ...base, id: "memories", name: "Memories", pad: 70, head: 80, foot: 280,
    back: (x, L) => paper(x, L, "#fff"),
    over: slotLine("#d5d5d8", 2),
    front(x, L) {
      at(x, 92, 130, -0.2, 1.5, () => path(x, STAR, chrome(x), "#7d8187", 3));
      at(x, 170, 56, 0.25, 0.85, () => path(x, STAR, chrome(x), "#7d8187", 3));
      at(x, L.W - 62, L.H * 0.45, -0.25, 1.2, () => path(x, "M-20 60V-50a22 22 0 0 1 44 0V75a34 34 0 0 1-68 0V-20", null, grad(x, -40, 0, 30, 0, "#666", "#eee", "#777"), 9));
      at(x, L.W - 135, L.H * 0.45 - 40, 0.1, 1, () => { dot(x, -16, 44, 18, "#222"); path(x, "M0 44V-34q34 8 30 42", null, "#222", 8); });
      lips(x, 118, L.H - 300, 1, "#8b8b8b", "#111");
      const step = Math.min(96, (L.W - 260) / 8);
      [..."MEMORIES"].forEach((c, i) => at(x, L.W / 2 + (i - 3.5) * step, L.H - 140 + [0, 16, -6, -20, 6, 14, -14, 8][i], [-.14, .08, -.05, .12, -.1, .04, -.12, .1][i], step / 96, () => {
        const inv = i % 3 === 2;
        box(x, -37, -55, 74, 110, inv ? "#161616" : i % 2 ? "#d9d6cf" : "#eeebe4");
        text(x, c, 0, 4, i % 2 ? FONT.serif(82) : FONT.cond(86), inv ? "#fff" : "#111");
      }));
      star(x, 78, L.H - 80, 1.1, "#111", -0.2); star(x, 165, L.H - 40, 0.65, "#111", 0.3); star(x, L.W - 70, L.H - 225, 0.75, "#111", 0.2);
    } },
  { ...base, id: "polaroid", name: "Polaroid", pad: 120, head: 480, foot: 340, cg: 26, rg: 22,
    back(x, L) { paper(x, L, "#fbf8f4"); box(x, 90, 400, L.W - 180, L.H - 480, "#7a0e1f", 10); },
    front(x, L) {
      const c = L.W / 2;
      at(x, c, 225, 0, 1, () => {
        shadow(x, L, () => box(x, -300, -185, 600, 340, grad(x, 0, -185, 0, 155, "#fff", "#e3e0da"), 38));
        box(x, -316, 118, 632, 96, "#26272a", 18); box(x, -200, 160, 400, 14, "#08080a", 7);
        orb(x, 0, -35, 128, "#555", "#1d1e21", "#050506"); orb(x, 0, -35, 82, "#4a4c52", "#141518", "#000"); orb(x, 0, -35, 44, "#bfe8d0", "#1f5c4a", "#04120e");
        orb(x, -215, 60, 36, "#ff9b84", "#de2f1c", "#8c1206");
        box(x, 165, -150, 100, 90, "#141416", 12); box(x, 190, -128, 50, 46, "#cfe0e8", 4);
        box(x, -265, -140, 90, 120, "#c9c9cc", 8);
        for (let i = -250; i < -180; i += 14) line(x, [[i, -130], [i, -30]], "#f4f4f4", 5);
        text(x, "tinsel", 205, 70, FONT.script(36), "#222");
      });
      at(x, c - 270, 70, -0.25, 1, () => {
        path(x, "M0 0C-90-80-140 10-80 30Q-40 30 0 0C90-80 140 10 80 30Q40 30 0 0M0 0L-55 105M0 0L60 100", null, "#8f1224", 20);
        dot(x, 0, 0, 17, "#a5162b");
      });
      cherries(x, 110, 470, 1); lily(x, L.W - 115, 455, 1.35, "#c4606c", "#54101c");
      at(x, L.W - 105, L.head + L.h, 0.15, 1, () => { orb(x, -30, 8, 52, "#ff8b7d", "#c01d27", "#6e0a10"); orb(x, 34, 8, 50, "#fff7de", "#f3dfae", "#c01d27"); path(x, "M-4-40Q2-70 22-78", null, "#5c3b16", 7); dot(x, 30, 4, 6, "#5c3b16"); dot(x, 46, 14, 6, "#5c3b16"); });
      at(x, L.W - 100, L.head + L.h * 1.95, 0, 1, () => [[60, "#8a5332"], [0, "#b5764a"], [-60, "#f1e6d8"]].forEach(([y, f]) => {
        path(x, `M62 ${y - 18}q40 4 4 36`, null, f, 12);
        path(x, `M-62 ${y - 30}H62Q58 ${y + 34} 0 ${y + 34}Q-58 ${y + 34}-62 ${y - 30}Z`, f, "#fff", 6);
        path(x, `M-50 ${y - 26}Q0 ${y - 12} 50 ${y - 26}`, null, "#4a2413", 9);
      }));
      at(x, 165, L.H - 165, 0, 1.15, () => {
        const f = "#9a5a2c";
        [[-55, -105, 32], [55, -105, 32], [-72, 100, 40], [72, 100, 40]].forEach(([X, Y, r]) => orb(x, X, Y, r, "#d99a62", f, "#5e3214"));
        orb(x, 0, 45, 80, "#d99a62", f, "#5e3214"); orb(x, 0, -60, 70, "#d99a62", f, "#5e3214"); orb(x, 0, -38, 30, "#fff1dc", "#e8c49a", "#b98a5c");
        [-26, 26].forEach((e) => dot(x, e, -72, 8, "#1b0d05")); dot(x, 0, -46, 10, "#1b0d05");
        path(x, "M0 12L-48-8V32ZM0 12L48-8V32Z", "#fff", "#cfcfd6", 2); dot(x, 0, 12, 10, "#c02434");
        path(x, "M-40-115L6-210L40-118Q0-135-40-115Z", "#dfe6f4", "#8a93b5", 3); dot(x, 6, -212, 11, "#c02434");
      });
      stub(x, L.W - 290, L.H - 135, 1, -0.03);
      at(x, L.W - 130, L.H - 100, 0, 1, () => {
        path(x, "M-80-10L80-55V45L-80 65Z", "#4a2414"); path(x, "M-80-10L20-70L80-55Z", "#2e130a");
        path(x, "M-80 26L80-6", null, "#e79aa0", 10); orb(x, 28, -76, 18, "#ff8a8a", "#a80f22", "#3d0209");
      });
    } },
  { ...base, id: "ticket", name: "Ticket", pad: 90, head: 340, foot: 290, radius: 14,
    back(x, L) {
      paper(x, L, "#fbf5e4");
      x.strokeStyle = "#6e1c22"; x.lineWidth = 8; rr(x, 32, 32, L.W - 64, L.H - 64, 40); x.stroke();
    },
    over: slotLine("#6e1c22", 10, 4),
    front(x, L) {
      const c = L.W / 2, m = "#6e1c22";
      path(x, `M${c - 150} 122Q${c} 26 ${c + 150} 122`, null, m, 5);
      text(x, "THE", c, 112, FONT.serif(30), m); text(x, "TINSEL", c, 156, FONT.cond(58), m); text(x, "EXPRESS", c, 218, FONT.cond(66), m);
      at(x, c, 278, 0, 1, () => {
        box(x, -70, -10, 90, 30, m, 6); box(x, 22, -32, 46, 52, m, 4); box(x, -54, -28, 18, 20, m);
        path(x, "M68 0L96 24H68Z", m); [-48, -12, 26, 54].forEach((X) => dot(x, X, 26, 13, m));
        [[-42, -40, 9], [-20, -48, 12], [6, -50, 9]].forEach(([X, Y, r]) => dot(x, X, Y, r, m));
      });
      stub(x, L.W - 135, 105, 0.82, 0.3);
      text(x, "TRAIN TICKET", c, L.H - 210, FONT.cond(62), m);
      [-55, 0, 55].forEach((d) => star(x, c + d, L.H - 155, 0.36, m));
      rr(x, c - 190, L.H - 120, 380, 66, 20); x.strokeStyle = m; x.lineWidth = 5; x.stroke();
      text(x, "ROW 45  •  SEAT A33", c, L.H - 86, FONT.cond(36), m);
    } },
);
})();
