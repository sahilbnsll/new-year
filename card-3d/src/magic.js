/* Small wonders: fountains of sparks on the wall, falling stars to catch, and a sparkler at the tip of her finger. */
import * as THREE from 'three';
import { TAU, rand, pick, lerp, calm } from './util.js';
const GOLD = ['#ffcf5a', '#ffe7a8', '#ffb02e', '#fff6dc'].map(c => new THREE.Color(c)), TAIL = ['#dff6ff', '#fff6dc', '#9fdcff'].map(c => new THREE.Color(c));
export class Magic {
  constructor(sparks, stage) { Object.assign(this, { sparks, stage, pots: [], star: null, last: null }); }
  /* an anar: the clay fountain every rooftop lights on a big night */
  anar(x, y, z, dur = 6, delay = 0) { if (!calm) this.pots.push({ x, y, z, dur, t: -delay, e: 0 }); }
  shoot() { const s = Math.random() < .5 ? -1 : 1, y = rand(.35, .8), D = 80; this.star = { a: this.stage.spot(s * rand(.5, .9), y, D), b: this.stage.spot(-s * rand(.1, .7), y - rand(.22, .4), D), t: 0, T: rand(1.7, 2.3), p: new THREE.Vector3(), e: 0 }; }
  caught(x, y) { const s = this.star; if (!s) return false; const [a, b] = this.stage.project(s.p); if (Math.hypot(a - x, b - y) > 70) return false; this.star = null; for (let i = 0; i < 130; i++) { const q = rand(0, TAU), v = rand(2, 22); this.sparks.add(s.p.x, s.p.y, s.p.z, Math.cos(q) * v, Math.sin(q) * v, rand(-3, 3), pick(i % 3 ? GOLD : TAIL), rand(.7, 2), rand(.35, .8), 0, 1.7, 1.6); } return true; }
  /* line of light from the last point to this one; behind() turns a spot on the page into a place in the world */
  sparkler(x, y, behind) { const L = this.last, n = L ? Math.min(14, Math.ceil(Math.hypot(x - L[0], y - L[1]) / 7)) : 1; for (let i = 1; i <= n; i++) { const p = behind(L ? lerp(L[0], x, i / n) : x, L ? lerp(L[1], y, i / n) : y, 5); this.sparks.add(p.x, p.y, p.z, 0, 0, 0, GOLD[1], rand(2.2, 2.7), .085, 0, 1, .02); for (let k = 0; k < 3; k++) { const a = rand(0, TAU), v = rand(.4, 2.2); this.sparks.add(p.x, p.y, p.z, Math.cos(a) * v, Math.sin(a) * v, rand(-.3, .3), pick(GOLD), rand(.25, .7), rand(.02, .045), 0, 3, 1.4); } } this.last = [x, y]; }
  lift() { this.last = null; }
  update(dt) {
    for (let i = this.pots.length; i--;) { const q = this.pots[i]; q.t += dt; if (q.t < 0) continue; const k = q.t / q.dur; if (k > 1) { this.pots.splice(i, 1); continue; } const P = Math.min(1, q.t * 2.5) * (k > .75 ? (1 - k) * 4 : 1); q.e += dt * 210 * P; while (q.e > 1) { q.e--; const a = rand(0, TAU), w = rand(0, .55), v = rand(2.4, 4.6) * (.5 + .5 * P); this.sparks.add(q.x, q.y, q.z, Math.cos(a) * w, v, Math.sin(a) * w * .6, pick(GOLD), rand(.7, 1.6), rand(.045, .1), 0, .7, 3.6); } }
    const s = this.star; if (s) { s.t += dt; const k = s.t / s.T; if (k > 1) { this.star = null; return; } s.p.lerpVectors(s.a, s.b, k); s.e += dt * 120; while (s.e > 1) { s.e--; this.sparks.add(s.p.x + rand(-.15, .15), s.p.y + rand(-.15, .15), s.p.z, rand(-.5, .5), rand(-.5, .5), 0, pick(TAIL), rand(.5, 1.2), rand(.3, .8), 0, 1, .3); } this.sparks.add(s.p.x, s.p.y, s.p.z, 0, 0, 0, TAIL[1], .1, 2.6, 0, 1, 0); }
  }
}
