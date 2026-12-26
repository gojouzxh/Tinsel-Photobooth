// Your Google OAuth "Web application" client ID (the ID is public, only the client secret is private).
const GOOGLE_CLIENT_ID = "560677278092-5sk5cb63ghin4pcommtfji88c19s22lg.apps.googleusercontent.com";

const P = [
  "Big smile",
  "Look away shyly",
  "Chin on fist",
  "So surprised",
  "Blow a kiss",
  "Model face",
  "Hands on cheeks",
  "Go wild",
];
/* ---------- Settings you can change ---------- */
const SHOT = 10; // seconds for each photo: the countdown runs this long, then the flash
const PROMPTS = {
  3: [P[0], P[5], P[7]],
  6: [P[0], P[1], P[3], P[4], P[5], P[7]],
  8: P,
};
const $ = (s) => document.querySelector(s),
  v = $("#v"),
  cap = $("#cap"),
  ph = $("#ph"),
  big = $("#big"),
  thumbs = $("#thumbs");
const IDLE = "<div>Turning on your camera<small>Allow camera access when your browser asks</small></div>";
const OFF = "<div>Camera is off<small>Allow camera access, then press Start</small></div>";
const CAM_MSG =
  "Camera is blocked. Allow camera access for this page (and open it through Live Server, localhost or https), then press Start again.";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
  S = (s) => (document.body.dataset.s = s);
let snd = true,
  ac,
  strips = [],
  shots = [], // the photos of the current set
  frame = null, // id of the chosen result frame (null = not picked yet)
  shotDate = new Date(), // printed on the sheet
  count = 8, // how many photos: 3, 6 or 8
  filt = FILTERS[0]; // the chosen filter
document.documentElement.style.setProperty("--shot", SHOT + "s"); // the progress bar lasts one shot
const T = thumbs.children; // the little photo boxes under the camera (live list)
const perStrip = (n) => (n === 8 ? 4 : 3); // Classic strip: 8 photos = 2 strips of 4, 6 = 2 of 3, 3 = 1

/* ---------- Camera shape: portrait ("p") or landscape ("l") ---------- */
// "cover"   = fill the strip slot, cropping the sides of a landscape photo (no bars)
// "contain" = keep the whole landscape photo, with dark bars above and below
const FIT = "cover";
let orient = "p";
const OR = document.querySelectorAll(".orient button");
/* ---------- The camera: it turns on as soon as you're signed in, so you can try the filters ---------- */
let stream = null, // the running camera, or null when it's off
  camTry = 0; // counts start/stop calls, so a slow start can tell it has been replaced
function stopCam() {
  camTry++;
  if (stream) stream.getTracks().forEach((t) => t.stop());
  stream = null;
  v.srcObject = null;
}
// -> "ok", "denied" (blocked or no camera) or "stale" (stopped/restarted while it was starting)
async function startCam() {
  if (stream) return "ok";
  const id = ++camTry,
    L = orient === "l";
  try {
    const s = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
        width: { ideal: L ? 1280 : 960 },
        height: { ideal: L ? 960 : 1280 },
      },
      audio: false,
    });
    if (id !== camTry) {
      s.getTracks().forEach((t) => t.stop());
      return "stale";
    }
    stream = s;
    v.srcObject = s;
    await v.play();
    return "ok";
  } catch (e) {
    return id === camTry ? "denied" : "stale";
  }
}
// Show the live camera (with the chosen filter) while waiting for Start.
async function preview() {
  const waiting = () => ["idle", "live"].includes(document.body.dataset.s) && document.body.dataset.view !== "upload";
  if (document.body.dataset.auth !== "in" || !waiting()) return;
  const r = await startCam();
  if (!waiting() || document.body.dataset.auth !== "in") return; // a set was started, or signed out
  if (r === "ok") {
    $("#msg").textContent = "";
    showFx(v, $("#fxt"), $("#fxv"), filt);
    $("#rec").textContent = "● Live";
    S("live");
  } else if (r === "denied") {
    ph.innerHTML = OFF;
    $("#msg").textContent = CAM_MSG;
  }
}

function setOrient(o) {
  orient = o;
  document.body.dataset.o = o; // CSS reads this to reshape the camera and thumbnails
  OR.forEach((b) => b.classList.toggle("on", b.dataset.o === o));
  if (stream && document.body.dataset.s === "live") {
    // portrait and landscape ask the camera for different shapes, so restart it
    stopCam();
    ph.innerHTML = IDLE;
    S("idle");
    preview();
  }
}
function lockOrient(on) {
  // shape, shot count and filter can't change in the middle of a set
  document.querySelectorAll(".orient button, .seg button, .fchip, .side button").forEach((b) => (b.disabled = on));
}
OR.forEach((b) => (b.onclick = () => setOrient(b.dataset.o)));

/* ---------- Number of shots: 3, 6 or 8 ---------- */
function setCount(n) {
  count = n;
  document.querySelectorAll(".seg button").forEach((b) => b.classList.toggle("on", +b.dataset.n === n));
  thumbs.replaceChildren(
    ...Array.from({ length: n }, () => Object.assign(document.createElement("div"), { className: "t" })),
  );
  thumbs.style.setProperty("--n", n);
  const s = n / perStrip(n);
  $("#h1").textContent = n + " poses.";
  $("#h2").textContent = s + (s === 1 ? " strip." : " strips.");
  $("#intro").textContent =
    n + " prompts, " + n + " flashes. You get " + SHOT + " seconds a pose. Hold it until the bar fills, then " +
    (s === 1 ? "your strip prints" : "your strips print") + " right out of the booth.";
  $("#f1").textContent = n + " shots";
  $("#f2").textContent = n * SHOT + " sec";
  document.querySelectorAll(".ticker span").forEach((el) => {
    el.textContent = n + " poses • " + s + (s === 1 ? " strip" : " strips") + " • " + SHOT + " sec a shot • full color • flash • no sign-up • ";
  });
  $("#ct").textContent = "0/" + n;
}
document.querySelectorAll(".seg button").forEach((b) => (b.onclick = () => setCount(+b.dataset.n)));

/* ---------- Filter picker ---------- */
function setFilter(F) {
  filt = F;
  showFx(v, $("#fxt"), $("#fxv"), F); // the live camera changes straight away
  document.querySelectorAll(".fchip").forEach((b) => b.setAttribute("aria-checked", b.dataset.id === F.id));
}
FILTERS.forEach((F) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "fchip";
  b.dataset.id = F.id;
  b.setAttribute("role", "radio");
  b.title = F.name;
  b.innerHTML = '<span class="sw"><i></i><b class="fx-t"></b><b class="fx-v"></b></span>';
  const sw = b.firstChild;
  showFx(sw.querySelector("i"), sw.querySelector(".fx-t"), sw.querySelector(".fx-v"), F);
  b.append(F.name);
  b.onclick = () => setFilter(F);
  $("#fchips").append(b);
});
setFilter(FILTERS[0]);
setCount(8);

// Draw any photo into a fixed slot without stretching it.
function drawFit(x, im, dx, dy, dw, dh) {
  const iw = im.width,
    ih = im.height;
  if (FIT === "contain") {
    x.fillStyle = "#111";
    x.fillRect(dx, dy, dw, dh);
    const s = Math.min(dw / iw, dh / ih),
      w = iw * s,
      h = ih * s;
    x.drawImage(im, dx + (dw - w) / 2, dy + (dh - h) / 2, w, h);
  } else {
    const s = Math.max(dw / iw, dh / ih),
      sw = dw / s,
      sh = dh / s;
    x.drawImage(im, (iw - sw) / 2, (ih - sh) / 2, sw, sh, dx, dy, dw, dh);
  }
}

/* ---------- Result frames (picked on the result page) ---------- */
// Three kinds: the full-sheet designs (designs.js), "classic" (the cream strip drawn below),
// and your picture frames (frames.js).
const CLASSIC = { id: "classic", name: "Classic", win: [0, 0, 0, 0] };
const FR = [...DESIGNS.map((D) => ({ id: D.id, name: D.name, shots: D.shots, draw: D })), CLASSIC, ...FRAMES];
const IMG = {}, // frame id -> promise of its <img>
  LOADED = {}; // frame id -> the <img> once it has loaded
const loadFrame = (f) =>
  (IMG[f.id] ||= new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => no(new Error("frame image missing: " + f.src));
    i.src = f.src;
  }));
FRAMES.forEach((f) => loadFrame(f).catch(() => {})); // warm up so switching is instant
const frameOf = (id) => FR.find((f) => f.id === id) || CLASSIC;

// Fill a window with a photo (scale to fill, crop the overflow). fy = which part to keep when
// the window is wider than the photo: 0 = top, 0.5 = middle. 0.4 keeps faces in a portrait photo.
function drawCover(x, im, dx, dy, dw, dh, fy = 0.5) {
  const s = Math.max(dw / im.width, dh / im.height),
    sw = dw / s,
    sh = dh / s;
  x.drawImage(im, (im.width - sw) / 2, (im.height - sh) * fy, sw, sh, dx, dy, dw, dh);
}
// One strip made from a picked frame: photos go in the windows, the frame PNG goes on top
// (its windows are see-through, so stickers that overlap a window stay in front of the photo).
function frameStrip(a, F, img) {
  const c = document.createElement("canvas"),
    K = 3; // drawn 3x bigger than the frame file, so the photos stay sharp
  c.width = F.w * K;
  c.height = F.h * K;
  const x = c.getContext("2d");
  x.scale(K, K);
  const portrait = a[0].height >= a[0].width;
  F.win.forEach((r, i) => {
    if (a[i]) drawCover(x, a[i], r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2, portrait ? 0.4 : 0.5);
  });
  x.drawImage(img, 0, 0, F.w, F.h);
  return c;
}

function pop(el, c) {
  el.classList.remove(c);
  void el.offsetWidth;
  el.classList.add(c);
}
function audio() {
  return ac || (ac = new (window.AudioContext || window.webkitAudioContext)());
}
function tone(f) {
  if (!snd) return;
  const a = audio(),
    o = a.createOscillator(),
    g = a.createGain();
  o.frequency.value = f;
  g.gain.setValueAtTime(0.06, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.2);
  o.connect(g).connect(a.destination);
  o.start();
  o.stop(a.currentTime + 0.22);
}
function shutter() {
  if (!snd) return;
  const a = audio(),
    b = a.createBuffer(1, a.sampleRate * 0.14, a.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  const s = a.createBufferSource(),
    g = a.createGain();
  g.gain.value = 0.3;
  s.buffer = b;
  s.connect(g).connect(a.destination);
  s.start();
}
function flash() {
  const f = $("#flash");
  f.style.transition = "none";
  f.style.opacity = 1;
  void f.offsetWidth;
  f.style.transition = "opacity .6s";
  f.style.opacity = 0;
}

addEventListener("pointermove", (e) => {
  const r = document.documentElement.style,
    x = e.clientX / innerWidth - 0.5,
    y = e.clientY / innerHeight - 0.5;
  r.setProperty("--mx", e.clientX + "px");
  r.setProperty("--my", e.clientY + "px");
  r.setProperty("--rx", (-y * 7).toFixed(2) + "deg");
  r.setProperty("--ry", (x * 9).toFixed(2) + "deg");
});

function snap() {
  // Photo shape follows the chosen mode: 3:4 portrait, 4:3 landscape.
  const L = orient === "l",
    w = v.videoWidth,
    h = v.videoHeight,
    r = L ? 4 / 3 : 3 / 4;
  // Crop the biggest centered area of the video that has the same shape as the photo.
  let sw = w,
    sh = w / r;
  if (sh > h) {
    sh = h;
    sw = h * r;
  }
  // keep as much of the camera's detail as it gives (up to 1280 px on the long side)
  const cw = Math.round(Math.max(L ? 640 : 480, Math.min(L ? 1280 : 960, sw))),
    ch = Math.round(cw / r);
  // Mirrored like the preview, with the chosen filter on it (see filters.js).
  return render(v, (w - sw) / 2, (h - sh) / 2, sw, sh, cw, ch, filt);
}
function strip(a) {
  // Same strip design in both modes: 3 or 4 photos stacked, 280px wide.
  // Landscape photos keep their wide 4:3 shape (nothing is cropped), so that strip is shorter.
  const L = a[0].width > a[0].height,
    W = 280,
    pw = 240,
    ph2 = L ? 180 : 320,
    g = 14,
    p = 20,
    H = p + a.length * (ph2 + g) + 44,
    c = document.createElement("canvas");
  const S3 = 3; // 3x, so the download prints sharp
  c.width = W * S3;
  c.height = H * S3;
  const x = c.getContext("2d");
  x.scale(S3, S3);
  x.fillStyle = "#f7f6f2";
  x.fillRect(0, 0, W, H);
  a.forEach((im, i) => drawFit(x, im, p, p + i * (ph2 + g), pw, ph2));
  x.fillStyle = "#111";
  x.font = "18px Anton,Impact,sans-serif";
  x.textAlign = "center";
  x.fillText("TINSEL PHOTOBOOTH", W / 2, H - 20);
  return c;
}
function reset() {
  [...T].forEach((t) => {
    t.className = "t";
    t.innerHTML = "";
  });
  $("#ct").textContent = "0/" + count;
  $("#tm").textContent = "";
  $("#rec").textContent = "● Standby";
  cap.innerHTML = "&nbsp;";
}

// Wait until the clock reaches `end`, showing the seconds left; the last 3 seconds beep and show big.
function countTo(end) {
  return new Promise((done) => {
    const tm = $("#tm");
    let last = -1;
    const tick = () => {
      const left = end - performance.now();
      if (left <= 0) {
        clearInterval(id);
        tm.textContent = "0";
        return done();
      }
      const s = Math.ceil(left / 1000);
      if (s === last) return;
      last = s;
      tm.textContent = s;
      tm.classList.toggle("hot", s <= 3);
      if (s <= 3) {
        big.textContent = s;
        pop(big, "pop");
        tone(440 + (3 - s) * 120);
      }
    };
    const id = setInterval(tick, 50);
    tick();
  });
}

async function run() {
  const go = $("#go"),
    msg = $("#msg");
  msg.textContent = "";
  go.disabled = true;
  lockOrient(true); // no switching shapes in the middle of a set
  // the camera is normally already running (preview); start it now if it isn't
  let cam = stream ? "ok" : await startCam();
  if (cam === "stale") cam = await startCam();
  if (cam !== "ok") {
    ph.innerHTML = OFF;
    msg.textContent = CAM_MSG;
    go.disabled = false;
    lockOrient(false);
    return;
  }
  reset();
  S("shoot");
  $("#rec").textContent = "● REC";
  showFx(v, $("#fxt"), $("#fxv"), filt); // the live camera shows the chosen filter
  shots = [];
  const words = PROMPTS[count],
    t0 = performance.now();
  for (let i = 0; i < count; i++) {
    cap.textContent = words[i];
    pop(cap, "swap");
    $("#ct").textContent = i + 1 + "/" + count;
    T[i].classList.add("on");
    // photo i is taken exactly (i + 1) x SHOT seconds after Start, so the timing never drifts
    await countTo(t0 + (i + 1) * SHOT * 1000);
    flash();
    shutter();
    const c = snap();
    shots.push(c);
    const im = new Image();
    im.src = c.toDataURL("image/jpeg", 0.6);
    T[i].classList.replace("on", "done");
    T[i].append(im);
  }
  stopCam();
  cap.innerHTML = "&nbsp;";
  $("#rec").textContent = "● Developing";
  ph.innerHTML = "<div>Developing…</div>";
  S("dev");
  shotDate = new Date();
  fromUpload = false;
  $("#again").textContent = "Take again";
  await Promise.all([sleep(2400), Promise.race([loadDesignFonts(), sleep(4000)])]);
  // keep last time's frame if it fits this many photos, otherwise start with the first design that does
  if (!frame || !fits(frameOf(frame))) frame = FR.find((f) => f.draw && fits(f))?.id || "classic";
  if (frameOf(frame).src) LOADED[frame] = await loadFrame(frameOf(frame));
  strips = buildStrips();
  showStrips(4);
  syncPicker();
  $("#st").textContent = "Printing your strips…";
  ready(false);
  S("done");
  await sleep(4600);
  $("#st").textContent = doneMsg();
  ready(true);
  syncPicker();
}

/* ---------- Build and show the strips for the chosen frame ---------- */
const doneMsg = () =>
  "Fresh off the press. Pick a design, then download " +
  (strips.length > 1 ? "both strips as one image" : "your picture") +
  (fromUpload ? ", or change your photos." : ", or take another set.");
// Designs list their shot counts. A picture frame fits when its windows divide the photos evenly.
const fits = (F) =>
  F.id === "classic" || (F.draw ? F.shots.includes(shots.length) : !F.broken && shots.length % F.win.length === 0);
function buildStrips() {
  if (frameOf(frame).draw) return [drawSheet(frameOf(frame).draw, shots, 1, shotDate)];
  const F = frameOf(frame),
    k = F.id === "classic" ? perStrip(shots.length) : F.win.length,
    out = [];
  for (let i = 0; i < shots.length; i += k) {
    const part = shots.slice(i, i + k);
    // LOADED[id] is filled in by pickFrame() once the PNG has loaded
    out.push(F.id === "classic" ? strip(part) : frameStrip(part, F, LOADED[F.id]));
  }
  return out;
}
function showStrips(secs) {
  const f = frame !== "classic",
    sheet = !!frameOf(frame).draw;
  document.body.dataset.f = f ? "f" : "c"; // CSS widens the booth for framed strips
  $("#rail").classList.toggle("solo", strips.length === 1); // a single strip prints bigger
  $("#rail").replaceChildren(
    ...strips.map((c, i) => {
      const m = new Image();
      m.src = sheet ? c.toDataURL("image/jpeg", 0.9) : c.toDataURL("image/png");
      m.alt = "Photo strip " + (i + 1);
      if (f) m.className = sheet ? "f sheet" : "f";
      m.style.setProperty("--r", i ? "1.1deg" : "-1.3deg");
      m.style.animationDuration = secs + "s";
      m.style.animationDelay = (i * secs) / 8 + "s";
      return m;
    }),
  );
}
// Download, Take again and the frame chips are locked while the strips are printing.
function ready(on) {
  $("#dl").disabled = $("#again").disabled = !on;
  document.querySelectorAll(".chip, .side button").forEach((b) => (b.disabled = !on));
}

/* ---------- Frame picker ---------- */
function classicThumb() {
  const c = document.createElement("canvas");
  c.width = 70;
  c.height = 210;
  const x = c.getContext("2d");
  x.fillStyle = "#f7f6f2";
  x.fillRect(0, 0, 70, 210);
  x.fillStyle = "#2a2f38";
  for (let i = 0; i < 4; i++) x.fillRect(7, 7 + i * 43, 56, 38);
  x.fillStyle = "#111";
  x.fillRect(14, 196, 42, 3);
  return c.toDataURL();
}
const chips = $("#chips");
FR.forEach((f) => {
  const b = document.createElement("button"),
    im = new Image();
  b.type = "button";
  b.className = "chip";
  b.dataset.id = f.id;
  b.setAttribute("role", "radio");
  b.title = f.name;
  if (!f.draw) im.src = f.src || classicThumb(); // design thumbnails are made from your photos later
  if (f.src) im.onerror = () => ((f.broken = b.hidden = true), (FRAMES.find((o) => o.id === f.id).broken = true));
  im.alt = "";
  b.append(im, f.name);
  b.onclick = () => pickFrame(f.id);
  chips.append(b);
});
let thumbsOf = null; // the set of photos the design thumbnails were made from
function syncPicker() {
  const fresh = thumbsOf !== shots;
  thumbsOf = shots;
  document.querySelectorAll(".chip").forEach((b) => {
    const F = frameOf(b.dataset.id);
    b.hidden = !fits(F); // only show frames that fit this many photos
    if (fresh && F.draw && !b.hidden) b.firstChild.src = drawSheet(F.draw, shots, 0.12, shotDate).toDataURL("image/jpeg", 0.85);
    b.setAttribute("aria-checked", b.dataset.id === frame);
  });
  $("#st").textContent = doneMsg();
}
async function pickFrame(id) {
  const F = frameOf(id);
  if (F.src) {
    try {
      LOADED[F.id] = await loadFrame(F);
    } catch (e) {
      $("#st").textContent =
        "That frame couldn't load. Check that the frames folder is uploaded next to index.html.";
      return;
    }
  }
  frame = id;
  strips = buildStrips();
  showStrips(1.2);
  syncPicker();
}

$("#go").onclick = run;
$("#snd").onclick = (e) => {
  snd = !snd;
  e.currentTarget.textContent = snd ? "Sound on" : "Sound off";
};
$("#again").onclick = () => setView(fromUpload ? "upload" : "booth");
// a sheet downloads as it is; strips are placed side by side on a dark card
function finalPicture() {
  if (frameOf(frame).draw) return strips[0];
  const W = strips[0].width,
    H = strips[0].height,
    m = Math.round(W * 0.1),
    c = document.createElement("canvas");
  c.width = W * strips.length + m * (strips.length + 1);
  c.height = H + m * 2;
  const x = c.getContext("2d");
  x.fillStyle = "#12161c";
  x.fillRect(0, 0, c.width, c.height);
  strips.forEach((s, i) => x.drawImage(s, m + i * (W + m), m));
  return c;
}
$("#dl").onclick = () => {
  const name =
    "tinsel-photobooth" + (shots[0].width > shots[0].height ? "-landscape" : "") + (frame === "classic" ? "" : "-" + frame) + ".png";
  finalPicture().toBlob((blob) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }, "image/png");
};

/* ---------- Left menu: Booth (camera) or Upload (your own photos) ---------- */
var fromUpload = false; // did the result page come from uploaded photos?
function markView(view) {
  document.querySelectorAll(".side button").forEach((b) => {
    if (b.dataset.view === view) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
}
function setView(view) {
  document.body.dataset.view = view;
  markView(view);
  reset();
  $("#go").disabled = false;
  lockOrient(false);
  ph.innerHTML = IDLE;
  S("idle");
  if (view === "upload") stopCam(); // no camera needed here
  else preview();
}
document.querySelectorAll(".side button").forEach(
  (b) =>
    (b.onclick = () => {
      if (b.dataset.view !== (document.body.dataset.view || "booth") || document.body.dataset.s === "done")
        setView(b.dataset.view);
    }),
);

/* ---------- Upload your own photos ---------- */
var upCount = 6,
  upShape = "p",
  upPics = Array(6).fill(null), // one loaded <img> per slot
  upTarget = 0; // the slot the next chosen photo goes into
function drawSlots() {
  const box = $("#slots");
  box.dataset.n = upCount;
  box.dataset.shape = upShape;
  box.replaceChildren(
    ...upPics.map((im, i) => {
      const slot = document.createElement("div"),
        pick = document.createElement("button");
      slot.className = "slot-up";
      pick.type = "button";
      pick.className = "pick";
      pick.setAttribute("aria-label", (im ? "Change photo " : "Add photo ") + (i + 1));
      if (im) {
        const p = new Image();
        p.src = im.src;
        p.alt = "";
        pick.append(p);
      } else pick.textContent = "+ " + (i + 1);
      pick.onclick = () => chooseFiles(i);
      slot.append(pick);
      if (im) {
        const x = document.createElement("button");
        x.type = "button";
        x.className = "drop-x";
        x.textContent = "×";
        x.setAttribute("aria-label", "Remove photo " + (i + 1));
        x.onclick = () => {
          upPics[i] = null;
          drawSlots();
        };
        slot.append(x);
      }
      return slot;
    }),
  );
  const have = upPics.filter(Boolean).length;
  $("#umake").disabled = have < upCount;
  $("#umsg").textContent = have ? have + " of " + upCount + " photos added" : "";
}
function markSeg(id, value) {
  document.querySelectorAll(id + " button").forEach((b) => b.classList.toggle("on", b.dataset.v === String(value)));
}
function setUpCount(n) {
  const kept = upPics.filter(Boolean).slice(0, n);
  upCount = n;
  upPics = Array.from({ length: n }, (_, i) => kept[i] || null);
  markSeg("#ucount", n);
  drawSlots();
}
function setUpShape(s) {
  upShape = s;
  markSeg("#ushape", s);
  drawSlots();
}
function chooseFiles(i) {
  upTarget = i;
  $("#ufile").click();
}
const readImage = (file) =>
  new Promise((done) => {
    const im = new Image();
    im.onload = () => done(im);
    im.onerror = () => done(null);
    im.src = URL.createObjectURL(file);
  });
async function addFiles(list) {
  const files = [...list];
  if (!files.length) return;
  const pics = (await Promise.all(files.map(readImage))).filter(Boolean),
    wasEmpty = !upPics.some(Boolean);
  if (wasEmpty && pics.length) {
    // exactly 3, 6 or 8 photos chosen: switch to that number, and match their shape
    if ([3, 6, 8].includes(pics.length)) setUpCount(pics.length);
    upShape = pics.filter((p) => p.naturalWidth > p.naturalHeight).length > pics.length / 2 ? "l" : "p";
    markSeg("#ushape", upShape);
    upTarget = 0;
  }
  // the first photo goes in the tapped slot, the rest fill the empty ones
  const queue = [...pics];
  if (queue.length) upPics[upTarget] = queue.shift();
  for (let i = 0; i < upCount && queue.length; i++) if (!upPics[i]) upPics[i] = queue.shift();
  drawSlots();
  if (pics.length < files.length)
    $("#umsg").textContent = "Some files couldn't be opened. Please use JPG or PNG photos.";
  else if (queue.length) $("#umsg").textContent = "All slots are full, so " + queue.length + " extra photo(s) were left out.";
}
// trim a photo to 3:4 or 4:3 (keeping a bit more of the top, where faces usually are)
function cropPhoto(im) {
  const L = upShape === "l",
    c = document.createElement("canvas");
  c.width = L ? 1280 : 960;
  c.height = L ? 960 : 1280;
  drawCover(c.getContext("2d"), im, 0, 0, c.width, c.height, 0.4);
  return c;
}
function clearUploads() {
  upPics = Array(upCount).fill(null);
  drawSlots();
}
async function makeFromUploads() {
  if (upPics.some((p) => !p)) return;
  $("#umake").disabled = true;
  $("#umsg").textContent = "Making your design…";
  await Promise.race([loadDesignFonts(), sleep(4000)]);
  shots = upPics.map(cropPhoto);
  shotDate = new Date();
  fromUpload = true;
  if (!frame || !fits(frameOf(frame))) frame = FR.find((f) => f.draw && fits(f))?.id || "classic";
  if (frameOf(frame).src) LOADED[frame] = await loadFrame(frameOf(frame));
  strips = buildStrips();
  $("#again").textContent = "Change photos";
  S("done");
  showStrips(1.2);
  ready(true);
  syncPicker();
  drawSlots();
  window.scrollTo(0, 0);
}
$("#uadd").onclick = () => chooseFiles(Math.max(0, upPics.indexOf(null)));
$("#ufile").onchange = (e) => {
  addFiles(e.target.files).then(() => (e.target.value = ""));
};
$("#uclear").onclick = clearUploads;
$("#umake").onclick = makeFromUploads;
document.querySelectorAll("#ucount button").forEach((b) => (b.onclick = () => setUpCount(+b.dataset.v)));
document.querySelectorAll("#ushape button").forEach((b) => (b.onclick = () => setUpShape(b.dataset.v)));
// photos can also be dragged onto the page
$("#up").ondragover = (e) => e.preventDefault();
$("#up").ondrop = (e) => {
  e.preventDefault();
  upTarget = Math.max(0, upPics.indexOf(null));
  addFiles(e.dataTransfer.files);
};
drawSlots();

/* ---------- Sign in with Google ---------- */
const KEY = "tinsel_user",
  needsId = GOOGLE_CLIENT_ID.startsWith("YOUR_");
const jwt = (t) => {
  const b = t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  return JSON.parse(
    decodeURIComponent(
      atob(b)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    ),
  );
};
function enter(u, save) {
  document.body.dataset.auth = "in";
  $("#nm").textContent = u.name;
  $("#me").title = u.email || "";
  const av = $("#av");
  av.hidden = !u.picture;
  if (u.picture) av.src = u.picture;
  $("#hi").textContent = "Hi " + u.name + ", the booth is open";
  preview(); // signed in: turn the camera on so they can pick a filter
  if (save)
    try {
      localStorage.setItem(KEY, JSON.stringify(u));
    } catch (e) {}
}
function leave() {
  try {
    localStorage.removeItem(KEY);
  } catch (e) {}
  try {
    google.accounts.id.disableAutoSelect();
  } catch (e) {}
  stopCam(); // signed out: camera off
  clearUploads();
  document.body.dataset.view = "booth";
  markView("booth");
  ph.innerHTML = IDLE;
  reset();
  $("#go").disabled = false;
  lockOrient(false);
  S("idle");
  document.body.dataset.auth = "out";
}
function initAuth() {
  if (needsId || !window.google) return;
  google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    auto_select: false,
    callback: (r) => {
      try {
        const p = jwt(r.credential);
        enter(
          { name: p.given_name || p.name || "friend", email: p.email, picture: p.picture },
          true,
        );
      } catch (e) {
        $("#gnote").textContent = "Sign-in failed. Please try again.";
      }
    },
  });
  google.accounts.id.renderButton($("#gbtn"), {
    theme: "filled_black",
    size: "large",
    shape: "pill",
    text: "continue_with",
    logo_alignment: "left",
    width: 280,
  });
}
if (needsId) {
  $("#gnote").innerHTML =
    'Developer setup: paste your Google client ID at the top of script.js to turn on Google sign-in.<br><button id="skip" class="ghost sm" type="button">Continue without signing in</button>';
  $("#skip").onclick = () => enter({ name: "Guest" });
} else
  setTimeout(() => {
    if (!window.google)
      $("#gnote").textContent = "Couldn't reach Google. Check your internet connection and reload.";
  }, 6000);
$("#signout").onclick = leave;
try {
  const u = JSON.parse(localStorage.getItem(KEY));
  if (u && u.name) enter(u);
} catch (e) {}

/* ---------- Feedback: sent to your Gmail by the free service formsubmit.co ---------- */
// The first message only triggers an "Activate" email. Click it once, then messages arrive.
// After activating, you can replace the address with the random code FormSubmit gives you, to hide it.
const FEEDBACK_TO = "velascovincent71@gmail.com";
const fbBox = $("#fbbox"),
  fbForm = $("#fbform"),
  fbNote = $("#fbnote");
$("#fbopen").onclick = () => {
  fbNote.textContent = "";
  fbBox.showModal();
};
$("#fbclose").onclick = () => fbBox.close();
fbForm.onsubmit = async (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(fbForm));
  if (!d.message.trim()) {
    fbNote.textContent = "Write a little message first 🥺";
    return;
  }
  if (!d.email) delete d.email;
  d.name = (document.body.dataset.auth === "in" && $("#nm").textContent) || "Guest";
  d._subject = "Tinsel photobooth feedback: " + d.rating;
  $("#fbsend").disabled = true;
  fbNote.textContent = "Sending…";
  try {
    const res = await fetch("https://formsubmit.co/ajax/" + FEEDBACK_TO, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(d),
    });
    const out = await res.json();
    if (!res.ok || String(out.success) !== "true") throw new Error(out.message || "not sent");
    fbForm.reset();
    fbNote.textContent = "Sent! Thank you 💖";
  } catch (err) {
    // the typed message stays in the box, so they can try again
    console.warn("Feedback not sent:", err.message);
    fbNote.textContent = "Oh no, it didn't send. Please try again later.";
  }
  $("#fbsend").disabled = false;
};