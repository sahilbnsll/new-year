/* Jaipur in paper: the Hawa Mahal across the street, havelis on both sides, the fort on the hill. Every part folds up from the ground. */
import * as THREE from 'three';
import { Kit, at, ground, paper, canvasTex, prism, lathe, DOMEs, KALASH, merlons, archSheet, mark } from './kit.js';
import { rng, lerp } from './util.js';

import { Jaipur, lit } from './jaipur.js';
import { tinted } from './traffic.js';
/* the real stone of the pink city: salmon and terracotta with white lines painted on */
const PINK = ['#dd7868', '#e68a78', '#cf6a60', '#eda08c'], CREAM = '#fff0df', DARK = '#8f3f4c', GOLD = '#ffb93f', DOME_C = '#f0a790';

const DOMEm = lathe([[1, 0], [1.09, .1], [1.12, .26], [1.03, .5], [.82, .76], [.54, .97], [.26, 1.14], [.08, 1.28], [0, 1.34]], 14), TOOTH = new THREE.BoxGeometry(.17, .1, .12);

/* ---------- windows: one picture with four designs, and a second one saying which parts glow ---------- */
const arch = (g, x, w, y0, ys, yt) => { g.beginPath(); g.moveTo(x - w / 2, y0); g.lineTo(x - w / 2, ys); for (let i = 0, n = 5; i < n; i++) { const p = k => { const a = Math.PI * (1 - k / n); return [x + Math.cos(a) * w / 2, ys - Math.sin(a) * (ys - yt)]; }, [a, b] = p(i), [c, d] = p(i + 1), mx = (a + c) / 2 - x, my = (b + d) / 2 - ys; g.quadraticCurveTo(x + mx * 1.3, ys + my * 1.3, c, d); } g.lineTo(x + w / 2, y0); g.closePath(); };
function windowArt(g, w, h, glow) {
  for (let k = 0; k < 4; k++) {
    const x = 128 + k * 256, lines = glow ? '#000' : '#43163f';
    if (k === 3) { /* a carved stone screen */ g.fillStyle = glow ? '#000' : CREAM; g.fillRect(x - 122, 4, 244, 504); g.fillStyle = glow ? '#2a1005' : '#e39a88'; g.fillRect(x - 108, 22, 216, 468); g.fillStyle = glow ? '#8a4416' : '#5b1f3c'; const n = 6, c = 216 / n; for (let a = 0; a < n; a++) for (let b = 0; b < 13; b++) { const X = x - 108 + (a + .5) * c, Y = 22 + (b + .5) * c; g.beginPath(); for (let q = 0; q < 6; q++) { const t = q / 6 * Math.PI * 2 + Math.PI / 6; g.lineTo(X + Math.cos(t) * c * .36, Y + Math.sin(t) * c * .36); } g.fill(); } continue; }
    if (!glow) { g.fillStyle = CREAM; arch(g, x, 236, 508, 196, 12); g.fill(); g.fillStyle = k ? '#c96a62' : '#bb5d5a'; arch(g, x, 204, 508, 200, 34); g.fill(); g.strokeStyle = 'rgba(255,240,223,.75)'; g.lineWidth = 3; arch(g, x, 190, 508, 204, 46); g.stroke(); g.fillStyle = CREAM; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x - 106 + i * 26.5, 498, 6, 0, 7); g.fill(); } }
    else { /* the light inside also falls on the frame around the window */ const q = g.createRadialGradient(x, 300, 60, x, 290, 250); q.addColorStop(0, '#c8642a'); q.addColorStop(.6, '#6b2c12'); q.addColorStop(1, '#1c0803'); g.fillStyle = q; arch(g, x, 236, 508, 196, 12); g.fill(); }
    const gr = g.createLinearGradient(0, 90, 0, 500); gr.addColorStop(0, glow ? '#ffdd94' : '#3a1040'); gr.addColorStop(.5, glow ? '#ffb850' : '#2a0b33'); gr.addColorStop(1, glow ? '#ff8230' : '#220828'); g.fillStyle = gr; arch(g, x, 164, 476, 210, 62); g.fill();
    g.save(); arch(g, x, 164, 476, 210, 62); g.clip(); g.strokeStyle = lines; g.lineWidth = k ? 11 : 8;
    if (k === 1) { if (glow) { /* a curtain, and somebody's plant on the sill */ g.fillStyle = 'rgba(150,40,40,.55)'; g.beginPath(); g.moveTo(x - 90, 60); g.quadraticCurveTo(x - 20, 260, x - 84, 480); g.lineTo(x - 90, 480); g.fill(); g.beginPath(); g.moveTo(x + 90, 60); g.quadraticCurveTo(x + 20, 260, x + 84, 480); g.lineTo(x + 90, 480); g.fill(); g.fillStyle = 'rgba(60,20,20,.8)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(x + 30 + Math.sin(i * 2) * 12, 440 - i * 7, 15, 6, i, 0, 7); g.fill(); } } g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.moveTo(x - 100, 270); g.lineTo(x + 100, 270); g.stroke(); }
    else if (k === 2) { /* coloured glass */ const C = glow ? ['#ff5a6e', '#ffc23c', '#35c9a0', '#4aa8ff', '#ff8a3c', '#e35ad0'] : ['#5a1a35', '#5a3a1a', '#1a4a42', '#1c3560', '#5a2a1a', '#4a1a50']; for (let a = 0; a < 3; a++) for (let b = 0; b < 8; b++) { g.fillStyle = C[(a * 2 + b * 5 + (a * b) % 3) % 6]; g.globalAlpha = glow ? .82 : 1; g.fillRect(x - 82 + a * 55, 52 + b * 54, 54, 53); g.globalAlpha = 1; } if (glow) { const q = g.createRadialGradient(x, 300, 10, x, 300, 200); q.addColorStop(0, 'rgba(255,236,190,.75)'); q.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = q; g.fillRect(x - 90, 50, 180, 440); } g.lineWidth = 7; for (let a = 0; a < 4; a++) { g.beginPath(); g.moveTo(x - 82 + a * 55, 0); g.lineTo(x - 82 + a * 55, 512); g.stroke(); } for (let b = 0; b < 9; b++) { g.beginPath(); g.moveTo(x - 100, 52 + b * 54); g.lineTo(x + 100, 52 + b * 54); g.stroke(); } }
    else { for (let i = -6; i < 14; i++) { g.beginPath(); g.moveTo(x - 110, i * 46); g.lineTo(x + 110, i * 46 + 190); g.moveTo(x + 110, i * 46); g.lineTo(x - 110, i * 46 + 190); g.stroke(); } g.fillStyle = glow ? '#ffd88c' : '#2a0b33'; g.fillRect(x - 46, 300, 92, 120); g.lineWidth = 9; g.strokeRect(x - 46, 300, 92, 120); }
    g.restore();
  }
}
const winMat = () => {
  const m = new THREE.MeshLambertMaterial({ map: canvasTex(1024, 512, (g, w, h) => windowArt(g, w, h, false)), emissiveMap: canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); windowArt(g, w, h, true); }), emissive: '#ffffff', alphaTest: .45 });
  m.onBeforeCompile = s => {
    s.uniforms.uTime = m.userData.time; s.uniforms.uLamps = m.userData.lamps;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aWin; varying vec2 vWin; varying float vSeed;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvWin = aWin; vSeed = instanceMatrix[3].x * 3.7 + instanceMatrix[3].y * 7.1; vMapUv.x = (vMapUv.x + aWin.y) * .25; vEmissiveMapUv = vMapUv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vWin; varying float vSeed; uniform float uTime, uLamps;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vWin.x * uLamps * (1.55 + .12 * sin(uTime * 2.3 + vSeed) + .08 * sin(uTime * 7.1 + vSeed * 2.));');
  };
  m.userData = { time: { value: 0 }, lamps: { value: 1 } }; return m;
};

/* ---------- a small domed kiosk on a roof ---------- */
export function chhatri(k, x, y, z, w, c = PINK[1], dome = DOME_C, posts = 4) {
  const r = w / 2; k.box(x, y, z, w * 1.16, w * .07, w * 1.16, CREAM);
  for (const [a, b] of posts === 4 ? [[-1, -1], [1, -1], [-1, 1], [1, 1]] : [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1]]) k.add(prism(w * .055, w * .045, w * .72, 6), c, at(x + a * r * .82, y + w * .05, z + b * r * .82));
  for (const ry of [0, Math.PI / 2]) for (const s of [-1, 1]) k.add(archSheet(w * .98, w * .26, w * .7, w * .02, w * .2, w * .05, 5), c, at(x + (ry ? s * r * .84 : 0), y + w * .6, z + (ry ? 0 : s * r * .84), 0, ry));
  k.box(x, y + w * .85, z, w * 1.34, w * .05, w * 1.34, CREAM); k.box(x, y + w * .9, z, w * 1.02, w * .06, w * 1.02, c);
  k.add(DOMEs, dome, at(x, y + w * .95, z, 0, 0, 0, w * .47)); k.add(KALASH, GOLD, at(x, y + w * 1.52, z, 0, 0, 0, w * .36));
}

/* a projecting window, the thing the Hawa Mahal is made of: lotus foot, carved stone screen, coloured glass between thin columns, a sloping eave and a dome */
const LOTUS = lathe([[.1, 0], [.3, .07], [.56, .15], [.74, .28], [.98, .42]], 12), EAVE = lathe([[1.42, 0], [1.44, .03], [1.1, .2], [.98, .22]], 16), CAP = lathe([[.34, 0], [.42, .05], [.3, .11], [.1, .15], [0, .16]], 8);
function jharokha(k, wins, x, y, z, r, h, c, dome, big, rnd) {
  const R = r / Math.cos(Math.PI / 8), hh = h * .68, p = hh * .27, fw = 2 * r * Math.tan(Math.PI / 8);
  k.add(LOTUS, DARK, at(x, y - .42, z, 0, 0, 0, R, 1, R)); k.add(prism(R * 1.12, R * 1.12, .09), CREAM, at(x, y - .05, z)); k.add(prism(R, R, hh), c, at(x, y, z)); k.add(prism(R * 1.06, R * 1.06, .07), CREAM, at(x, y + p, z));
  for (const a of [-1.5, -.5, .5, 1.5]) { const t = a * Math.PI / 4; k.add(prism(.042, .034, hh - p, 5), CREAM, at(x + Math.sin(t) * R, y + p, z + Math.cos(t) * R)); }
  k.add(prism(R * 1.03, R * 1.03, .1), CREAM, at(x, y + hh - .05, z)); k.add(EAVE, '#ffe3cd', at(x, y + hh + .03, z, 0, Math.PI / 16, 0, R, 1, R)); k.add(prism(R * .94, R * .94, .12), c, at(x, y + hh + .2, z)); k.add(prism(R * 1, R * 1, .035), CREAM, at(x, y + hh + .3, z));
  k.add(big ? DOMEm : DOMEs, dome, at(x, y + hh + .32, z, 0, 0, 0, r * .96, r * .88, r * .96)); k.add(CAP, CREAM, at(x, y + hh + .32 + r * 1.06, z, 0, 0, 0, r * .9)); k.add(KALASH, GOLD, at(x, y + hh + .34 + r * 1.16, z, 0, 0, 0, r * .58));
  for (const a of [0, -1, 1]) { const t = a * Math.PI / 4, X = x + Math.sin(t) * (r + .012), Z = z + Math.cos(t) * (r + .012); wins.push({ x: X, y: y + p + (hh - p) * .5, z: Z, w: fw * .8, h: (hh - p) * .9, ry: t, k: a ? (rnd() < .5 ? 1 : 0) : big ? 2 : 0 }); wins.push({ x: X, y: y + p * .52, z: Z, w: fw * .84, h: p * .84, ry: t, k: 3, still: true }); }
}

function hawaMahal() {
  const k = new Kit(3), wins = [], bw = 1.86, rnd = rng(8); let y = 0;
  const rows = [[13, 3.7, 0], [13, 3.6, .4], [11, 3.5, .85], [7, 3.35, 1.3], [5, 3.2, 1.75]];
  /* a cornice: white, a row of small teeth, white again */
  const cornice = (x, w, y, z, d) => { k.box(x, y - .36, z, w + .16, .08, d + .1, CREAM); k.box(x, y - .28, z, w + .1, .15, d + .04, DARK); for (let i = 0, n = Math.round(w / .36); i < n; i++) k.add(TOOTH, '#ffdcc6', at(x - w / 2 + (i + .5) * w / n, y - .2, z + d / 2 + .06)); k.box(x, y - .13, z, w + .5, .09, d + .34, CREAM); k.box(x, y - .04, z, w + .3, .05, d + .22, '#f2b39d'); };
  rows.forEach(([n, h, back], ri) => {
    const w = n * bw + .3, z = -back, c = PINK[(ri + 1) % 2 ? 1 : 3], up = rows[ri + 1]?.[0] * bw || 0;
    k.cell = .95; k.box(0, y, z - 1.7, w, h, 3.4, PINK[ri % 2 ? 0 : 2]); k.cell = 0; k.box(0, y + .02, z - 1.62, w + .16, .13, 3.6, '#ffdcc6'); cornice(0, w, y + h, z - 1.7, 3.4);
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * bw, big = (i + (n - 1) / 2) % 2 === 0; jharokha(k, wins, x, y + .58, z, big ? .73 : .62, h - 1.0, big ? c : PINK[3], big ? DOME_C : '#f4b7a0', big, rnd); if (i < n - 1) { const X = x + bw / 2; k.box(X, y + .15, z + .02, .13, h - .6, .1, c); k.box(X, y + .15, z + .05, .17, .2, .12, CREAM); k.box(X, y + h - .62, z + .05, .17, .12, .12, CREAM); } }
    if (w - up > 2) for (const s of [-1, 1]) { const x0 = up / 2 + .4, x1 = w / 2; merlons(k, s > 0 ? x0 : -x1, s > 0 ? x1 : -x0, y + h, z - .12, .34, '#f6bda6'); chhatri(k, s * (w / 2 - .85), y + h, z - 1, 1.25, PINK[3]); if (w - up > 6) { chhatri(k, s * (w / 2 - 2.9), y + h, z - 1, 1.05, PINK[1]); chhatri(k, s * (w / 2 - 4.5), y + h, z - 1, .8, PINK[3]); } }
    y += h;
  });
  /* the crown */
  const z = -1.75; merlons(k, -4.7, 4.7, y, z - .1, .36, '#f6bda6'); k.box(0, y, z - 1.1, 2.5, .5, 2.2, PINK[1]); k.box(0, y + .46, z - 1.1, 2.7, .08, 2.4, CREAM); chhatri(k, 0, y + .5, z - 1, 2, PINK[1], '#f6b59c', 6); for (const s of [-1, 1]) { chhatri(k, s * 2.45, y, z - 1, 1.45, PINK[3]); chhatri(k, s * 4.1, y, z - 1, 1.1, PINK[1]); }
  /* lower wings, one window deep */
  for (const s of [-1, 1]) { const x0 = 13.1, w = 9.4, X = s * (x0 + w / 2 - .6); k.cell = .95; k.box(X, 0, -3.2, w, 9.4, 3, PINK[0]); k.cell = 0; for (let f = 0; f < 3; f++) { cornice(X, w, f * 3.1 + 3.05, -3.2, 3); for (let i = 0; i < 5; i++) { wins.push({ x: s * (x0 + .5 + i * 1.75), y: f * 3.1 + 1.42, z: -1.68, w: .98, h: 1.95, ry: 0, k: i % 2 ? 1 : 2 }); if (i < 4) k.box(s * (x0 + .5 + i * 1.75 + .875), f * 3.1 + .1, -1.7, .12, 2.6, .1, PINK[3]); } } merlons(k, s > 0 ? x0 : -x0 - 8.8, s > 0 ? x0 + 8.8 : -x0, 9.4, -1.8, .4, '#f6bda6'); chhatri(k, s * (x0 + 7), 9.4, -3, 1.9, PINK[1]); chhatri(k, s * (x0 + 1.2), 9.4, -3, 1.2, PINK[3]); }
  return { geo: ground(k.geo(), 0, 7, .72), wins };
}

/* an ordinary old-city house */
function haveli(k, wins, r, { x, z, w, h, d, c, face = 0, roof = true }) {
  k.box(x, 0, z, w, h, d, c); const fl = Math.max(1, Math.floor(h / 2.6)), fh = h / fl;
  for (let f = 0; f < fl; f++) { k.box(x, f * fh + fh - .16, z, w + .3, .12, d + .3, CREAM); for (const [len, ry, ox, oz] of [[w, 0, 0, d / 2], ...(face ? [[d, face * Math.PI / 2, face * w / 2, 0]] : [])]) { const n = Math.max(1, Math.floor(len / 1.45)); for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * len / n; wins.push({ x: x + ox + (ry ? face * .02 : t), y: f * fh + fh * .47, z: z + oz + (ry ? t : .02), w: .78, h: 1.45, ry, k: r() < .7 ? 1 : 0 }); } } }
  merlons(k, x - w / 2, x + w / 2, h, z + d / 2 - .12, .36, '#f6bda6'); if (!roof) return; const q = r();
  if (q < .4) chhatri(k, x + (r() - .5) * w * .5, h, z, Math.min(2, w * .34), PINK[3]); else if (q < .6) { k.box(x + w * .22, h, z - d * .1, w * .36, 1.5, d * .5, c); k.box(x + w * .22, h + 1.5, z - d * .1, w * .42, .1, d * .56, CREAM); }
  else if (q < .78) { const tx = x - w * .2; for (const [a, b] of [[-.35, -.35], [.35, -.35], [-.35, .35], [.35, .35]]) k.box(tx + a, h, z + b, .07, .6, .07, DARK); k.add(prism(.52, .5, .95, 12), '#e9c9b8', at(tx, h + .6, z)); k.add(prism(.5, .2, .18, 12), '#f6dccb', at(tx, h + 1.55, z)); }
  else { const y = h + 1.2; k.box(x - w * .34, h, z, .06, 1.3, .06, DARK); k.box(x + w * .34, h, z, .06, 1.3, .06, DARK); ['#ffb43c', '#1f9a96', '#ffe0cc', '#d61f69'].forEach((cc, i) => k.box(x - w * .24 + i * w * .16, y - .75 - (i % 2) * .12, z, w * .13, .8 + (i % 2) * .12, .03, cc)); k.box(x, y + .05, z, w * .68, .02, .02, CREAM); }
}

function hills() {
  const k = new Kit(9), kf = new Kit(10), wins = [], r = rng(21);
  const ridge = (z, h, c, seed, fort) => {
    const f = x => h * (.62 + .25 * Math.sin(x * .021 + seed) + .16 * Math.sin(x * .053 + seed * 2.3) + .05 * Math.sin(x * .17 + seed)), s = new THREE.Shape(); s.moveTo(-340, -4); for (let x = -340; x <= 340; x += Math.abs(x) < 170 ? 3 : 7) s.lineTo(x, f(x) * (1 + Math.max(0, Math.abs(x) - 150) / 300)); s.lineTo(340, -4);
    k.add(new THREE.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false }), c, at(0, 0, z));
    if (!fort) return; { const k = kf; for (let x = -72; x < 92; x += 3.2) { const y = f(x), y2 = f(x + 3.2), m = (y + y2) / 2; k.add(new THREE.BoxGeometry(3.4, 3.2, 1.6), '#c88078', at(x + 1.6, m + .9, z + 3.2, 0, 0, Math.atan2(y2 - y, 3.2))); merlons(k, x, x + 3.2, m + 2.4, z + 3.4, .74, '#dba092'); if (Math.round((x + 72) / 3.2) % 4 === 0) { k.add(prism(2, 1.7, 6.4, 12), '#cf8a80', at(x, y - 1, z + 3.6)); k.add(prism(1.95, 1.95, .4, 12), CREAM, at(x, y + 5, z + 3.6)); if (r() < .6) chhatri(k, x, y + 5.4, z + 3.6, 2.6, '#cf8a80', '#e9b3a4'); wins.push({ x, y: y + 2.4, z: z + 5.5, w: .9, h: 1.7, ry: 0, k: 1 }); } } }
  };
  ridge(-26, 34, '#7f6a94', 1.2); ridge(-10, 24, '#94708f', 3.4, true); return [{ geo: k.geo(), wins: [] }, { geo: kf.geo(), wins }];
}

function skyline() {
  const k = new Kit(5, 1.2), wins = [], r = rng(33);
  for (let i = 0; i < 17; i++) { const x = -62 + i * 7.7 + (r() - .5) * 3; if (Math.abs(x) < 7) continue; haveli(k, wins, r, { x, z: (r() - .5) * 9 - 3, w: 5.5 + r() * 3.5, h: 8 + r() * 6, d: 5, c: PINK[i % 4] }); }
  /* Sargasuli, the watchtower */
  const t = -19; for (let i = 0; i < 6; i++) { const q = 1.9 - i * .2; k.add(prism(q, q * .95, 3.3), i % 2 ? PINK[3] : PINK[1], at(t, i * 3.3 + 4, -5)); k.add(prism(q * 1.25, q * 1.25, .22), CREAM, at(t, i * 3.3 + 7.2, -5)); wins.push({ x: t, y: i * 3.3 + 5.7, z: -5 + q * .93, w: .8, h: 1.5, ry: 0, k: 1 }); } chhatri(k, t, 24, -5, 1.9, PINK[3]);
  /* the City Palace, one floor smaller than the one below */
  const px = 21; for (let i = 0; i < 6; i++) { const w = 13 - i * 1.9; k.box(px, 4 + i * 3, -6, w, 3, 5 - i * .4, PINK[(i + 1) % 4]); k.box(px, 6.86 + i * 3, -6, w + .5, .2, 5.4 - i * .4, CREAM); const n = Math.floor(w / 1.6); for (let j = 0; j < n; j++) wins.push({ x: px + (j - (n - 1) / 2) * 1.6, y: 5.5 + i * 3, z: -3.46 - i * .2, w: .85, h: 1.7, ry: 0, k: 1 }); if (i < 5) for (const s of [-1, 1]) chhatri(k, px + s * (w / 2 - .6), 7 + i * 3, -5, 1.15, PINK[1]); } chhatri(k, px, 22, -6, 2.4, PINK[3], '#f6b59c');
  return { geo: ground(k.geo(), 0, 12, .5), wins };
}

function street(side) {
  const k = new Kit(side > 0 ? 11 : 13, 1.2), wins = [], r = rng(side > 0 ? 51 : 52); let z = -16;
  while (z > -29) { const d = 6 + r() * 3; haveli(k, wins, r, { x: side * (17.5 + r() * 2.2), z, w: 7, h: 7.5 + r() * 5, d, c: PINK[Math.floor(r() * 4)], face: -side }); z -= d + .3; } return { geo: ground(k.geo(), 0, 7, .45), wins };
}
/* lower roofs between our house and the street */
function nearRoofs() {
  const k = new Kit(17, 1.2), wins = [], r = rng(61);
  [[-9.5, -13, 7, 8.9], [9.8, -12, 7.5, 9.3], [-3.5, -17, 5.5, 6.4], [3.6, -15.5, 6, 6.9], [-15.5, -20, 7, 7.6], [15, -21, 7, 8.1]].forEach(([x, z, w, h], i) => haveli(k, wins, r, { x, z, w, h, d: 5, c: PINK[(i + 2) % 4], roof: i !== 2 && i !== 3 }));
  return { geo: ground(k.geo(), 0, 8, .4), wins };
}

/* our own house, under the terrace */
function ourHouse() { const k = new Kit(23, 1.2), wins = [], w = 14.4, d = 9, H = 10.68; k.box(0, 0, 4, w, H, d, PINK[1]); for (let f = 1; f < 5; f++) { k.box(0, f * 2.67 - .16, 4, w + .3, .14, d + .3, CREAM); for (const [L, ry, x, z] of [[w, 0, 0, d / 2], [d, 1, w / 2, 0], [d, -1, -w / 2, 0]]) { const n = Math.floor(L / 1.6); for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * L / n; wins.push({ x: x + (ry ? ry * .02 : t), y: f * 2.67 - 1.35, z: 4 + z + (ry ? t : .02), w: .82, h: 1.5, ry: ry * Math.PI / 2, k: 1 }); } } } return { geo: ground(k.geo(), 0, 7, .5), wins }; }

export class City {
  constructor() {
    this.group = new THREE.Group(); this.parts = []; this.windows = []; this.winMat = winMat(); this.mat = lit(paper(.2)); this.near = lit(paper(.3)); const flood = lit(paper(.3), 2); const plane = new THREE.PlaneGeometry(1, 1);
    const Y = -11, put = (name, { geo, wins }, z, mat, shadows, delay) => {
      const g = new THREE.Group(), m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = shadows; g.position.set(0, Y, z); g.add(m);
      const im = new THREE.InstancedMesh(plane, this.winMat, wins.length), a = new THREE.InstancedBufferAttribute(new Float32Array(wins.length * 2), 2), r = rng(wins.length); a.setUsage(THREE.DynamicDrawUsage); im.geometry = plane.clone(); im.geometry.setAttribute('aWin', a); im.frustumCulled = false; im.receiveShadow = shadows;
      wins.forEach((w, i) => { im.setMatrixAt(i, at(w.x, w.y, w.z, 0, w.ry, 0, w.w, w.h, 1)); const lit = name === 'hawa' ? r() < .2 : r() < .42; if (w.still) { a.setXY(i, .6, 3); return; } a.setXY(i, lit ? 1 : 0, w.k); this.windows.push({ p: new THREE.Vector3(w.x, w.y + Y, w.z + z), v: lit ? 1 : 0, want: lit ? 1 : 0, a, i, name, ry: w.ry }); });
      g.add(im); this.group.add(g); this.parts.push({ name, g, delay, k: 0 }); return g;
    };
    this.bazaar(Y);
    { const [land, fort] = hills(); put('land', land, -112, paper(.03), false, 0); put('hills', fort, -112, paper(.2, { emissive: '#4a2016' }), false, .04); } put('sky', skyline(), -72, this.mat, false, .18); put('hawa', hawaMahal(), -45, flood, true, .42); put('left', street(-1), 0, this.mat, true, .62); put('right', street(1), 0, this.mat, true, .7); put('near', nearRoofs(), 0, this.near, true, .86); put('ours', ourHouse(), 0, this.near, false, .9);
    this.wide = new Jaipur(this.winMat, Y); this.group.add(this.wide.group); this.fold(0);
  }
  /* 0: everything lies flat. 1: the city stands. Each part has its own moment. */
  /* the market down in the street: paper awnings, lamps, and light spilling on the road */
  bazaar(Y) {
    const r = rng(77), spots = []; for (let i = 0; i < 400 && spots.length < 84; i++) { const x = (r() - .5) * 44, z = -33.6 + r() * 25; if (Math.abs(x) < 2.2 + r()) continue; if (spots.every(s => Math.hypot(s[0] - x, s[1] - z) > 2.5)) spots.push([x, z]); }
    const glow = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; for (const [x, z] of spots) { const u = (x / 60 + .5) * w, v = (z + 48) / 50 * h, R = 30 + r() * 34, k = g.createRadialGradient(u, v, 0, u, v, R); k.addColorStop(0, 'rgba(255,170,70,.62)'); k.addColorStop(.4, 'rgba(226,84,60,.26)'); k.addColorStop(1, 'rgba(160,20,70,0)'); g.fillStyle = k; g.fillRect(u - R, v - R, R * 2, R * 2); } });
    this.road = new THREE.Mesh(new THREE.PlaneGeometry(60, 50).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); this.road.position.set(0, Y + .04, -23); this.road.renderOrder = 1;
    const k = new Kit(3); /* a parasol in two colours with a scalloped edge, and a stall piled with flowers and fruit */
    for (let i = 0; i < 8; i++) { const a0 = i / 8 * Math.PI * 2, a1 = (i + 1) / 8 * Math.PI * 2, am = (a0 + a1) / 2, c = i % 2 ? '#ffffff' : '#fff0df', p = (a, q, y) => [Math.cos(a) * q, y, Math.sin(a) * q], tri = (...v) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3)); g.computeVertexNormals(); k.add(g, c); }; tri(p(0, 0, 1.86), p(a1, .5, 1.52), p(a0, .5, 1.52)); tri(p(a0, .5, 1.52), p(a1, .5, 1.52), p(a1, 1.05, 1.3)); tri(p(a0, .5, 1.52), p(a1, 1.05, 1.3), p(a0, 1.05, 1.3)); tri(p(a0, 1.05, 1.3), p(a1, 1.05, 1.3), p(am, 1.09, 1.08)); }
    k.box(0, 0, 0, .05, 1.84, .05, '#8a5a44'); k.add(new THREE.OctahedronGeometry(.09, 0), '#ffc04a', at(0, 1.92, 0)); k.box(0, 0, .1, 1.3, .5, .84, '#a8604e'); k.box(0, .5, .1, 1.42, .06, .96, '#fff0df'); for (let i = 0; i < 9; i++) k.add(new THREE.OctahedronGeometry(.16, 0), ['#ff8a1f', '#e2316f', '#ffc94a', '#5aa860', '#ff6f9f'][i % 5], at(-.48 + (i % 3) * .48, .62 + (i % 2) * .05, -.16 + Math.floor(i / 3) * .28, i, i, 0), true);
    this.tents = new THREE.InstancedMesh(mark(k.geo()), tinted(lit(paper(.4, { side: THREE.DoubleSide }))), spots.length); this.tentAt = spots.map(([x, z]) => ({ x, z, s: .8 + r() * .55, a: r() * 3, d: (z + 40) / 60 })); const c = new THREE.Color(), cs = ['#ff5f8f', '#ffb43c', '#fff0d8', '#2fb3ab', '#ff7a4a', '#c93a86']; spots.forEach((_, i) => this.tents.setColorAt(i, c.set(cs[Math.floor(r() * cs.length)])));
    const b = new THREE.BufferGeometry(), P = []; for (const q of this.tentAt) P.push(q.x, Y + .95 * q.s, q.z + .9 * q.s, q.x + 1.3, Y + 2.1, q.z - .5); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); this.bulbs = new THREE.Points(b, new THREE.PointsMaterial({ color: new THREE.Color(2.4, 1.5, .6), size: .24, transparent: true })); this.group.add(this.road, this.tents, this.bulbs); this.tentY = Y;
  }
  fold(t) {
    this.wide.fold(t);
    { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), v = new THREE.Vector3(); this.tentAt.forEach((o, i) => { const x = Math.min(1, Math.max(0, (t * 1.9 - .1 - o.d * .9) / .5)), w = Math.max(.001, Math.min(1, x * 2.4)), s = Math.max(.001, x === 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2); this.tents.setMatrixAt(i, m.compose(p.set(o.x, this.tentY, o.z), q.setFromEuler(e.set(0, o.a, 0)), v.set(o.s * w, o.s * s, o.s * w))); }); this.tents.instanceMatrix.needsUpdate = true; this.road.material.opacity = .25 + .75 * Math.min(1, t * 1.6); this.bulbs.material.opacity = Math.min(1, Math.max(0, t * 2 - .3)); }
    const back = x => { const c = 1.35; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
    for (const p of this.parts) { const k = Math.min(1, Math.max(0, (t * 1.9 - p.delay) / .9)); p.k = k; p.g.rotation.x = -(1 - back(k)) * 1.53; p.g.scale.setScalar(k < .002 ? .001 : 1); p.g.visible = k > 0; }
  }
  light(w, on = 1) { w.want = on; }
  /* a wave of light running out from a point */
  wave(from, speed = 30, share = 1) { for (const w of this.windows) if (Math.random() < share) w.at = (w.at ?? 0) || performance.now() / 1000 + w.p.distanceTo(from) / speed; }
  dim(share = .7) { for (const w of this.windows) { w.at = 0; if (Math.random() < share) w.want = 0; } }
  update(dt, t, lamps, cam) {
    this.wide.update(dt, t, lamps, cam);
    this.winMat.userData.time.value = t; this.winMat.userData.lamps.value = lamps; const now = performance.now() / 1000;
    for (const w of this.windows) { if (w.at && now > w.at) { w.at = 0; w.want = 1; } if (w.v === w.want) continue; w.v = Math.abs(w.want - w.v) < .01 ? w.want : lerp(w.v, w.want, 1 - Math.exp(-dt * 7)); w.a.setX(w.i, w.v); w.a.needsUpdate = true; }
  }
}
