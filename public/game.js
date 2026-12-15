'use strict';
// SpaceCap: Space Capital, a trading game. A web port of TryonOS's spacecap.c.
// Grandma left you her old freighter, the Second Wind, and her debt to the Corvane Trust.
// Haul cargo between 22 stations, pay off the Trust, earn a Core license, buy Docking Ring 7.
//
//   docked:  arrows/Enter (or a choice's number)   q / Esc back   m sound
//   flying:  left/right turn   up thrust   down brake   Space fire   x missile
//            j jump away   p pause

// ================================================================ the sector
const NG = 8, NS = 22, NEV = 10;
const RING7 = 0, KESSA = 1, DORN = 2, HALO = 3, CORVANE = 4, VELA = 5, BRINK = 6, BLACKMOOR = 7, FROSTHOLM = 8,
      TESSEL = 9, VERDANT = 10, CINDER = 11, POLARIS = 12, AURUM = 13, SPINDLE = 14, MERCY = 15, DEEPWELL = 16,
      LANTERN = 17, RUSTBELT = 18, NADIR = 19, SOLACE = 20, KESTREL = 21;
const WATER = 0, RATIONS = 1, PARTS = 2, MEDKITS = 3, ORE = 4, ANTIMATTER = 5, RELICS = 6, AICORES = 7;

const goods = [
  { name: "Ice Water", base: 18, life: 0, illegal: 0 },      { name: "Ration Packs", base: 44, life: 14, illegal: 0 },
  { name: "Machine Parts", base: 130, life: 0, illegal: 0 }, { name: "Medical Kits", base: 320, life: 0, illegal: 0 },
  { name: "Rare Ore", base: 700, life: 0, illegal: 0 },      { name: "Antimatter", base: 1500, life: 10, illegal: 0 },
  { name: "Alien Relics", base: 2600, life: 0, illegal: 1 }, { name: "AI Cores", base: 4200, life: 0, illegal: 1 },
];

// mod: each good's price there, in percent of its base (0: not traded there). core: needs the
// Core license. yard: which shipyard (0 none). lawless: no patrols, contraband sells without heat.
function St(name, kind, x, y, core, yard, lawless, fuel, color, mod) { return { name, kind, x, y, core, yard, lawless, fuel, color, mod }; }
const st_ = [
  St("Ring 7",        "trade hub",            .47, .50, 0, 1, 0, 40, 0x60a0ff, [100, 100, 95, 105, 100, 100, 0, 0]),
  St("Kessa",         "farm world",           .24, .62, 0, 0, 0, 38, 0x50d060, [70, 50, 140, 150, 110, 120, 0, 0]),
  St("Dorn Mine",     "mining colony",        .22, .22, 0, 0, 0, 30, 0xc08040, [170, 160, 170, 120, 45, 110, 0, 0]),
  St("Halo Lab",      "research outpost",     .47, .10, 0, 0, 0, 45, 0x40e0e0, [130, 120, 110, 60, 130, 80, 165, 150]),
  St("Corvane Prime", "the Trust's capital",  .74, .22, 1, 0, 0, 42, 0xf0d040, [110, 120, 60, 90, 150, 140, 0, 0]),
  St("Vela Yards",    "shipyards",            .78, .58, 1, 2, 0, 36, 0xe0e0e0, [120, 110, 150, 110, 140, 55, 0, 0]),
  St("Brink",         "frontier depot",       .56, .86, 0, 0, 0, 55, 0xff8060, [150, 140, 130, 140, 90, 130, 120, 130]),
  St("Blackmoor",     "pirate haven",         .06, .94, 0, 3, 1, 60, 0xb060ff, [140, 150, 140, 170, 120, 160, 55, 60]),
  St("Frostholm",     "ice moon",             .03, .08, 0, 0, 0, 34, 0xa0e0ff, [35, 140, 150, 140, 120, 130, 0, 0]),
  St("Tessel Rock",   "asteroid miners",      .06, .44, 0, 0, 0, 44, 0x908070, [160, 170, 150, 130, 55, 120, 0, 0]),
  St("Verdant",       "garden station",       .30, .40, 0, 0, 0, 40, 0x80ff80, [80, 60, 140, 120, 130, 130, 0, 0]),
  St("Cinder",        "antimatter refinery",  .28, .82, 0, 0, 0, 32, 0xff6030, [150, 130, 110, 140, 80, 50, 0, 0]),
  St("Polaris",       "deep-sky observatory", .70, .00, 0, 0, 0, 46, 0xc0c0ff, [140, 130, 120, 110, 140, 100, 0, 165]),
  St("Aurum",         "banking station",      .96, .04, 1, 0, 0, 48, 0xffd700, [140, 150, 80, 100, 170, 160, 0, 0]),
  St("Spindle",       "factory ring",         .62, .36, 0, 1, 0, 38, 0xa0a0b0, [120, 110, 50, 130, 160, 120, 0, 0]),
  St("Mercy",         "hospital station",     .94, .36, 0, 0, 0, 42, 0xff9090, [110, 100, 120, 185, 100, 130, 0, 0]),
  St("Deepwell",      "gas giant fuel depot", .96, .80, 0, 0, 0, 20, 0x60c0a0, [120, 140, 140, 130, 120, 60, 0, 0]),
  St("Lantern",       "waystation",           .38, .72, 0, 0, 0, 36, 0xffe080, [100, 105, 110, 110, 110, 105, 0, 0]),
  St("Rustbelt",      "scrapyard",            .76, .94, 0, 3, 1, 50, 0xc07040, [130, 140, 45, 150, 120, 140, 90, 100]),
  St("Nadir",         "deep-space outpost",   .97, .58, 0, 0, 0, 52, 0x8080c0, [150, 150, 140, 150, 130, 140, 170, 140]),
  St("Solace",        "retirement colony",    .64, .70, 0, 0, 0, 40, 0xf0a0d0, [110, 140, 130, 160, 110, 120, 0, 0]),
  St("Kestrel Post",  "border fort",          .04, .70, 0, 0, 0, 44, 0x80a060, [110, 150, 160, 130, 110, 120, 0, 0]),
];
const lanes = [
  [RING7, KESSA, 2, 1], [RING7, HALO, 2, 1], [RING7, BRINK, 2, 2],
  [RING7, VELA, 3, 1], [RING7, VERDANT, 1, 1], [RING7, SPINDLE, 1, 1], [RING7, LANTERN, 1, 1],
  [RING7, SOLACE, 2, 1],
  [KESSA, VERDANT, 1, 1], [KESSA, KESTREL, 1, 2], [KESSA, CINDER, 2, 2], [KESSA, LANTERN, 1, 1],
  [KESSA, TESSEL, 2, 2],
  [DORN, FROSTHOLM, 2, 2], [DORN, VERDANT, 2, 1], [DORN, HALO, 2, 2], [DORN, TESSEL, 2, 2],
  [HALO, POLARIS, 2, 1], [HALO, CORVANE, 2, 1], [HALO, SPINDLE, 2, 1],
  [CORVANE, AURUM, 1, 1], [CORVANE, POLARIS, 1, 1], [CORVANE, SPINDLE, 1, 1], [CORVANE, MERCY, 2, 1],
  [CORVANE, VELA, 2, 1],
  [VELA, MERCY, 2, 1], [VELA, NADIR, 1, 2], [VELA, SOLACE, 1, 1], [VELA, DEEPWELL, 2, 2],
  [BRINK, LANTERN, 1, 2], [BRINK, SOLACE, 1, 2], [BRINK, CINDER, 2, 2], [BRINK, RUSTBELT, 2, 3],
  [BRINK, BLACKMOOR, 3, 3],
  [BLACKMOOR, KESTREL, 2, 3], [BLACKMOOR, CINDER, 2, 3],
  [FROSTHOLM, TESSEL, 2, 2], [TESSEL, KESTREL, 2, 2], [AURUM, MERCY, 2, 1], [MERCY, NADIR, 2, 2],
  [DEEPWELL, NADIR, 2, 2], [DEEPWELL, RUSTBELT, 2, 3], [RUSTBELT, SOLACE, 2, 2],
].map(([a, b, days, danger]) => ({ a, b, days, danger }));
const NL = lanes.length;
const classes = [
  { name: "Hauler", bays: 20, hull: 100, speed: 100, price: 20000 },
  { name: "Freighter", bays: 50, hull: 170, speed: 85, price: 45000 },
  { name: "Blockade Runner", bays: 35, hull: 130, speed: 130, price: 70000 },
];

// ================================================================ a run (saved as it is)
const SAVE_VERSION = 4;
let g = null;

let W, H, S, sc, LH, DPR;                   // the picture; text scale and line height
const dist = [];                             // the fewest days between stations

const LENGTH_NAME = ["Short (30 days)", "Standard (60 days)", "Long (90 days)"];
const DIFF_NAME = ["Easy", "Normal", "Hard"];
const LENGTH_DAYS = [30, 60, 90];

const trunc = Math.trunc;
function rnd(n) { return Math.floor(Math.random() * n); }

// ---------------------------------------------------------------- sounds
const S_BUY   = [880, 40, 1320, 60];
const S_SELL  = [1047, 50, 1319, 50, 1568, 90];
const S_NO    = [200, 120, 150, 160];
const S_ALARM = [900, 120, 600, 120, 900, 120, 600, 120];
const S_GOAL  = [523, 120, 659, 120, 784, 120, 1047, 160, 784, 100, 1047, 300];
const S_JUMP  = [300, 30, 450, 30, 650, 30, 900, 30, 1300, 60];
const S_DOCK  = [660, 80, 880, 120];

let actx = null, master = null, muted = false, tuneNodes = [];
function audio() {
  try {
    if (!actx) {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      master = actx.createGain(); master.gain.value = 0.5; master.connect(actx.destination);
    }
    if (actx.state === 'suspended') actx.resume();
  } catch (e) { actx = null; }
  return actx;
}
function tone(freq, t0, dur, vol) {
  const o = actx.createOscillator(), gn = actx.createGain();
  o.type = 'square';
  o.frequency.setValueAtTime(freq, t0);
  gn.gain.setValueAtTime(0, t0);
  gn.gain.linearRampToValueAtTime(vol, t0 + 0.005);
  gn.gain.setValueAtTime(vol, t0 + Math.max(0.006, dur - 0.012));
  gn.gain.linearRampToValueAtTime(0, t0 + dur);
  o.connect(gn).connect(master);
  o.start(t0); o.stop(t0 + dur + 0.02);
  return o;
}
function sound_stop() { for (const o of tuneNodes) { try { o.stop(); } catch (e) {} } tuneNodes = []; }
function sound_play(tune) {
  if (muted || !audio()) return;
  sound_stop();
  let t = actx.currentTime + 0.01;
  for (let i = 0; i < tune.length; i += 2) {
    const d = tune[i + 1] / 1000;
    if (tune[i]) tuneNodes.push(tone(tune[i], t, d, 0.07));
    t += d;
  }
}
function sound_slide(from, to, ms) {
  if (muted || !audio()) return;
  const t = actx.currentTime, d = ms / 1000;
  const o = actx.createOscillator(), gn = actx.createGain();
  o.type = 'square';
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + d);
  gn.gain.setValueAtTime(0.04, t);
  gn.gain.linearRampToValueAtTime(0, t + d);
  o.connect(gn).connect(master);
  o.start(t); o.stop(t + d + 0.02);
}
let noiseBuf = null;
function sound_noise(lo, hi, ms) {
  if (muted || !audio()) return;
  if (!noiseBuf) {
    noiseBuf = actx.createBuffer(1, actx.sampleRate, actx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = actx.currentTime, d = ms / 1000;
  const src = actx.createBufferSource(), f = actx.createBiquadFilter(), gn = actx.createGain();
  src.buffer = noiseBuf; src.loop = true;
  f.type = 'lowpass'; f.frequency.value = hi * 4;
  gn.gain.setValueAtTime(0.35, t);
  gn.gain.exponentialRampToValueAtTime(0.001, t + d);
  src.connect(f).connect(gn).connect(master);
  src.start(t); src.stop(t + d + 0.02);
}
function is_mute(k) {
  if (k !== 'm') return false;
  muted = !muted;
  sound_stop();
  return true;
}

// ================================================================ keys
// Keys come as strings: a lowercase letter or digit, ' ', '\r', 'Esc', 'Up', 'Down', 'Left',
// 'Right', 'Home', 'End', 'Del'. 'Redraw' comes after the window changes size.
let kq = [], waiter = null;
const held = new Set();
// A fire press is kept until it fires. A quick tap can go down and up between two frames and
// never show as held; TryonOS counts every press as held for 180 ms, so taps always fire there.
let fire_tap = false;
function norm(e) {
  switch (e.key) {
    case 'Enter': return '\r';
    case 'Escape': return 'Esc';
    case 'ArrowUp': return 'Up';
    case 'ArrowDown': return 'Down';
    case 'ArrowLeft': return 'Left';
    case 'ArrowRight': return 'Right';
    case 'Home': return 'Home';
    case 'End': return 'End';
    case 'Delete': case 'Backspace': return 'Del';
  }
  if (e.key && e.key.length === 1) return e.key.toLowerCase();
  return null;
}
function push_key(k) {
  if (waiter) { const w = waiter; waiter = null; w(k); }
  else if (kq.length < 32) kq.push(k);
}
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = norm(e);
  if (!k) return;
  e.preventDefault();
  audio();
  held.add(k);
  if ((k === ' ' || k === 'k') && !e.repeat) fire_tap = true;
  push_key(k);
});
addEventListener('keyup', e => { const k = norm(e); if (k) held.delete(k); });
addEventListener('blur', () => held.clear());
const key_held = k => held.has(k);

// ---------------------------------------------------------------- touch controls
// On a touch screen, index.html's #pad shows a D-pad with OK and BACK in menus, and a stick
// with fire buttons in fights. Buttons feed the same key queue and held set as the keyboard.
const pad = document.getElementById('pad');
const stick = { on: false, x: 0, y: 0, mag: 0 };   // fight stick: direction you want to fly
let touch_mode_ = '', touch_ctx_ = '';
function touch_show(on) { document.body.classList.toggle('touch', on); }
if (matchMedia('(pointer: coarse)').matches) touch_show(true);
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') touch_show(true); }, true);
addEventListener('keydown', e => { if (e.isTrusted && !/^(Shift|Meta|Control|Alt)$/.test(e.key)) touch_show(false); }, true);
// Which set of controls: 'menu' or 'fight'. Cheap to call every frame.
function touch_mode(m) {
  if (m === touch_mode_) return;
  touch_mode_ = m;
  document.body.dataset.mode = m;
  for (const b of pad.querySelectorAll('[data-hold]')) { held.delete(b.dataset.hold); b.classList.remove('on'); }
  stick_end();
}
// Extra letter buttons for the screen showing now, as [key, label] pairs. backdrop() clears them.
function touch_keys(list) {
  const id = list.map(p => p.join('=')).join('|');
  if (id === touch_ctx_) return;
  touch_ctx_ = id;
  const box = document.getElementById('padCtx');
  box.replaceChildren(...list.map(([k, label]) => {
    const b = document.createElement('button');
    b.className = 'pb wide'; b.dataset.key = k; b.textContent = label;
    return b;
  }));
}
let rep_timer = 0;
function rep_stop() { clearTimeout(rep_timer); rep_timer = 0; }
pad.addEventListener('pointerdown', e => {
  const b = e.target.closest('.pb');
  if (!b) return;
  e.preventDefault();
  audio();
  try { b.setPointerCapture(e.pointerId); } catch (err) {}
  b.classList.add('on');
  if (b.dataset.hold) { held.add(b.dataset.hold); if (b.dataset.hold === ' ') fire_tap = true; return; }
  const k = b.dataset.key;
  push_key(k);
  rep_stop();
  if (/^(Up|Down|Left|Right)$/.test(k)) {        // arrows repeat while held
    const again = () => { push_key(k); rep_timer = setTimeout(again, 90); };
    rep_timer = setTimeout(again, 380);
  }
});
function pad_up(e) {
  const b = e.target.closest && e.target.closest('.pb');
  if (!b) return;
  b.classList.remove('on');
  if (b.dataset.hold) held.delete(b.dataset.hold);
  rep_stop();
}
pad.addEventListener('pointerup', pad_up);
pad.addEventListener('pointercancel', pad_up);
pad.addEventListener('contextmenu', e => e.preventDefault());

const stick_el = document.getElementById('stick'), knob = document.getElementById('knob');
let stick_id = null;
function stick_move(e) {
  const r = stick_el.getBoundingClientRect(), rad = r.width / 2;
  let dx = (e.clientX - r.left - rad) / rad, dy = (e.clientY - r.top - rad) / rad;
  const m = Math.hypot(dx, dy);
  if (m > 1) { dx /= m; dy /= m; }
  stick.on = true; stick.x = dx; stick.y = dy; stick.mag = Math.min(1, m);
  knob.style.setProperty('transform', `translate(${(dx * rad * 0.62).toFixed(1)}px, ${(dy * rad * 0.62).toFixed(1)}px)`);
}
function stick_end() {
  stick_id = null; stick.on = false; stick.mag = 0;
  knob.style.removeProperty('transform');
}
stick_el.addEventListener('pointerdown', e => {
  e.preventDefault(); audio();
  stick_id = e.pointerId;
  try { stick_el.setPointerCapture(e.pointerId); } catch (err) {}
  stick_move(e);
});
stick_el.addEventListener('pointermove', e => { if (e.pointerId === stick_id) stick_move(e); });
stick_el.addEventListener('pointerup', e => { if (e.pointerId === stick_id) stick_end(); });
stick_el.addEventListener('pointercancel', e => { if (e.pointerId === stick_id) stick_end(); });
function pollkey() { return kq.length ? kq.shift() : -1; }
function wait_key() { return kq.length ? Promise.resolve(kq.shift()) : new Promise(r => { waiter = r; }); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const raf = () => new Promise(r => requestAnimationFrame(r));
// Steady speed: wait_frame(30) returns 30 ms after it last returned.
let next_frame_ = 0;
function wait_frame(ms) {
  const now = performance.now();
  if (!next_frame_ || next_frame_ + 200 < now) next_frame_ = now;
  next_frame_ += ms;
  return sleep(Math.max(0, next_frame_ - performance.now()));
}

// ================================================================ drawing
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const colcache = new Map();
function col(c) {
  let s = colcache.get(c);
  if (!s) { s = '#' + (c >>> 0 & 0xffffff).toString(16).padStart(6, '0'); colcache.set(c, s); }
  return s;
}
function rect(x, y, w, h, c) { ctx.fillStyle = col(c); ctx.fillRect(x, y, w, h); }
function circle(x, y, r, c) { if (r <= 0) return; ctx.fillStyle = col(c); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); }
function line(x1, y1, x2, y2, c, w) {
  ctx.strokeStyle = col(c); ctx.lineWidth = w || Math.max(1, S * 0.9); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function poly(xs, ys, c) {
  ctx.fillStyle = col(c); ctx.beginPath(); ctx.moveTo(xs[0], ys[0]);
  for (let i = 1; i < xs.length; i++) ctx.lineTo(xs[i], ys[i]);
  ctx.closePath(); ctx.fill();
}
function triangle(x1, y1, x2, y2, x3, y3, c) { poly([x1, x2, x3], [y1, y2, y3], c); }
function star(x, y, r, a, c) {
  const xs = [], ys = [];
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.42 : r, aa = a + i * Math.PI / 5;
    xs.push(x + Math.cos(aa) * rr); ys.push(y + Math.sin(aa) * rr);
  }
  poly(xs, ys, c);
}
function font(scale) { return `600 ${(scale * 9.6).toFixed(1)}px ui-monospace, "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace`; }
function text(x, y, scale, c, s) {
  ctx.font = font(scale); ctx.textBaseline = 'alphabetic';
  const o = Math.max(1, scale * 0.5), by = y + scale * 7.4;
  ctx.fillStyle = '#000'; ctx.fillText(s, x + o, by + o);
  ctx.fillStyle = col(c); ctx.fillText(s, x, by);
}
function text_width(s, scale) { ctx.font = font(scale); return ctx.measureText(s).width; }
function text_center(cx, y, scale, c, s) { text(cx - text_width(s, scale) / 2, y, scale, c, s); }
const T = (x, y, c, s) => text(x, y, sc, c, s);
const TC = (cx, y, c, s) => text_center(cx, y, sc, c, s);
const TR = (right, y, c, s) => T(right - text_width(s, sc), y, c, s);
const CW = () => 6 * sc;

function num(v) { v = trunc(v); return (v < 0 ? '-' : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function money(v) { return '$' + num(v); }

// Writes s in lines of at most `chars` characters (breaking at spaces and at \n) from (x, y);
// returns the y under the last line. With draw false it only measures.
function wrap(x, y, chars, c, s, draw) {
  let i = 0;
  while (i < s.length) {
    let n = 0, cut = -1;
    while (i + n < s.length && s[i + n] !== '\n' && n < chars) { if (s[i + n] === ' ') cut = n; n++; }
    if (i + n < s.length && s[i + n] !== '\n' && cut > 0) n = cut;
    if (draw) T(x, y, c, s.substr(i, n));
    y += LH;
    i += n;
    if (s[i] === '\n') { i++; if (s[i] === '\n') { y += LH / 2; i++; } }
    while (s[i] === ' ') i++;
  }
  return y;
}

// ---------------------------------------------------------------- sparks
const MAXSPARK = 800, sparks = [];
const BRIGHT = [0xff4040, 0xffa020, 0xffff40, 0x40ff60, 0x40e0ff, 0x6080ff, 0xff60ff, 0xffffff];
function sparks_add(x, y, n, speed, c) {
  for (; n > 0 && sparks.length < MAXSPARK; n--) {
    const a = Math.random() * 6.2832, v = (0.25 + Math.random() * 0.75) * speed;
    sparks.push({ x, y, vx: v * Math.cos(a), vy: v * Math.sin(a), life: 40 + rnd(40), c: c || BRIGHT[rnd(8)] });
  }
}
function sparks_step(gravity) {
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    if (--p.life <= 0) { sparks.splice(i, 1); continue; }
    p.x += p.vx; p.y += p.vy; p.vy += gravity; p.vx *= 0.98;
  }
}
function sparks_draw(size) {
  for (const p of sparks) {
    const r = p.life > 20 ? size : size * 2 / 3 + 1;
    rect(p.x - r / 2, p.y - r / 2, r, r, p.c);
  }
}
function sparks_clear() { sparks.length = 0; }

// ================================================================ the backdrop
const NSTAR = 260;
let stars = [];
let frame_no = 0;
function stars_make() {
  stars = [];
  for (let i = 0; i < NSTAR; i++) stars.push({ x: rnd(W), y: rnd(H), b: 60 + rnd(196) });
}
function backdrop(mode) {
  touch_mode(mode || 'menu'); touch_keys([]);
  rect(0, 0, W, H, 0x05060c);
  const z = Math.max(1, S * 0.9);
  for (let i = 0; i < NSTAR; i++) {
    let b = stars[i].b;
    if (i % 7 === trunc(frame_no / 6) % 7) b = trunc(b * 3 / 4);       // a little twinkle
    rect(stars[i].x, stars[i].y, z, z, b << 16 | b << 8 | Math.min(255, b + 30));
  }
}
function panel(x, y, w, h, edge) {
  rect(x, y, w, h, 0x0c1424);
  rect(x, y, w, 2, edge); rect(x, y + h - 2, w, 2, edge);
  rect(x, y, 2, h, edge); rect(x + w - 2, y, 2, h, edge);
}
function bar(x, y, w, h, v, max, c) {
  rect(x, y, w, h, 0x202838);
  if (max > 0 && v > 0) rect(x, y, w * Math.min(v, max) / max, h, c);
}

function resize() {
  const dpr = window.devicePixelRatio || 1, box = cv.parentElement,
    w = Math.max(320, box.clientWidth), h = Math.max(300, box.clientHeight);
  if (dpr === DPR && w === W && h === H) return false;
  DPR = dpr; W = w; H = h;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  S = H / 600;
  sc = Math.max(1, Math.min(H / 300, W / 660));
  LH = 10 * sc;
  stars_make();
  return true;
}
addEventListener('resize', () => { if (resize()) push_key('Redraw'); });
new ResizeObserver(() => { if (resize()) push_key('Redraw'); }).observe(cv.parentElement);
cv.addEventListener('pointerdown', () => { cv.focus(); audio(); });

// ================================================================ saving (in this browser)
const store = (() => {
  try { localStorage.setItem('spacecap-t', '1'); localStorage.removeItem('spacecap-t'); return localStorage; }
  catch (e) { const mem = {}; return { getItem: k => k in mem ? mem[k] : null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } }; }
})();

// ================================================================ the ship and market numbers
const max_bays = () => classes[g.ship].bays + 10 * g.bays_up;
const max_fuel = () => 8 + 4 * g.tank_up;
const max_hull = () => classes[g.ship].hull + 25 * g.armor_up;
const crates = () => (g.job[0].active ? g.job[0].crates : 0) + (g.job[1].active ? g.job[1].crates : 0);
const held_n = () => g.cargo.reduce((a, b) => a + b, 0);
const free_bays = () => max_bays() - held_n() - crates();
const contraband = () => g.cargo[RELICS] + g.cargo[AICORES];
const core_ok = s => !st_[s].core || g.goal >= 2;
const docks_closed = s => st_[s].core && g.heat >= 60;
const patrolled = s => !st_[s].lawless;

function event_pct(s, gd) {
  let p = 100;
  for (const e of g.ev)
    if (e.pct && !e.fake && e.st === s && e.good === gd && g.day >= e.start && g.day <= e.end) p = trunc(p * e.pct / 100);
  return p;
}
function price(s, gd) {
  const m = st_[s].mod[gd];
  if (!m) return 0;
  const p = goods[gd].base * m / 100 * g.drift[s][gd] * event_pct(s, gd) / 100;
  return p < 1 ? 1 : trunc(p);
}
const fuel_price = s => trunc(st_[s].fuel * (g.diff + 3) / 4);
function cargo_value() { let v = 0; for (let i = 0; i < NG; i++) v += g.cargo[i] * goods[i].base; return v; }
function ship_value() {
  return trunc(classes[g.ship].price / 2) + 1500 * (g.bays_up + g.tank_up + g.armor_up) + 3000 * (g.shield + g.engine)
       + (g.gun === 1 ? 3500 : g.gun === 2 ? 9000 : 0) + (g.hidden ? 4500 : 0);
}
const net_worth = () => g.credits + cargo_value() + ship_value() - g.debt;
function flee_chance(danger) {
  const c = 35 + 12 * g.engine + (g.ship === 2 ? 15 : 0) - 8 * danger;
  return c < 10 ? 10 : c > 85 ? 85 : c;
}

// ================================================================ dialogs
// A box with a title, some text and choices; up/down and Enter, or the choice's number.
// Returns the choice. Esc picks `esc` (or nothing, if esc < 0).
async function dialog(title, tc, body, opt, esc) {
  const n = opt.length;
  let sel = 0;
  for (;;) {
    const bw = trunc(W * 3 / 4);
    const chars = Math.min(150, trunc((bw - 4 * CW()) / CW()));
    const texth = wrap(0, 0, chars, 0, body, false);
    const bh = texth + (n + 4) * LH + LH / 2, bx = (W - bw) / 2, by = (H - bh) / 2;
    frame_no++;
    backdrop();
    panel(bx, by, bw, bh, tc);
    TC(W / 2, by + LH / 2, tc, title);
    let y = wrap(bx + 2 * CW(), by + 2 * LH, chars, 0xd8dce8, body, true) + LH / 2;
    for (let i = 0; i < n; i++, y += LH) {
      const t = n > 1 ? `${i + 1}. ${opt[i]}` : opt[i];
      if (i === sel) rect(bx + CW(), y - sc * 2, bw - 2 * CW(), LH - sc, 0x24406c);
      T(bx + 2 * CW(), y, i === sel ? 0xffffff : 0xa8b0c4, t);
    }
    const k = await wait_key();
    if (k === 'Up') sel = (sel + n - 1) % n;
    else if (k === 'Down') sel = (sel + 1) % n;
    else if (k === '\r' || (k === ' ' && n === 1)) return sel;
    else if (k.length === 1 && k >= '1' && k <= '9' && +k <= n) return +k - 1;
    else if (is_mute(k)) {}
    else if ((k === 'Esc' || k === 'q') && (esc >= 0 || n === 1)) return esc >= 0 ? esc : 0;
  }
}
const say_box = (title, tc, body) => dialog(title, tc, body, ["OK"], 0);

// How many, from 0 to max: left/right by step, up/down by 10 steps, Home/End. Returns -1 if cancelled.
async function how_many(what, start, max, step, unit_price) {
  let v = start;
  for (;;) {
    frame_no++;
    backdrop();
    const bw = trunc(W * 2 / 3), bh = 8 * LH, bx = (W - bw) / 2, by = (H - bh) / 2;
    panel(bx, by, bw, bh, 0x60a0ff);
    TC(W / 2, by + LH, 0xffe080, what);
    text_center(W / 2, by + 3 * LH, sc * 2, 0xffffff, `<  ${num(v)}  >`);
    if (unit_price) TC(W / 2, by + 5 * LH, 0xa8c8ff, `${money(v * unit_price)} in all`);
    TC(W / 2, by + 6 * LH + LH / 2, 0x8890a8, `most ${num(max)}.  left/right ${num(step)}, up/down ${num(step * 10)}, Enter OK, Esc cancel`);
    const k = await wait_key();
    if (k === 'Left') v -= step;
    else if (k === 'Right') v += step;
    else if (k === 'Down') v -= step * 10;
    else if (k === 'Up') v += step * 10;
    else if (k === 'Home') v = 0;
    else if (k === 'End') v = max;
    else if (k === '\r' || k === ' ') return v;
    else if (k === 'Esc' || k === 'q') return -1;
    else is_mute(k);
    if (v < 0) v = 0;
    if (v > max) v = max;
  }
}

// ================================================================ a day passes
let logbuf = '';                              // what happened on the way, shown when you dock
function log_add(s) {
  if (logbuf.length + s.length + 2 >= 1400) return;
  if (logbuf) logbuf += '\n';
  logbuf += s;
}
function new_event() {
  let slot = -1;
  for (let i = 0; i < NEV; i++) if (!g.ev[i].pct) { slot = i; break; }
  if (slot < 0) return;
  const s = rnd(NS), gd = rnd(NG);
  if (!st_[s].mod[gd]) return;
  const e = g.ev[slot];
  e.st = s; e.good = gd;
  e.start = g.day + 1 + rnd(4);
  e.end = e.start + 2 + rnd(4);
  e.pct = rnd(3) ? 220 + rnd(260) : 30 + rnd(20);
  e.fake = rnd(100) < 22 ? 1 : 0;
}
function day_passes() {
  g.day++;
  if (g.debt > 0) { const rate = [5, 9, 14]; g.debt += trunc(g.debt * rate[g.diff] / 1000) + 1; }
  if (g.heat > 0) g.heat -= 2;
  if (g.heat < 0) g.heat = 0;
  for (let i = 0; i < NG; i++) {
    if (!goods[i].life || !g.cargo[i]) continue;
    if (++g.age[i] > goods[i].life) {
      const lost = trunc((g.cargo[i] + 1) / 2);
      g.cargo[i] -= lost;
      g.age[i] = goods[i].life - 3;
      log_add(i === RATIONS ? `${lost} ration packs spoiled in the hold.` : `${lost} antimatter cells lost containment and were vented.`);
    }
  }
  for (let s = 0; s < NS; s++)
    for (let i = 0; i < NG; i++) {
      let d = g.drift[s][i];
      d += (1 - d) * 0.12 + (rnd(161) - 80) / 1000;
      g.drift[s][i] = d < 0.55 ? 0.55 : d > 1.6 ? 1.6 : d;
    }
  for (const e of g.ev) if (e.pct && e.end < g.day) e.pct = 0;
  if (rnd(100) < 45) new_event();
  for (let j = 0; j < 2; j++)
    if (g.job[j].active && g.day > g.job[j].due) {
      g.job[j].active = 0;
      if (g.rep > 0) g.rep--;
      log_add(`Contract failed: the crates for ${st_[g.job[j].dest].name} are overdue. The client took them back.`);
    }
}

// ================================================================ the endings
const NBEST = 8;
let best = [];
function best_load() {
  best = [];
  try { const b = JSON.parse(store.getItem('spacecap-best') || '[]'); if (Array.isArray(b)) best = b.slice(0, NBEST); } catch (e) {}
}
function best_add(score, title) {
  best_load();
  let at = best.length < NBEST ? best.length : NBEST;
  for (let i = 0; i < best.length; i++) if (score > best[i].score) { at = i; break; }
  if (at >= NBEST) return -1;
  best.splice(at, 0, { score, title, length: g.length, diff: g.diff });
  best.length = Math.min(best.length, NBEST);
  store.setItem('spacecap-best', JSON.stringify(best));
  return at;
}
// ---------------------------------------------------------------- save slots
const NSLOT = 10;
let slot = 1;                                // the run's slot, 1..10
const slot_key = n => 'spacecap-' + n;
function save_game() { if (!g.ended) store.setItem(slot_key(slot), JSON.stringify(g)); }
function forget_slot(n) { store.removeItem(slot_key(n)); }
// Reads slot n; null if it's empty (or from an older version, or a finished run).
function read_slot(n) {
  try {
    const t = JSON.parse(store.getItem(slot_key(n)));
    return t && t.version === SAVE_VERSION && !t.ended ? t : null;
  } catch (e) { return null; }
}

const END_TIME = 0, END_RING = 1, END_DESTROYED = 2, END_REPO = 3, END_STRANDED = 4, END_RETIRED = 5;
async function ending(how) {
  let body, title = "Free Trader", tc = 0x60e080;
  let worth = net_worth() + (how === END_RING ? g.ring_price : 0);
  if (how === END_DESTROYED) {
    title = "Lost in the Void"; tc = 0xff5040;
    body = "The Second Wind breaks apart in a bloom of fire. Somewhere out in the dark, Captain Vex will tell the story his way.";
    worth = trunc(worth / 4);
  } else if (how === END_REPO) {
    title = "Grounded"; tc = 0xff8040;
    body = `Day ${g.day}. The Trust's tugs lock onto the Second Wind and tow her away to Corvane Prime. Grandma's ship is gone, and so is your chance at Ring 7.`;
    worth = trunc(worth / 3);
  } else if (how === END_STRANDED) {
    title = "Adrift"; tc = 0xff8040;
    body = "No fuel, no credits, no cargo to sell. You sell the Second Wind for scrap and a ticket home.";
    worth = trunc(worth / 3);
  } else if (how === END_RING) {
    title = g.vex_beaten ? "Sector Legend" : "Station Owner"; tc = 0xffe060;
    body = `The deed to Docking Ring 7 is yours. On day ${g.day} you stand on the busy concourse where Grandma started out, and every trader who docks here pays you the berth fee now.` +
           (g.vex_beaten ? "\n\nAnd with Captain Vex gone, the lanes are safe again. They'll be telling your story in every station from Kessa to Vela." : "");
  } else {
    if (g.debt > 0) { title = "Still in Debt"; tc = 0xff8040; }
    else if (g.smuggled >= 60) title = "Smuggler King";
    else if (g.kills >= 20) title = "Pirate Hunter";
    else if (g.vex_beaten) title = "Vex Slayer";
    else if (g.delivered >= 6) title = "Honest Trader";
    body = how === END_RETIRED ? `You retire on day ${g.day} and hang up your flight jacket.` :
           `Day ${g.day}. Your time is up. You park the Second Wind at Ring 7 and add up what you made.`;
    if (g.debt > 0) body += " The Trust still holds your debt, and it takes its share first.";
    else if (g.goal < 3) body += " Ring 7 went to someone else this time, but the Second Wind is yours, free and clear.";
  }
  if (worth < 0) worth = 0;
  body += `\n\nNet worth ${money(worth)}.   Contracts ${g.delivered}.   Pirates downed ${g.kills}.`;
  const at = best_add(worth, title);
  if (at >= 0) body += `\nA new best run: number ${at + 1} on the board!`;
  g.ended = 1;
  forget_slot(slot);
  sound_play(how === END_RING ? S_GOAL : S_DOCK);
  await say_box(title, tc, body);
}

// ================================================================ fights
const RAIDER = 0, GUNSHIP = 1, CUTTER = 2, VEX = 3;
const kinds = [
  { hp: 18, speed: 3.4, turn: .08, dmg: 4, cool: 55, range: 380, pref: 180, size: 9, color: 0xff5050, name: "raider" },
  { hp: 60, speed: 2.0, turn: .04, dmg: 5, cool: 70, range: 420, pref: 260, size: 16, color: 0xff9030, name: "gunship" },
  { hp: 32, speed: 3.0, turn: .06, dmg: 6, cool: 55, range: 420, pref: 220, size: 11, color: 0x80c0ff, name: "patrol cutter" },
  { hp: 260, speed: 2.8, turn: .06, dmg: 7, cool: 52, range: 460, pref: 250, size: 24, color: 0xd050ff, name: "Captain Vex" },
];
const MAXE = 10, MAXSHOT = 160;
let me = null, en = [], shots = [];
let shield = 0, shield_max = 0;

const wrapf = (v, max) => v < 0 ? v + max : v >= max ? v - max : v;
function angle_diff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}
function fire(x, y, a, speed, dmg, enemy, homing, spread) {
  if (shots.length >= MAXSHOT) return;
  const aa = a + spread;
  shots.push({ x: x + Math.cos(aa) * 10 * S, y: y + Math.sin(aa) * 10 * S, vx: Math.cos(aa) * speed * S, vy: Math.sin(aa) * speed * S,
               life: homing ? 150 : 70, enemy, homing, dmg });
}
// A ship shape: an arrowhead pointing along a, made of two triangles.
function arrow(x, y, a, r, c, c2) {
  const ca = Math.cos(a), sa = Math.sin(a);
  const PX = (u, v) => x + u * ca * r - v * sa * r, PY = (u, v) => y + u * sa * r + v * ca * r;
  triangle(PX(1, 0), PY(1, 0), PX(-.8, .7), PY(-.8, .7), PX(-.4, 0), PY(-.4, 0), c);
  triangle(PX(1, 0), PY(1, 0), PX(-.4, 0), PY(-.4, 0), PX(-.8, -.7), PY(-.8, -.7), c2);
}
function draw_enemy(e) {
  const k = kinds[e.kind], r = k.size * S;
  if (e.kind === GUNSHIP || e.kind === VEX) {
    const xs = [], ys = [];
    for (let i = 0; i < 6; i++) {
      const a = e.a + i * 1.0472, rr = r * (e.kind === VEX && i % 2 ? 0.7 : 0.85);
      xs.push(e.x + Math.cos(a) * rr); ys.push(e.y + Math.sin(a) * rr);
    }
    poly(xs, ys, e.kind === VEX ? 0x401060 : 0x603010);
    arrow(e.x, e.y, e.a, r, k.color, (k.color >> 1) & 0x7f7f7f);
    if (e.kind === VEX) star(e.x, e.y, r * 0.35, e.a, 0xff3060);
  } else arrow(e.x, e.y, e.a, r, k.color, (k.color >> 1) & 0x7f7f7f);
  bar(e.x - r, e.y - r - 8 * S, r * 2, 3 * S + 1, e.hp, e.maxhp, 0xff6060);
}
function hurt_me(d) {
  if (shield > 0) { const a = Math.min(d, shield); shield -= a; d -= a; }
  me.hp -= d;
  if (d > 0) sound_noise(80, 200, 60);
}
function add_enemy(kind) {
  if (en.length >= MAXE) return;
  const hpm = g.diff === 0 ? 0.8 : g.diff === 2 ? 1.25 : 1, side = rnd(3);
  const e = { kind, alive: 1, vx: 0, vy: 0, burst: 0, called: 0 };
  e.x = side === 0 ? W * 0.85 : W * (0.5 + rnd(40) / 100);
  e.y = side === 1 ? H * 0.12 : side === 2 ? H * 0.88 : H * (0.2 + rnd(60) / 100);
  e.maxhp = trunc(kinds[kind].hp * hpm); e.hp = e.maxhp;
  e.a = Math.PI;
  e.cool = 40 + rnd(40);
  en.push(e);
}

const WON = 0, FLED = 1, LOST = 2, QUIT_FIGHT = 3;
// A real-time fight. who: 0 pirates, 1 a patrol, 2 Vex. Returns WON, FLED, LOST or QUIT_FIGHT.
async function fight(who, danger) {
  en = []; shots = [];
  sparks_clear();
  if (who === 0) {                            // mostly a gunship and one raider; a big pack is rare
    const r = rnd(100), pack = danger >= 2 && r < 4 + 4 * danger;
    if (pack) { add_enemy(GUNSHIP); for (let i = 0; i < 3; i++) add_enemy(RAIDER); }
    else if (r < 80) { add_enemy(GUNSHIP); add_enemy(RAIDER); }
    else if (danger === 1) { add_enemy(RAIDER); add_enemy(RAIDER); }
    else { add_enemy(GUNSHIP); add_enemy(RAIDER); add_enemy(RAIDER); }
  } else if (who === 1) {
    const n = 2 + (g.heat > 50 ? 1 : 0);
    for (let i = 0; i < n; i++) add_enemy(CUTTER);
  } else { add_enemy(VEX); add_enemy(RAIDER); add_enemy(RAIDER); }
  me = { x: W * 0.2, y: H * 0.5, vx: 0, vy: 0, a: 0, alive: 1, cool: 0, hp: g.hull, maxhp: max_hull() };
  shield_max = 25 * g.shield; shield = shield_max;
  const speed = (3.2 + 0.45 * g.engine) * classes[g.ship].speed / 100, turn = 0.07 + 0.01 * g.engine;
  const charge_need = 200 - 30 * g.engine - (g.ship === 2 ? 30 : 0);
  let charge = 0, result = -1, end_timer = 0, kills = 0;
  const gun_cool = [9, 8, 11], gun_dmg = [5, 5, 13], gun_speed = [9, 9, 15];
  sound_play(S_ALARM);
  kq = []; fire_tap = false;

  function step() {
    frame_no++;
    // you
    if (me.alive && result < 0) {
      me.a += ((key_held('Right') || key_held('d')) - (key_held('Left') || key_held('a'))) * turn;
      let push = false;                        // touch stick: turn toward it, thrust when pushed well out
      if (stick.on && stick.mag > 0.25) {
        const d = angle_diff(Math.atan2(stick.y, stick.x), me.a);
        me.a += d > turn ? turn : d < -turn ? -turn : d;
        push = stick.mag > 0.6;
      }
      if (push || key_held('Up') || key_held('w')) {
        me.vx += Math.cos(me.a) * 0.18 * S; me.vy += Math.sin(me.a) * 0.18 * S;
        if (frame_no % 2) sparks_add(me.x - Math.cos(me.a) * 9 * S, me.y - Math.sin(me.a) * 9 * S, 1, 1.2, 0xff9020);
      }
      if (key_held('Down') || key_held('s')) { me.vx *= 0.93; me.vy *= 0.93; }
      if (me.cool > 0) me.cool--;
      if ((key_held(' ') || key_held('k') || fire_tap) && !me.cool) {
        fire_tap = false;
        me.cool = gun_cool[g.gun];
        if (g.gun === 1) { fire(me.x, me.y, me.a, gun_speed[1], gun_dmg[1], 0, 0, .06); fire(me.x, me.y, me.a, gun_speed[1], gun_dmg[1], 0, 0, -.06); }
        else fire(me.x, me.y, me.a, gun_speed[g.gun], gun_dmg[g.gun], 0, 0, 0);
        sound_slide(g.gun === 2 ? 2400 : 1600, g.gun === 2 ? 1200 : 700, 40);
      }
      const sp = Math.hypot(me.vx, me.vy), top = speed * S;
      if (sp > top) { me.vx *= top / sp; me.vy *= top / sp; }
      me.vx *= 0.995; me.vy *= 0.995;
      me.x = wrapf(me.x + me.vx, W); me.y = wrapf(me.y + me.vy, H);
      if (shield < shield_max) shield += 0.025 * g.shield;
      if (charge && ++charge >= charge_need) { result = FLED; end_timer = 30; sound_play(S_JUMP); }
    }
    // them
    let alive = 0;
    for (let i = 0; i < en.length; i++) {
      const e = en[i];
      if (!e.alive) continue;
      alive++;
      const kd = kinds[e.kind];
      let dx = me.x - e.x, dy = me.y - e.y;
      if (dx > W / 2) dx -= W; if (dx < -W / 2) dx += W;
      if (dy > H / 2) dy -= H; if (dy < -H / 2) dy += H;
      const d = Math.hypot(dx, dy), want = Math.atan2(dy, dx);
      let diff = angle_diff(want, e.a);
      if (!me.alive || result >= 0) diff = angle_diff(want + Math.PI, e.a);      // after: they leave
      e.a += diff > kd.turn ? kd.turn : diff < -kd.turn ? -kd.turn : diff;
      const acc = 0.12 * S;
      if (d > kd.pref * S || result >= 0) { e.vx += Math.cos(e.a) * acc; e.vy += Math.sin(e.a) * acc; }
      else if (d < kd.pref * S * 0.6) { e.vx -= Math.cos(e.a) * acc * 0.6; e.vy -= Math.sin(e.a) * acc * 0.6; }
      else { e.vx += Math.cos(e.a + 1.57) * acc * 0.5; e.vy += Math.sin(e.a + 1.57) * acc * 0.5; }    // circle
      const sp = Math.hypot(e.vx, e.vy), top = kd.speed * S;
      if (sp > top) { e.vx *= top / sp; e.vy *= top / sp; }
      e.x = wrapf(e.x + e.vx, W); e.y = wrapf(e.y + e.vy, H);
      const dm = kd.dmg * (g.diff === 0 ? 0.8 : g.diff === 2 ? 1.25 : 1);
      if (e.cool > 0) e.cool--;
      else if (me.alive && result < 0 && d < kd.range * S && diff < 0.3 && diff > -0.3) {
        if (e.kind === GUNSHIP) { for (let s = -1; s <= 1; s++) fire(e.x, e.y, e.a, 6, dm, 1, 0, s * 0.18); e.cool = kd.cool; }
        else if (e.kind === VEX) { fire(e.x, e.y, e.a, 8, dm, 1, 0, 0); e.cool = ++e.burst % 4 ? 7 : kd.cool; }
        else { fire(e.x, e.y, e.a, 7, dm, 1, 0, (rnd(25) - 12) / 100); e.cool = kd.cool + rnd(30); }
      }
      if (e.kind === VEX && !e.called && e.hp < e.maxhp / 2) { e.called = 1; add_enemy(RAIDER); add_enemy(RAIDER); }
    }
    if (!alive && result < 0) { result = WON; end_timer = 45; sound_play(S_GOAL); }
    // shots
    for (const s of shots) {
      if (!s.life) continue;
      s.life--;
      if (s.homing) {
        let bd = 1e9, t = null;
        for (const e of en) if (e.alive) {
          const dx = e.x - s.x, dy = e.y - s.y, d = dx * dx + dy * dy;
          if (d < bd) { bd = d; t = e; }
        }
        if (t) {
          let a = Math.atan2(s.vy, s.vx);
          const df = angle_diff(Math.atan2(t.y - s.y, t.x - s.x), a);
          a += df > 0.08 ? 0.08 : df < -0.08 ? -0.08 : df;
          s.vx = Math.cos(a) * 6 * S; s.vy = Math.sin(a) * 6 * S;
        }
        if (frame_no % 2) sparks_add(s.x, s.y, 1, 0.5, 0xffd060);
      }
      s.x += s.vx; s.y += s.vy;
      if (s.x < 0 || s.y < 0 || s.x >= W || s.y >= H) { s.life = 0; continue; }
      if (s.enemy) {
        const dx = s.x - me.x, dy = s.y - me.y, r = 9 * S;
        if (me.alive && dx * dx + dy * dy < r * r) { hurt_me(s.dmg); s.life = 0; sparks_add(s.x, s.y, 6, 2, 0x80c0ff); }
      } else
        for (const e of en) {
          const dx = s.x - e.x, dy = s.y - e.y, r = kinds[e.kind].size * S;
          if (!e.alive || dx * dx + dy * dy > r * r) continue;
          e.hp -= s.dmg; s.life = 0;
          sparks_add(s.x, s.y, 5, 2, 0xffe080);
          if (e.hp <= 0) {
            e.alive = 0; kills++;
            sparks_add(e.x, e.y, e.kind === VEX ? 90 : 35, e.kind === VEX ? 5 : 3.5, 0);
            sound_noise(40, 160, e.kind === VEX ? 600 : 250);
          }
          break;
        }
    }
    shots = shots.filter(s => s.life > 0);
    if (me.alive && me.hp <= 0) {
      me.alive = 0; me.hp = 0;
      sparks_add(me.x, me.y, 80, 4, 0);
      sound_noise(30, 140, 900);
      result = LOST; end_timer = 70;
    }
    if (result >= 0) end_timer--;
    sparks_step(0);
  }

  function draw() {
    backdrop('fight');
    for (const s of shots) {
      const r = (s.homing ? 3 : 2) * S + 1;
      rect(s.x - r / 2, s.y - r / 2, r, r, s.enemy ? 0xff6050 : s.homing ? 0xffd060 : g.gun === 2 ? 0x80ffff : 0xa0ff80);
    }
    for (const e of en) if (e.alive) draw_enemy(e);
    if (me.alive && !(result === FLED && end_timer < 25)) {
      arrow(me.x, me.y, me.a, 11 * S, 0x40e0e0, 0x208890);
      if (shield > 1) line(me.x - 13 * S, me.y + 15 * S, me.x - 13 * S + 26 * S * shield / (shield_max > 0 ? shield_max : 1), me.y + 15 * S, 0x60a0ff, Math.max(1.5, S * 1.5));
      if (charge) {
        const rr = 14 * S + 12 * S * charge / charge_need;
        for (let q = 0; q < 24; q++) {
          const a = q * 0.2618 + frame_no * 0.1;
          rect(me.x + Math.cos(a) * rr, me.y + Math.sin(a) * rr, 2, 2, 0xa0c0ff);
        }
      }
    }
    sparks_draw(2 * S + 1);
    // the panel along the top
    let x = CW();
    T(x, LH / 2, 0xffffff, "HULL"); bar(x + 5 * CW(), LH / 2, 16 * CW(), sc * 6, me.hp, me.maxhp, me.hp < me.maxhp / 4 ? 0xff4040 : 0x40e060);
    x += 23 * CW();
    if (shield_max > 0) { T(x, LH / 2, 0xffffff, "SHIELD"); bar(x + 7 * CW(), LH / 2, 12 * CW(), sc * 6, shield, shield_max, 0x60a0ff); x += 21 * CW(); }
    T(x, LH / 2, 0xffe080, `MISSILES ${g.missiles}`); x += 13 * CW();
    if (charge) { T(x, LH / 2, 0xa0c0ff, "JUMP"); bar(x + 5 * CW(), LH / 2, 10 * CW(), sc * 6, charge, charge_need, 0xa0c0ff); }
    TR(W - CW(), LH / 2, 0xff8080, `ENEMIES ${en.filter(e => e.alive).length}`);
    if (!document.body.classList.contains('touch'))
      TC(W / 2, H - LH * 3 / 2, 0x8890a8, "ARROWS FLY   SPACE FIRE   X MISSILE   J JUMP AWAY   P PAUSE");
    if (result === WON) text_center(W / 2, H / 3, sc * 3, 0xffe060, "VICTORY!");
    if (result === LOST) text_center(W / 2, H / 3, sc * 3, 0xff4040, "SHIP DESTROYED");
    if (result === FLED) text_center(W / 2, H / 3, sc * 3, 0xa0c0ff, "JUMPED CLEAR");
  }

  const TICK = 22;                             // ms per step, as in the original
  let last = performance.now(), acc = 0;
  while (result < 0 || end_timer > 0) {
    await raf();
    let k;
    while ((k = pollkey()) !== -1) {
      if (is_mute(k)) continue;
      if (k === 'p' || k === 'Esc' || k === 'q') {
        if (await dialog("PAUSED", 0xffff60, "The fight is waiting.", ["Back to the fight", "Quick resolve (skip the rest)"], 0) === 1) { kq = []; return QUIT_FIGHT; }
        held.clear();
        last = performance.now(); acc = 0;
      }
      if (k === 'x' && g.missiles > 0 && me.alive && result < 0) {
        g.missiles--;
        fire(me.x, me.y, me.a, 6, 30, 0, 1, 0);
        sound_slide(300, 900, 120);
      }
      if (k === 'j' && !charge && me.alive && result < 0) { charge = 1; sound_slide(200, 600, 300); }
    }
    const now = performance.now();
    acc += Math.min(now - last, 200); last = now;
    while (acc >= TICK && (result < 0 || end_timer > 0)) { step(); acc -= TICK; }
    draw();
  }
  g.hull = me.hp > 0 ? trunc(me.hp + 0.99) : 0;
  g.kills += kills;
  kq = [];
  return result;
}

// Quick resolve: the same fight, worked out from your ship and theirs. It never destroys you:
// at worst you limp away (and pirates take some cargo).
function quick_fight(who, danger, out) {
  const their = who === 2 ? 300 : who === 1 ? 70 + 30 * (g.heat > 50 ? 1 : 0) : 55 + 15 * danger;
  const ours = 40 + 30 * g.gun + 15 * g.shield + 8 * g.engine + 3 * g.missiles + trunc(max_hull() / 4);
  const roll = trunc(ours * (60 + rnd(80)) / 100);
  let dmg = trunc(trunc(their * (40 + rnd(60)) / 100) / (1 + g.shield));
  if (dmg >= g.hull) dmg = g.hull - 1;
  g.hull -= dmg;
  if (g.missiles > 0 && rnd(2)) g.missiles--;
  if (roll > their) {
    g.kills += who === 2 ? 3 : 1 + danger;
    out.text = `You won, and took ${dmg} hull damage.`;
    return WON;
  }
  out.text = `They were too strong. You got away with ${dmg} hull damage.`;
  return FLED;
}

// ================================================================ travel encounters
function lose_cargo(pct) {
  let n = 0;
  for (let i = 0; i < NG; i++) { const k = trunc(g.cargo[i] * pct / 100); g.cargo[i] -= k; n += k; }
  return `They took ${n} units of cargo.`;
}
async function pirate_loot(danger) {
  const cr = (300 + rnd(700)) * (1 + danger), gd = rnd(6);
  let n = 2 + rnd(6);
  if (n > free_bays()) n = free_bays();
  g.credits += cr;
  if (n > 0) { g.cargo[gd] += n; if (goods[gd].life) g.age[gd] = 0; }
  await say_box("SALVAGE", 0x60e080, n > 0 ? `You pick through the wreckage: ${money(cr)} in credit chips and ${n} ${goods[gd].name}.`
                                           : `You pick through the wreckage: ${money(cr)} in credit chips. (No room in the hold for the cargo floating out there.)`);
}
// Returns true if the run ended (destroyed).
async function do_fight(who, danger, quick) {
  let r;
  const out = { text: '' };
  if (quick) { r = quick_fight(who, danger, out); await say_box(r === WON ? "THE FIGHT IS WON" : "YOU GOT AWAY", r === WON ? 0x60e080 : 0xffa040, out.text); }
  else {
    r = await fight(who, danger);
    if (r === QUIT_FIGHT) { r = quick_fight(who, danger, out); await say_box(r === WON ? "THE FIGHT IS WON" : "YOU GOT AWAY", r === WON ? 0x60e080 : 0xffa040, out.text); }
  }
  if (r === LOST) { await ending(END_DESTROYED); return true; }
  if (who === 1) g.heat += r === WON ? 30 : 10;
  if (r === WON && who === 0) await pirate_loot(danger);
  if (r === WON && who === 1) {
    const cr = 200 + rnd(400); g.credits += cr;
    await say_box("PATROL DOWN", 0xffa040, `The cutters limp away. You find ${money(cr)} in fines they'd collected. The Guild will remember this: your heat is up.`);
  }
  if (r === WON && who === 2) {
    const bounty = 25000 + 5000 * g.diff;
    g.vex_beaten = 1; g.credits += bounty;
    sound_play(S_GOAL);
    await say_box("CAPTAIN VEX IS DOWN", 0xffe060, `Vex's warship breaks apart, red paint and all. The Guild pays the bounty on the spot: ${money(bounty)}.\n\nGrandma would be proud. The lanes are a little safer tonight.`);
  }
  if (r === FLED && who === 0 && quick) await say_box("PIRATES", 0xff8040, lose_cargo(30));
  if (r === FLED && who === 2 && quick) {
    let t = lose_cargo(50);
    const c = trunc(g.credits / 5); g.credits -= c;
    t += ` Vex also helped himself to ${money(c)}.`;
    await say_box("CAPTAIN VEX", 0xd050ff, t);
  }
  return false;
}

async function pirates(danger) {
  const toll = g.credits / 10 < 300 ? 300 : trunc(g.credits / 10);
  const body = `A pack of pirate raiders drops out of the dark, guns hot. Their leader hails you: "Cargo or credits, trader. ${money(toll)} buys you a safe trip."`;
  const opt = ["Fight!", "Fight (quick resolve)", `Run for it (${flee_chance(danger)}% chance)`, `Pay the toll (${money(toll)})`, "Dump all cargo and let them have it"];
  let c = await dialog("PIRATES!", 0xff5040, body, opt, -1);
  if (c === 2) {
    if (rnd(100) < flee_chance(danger)) { await say_box("CLEAN GETAWAY", 0x60e080, "You punch the engines and leave them in your exhaust."); return false; }
    await say_box("THEY'RE FASTER", 0xff5040, "They cut you off. No choice but to fight.");
    c = 0;
  }
  if (c === 3) {
    if (g.credits >= toll) { g.credits -= toll; await say_box("PAID", 0xffa040, "They take the credits and wave you through. Next time, maybe bigger guns."); return false; }
    await say_box("NOT ENOUGH", 0xff5040, "\"You can't even pay?\" They open fire."); c = 0;
  }
  if (c === 4) { g.cargo.fill(0); await say_box("CARGO DUMPED", 0xffa040, "The raiders scoop up your cargo and leave you be. Your hold echoes."); return false; }
  return do_fight(0, danger, c === 1);
}

async function patrol() {
  const hide = g.hidden ? 10 : 0, cb = contraband(), bribe = 500 + g.heat * 60;
  const body = `A Guild patrol hails you: "Cut your engines and prepare for inspection."${cb ? " You have contraband aboard." : ""}`;
  const opt = ["Submit to the inspection", `Offer a "processing fee" (${money(bribe)})`, `Run for it (${flee_chance(1)}% chance)`, "Fight them", "Fight them (quick resolve)"];
  let c = await dialog("GUILD PATROL", 0x80c0ff, body, opt, -1);
  if (c === 1 && g.credits < bribe) { await say_box("NO DEAL", 0xff5040, "You can't afford it. They search you anyway."); c = 0; }
  if (c === 0) {
    if (!cb) { await say_box("ALL CLEAR", 0x60e080, "The inspectors find nothing out of order and wave you on."); return false; }
    let found = cb - hide;
    if (found <= 0) { await say_box("ALL CLEAR", 0x60e080, "They walk right past the smuggling compartment. Not a thing out of order."); return false; }
    let fine = 0;
    for (let i = RELICS; i <= AICORES && found > 0; i++) {
      const k = Math.min(g.cargo[i], found);
      g.cargo[i] -= k; found -= k; fine += trunc(k * goods[i].base / 4);
    }
    const f = Math.min(fine, g.credits);
    g.credits -= f; g.heat += 15;
    await say_box("CONTRABAND SEIZED", 0xff5040, `They confiscate your contraband and fine you ${money(f)}. Your name goes on a list.`);
    return false;
  }
  if (c === 1) {
    g.credits -= bribe;
    if (rnd(100) < 75 - trunc(g.heat / 2)) { await say_box("A PLEASURE", 0xffa040, "The officer pockets the fee. \"Everything seems to be in order.\""); return false; }
    g.heat += 10;
    await say_box("WRONG OFFICER", 0xff5040, "This one is honest. They keep the credits as evidence and mark your file.");
    return false;
  }
  if (c === 2) {
    g.heat += 10;
    if (rnd(100) < flee_chance(1)) { await say_box("CLEAN GETAWAY", 0x60e080, "You outrun the cutters. They have your ID now, though."); return false; }
    await say_box("CUT OFF", 0xff5040, "The cutters box you in and open fire.");
    c = 3;
  }
  return do_fight(1, 1, c === 4);
}

async function vex() {
  if (!g.vex_met) {
    g.vex_met = 1;
    await say_box("CAPTAIN VEX", 0xd050ff, "A black-hulled warship drops out of the dark. Painted on its side, under red slashes, is the logo of Grandma's old cargo line.\n\nCaptain Vex, the pirate who ran her out of business, opens a channel: \"So the old woman's grandkid wants to play trader. Let's see what you're made of.\"");
  }
  const run = trunc(flee_chance(3) / 2);
  let c = await dialog("CAPTAIN VEX", 0xd050ff, "Vex's warship and two raiders close in. Vex can't be bought off.", ["Fight Vex!", "Fight (quick resolve)", `Run for it (${run}% chance)`], -1);
  if (c === 2) {
    if (rnd(100) < run) { await say_box("ESCAPED", 0x60e080, "You dive into a dust cloud and lose them. Vex's laughter crackles over the radio until the signal fades."); return false; }
    await say_box("NO ESCAPE", 0xd050ff, "\"Running? Just like your grandmother.\" Vex opens fire.");
    c = 0;
  }
  return do_fight(2, 3, c === 1);
}

async function distress() {
  if (await dialog("DISTRESS BEACON", 0xffe080, "A distress beacon pings from a crippled freighter drifting off the lane.", ["Answer the call", "Keep flying"], 1)) return false;
  const r = rnd(100);
  if (r < 55) {
    const cr = 500 + rnd(2500);
    g.credits += cr; g.rep++;
    await say_box("GRATEFUL CREW", 0x60e080, `You patch their reactor and tow them back to the lane. The captain insists you take ${money(cr)} for the trouble.`);
  } else if (r < 80) {
    const f = 2 + rnd(3);
    g.fuel = Math.min(max_fuel(), g.fuel + f);
    await say_box("A FAIR TRADE", 0x60e080, `They're out of everything but fuel. They top up your tanks: ${f} more days of fuel.`);
  } else {
    await say_box("IT'S A TRAP!", 0xff5040, "The \"crippled\" freighter powers up its guns. Pirates!");
    return pirates(2);
  }
  return false;
}
async function derelict() {
  if (await dialog("DERELICT", 0xc0c0c0, "A dead ship tumbles slowly past, its hold doors open.", ["Send a salvage drone", "Leave it alone"], 1)) return;
  const r = rnd(100);
  if (r < 60) {
    const gd = rnd(8);
    let n = 1 + rnd(gd >= RELICS ? 3 : 8);
    if (n > free_bays()) n = free_bays();
    if (n <= 0) { await say_box("SALVAGE", 0xc0c0c0, "There's cargo in there, but your hold is full."); return; }
    g.cargo[gd] += n;
    if (goods[gd].life) g.age[gd] = 0;
    await say_box("SALVAGE", 0x60e080, `The drone brings back ${n} ${goods[gd].name}.`);
  } else if (r < 85) {
    const f = 1 + rnd(3);
    g.fuel = Math.min(max_fuel(), g.fuel + f);
    await say_box("SALVAGE", 0x60e080, `Its fuel cells still hold a charge: ${f} more days of fuel.`);
  } else {
    const d = 8 + rnd(12);
    g.hull = g.hull > d ? g.hull - d : 1;
    await say_box("BOOBY TRAP", 0xff5040, `The derelict's reactor blows as the drone docks. The blast costs you ${d} hull.`);
  }
}
async function storm() {
  if (await dialog("SOLAR STORM", 0xffa040, "A solar storm is sweeping across the lane ahead.", ["Push through", "Wait it out (one more day)"], 1) === 0) {
    let d = 6 + rnd(14) - 2 * g.shield;
    if (d < 2) d = 2;
    g.hull = g.hull > d ? g.hull - d : 1;
    await say_box("ROUGH RIDE", 0xffa040, `The storm batters the hull: ${d} damage.`);
  } else { day_passes(); await say_box("SAFE AND SOUND", 0x60e080, "You wait a day for the storm to pass."); }
}

// ================================================================ the map and travelling
const SX = s => W * (0.05 + 0.6 * st_[s].x);
const SY = s => LH * 3 + (H - LH * 7) * st_[s].y;
const danger_color = d => d === 1 ? 0x3c7a5a : d === 2 ? 0xa08a30 : 0xa03838;
function draw_map(sel_lane) {
  for (let i = 0; i < NL; i++) {
    const l = lanes[i];
    if (i === sel_lane) line(SX(l.a), SY(l.a), SX(l.b), SY(l.b), 0xffffff, 3 * S + 1);
    else line(SX(l.a), SY(l.a), SX(l.b), SY(l.b), danger_color(l.danger));
  }
  for (let s = 0; s < NS; s++) {
    const x = SX(s), y = SY(s), r = 9 * S;
    const job = (g.job[0].active && g.job[0].dest === s) || (g.job[1].active && g.job[1].dest === s);
    if (job) circle(x, y, r + 5 * S, 0xffe060);
    circle(x, y, r + 2, 0x000000);
    circle(x, y, r, core_ok(s) ? st_[s].color : 0x505868);
    if (s === g.at) circle(x, y, r / 2, 0xffffff);
    TC(x, y + r + sc * 3, core_ok(s) ? 0xd8dce8 : 0x707888, st_[s].name);
  }
}
// Flies along a lane, a day at a time, with whatever happens on the way. Returns true if the
// run ended on the way.
async function travel(l, to) {
  const from = g.at;
  let days = l.days;
  sound_play(S_JUMP);
  logbuf = '';
  let asked_shortcut = false;
  for (let d = 0; d < days; d++) {
    for (let f = 0; f <= 40; f++) {
      frame_no++;
      const p = (d + f / 40) / days;
      backdrop();
      draw_map(-1);
      const x = SX(from) + (SX(to) - SX(from)) * p, y = SY(from) + (SY(to) - SY(from)) * p;
      const a = Math.atan2(SY(to) - SY(from), SX(to) - SX(from));
      arrow(x, y, a, 9 * S, 0x40e0e0, 0x208890);
      sparks_add(x - Math.cos(a) * 8 * S, y - Math.sin(a) * 8 * S, 1, 0.6, 0xff9020);
      sparks_step(0); sparks_draw(2 * S + 1);
      T(CW(), LH, 0xffffff, `DAY ${g.day + 1} OF ${LENGTH_DAYS[g.length]}   EN ROUTE TO ${st_[to].name}`);
      await wait_frame(25);
      let k;
      while ((k = pollkey()) !== -1) is_mute(k);
    }
    sparks_clear();
    g.fuel--;
    day_passes();
    if (g.goal === 0 && g.debt > 0 && g.day > g.deadline) { await ending(END_REPO); return true; }
    // what happens today (at most one thing)
    let r = rnd(100);
    const danger = l.danger;
    let pir = danger * 9 + trunc(cargo_value() / 4000);
    const pat = (st_[from].core || st_[to].core ? 10 : 3) + trunc(g.heat / 5);
    if (pir > 40) pir = 40;
    if (!g.vex_beaten && g.day > LENGTH_DAYS[g.length] / 3 && danger >= 2 && rnd(100) < 7) { if (await vex()) return true; }
    else if (r < pir) { if (await pirates(danger)) return true; }
    else if ((r -= pir) < pat && patrolled(to) && patrolled(from)) { if (await patrol()) return true; }
    else if ((r -= pat) < 5) { if (await distress()) return true; }
    else if ((r -= 5) < 5) await derelict();
    else if ((r -= 5) < 5) await storm();
    else if (!asked_shortcut && days - d >= 2 && r < 12) {
      asked_shortcut = true;
      if (await dialog("SHORTCUT", 0x40e0e0, "Your nav computer finds a shortcut through the Tessel asteroid drift. It would save a day, if you can thread the rocks.", ["Take the shortcut", "Stay on the lane"], 1) === 0) {
        days--;
        if (rnd(2)) { const dm = 5 + rnd(11); g.hull = g.hull > dm ? g.hull - dm : 1; await say_box("A FEW SCRAPES", 0xffa040, `You make it through, with ${dm} hull damage.`); }
        else await say_box("NOT A SCRATCH", 0x60e080, "You thread the rocks like a pro and save a day.");
      }
    }
    if (g.ended) return true;
  }
  g.at = to;
  return false;
}

// Picks a lane from here. Returns 0 (stayed), 1 (the run ended) or 2 (arrived).
async function map_screen() {
  const near = [];
  for (let i = 0; i < NL; i++) if (lanes[i].a === g.at || lanes[i].b === g.at) near.push(i);
  const nn = near.length;
  let sel = 0;
  for (;;) {
    frame_no++;
    backdrop();
    const l = lanes[near[sel]], to = l.a === g.at ? l.b : l.a;
    draw_map(near[sel]);
    T(CW(), LH, 0xffe080, "SECTOR MAP");
    T(CW() * 14, LH, 0x8890a8, `DAY ${g.day} OF ${LENGTH_DAYS[g.length]}   FUEL ${g.fuel}/${max_fuel()}   HULL ${g.hull}/${max_hull()}`);
    const px = W * 0.7, pw = W - px - CW();
    let y = LH * 3;
    panel(px, y, pw, H - y - LH * 3, 0x3060a0);
    y += LH;
    T(px + CW(), y, 0xffffff, "LANES FROM HERE"); y += LH * 3 / 2;
    for (let i = 0; i < nn; i++, y += LH) {
      const li = lanes[near[i]], ti = li.a === g.at ? li.b : li.a;
      if (i === sel) rect(px + CW() / 2, y - sc * 2, pw - CW(), LH - sc, 0x24406c);
      T(px + CW(), y, i === sel ? 0xffffff : core_ok(ti) ? 0xa8b0c4 : 0x606878, st_[ti].name);
    }
    y += LH;
    const dz = ["", "LOW", "MEDIUM", "HIGH"];
    T(px + CW(), y, 0xd8dce8, `${l.days} DAYS, ${l.days} FUEL`); y += LH;
    T(px + CW(), y, danger_color(l.danger) | 0x404040, `DANGER: ${dz[l.danger]}`); y += LH;
    T(px + CW(), y, 0x8890a8, st_[to].kind); y += LH * 3 / 2;
    if (!core_ok(to)) { T(px + CW(), y, 0xff8060, "CORE LICENSE NEEDED"); y += LH; }
    else if (docks_closed(to)) { T(px + CW(), y, 0xff8060, "DOCKS CLOSED TO YOU"); y += LH; T(px + CW(), y, 0x8890a8, "(HEAT TOO HIGH)"); y += LH; }
    if (g.fuel < l.days) { T(px + CW(), y, 0xff8060, "NOT ENOUGH FUEL"); y += LH; }
    for (let j = 0; j < 2; j++) if (g.job[j].active && g.job[j].dest === to) { T(px + CW(), y, 0xffe060, `CONTRACT: DUE DAY ${g.job[j].due}`); y += LH; }
    TC(W / 2, H - LH * 3 / 2, 0x8890a8, "UP/DOWN CHOOSE   ENTER JUMP   ESC BACK TO THE DOCK");
    const k = await wait_key();
    if (k === 'Up' || k === 'Left') sel = (sel + nn - 1) % nn;
    else if (k === 'Down' || k === 'Right') sel = (sel + 1) % nn;
    else if (is_mute(k)) {}
    else if (k === 'Esc' || k === 'q') return 0;
    else if (k === '\r' || k === ' ') {
      if (!core_ok(to)) { sound_play(S_NO); await say_box("NO CLEARANCE", 0xff8060, "Corvane Prime, Vela Yards and Aurum are Core stations. You need a Core license to dock there.\n\nPay off the Trust, then see the license office on Ring 7."); continue; }
      if (docks_closed(to)) { sound_play(S_NO); await say_box("DOCKS CLOSED", 0xff8060, "The Core stations have flagged your ship. Lay low for a while (your heat drops every day) before you try their docks again."); continue; }
      if (g.fuel < l.days) { sound_play(S_NO); await say_box("NOT ENOUGH FUEL", 0xff8060, "Refuel at the dock first."); continue; }
      return await travel(l, to) ? 1 : 2;
    }
  }
}

// ================================================================ docked
function draw_header(where) {
  const s = st_[g.at];
  rect(0, 0, W, LH * 2 + sc * 2, 0x0c1424);
  rect(0, LH * 2 + sc * 2, W, 2, s.color);
  T(CW(), sc * 3, s.color, s.name);
  T(CW() + text_width(s.name, sc) + CW() * 2, sc * 3, 0x8890a8, where);
  TR(W - CW(), sc * 3, 0xffffff, `DAY ${g.day} OF ${LENGTH_DAYS[g.length]}`);
  let x = CW();
  const y = sc * 3 + LH;
  T(x, y, 0x60e080, `CREDITS ${money(g.credits)}`); x += 20 * CW();
  if (g.debt > 0) { T(x, y, 0xff8060, `DEBT ${money(g.debt)}`); x += 17 * CW(); }
  T(x, y, 0xd8dce8, `HOLD ${held_n() + crates()}/${max_bays()}`); x += 12 * CW();
  T(x, y, 0xd8dce8, `FUEL ${g.fuel}/${max_fuel()}`); x += 11 * CW();
  T(x, y, g.hull < max_hull() / 3 ? 0xff6060 : 0xd8dce8, `HULL ${g.hull}/${max_hull()}`); x += 14 * CW();
  if (g.heat >= 20) T(x, y, g.heat >= 60 ? 0xff5040 : 0xffa040, `HEAT ${g.heat}`);
}
function goal_text() {
  if (g.goal === 0) {
    const left = g.deadline - g.day;
    return `GOAL: PAY OFF THE TRUST (${money(g.debt)}) - ${left < 0 ? 0 : left} DAYS LEFT`;
  }
  if (g.goal === 1) return `GOAL: A CORE LICENSE - ${Math.min(g.delivered, 2)}/2 CONTRACTS DELIVERED, THEN RING 7'S LICENSE OFFICE`;
  return `GOAL: RAISE ${money(g.ring_price)} AND BUY RING 7`;
}
function station_art(cx, cy, r) {
  const c = st_[g.at].color;
  circle(cx, cy + r * 2, r * 2, (c >> 2) & 0x3f3f3f);                    // the planet below
  circle(cx, cy + r * 2, r * 2 - 4 * S, (c >> 3) & 0x1f1f1f);
  for (let i = 0; i < 12; i++) {
    const a = i * 0.5236 + frame_no * 0.004;
    line(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.45, 0x606878, 2);
  }
  const z = 3 * S + 1;
  for (let i = 0; i < 64; i++) {
    const a = i * 0.0982 + frame_no * 0.004;
    rect(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.45, z, z, c);
  }
  circle(cx, cy, 8 * S, 0xd8dce8);
}

// ---------------------------------------------------------------- the market
async function market() {
  let sel = 0;
  for (;;) {
    frame_no++;
    backdrop();
    touch_keys([['b', 'BUY'], ['s', 'SELL'], ['a', 'SELL ALL']]);
    draw_header("MARKET");
    const x0 = CW() * 2;
    let y = LH * 4;
    T(x0, y, 0x8890a8, "GOOD");
    TR(x0 + 30 * CW(), y, 0x8890a8, "PRICE");
    TR(x0 + 40 * CW(), y, 0x8890a8, "IN HOLD");
    T(x0 + 44 * CW(), y, 0x8890a8, "NOTES");
    y += LH * 3 / 2;
    for (let i = 0; i < NG; i++, y += LH) {
      const p = price(g.at, i), ep = event_pct(g.at, i);
      if (i === sel) rect(x0 - CW() / 2, y - sc * 2, W - x0 * 2, LH - sc, 0x24406c);
      const c = p ? (i === sel ? 0xffffff : 0xd8dce8) : 0x606878;
      T(x0, y, c, goods[i].name);
      TR(x0 + 30 * CW(), y, ep > 100 ? 0x60ff80 : ep < 100 ? 0xff8060 : c, p ? money(p) : "--");
      TR(x0 + 40 * CW(), y, c, g.cargo[i] ? String(g.cargo[i]) : "");
      let t = '';
      if (goods[i].illegal) t += "CONTRABAND  ";
      if (goods[i].life) t += g.cargo[i] ? `SPOILS: ${Math.max(0, goods[i].life - g.age[i])} DAYS LEFT  ` : "SPOILS  ";
      if (ep > 100) t += "SHORTAGE!";
      if (ep < 100) t += "GLUT";
      T(x0 + 44 * CW(), y, goods[i].illegal ? 0xff8060 : 0xa8b0c4, t);
    }
    y += LH;
    T(x0, y, 0x8890a8, `FREE BAYS ${free_bays()}`);
    if (crates()) T(x0 + 16 * CW(), y, 0xffe060, `(${crates()} BAYS OF CONTRACT CRATES)`);
    TC(W / 2, H - LH * 3 / 2, 0x8890a8, "UP/DOWN CHOOSE   B BUY   S SELL   A SELL ALL   ESC BACK");
    const k = await wait_key(), p = price(g.at, sel);
    if (k === 'Up') sel = (sel + NG - 1) % NG;
    else if (k === 'Down') sel = (sel + 1) % NG;
    else if (is_mute(k)) {}
    else if (k === 'Esc' || k === 'q') return;
    else if ((k === 'b' || k === 'Right' || k === '\r') && p) {
      const can = Math.min(trunc(g.credits / p), free_bays());
      if (can <= 0) { sound_play(S_NO); continue; }
      const n = await how_many(`BUY ${goods[sel].name} AT ${money(p)}`, can, can, 1, p);
      if (n > 0) {
        if (goods[sel].life) g.age[sel] = g.cargo[sel] ? trunc(g.age[sel] * g.cargo[sel] / (g.cargo[sel] + n)) : 0;
        g.cargo[sel] += n; g.credits -= n * p;
        g.drift[g.at][sel] = Math.min(1.8, g.drift[g.at][sel] * (1 + 0.004 * n));
        sound_play(S_BUY);
      }
    } else if ((k === 's' || k === 'Left' || k === 'a') && p && g.cargo[sel]) {
      const n = k === 'a' ? g.cargo[sel] : await how_many(`SELL ${goods[sel].name} AT ${money(p)}`, g.cargo[sel], g.cargo[sel], 1, p);
      if (n > 0) {
        g.cargo[sel] -= n; g.credits += n * p;
        if (goods[sel].illegal) { g.smuggled += n; if (patrolled(g.at)) g.heat += trunc(n / 4); }
        g.drift[g.at][sel] = Math.max(0.45, g.drift[g.at][sel] * (1 - 0.004 * n));
        sound_play(S_SELL);
      }
    } else if ((k === 's' || k === 'a' || k === 'Left') && g.cargo[sel] && !p) {
      sound_play(S_NO);
      await say_box("NO BUYERS", 0xff8060, `Nobody on ${st_[g.at].name} will touch ${goods[sel].name}.`);
    }
  }
}

// ---------------------------------------------------------------- the shipyard
const U_BAYS = 0, U_TANK = 1, U_ARMOR = 2, U_SHIELD = 3, U_TWIN = 4, U_RAIL = 5, U_MISSILES = 6, U_ENGINE = 7,
      U_HIDDEN = 8, U_FREIGHTER = 9, U_RUNNER = 10, NU = 11;
// Which yards have it (bit 1 Ring 7 and Spindle, 2 Vela, 4 Blackmoor and Rustbelt), its name,
// and its price now, or -1 if done.
function upgrade(u) {
  switch (u) {
    case U_BAYS: return { yards: 7, name: "Cargo bays +10", price: g.bays_up < 6 ? 3000 * (g.bays_up + 1) : -1 };
    case U_TANK: return { yards: 3, name: "Fuel tank +4 days", price: g.tank_up < 4 ? 2000 * (g.tank_up + 1) : -1 };
    case U_ARMOR: return { yards: 7, name: "Armor plating +25 hull", price: g.armor_up < 6 ? 2500 * (g.armor_up + 1) : -1 };
    case U_SHIELD: return { yards: g.shield < 2 ? 3 : 2, name: "Deflector shield +1", price: g.shield < 4 ? 6000 * (g.shield + 1) : -1 };
    case U_TWIN: return { yards: 6, name: "Twin blasters", price: g.gun < 1 ? 7000 : -1 };
    case U_RAIL: return { yards: 2, name: "Rail gun", price: g.gun < 2 ? 18000 : -1 };
    case U_MISSILES: return { yards: 7, name: "Missiles x4", price: g.missiles <= 8 ? 1200 : -1 };
    case U_ENGINE: return { yards: 6, name: "Engine tune-up +1", price: g.engine < 4 ? 5000 * (g.engine + 1) : -1 };
    case U_HIDDEN: return { yards: 4, name: "Smuggling compartment (hides 10)", price: g.hidden ? -1 : 9000 };
    case U_FREIGHTER: return { yards: 3, name: "New ship: Freighter (50 bays)", price: g.ship === 1 ? -1 : classes[1].price - trunc(classes[g.ship].price / 2) };
    case U_RUNNER: return { yards: 2, name: "New ship: Blockade Runner (fast)", price: g.ship === 2 ? -1 : classes[2].price - trunc(classes[g.ship].price / 2) };
  }
}
async function shipyard() {
  let sel = 0;
  const bit = 1 << (st_[g.at].yard - 1);
  for (;;) {
    const list = [];
    for (let u = 0; u < NU; u++) if (upgrade(u).yards & bit) list.push(u);
    const n = list.length;
    frame_no++;
    backdrop();
    draw_header("SHIPYARD");
    const x0 = CW() * 2;
    let y = LH * 4;
    T(x0, y, 0x8890a8, `YOUR SHIP: ${classes[g.ship].name}.  GUNS: ${g.gun === 2 ? "RAIL GUN" : g.gun ? "TWIN BLASTERS" : "BLASTER"}.  SHIELD ${g.shield}.  ENGINES ${g.engine}.  MISSILES ${g.missiles}.${g.hidden ? "  SMUGGLING COMPARTMENT." : ""}`);
    y += LH * 2;
    for (let i = 0; i < n; i++, y += LH) {
      const up = upgrade(list[i]), p = up.price;
      if (i === sel) rect(x0 - CW() / 2, y - sc * 2, W - x0 * 2, LH - sc, 0x24406c);
      T(x0, y, p < 0 ? 0x606878 : i === sel ? 0xffffff : 0xd8dce8, up.name);
      TR(x0 + 52 * CW(), y, p < 0 ? 0x606878 : p > g.credits ? 0xff8060 : 0x60e080, p < 0 ? "SOLD OUT" : money(p));
    }
    y += LH;
    if (st_[g.at].yard !== 1) T(x0, y, 0x8890a8, "Different yards sell different things. Vela Yards has the most.");
    TC(W / 2, H - LH * 3 / 2, 0x8890a8, "UP/DOWN CHOOSE   ENTER BUY   ESC BACK");
    const k = await wait_key();
    if (k === 'Up') sel = (sel + n - 1) % n;
    else if (k === 'Down') sel = (sel + 1) % n;
    else if (is_mute(k)) {}
    else if (k === 'Esc' || k === 'q') return;
    else if (k === '\r' || k === ' ') {
      const u = list[sel], up = upgrade(u), p = up.price;
      if (p < 0 || p > g.credits) { sound_play(S_NO); continue; }
      if ((u === U_FREIGHTER || u === U_RUNNER) && held_n() + crates() > classes[u === U_FREIGHTER ? 1 : 2].bays + 10 * g.bays_up) {
        await say_box("TOO MUCH CARGO", 0xff8060, "Sell some cargo first: it won't fit in the new ship."); continue;
      }
      if (await dialog(up.name, 0xffe080, `That's ${money(p)}. Buy it?${u === U_FREIGHTER || u === U_RUNNER ? " (Your old ship is traded in; your upgrades move over.)" : ""}`, ["Buy it", "Not now"], 1)) continue;
      g.credits -= p;
      switch (u) {
        case U_BAYS: g.bays_up++; break;
        case U_TANK: g.tank_up++; g.fuel += 4; break;
        case U_ARMOR: g.armor_up++; g.hull += 25; break;
        case U_SHIELD: g.shield++; break;
        case U_TWIN: g.gun = 1; break;
        case U_RAIL: g.gun = 2; break;
        case U_MISSILES: g.missiles += 4; break;
        case U_ENGINE: g.engine++; break;
        case U_HIDDEN: g.hidden = 1; break;
        case U_FREIGHTER: case U_RUNNER: g.ship = u === U_FREIGHTER ? 1 : 2; g.hull = max_hull(); break;
      }
      sound_play(S_SELL);
    }
  }
}

// ---------------------------------------------------------------- the Comms Deck
function make_offers() {
  if (g.offer_at === g.at && g.offer_day === g.day) return;
  g.offer_at = g.at; g.offer_day = g.day;
  for (let i = 0; i < 2; i++) {
    const c = g.offer[i];
    c.active = 0;
    if (rnd(100) < 25) continue;
    const dest = rnd(NS);
    if (dest === g.at || !core_ok(dest)) continue;
    c.active = 1; c.dest = dest;
    c.crates = 3 + rnd(8);
    c.due = g.day + dist[g.at][dest] + 2 + rnd(4);
    c.reward = (c.crates * (35 + rnd(20)) + 150) * dist[g.at][dest] + rnd(200);     // a side job, not a fortune
  }
}
const tips = [
  "A dockhand mutters: \"Pirates love the Blackmoor lanes. So do bargain hunters.\"",
  "A pilot at the next console: \"Halo Lab pays a fortune for alien relics. Don't ask where they come from.\"",
  "A mechanic wipes her hands: \"Shields soak up hits and storms. Worth every credit.\"",
  "A courier: \"The Core stations close their docks if your heat gets too high. Lay low a few days.\"",
  "A trader grumbles: \"Ration packs spoil in two weeks. Antimatter's worse. Don't hoard them.\"",
  "Old spacer: \"Your grandmother? Best pilot I ever flew with. Vex never forgave her for that.\"",
  "A cargo boss: \"Dorn Mine digs up rare ore by the ton. Everyone else pays top price for it.\"",
  "A navigator: \"Vela Yards has the best ships in the sector. Rail guns, too.\"",
  "A news drone: \"Prices drift every day. A glut never lasts, and neither does a shortage.\"",
  "A smuggler winks: \"Blackmoor fits smuggling compartments. The patrols never look behind the bulkhead.\"",
  "A tanker pilot: \"Fuel's dirt cheap at Deepwell. They skim it right out of the gas giant.\"",
  "An ice cutter: \"Frostholm practically gives water away. Tessel Rock and Dorn Mine pay triple for it.\"",
  "A nurse on shore leave: \"Mercy never has enough medical kits.\"",
  "A refinery hand: \"Cinder makes antimatter. Get it somewhere quick, before the cells go bad.\"",
  "A scrapper: \"Rustbelt sells machine parts for nothing. No patrols out there, either.\"",
  "An astronomer: \"Polaris pays well for AI cores. Their computers are always hungry.\"",
  "A banker: \"Aurum's vaults are full of credits, and its people pay a fortune for rare ore.\"",
];
async function comms() {
  make_offers();
  let sel = 0;
  const tip = (g.day * 7 + g.at * 3) % tips.length;
  for (;;) {
    frame_no++;
    backdrop();
    draw_header("COMMS DECK");
    const x0 = CW() * 2, chars = trunc((W - x0 * 2) / CW());
    let y = LH * 4;
    T(x0, y, 0xffe080, "SECTOR NEWS"); y += LH * 3 / 2;
    let any = false;
    for (const e of g.ev) {
      if (!e.pct || e.fake || g.day < e.start) continue;
      any = true;
      if (e.pct > 100) y = wrap(x0, y, chars, 0x60ff80, e.good === MEDKITS ? `Fever outbreak on ${st_[e.st].name}: medical kits sell for ${trunc(e.pct / 100)} times the usual price.`
                                                                         : `${goods[e.good].name} shortage on ${st_[e.st].name}! Prices are soaring.`, true);
      else y = wrap(x0, y, chars, 0xff9070, `${goods[e.good].name} glut on ${st_[e.st].name}: prices have crashed.`, true);
    }
    if (!any) y = wrap(x0, y, chars, 0x8890a8, "Quiet day. Nothing unusual in the markets.", true);
    y += LH / 2;
    T(x0, y, 0xffe080, "RUMOURS"); y += LH * 3 / 2;
    any = false;
    for (let i = 0; i < NEV; i++) {
      const e = g.ev[i];
      if (!e.pct || g.day >= e.start || (i + g.at) % 3 === 0) continue;            // not everyone hears everything
      any = true;
      y = wrap(x0, y, chars, 0xa8b0c4, e.pct > 100 ? `Word is ${goods[e.good].name} will be scarce on ${st_[e.st].name} soon.`
                                                    : `Word is ${goods[e.good].name} will flood the market on ${st_[e.st].name} soon.`, true);
    }
    if (!any) y = wrap(x0, y, chars, 0x8890a8, "Nobody's talking today.", true);
    y = wrap(x0, y + LH / 2, chars, 0x8890a8, tips[tip], true) + LH / 2;
    T(x0, y, 0xffe080, "CONTRACTS (DELIVER SEALED CRATES)"); y += LH * 3 / 2;
    for (let j = 0; j < 2; j++)
      if (g.job[j].active) { T(x0, y, 0x60e080, `ACCEPTED: ${g.job[j].crates} crates to ${st_[g.job[j].dest].name} by day ${g.job[j].due} for ${money(g.job[j].reward)}`); y += LH; }
    let n = 0;
    for (const c of g.offer) {
      if (!c.active) continue;
      if (n === sel) rect(x0 - CW() / 2, y - sc * 2, W - x0 * 2, LH - sc, 0x24406c);
      T(x0, y, n === sel ? 0xffffff : 0xd8dce8, `OFFER: ${c.crates} crates to ${st_[c.dest].name} by day ${c.due} for ${money(c.reward)}`);
      y += LH; n++;
    }
    if (!n) { T(x0, y, 0x8890a8, "No contracts on offer here today."); y += LH; }
    TC(W / 2, H - LH * 3 / 2, 0x8890a8, n ? "UP/DOWN CHOOSE   ENTER ACCEPT   ESC BACK" : "ESC BACK");
    const k = await wait_key();
    if (k === 'Up' && n) sel = (sel + n - 1) % n;
    else if (k === 'Down' && n) sel = (sel + 1) % n;
    else if (is_mute(k)) {}
    else if (k === 'Esc' || k === 'q') return;
    else if ((k === '\r' || k === ' ') && n) {
      const c = g.offer.filter(o => o.active)[sel];
      const js = !g.job[0].active ? 0 : !g.job[1].active ? 1 : -1;
      if (js < 0) { sound_play(S_NO); await say_box("TOO BUSY", 0xff8060, "You can carry two contracts at a time."); continue; }
      if (c.crates > free_bays()) { sound_play(S_NO); await say_box("NO ROOM", 0xff8060, "The crates won't fit in your hold."); continue; }
      g.job[js] = { ...c }; c.active = 0; sel = 0;
      sound_play(S_BUY);
    }
  }
}

// ---------------------------------------------------------------- arriving and the dock menu
async function story_goal_done() {
  sound_play(S_GOAL);
  if (g.goal === 1) await say_box("PAID IN FULL", 0xffe060, "The Trust's clerk stamps your file PAID IN FULL. The Second Wind is yours, free and clear.\n\nNext step: a Core license, so you can trade at Corvane Prime, Vela Yards and Aurum. The license office on Ring 7 wants two delivered contracts and $8,000.");
  if (g.goal === 2) await say_box("CORE LICENSE", 0xffe060, `The license comes through: the Core stations are open to you now, with the richest markets and the best shipyard in the sector.\n\nAnd Ring 7's owners have named their price: ${money(g.ring_price)}. Grandma's dream is within reach.`);
}
async function arrive() {
  sound_play(S_DOCK);
  for (let j = 0; j < 2; j++)
    if (g.job[j].active && g.job[j].dest === g.at) {
      g.job[j].active = 0;
      g.credits += g.job[j].reward; g.delivered++; g.rep++;
      log_add(`Contract delivered: ${g.job[j].crates} crates. ${money(g.job[j].reward)} paid.`);
    }
  if (g.debt > 0 && g.day > trunc(g.deadline / 2) && rnd(100) < 20 && g.credits > 1000) {
    const c = trunc(g.credits / 10);
    g.credits -= c; g.debt -= c;
    if (g.debt < 0) { g.credits -= g.debt; g.debt = 0; }
    log_add(`Trust collectors were waiting at the dock. They took ${money(c)} toward your debt.`);
  }
  if (logbuf) await say_box("SHIP'S LOG", 0x60a0ff, logbuf);
  logbuf = '';
  if (g.debt === 0 && g.goal === 0) { g.goal = 1; await story_goal_done(); }
}
async function pay_trust() {
  if (g.debt <= 0) { await say_box("THE TRUST", 0x60e080, "You owe the Trust nothing. It feels good."); return; }
  const most = Math.min(g.credits, g.debt);
  if (most <= 0) { sound_play(S_NO); await say_box("THE TRUST", 0xff8060, "You have nothing to pay with."); return; }
  const n = await how_many(`PAY THE TRUST (YOU OWE ${money(g.debt)})`, most, most, 100, 1);
  if (n <= 0) return;
  g.credits -= n; g.debt -= n;
  sound_play(S_SELL);
  if (g.debt <= 0) { g.debt = 0; if (g.goal === 0) { g.goal = 1; await story_goal_done(); } }
}
// The dock. Returns 0 when the run is over (or the player quit to the title), 1 after a trip.
async function dock() {
  await arrive();
  save_game();
  let sel = 0;
  const M_MARKET = 0, M_FUEL = 1, M_REPAIR = 2, M_YARD = 3, M_COMMS = 4, M_TRUST = 5, M_LICENSE = 6, M_BUYRING = 7, M_LAUNCH = 8, M_QUIT = 9;
  for (;;) {
    if (g.ended) return 0;
    const items = [], ids = [];
    const add = (id, s) => { ids.push(id); items.push(s); };
    add(M_MARKET, "Market");
    add(M_FUEL, "Refuel");
    add(M_REPAIR, "Repair the hull");
    if (st_[g.at].yard) add(M_YARD, "Shipyard");
    add(M_COMMS, "Comms Deck: news, rumours, contracts");
    if (g.debt > 0) add(M_TRUST, "Trust office: pay your debt");
    if (g.at === RING7 && g.goal === 1) add(M_LICENSE, "License office");
    if (g.at === RING7 && g.goal === 2) add(M_BUYRING, "Buy Ring 7");
    add(M_LAUNCH, "Launch: the sector map");
    add(M_QUIT, "Save and quit");
    const n = items.length;
    if (sel >= n) sel = n - 1;
    frame_no++;
    backdrop();
    draw_header(st_[g.at].kind);
    station_art(W * 3 / 4, H / 2 - LH * 2, 110 * S);
    const x0 = CW() * 2;
    let y = LH * 4;
    T(x0, y, 0xffe080, goal_text()); y += LH;
    if (g.goal === 0 && g.deadline - g.day <= 5) T(x0, y, trunc(frame_no / 10) % 2 ? 0xff4040 : 0xffa040, "THE TRUST WANTS ITS MONEY SOON!");
    y += LH * 3 / 2;
    for (let i = 0; i < n; i++, y += LH * 3 / 2) {
      if (i === sel) rect(x0 - CW() / 2, y - sc * 3, 40 * CW(), LH + sc, 0x24406c);
      T(x0, y, i === sel ? 0xffffff : 0xa8b0c4, `${i + 1}. ${items[i]}`);
    }
    y += LH;
    for (let j = 0; j < 2; j++) if (g.job[j].active) { T(x0, y, 0xffe060, `Contract: ${g.job[j].crates} crates to ${st_[g.job[j].dest].name} by day ${g.job[j].due}`); y += LH; }
    TC(W / 2, H - LH * 3 / 2, 0x8890a8, "UP/DOWN CHOOSE   ENTER GO   M SOUND");
    const k = pollkey();
    if (k === -1) { await wait_frame(40); continue; }
    if (k === 'Up') { sel = (sel + n - 1) % n; continue; }
    if (k === 'Down') { sel = (sel + 1) % n; continue; }
    if (is_mute(k)) continue;
    if (k === 'Esc' || k === 'q') { sel = n - 1; continue; }
    if (k.length === 1 && k >= '1' && k <= '9' && +k <= n) sel = +k - 1;
    else if (k !== '\r' && k !== ' ') continue;
    switch (ids[sel]) {
      case M_MARKET: await market(); break;
      case M_FUEL: {
        const p = fuel_price(g.at), need = max_fuel() - g.fuel, can = trunc(g.credits / p);
        if (!need) { await say_box("REFUEL", 0x60a0ff, "The tanks are already full."); break; }
        if (can <= 0) { sound_play(S_NO); await say_box("REFUEL", 0xff8060, "You can't afford any fuel."); break; }
        const most = Math.min(need, can);
        const v = await how_many(`BUY FUEL AT ${money(p)} A DAY`, most, most, 1, p);
        if (v > 0) { g.fuel += v; g.credits -= v * p; sound_play(S_BUY); }
        break;
      }
      case M_REPAIR: {
        const need = max_hull() - g.hull, p = 25;
        if (!need) { await say_box("REPAIRS", 0x60a0ff, "The hull is in perfect shape."); break; }
        const can = trunc(g.credits / p);
        if (can <= 0) { sound_play(S_NO); await say_box("REPAIRS", 0xff8060, "You can't afford repairs."); break; }
        const most = Math.min(need, can);
        const v = await how_many("REPAIR HOW MUCH HULL? ($25 A POINT)", most, most, 1, p);
        if (v > 0) { g.hull += v; g.credits -= v * p; sound_play(S_BUY); }
        break;
      }
      case M_YARD: await shipyard(); break;
      case M_COMMS: await comms(); break;
      case M_TRUST: await pay_trust(); break;
      case M_LICENSE: {
        if (g.delivered < 2) { await say_box("LICENSE OFFICE", 0xffe080, `"Two delivered contracts first, pilot. We need to know you're reliable." You have ${g.delivered}.`); break; }
        if (await dialog("LICENSE OFFICE", 0xffe080, "\"Your record checks out. The Core license fee is $8,000.\"", ["Pay $8,000", "Not now"], 1)) break;
        if (g.credits < 8000) { sound_play(S_NO); await say_box("LICENSE OFFICE", 0xff8060, "\"Come back when you can pay.\""); break; }
        g.credits -= 8000; g.goal = 2;
        await story_goal_done();
        break;
      }
      case M_BUYRING: {
        if (g.credits < g.ring_price) { await say_box("RING 7", 0xffe080, `The owners want ${money(g.ring_price)}. You have ${money(g.credits)}. Keep hauling!`); break; }
        if (await dialog("RING 7", 0xffe060, `The owners slide the deed across the table. ${money(g.ring_price)} and Docking Ring 7 is yours.`, ["Buy Ring 7!", "Not yet"], 1)) break;
        g.credits -= g.ring_price; g.goal = 3;
        await ending(END_RING);
        return 0;
      }
      case M_LAUNCH: {
        let near_fuel = 99;
        for (const l of lanes) if ((l.a === g.at || l.b === g.at) && l.days < near_fuel) near_fuel = l.days;
        if (g.fuel < near_fuel && g.credits < fuel_price(g.at) * (near_fuel - g.fuel) && !held_n()) { await ending(END_STRANDED); return 0; }
        const r = await map_screen();
        if (!r) break;
        if (g.ended) return 0;
        if (g.day >= LENGTH_DAYS[g.length]) { await ending(END_TIME); return 0; }
        return 1;
      }
      case M_QUIT: {
        const c = await dialog("LEAVING?", 0xffe080, `Your run is saved in slot ${slot} (in this browser) every time you dock.`, ["Save and quit to the title", "Retire now (end this run)", "Back to the dock"], 2);
        if (c === 0) { save_game(); return 0; }
        if (c === 1) { await ending(END_RETIRED); return 0; }
        break;
      }
    }
  }
}

// ================================================================ a new run, and the title
function new_game(length, diff) {
  const debt = [6000, 10000, 18000], ring = [90000, 150000, 220000];
  g = {
    version: SAVE_VERSION, length, diff, day: 1, at: RING7, goal: 0, deadline: LENGTH_DAYS[length] / 2,
    credits: 2500, debt: debt[diff], ring_price: trunc(ring[diff] * LENGTH_DAYS[length] / 60),
    cargo: Array(NG).fill(0), age: Array(NG).fill(0),
    ship: 0, bays_up: 0, tank_up: 0, armor_up: 0, shield: 0, gun: 0, missiles: 2, engine: 0, hidden: 0,
    hull: 0, fuel: 0, heat: 0, rep: 0, delivered: 0, vex_met: 0, vex_beaten: 0, kills: 0, smuggled: 0,
    drift: [], ev: [],
    job: [{ active: 0 }, { active: 0 }], offer: [{ active: 0 }, { active: 0 }],
    offer_at: -1, offer_day: -1, ended: 0,
  };
  g.hull = max_hull(); g.fuel = max_fuel();
  for (let s = 0; s < NS; s++) { g.drift.push([]); for (let i = 0; i < NG; i++) g.drift[s].push(0.8 + rnd(41) / 100); }
  for (let i = 0; i < NEV; i++) g.ev.push({ st: 0, good: 0, start: 0, end: 0, pct: 0, fake: 0 });
  for (let i = 0; i < 3; i++) new_event();
}
async function play() { while (await dock() === 1); }

// The ten slots. new_run: pick one for a new run (asking before writing over a run);
// otherwise pick a run to carry on (Delete or d deletes one). Returns the slot, or 0.
const slots = [];
async function pick_slot(new_run) {
  const used = [];
  for (let i = 1; i <= NSLOT; i++) { slots[i] = read_slot(i); used[i] = !!slots[i]; }
  let sel = 1;
  if (new_run) { while (sel < NSLOT && used[sel]) sel++; if (used[sel]) sel = 1; }
  else { while (sel < NSLOT && !used[sel]) sel++; }
  for (;;) {
    frame_no++;
    backdrop();
    if (!new_run) touch_keys([['d', 'DELETE']]);
    text_center(W / 2, LH * 2, sc * 2, 0xffe060, new_run ? "CHOOSE A SLOT FOR THE NEW RUN" : "LOAD A RUN");
    const x0 = W / 10, w = W - 2 * x0;
    let y = LH * 5;
    for (let i = 1; i <= NSLOT; i++, y += LH * 5 / 2) {
      const s = slots[i];
      if (i === sel) rect(x0 - CW(), y - sc * 3, w + 2 * CW(), LH * 2 + sc, 0x24406c);
      T(x0, y, i === sel ? 0xffffff : 0xa8b0c4, `${i}.`);
      if (!used[i]) { T(x0 + 4 * CW(), y, 0x606878, "EMPTY"); continue; }
      T(x0 + 4 * CW(), y, i === sel ? 0xffffff : 0xd8dce8, `DAY ${s.day} OF ${LENGTH_DAYS[s.length % 3]}   ${money(s.credits)}   AT ${st_[s.at % NS].name}`);
      TR(x0 + w, y, 0x8890a8, `${DIFF_NAME[s.diff % 3]}, ${s.length === 0 ? "SHORT" : s.length === 1 ? "STANDARD" : "LONG"}`);
      T(x0 + 4 * CW(), y + LH, 0x8890a8, s.goal === 0 ? `PAYING OFF THE TRUST: ${money(s.debt)} LEFT` :
                                         s.goal === 1 ? "WORKING ON A CORE LICENSE" : `SAVING UP FOR RING 7 (${money(s.ring_price)})`);
    }
    TC(W / 2, H - LH * 3 / 2, 0x8890a8, new_run ? "UP/DOWN CHOOSE   ENTER USE THIS SLOT   ESC BACK"
                                                : "UP/DOWN CHOOSE   ENTER LOAD   D DELETE   ESC BACK");
    const k = await wait_key();
    if (k === 'Up') sel = sel === 1 ? NSLOT : sel - 1;
    else if (k === 'Down') sel = sel === NSLOT ? 1 : sel + 1;
    else if (k.length === 1 && k >= '1' && k <= '9') sel = +k;
    else if (k === '0') sel = 10;
    else if (is_mute(k)) {}
    else if (k === 'Esc' || k === 'q') return 0;
    else if ((k === 'Del' || k === 'd') && !new_run && used[sel]) {
      if (await dialog("DELETE THIS RUN?", 0xff8060, `Slot ${sel} will be empty again. This can't be undone.`, ["Keep it", "Delete it"], 0) === 1) { forget_slot(sel); used[sel] = false; slots[sel] = null; }
    } else if (k === '\r' || k === ' ') {
      if (new_run && used[sel]) {
        if (await dialog("SLOT IN USE", 0xffa040, `Slot ${sel} has a run on day ${slots[sel].day}. Start the new run there anyway?`, ["Keep that run", "Write over it"], 0) !== 1) continue;
      }
      if (!new_run && !used[sel]) { sound_play(S_NO); continue; }
      if (!new_run) g = slots[sel];
      slot = sel;
      return sel;
    }
  }
}
async function setup() {
  let row = 0, length = 1, diff = 1;
  for (;;) {
    frame_no++;
    backdrop();
    text_center(W / 2, H / 6, sc * 3, 0xffe060, "NEW RUN");
    let y = H / 6 + LH * 4;
    const lab = ["LENGTH", "DIFFICULTY"];
    for (let r = 0; r < 2; r++, y += LH * 2) {
      const v = r === 0 ? LENGTH_NAME[length] : DIFF_NAME[diff];
      TC(W / 2, y, r === row ? 0xffffff : 0x8890a8, r === row ? `${lab[r]}:  < ${v} >` : `${lab[r]}:    ${v}  `);
    }
    y += LH;
    const dd = ["Small debt, slow interest, softer pirates.", "The way it's meant to be played.", "Big debt, fast interest, tough pirates, pricey Ring 7."];
    TC(W / 2, y, 0xa8b0c4, dd[diff]);
    TC(W / 2, y + LH * 3, 0x8890a8, "UP/DOWN CHOOSE   LEFT/RIGHT CHANGE   ENTER START   ESC BACK");
    const k = await wait_key();
    if (k === 'Up' || k === 'Down') row ^= 1;
    else if (k === 'Left' || k === 'Right') {
      const d = k === 'Left' ? 2 : 1;
      if (row === 0) length = (length + d) % 3; else diff = (diff + d) % 3;
    } else if (k === '\r' || k === ' ') break;
    else if (k === 'Esc' || k === 'q') return false;
    else is_mute(k);
  }
  new_game(length, diff);
  await say_box("SPACECAP", 0xffe060,
    "Your grandmother ran the best little cargo line in the sector. When she passed, she left you two things: her old freighter, the Second Wind, and her debt to the Corvane Trust.\n\n" +
    `The Trust wants ${money(g.debt)} within ${g.deadline} days, and the debt grows every day you don't pay. Miss the deadline and they take the ship.\n\n` +
    `But Grandma always had a bigger dream. Docking Ring 7, the busy little station where she started out, is up for sale. Raise the capital, ${money(g.ring_price)}, and it's yours.\n\n` +
    "Buy low. Sell high. Watch out for pirates... especially Captain Vex.");
  return true;
}
async function scores() {
  best_load();
  for (;;) {
    frame_no++;
    backdrop();
    text_center(W / 2, H / 8, sc * 3, 0xffe060, "BEST RUNS");
    let y = H / 8 + LH * 4;
    if (!best.length) TC(W / 2, y, 0x8890a8, "No runs yet. Go make some money!");
    for (let i = 0; i < best.length; i++, y += LH * 3 / 2)
      TC(W / 2, y, i ? 0xd8dce8 : 0xffffff, `${i + 1}. ${money(best[i].score)}   ${best[i].title}   (${LENGTH_NAME[best[i].length % 3]}, ${DIFF_NAME[best[i].diff % 3]})`);
    TC(W / 2, H - LH * 2, 0x8890a8, "ANY KEY BACK");
    const k = pollkey();
    if (k !== -1 && k !== 'Redraw' && !is_mute(k)) return;
    await wait_frame(40);
  }
}
async function title() {
  let saved = -1;
  for (;;) {
    if (saved < 0) { saved = 0; for (let i = 1; i <= NSLOT; i++) if (read_slot(i)) saved = 1; }
    frame_no++;
    backdrop();
    let y = H / 5;
    text_center(W / 2, y, sc * 5, 0xffe060, "SPACECAP");
    TC(W / 2, y + sc * 45, 0xa8c8ff, "SPACE CAPITAL: A TRADING GAME");
    arrow(W / 2 + Math.sin(frame_no * 0.03) * W / 4, y + sc * 70, 0, 14 * S, 0x40e0e0, 0x208890);
    y += sc * 95;
    TC(W / 2, y, 0xffffff, "N  NEW RUN"); y += LH * 3 / 2;
    TC(W / 2, y, saved ? 0xffffff : 0x505868, "L  LOAD A RUN"); y += LH * 3 / 2;
    TC(W / 2, y, 0xffffff, "B  BEST RUNS"); y += LH * 3 / 2;
    TC(W / 2, y, 0x8890a8, `M  SOUND ${muted ? "OFF" : "ON"}`);
    touch_keys([['n', 'NEW'], ['l', 'LOAD'], ['b', 'BEST'], ['m', 'SOUND']]);
    TC(W / 2, H - LH * 2, 0x505868, document.body.classList.contains('touch') ? "Runs are saved in this browser."
      : "Click here first if the keys don't respond. Runs are saved in this browser.");
    const k = pollkey();
    if (k === -1) { await wait_frame(30); continue; }
    if (k === 'n' || ((k === '\r' || k === ' ') && !saved)) { if (await pick_slot(true) && await setup()) await play(); saved = -1; }
    else if ((k === 'l' || k === 'c' || k === '\r' || k === ' ') && saved) { if (await pick_slot(false)) await play(); saved = -1; }
    else if (k === 'b') await scores();
    else is_mute(k);
  }
}

// ================================================================ start
for (let a = 0; a < NS; a++) { dist.push([]); for (let b = 0; b < NS; b++) dist[a].push(a === b ? 0 : 999); }
for (const l of lanes) dist[l.a][l.b] = dist[l.b][l.a] = l.days;
for (let k = 0; k < NS; k++) for (let a = 0; a < NS; a++) for (let b = 0; b < NS; b++)
  if (dist[a][k] + dist[k][b] < dist[a][b]) dist[a][b] = dist[a][k] + dist[k][b];
resize();
cv.focus();
title();
