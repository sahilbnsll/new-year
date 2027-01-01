/* The drone: one unbroken flight over Jaipur that passes the places where our story happened, and ends behind the two of us. */
import * as THREE from 'three';
import { clamp, lerp } from './util.js';
import { HOME } from './stage.js';

/* when, where the drone is, what it looks at, how much further back it stays on a tall, narrow screen, and whether it lingers there */
const PACE = .88, K = [
  [0, [6, 126, 72], [0, -11, -30], 1], [5, [-20, 92, 46], [-16, -11, -38], 1], [9.4, [-60, 33, 9], [-80, -9, -50], 1], [12.4, [-73, 9.5, -8], [-87, -6.4, -58], 1.12], [14.9, [-61, 5, 3], [-62, -3.6, -38], 1],
  [17.6, [-46.5, 1.4, 9], [-45, -3.2, -12], 1.34, 1], [20.6, [-44.8, 1.9, 8.2], [-45, -3.1, -12], 1.34, 1], [23.4, [-45, -4.2, -9], [-44.4, -4.9, -40], 1], [25.9, [-44.3, -5.1, -28], [-37, -5.3, -45], 1],
  [28.2, [-42.6, -5.3, -39.3], [-34, -5.5, -41.6], 1, 1], [30.6, [-40.3, -5.3, -39.9], [-33.6, -5.5, -41.5], 1, 1], [33.2, [-27.5, -5.3, -39], [-9, -3.6, -41.6], 1], [35.5, [-13.5, -5.4, -34.8], [0, -1, -45], 1],
  [38, [-.5, -4.4, -20.4], [.4, 1.5, -45], 1], [40.4, [7.5, -1.2, -18.4], [3, 2.8, -45], 1], [43.2, [28, 8, -19], [41, -2.6, -46], 1], [45.9, [46.5, 3.9, -18], [49.6, -3.6, -46], 1.12, 1], [48.9, [50.2, 4.4, -19.2], [50, -3.3, -46], 1.12, 1],
  [51.7, [58.6, 10.4, 6], [64, -3.8, -19], 1], [54.1, [66.2, 2.6, 9.4], [67, -3.2, -20], 1.3, 1], [57, [67.2, 3.9, 11.2], [67, -2.4, -20], 1.3, 1], [60.2, [41, 32, 32], [10, -6, -8], 1], [63.2, [8, 18.5, 25], [0, .2, -4], 1], [66.6, HOME.p, HOME.l, 1]
].map(k => [k[0] * .88, ...k.slice(1)]);
export const LENGTH = K[K.length - 1][0];
/* captions: from, to, and which line of the story */
export const CUES = [[1.4, 7.6, 0], [9.6, 14, 1], [16.6, 21.8, 2], [27.2, 31.6, 7], [34.6, 39.8, 3], [45, 50, 4], [53.2, 57.9, 5], [60.9, 67.2, 6]].map(([a, b, i]) => [a * PACE, b * PACE, i]);

const mid = (a, b, c, ta, tb, tc) => { /* a speed that flows through the point instead of stopping at it */ const d0 = (b - a) / (tb - ta), d1 = (c - b) / (tc - tb), w = (tb - ta) / (tc - ta); return lerp(d0, d1, w); };
const HZ = 50;
/* a running average, three times over, is as good as a bell curve. Both ends are mirrored, so the path still starts and stops exactly where it should */
function soften(a, sec) { const r = Math.max(1, Math.round(sec * HZ * .98)), n = a.length, at = i => i < 0 ? 2 * a[0] - a[Math.min(n - 1, -i)] : i >= n ? 2 * a[n - 1] - a[Math.max(0, 2 * n - 2 - i)] : a[i]; for (let k = 0; k < 3; k++) { const o = new Float64Array(n); let s = 0; for (let i = -r; i <= r; i++) s += at(i); for (let i = 0; i < n; i++) { o[i] = s / (2 * r + 1); s += at(i + r + 1) - at(i - r); } a = o; } return a; }
export class Flight {
  constructor(keys = K) { this.keys = keys; this.p = new THREE.Vector3(); this.l = new THREE.Vector3(); this.t = 0; this.roll = 0; this.length = keys[keys.length - 1][0]; }
  /* The whole path is worked out beforehand and then ironed flat: where it is, which way it points and how far up, each as one slow, even curve. Nothing in it can jerk. */
  build(narrow, calmP = .5, calmL = .75) {
    const k = this.k = this.keys.map(([t, p, l, far = 1, stay]) => { const f = narrow ? far : 1; return { t, p: p.map((v, i) => l[i] + (v - l[i]) * f), l, stay }; }), n = k.length; for (const w of ['p', 'l']) k.forEach((q, i) => { q['m' + w] = q[w].map((v, j) => (q.stay ? .2 : 1) * (i === 0 || i === n - 1 ? 0 : mid(k[i - 1][w][j], v, k[i + 1][w][j], k[i - 1].t, q.t, k[i + 1].t))); });
    const N = this.N = Math.ceil(this.length * HZ) + 1, C = Array.from({ length: 6 }, () => new Float64Array(N)), p = new THREE.Vector3(), l = new THREE.Vector3(); let was = 0;
    for (let i = 0; i < N; i++) { const t = this.length * i / (N - 1); this.key(t, p, 'p'); this.key(t, l, 'l'); l.sub(p); const q = Math.hypot(l.x, l.z); let yaw = Math.atan2(l.x, -l.z); if (i) yaw += Math.round((was - yaw) / (Math.PI * 2)) * Math.PI * 2; was = yaw; C[0][i] = p.x; C[1][i] = p.y; C[2][i] = p.z; C[3][i] = yaw; C[4][i] = Math.atan2(l.y, q); C[5][i] = l.length(); }
    this.C = C.map((c, i) => soften(c, i < 3 ? calmP : calmL)); return this;
  }
  key(t, out, w) { const k = this.k; let i = 0; while (i < k.length - 2 && t > k[i + 1].t) i++; const a = k[i], b = k[i + 1], h = b.t - a.t, s = clamp((t - a.t) / h, 0, 1), s2 = s * s, s3 = s2 * s, e = [0, 1, 2].map(j => (2 * s3 - 3 * s2 + 1) * a[w][j] + (s3 - 2 * s2 + s) * h * a['m' + w][j] + (3 * s2 - 2 * s3) * b[w][j] + (s3 - s2) * h * b['m' + w][j]); return out.set(...e); }
  seek(t) {
    this.t = clamp(t, 0, this.length); const x = this.t / this.length * (this.N - 1), i = Math.min(this.N - 2, Math.floor(x)), f = x - i, C = this.C, g = c => c[i] + (c[i + 1] - c[i]) * f, yaw = g(C[3]), up = g(C[4]), d = g(C[5]); this.p.set(g(C[0]), g(C[1]), g(C[2])); this.l.set(this.p.x + Math.sin(yaw) * Math.cos(up) * d, this.p.y + Math.sin(up) * d, this.p.z - Math.cos(yaw) * Math.cos(up) * d);
    /* only a breath of a lean into the turns */
    this.turn = (C[3][i + 1] - C[3][i]) * HZ; this.roll = clamp(-this.turn * .035, -.018, .018); return this;
  }
}
