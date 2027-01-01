/* Something that must never leave the picture: its place is given on the screen (x and y from -1 to 1, and how far away), and it moves from one place to the next in a single even line. */
import * as THREE from 'three';
import { clamp } from './util.js';
const f = new THREE.Vector3(), r = new THREE.Vector3(), u = new THREE.Vector3();
export class Follow {
  /* keys: [second, x, y, distance] */
  constructor(keys) { this.k = keys; const n = keys.length; this.m = keys.map((q, i) => q.map((v, j) => { if (!j || !i || i === n - 1) return 0; const a = keys[i - 1], b = keys[i + 1], h0 = q[0] - a[0], h1 = b[0] - q[0], d0 = (v - a[j]) / h0, d1 = (b[j] - v) / h1; return d0 * d1 <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1); /* never further out than the places it was given */ })); }
  at(t) { const k = this.k; let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++; const a = k[i], b = k[i + 1], h = b[0] - a[0], s = clamp((t - a[0]) / h, 0, 1), s2 = s * s, s3 = s2 * s; return [1, 2, 3].map(j => (2 * s3 - 3 * s2 + 1) * a[j] + (s3 - 2 * s2 + s) * h * this.m[i][j] + (3 * s2 - 2 * s3) * b[j] + (s3 - s2) * h * this.m[i + 1][j]); }
  static place(st, [x, y, d], out) { const c = st.cam; c.getWorldDirection(f); r.setFromMatrixColumn(c.matrixWorld, 0); u.setFromMatrixColumn(c.matrixWorld, 1); return out.copy(c.position).addScaledVector(f, d).addScaledVector(r, x * st.half(d)).addScaledVector(u, y * d * st.tan); }
  static seen(st, p) { const v = p.clone().applyMatrix4(st.cam.matrixWorldInverse), d = -v.z; return [v.x / st.half(d), v.y / (d * st.tan), d]; }
}
