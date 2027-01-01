/* Everything that flies: sparks, paper fans, petals, sky lanterns, clouds, birds and kites. */
import * as THREE from 'three';
import { Kit, at, paper, fibres, lathe, puff, sane } from './kit.js';
import { TAU, rand, pick, rng, clamp, lerp, calm, phone, C } from './util.js';
import { HEART } from './art.js';

/* ---------- sparks: the whole flight of each one is worked out on the graphics chip ---------- */
export class Sparks {
  constructor(cap = phone ? 12000 : 20000) {
    this.cap = cap; this.i = 0; this.lo = this.hi = 0; this.t = 0; const g = new THREE.BufferGeometry(), A = (n, k) => { const a = new THREE.BufferAttribute(new Float32Array(cap * k), k).setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    this.a = [A('position', 3), A('aV', 3), A('aC', 3), A('aT', 4), A('aP', 2)]; this.a[3].array.fill(-99); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    this.u = { uTime: { value: 0 }, uPx: { value: 1000 } };
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 aV, aC; attribute vec4 aT; attribute vec2 aP; uniform float uTime, uPx; varying vec3 vC; void main(){ float age = uTime - aT.x - aT.w, k = age / max(aT.y, .01); if (age < 0. || k >= 1. || aT.x < 0.) { gl_Position = vec4(3., 3., 3., 1.); gl_PointSize = 0.; return; } float d = aP.x, e = (1. - exp(-d * age)) / d; vec3 p = position + aV * e; p.y -= aP.y * (age - e) / d; vec4 m = viewMatrix * vec4(p, 1.); float f = pow(1. - k, .7), tw = mix(1., step(.42, fract(sin(dot(aV, vec3(12.9, 78.2, 37.7))) * 437.5 + uTime * 9.)), smoothstep(.5, .85, k)), tail = exp(-aT.w * 9.); gl_Position = projectionMatrix * m; gl_PointSize = clamp(aT.z * uPx * (.35 + .65 * f) * (.35 + .65 * tail) / -m.z, 0., 90.); vC = mix(aC, vec3(1., .75, .4), smoothstep(.0, .14, .14 - k) * .8) * f * tw * tail; }',
      fragmentShader: 'varying vec3 vC; void main(){ float r = length(gl_PointCoord - .5) * 2.; float a = max(0., 1. - r); gl_FragColor = vec4(vC * (a * a * 2.2 + smoothstep(.34, .1, r) * 2.4), 1.); }'
    })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; this.c = new THREE.Color();
  }
  add(x, y, z, vx, vy, vz, color, life = 1, size = .3, lag = 0, drag = 1.6, g = 2) {
    const i = this.i, [P, V, K, T, Q] = this.a; this.i = (i + 1) % this.cap; if (this.i === 0) this.wrap = true; this.hi = Math.max(this.hi, i + 1); this.lo = Math.min(this.lo, i); const c = color.isColor ? color : this.c.set(color);
    P.setXYZ(i, x, y, z); V.setXYZ(i, vx, vy, vz); K.setXYZ(i, c.r, c.g, c.b); T.setXYZW(i, this.t, life, size, lag); Q.setXY(i, drag, g);
  }
  update(t, px) { this.t = t; this.u.uTime.value = t; this.u.uPx.value = px; if (this.hi > this.lo) { for (const a of this.a) { if (!this.wrap) a.addUpdateRange(this.lo * a.itemSize, (this.hi - this.lo) * a.itemSize); a.needsUpdate = true; } } this.wrap = false; this.lo = this.i; this.hi = this.i; }
}
const PALS = [[C.rani, C.cream, C.gold], [C.gold, '#ff7a3c', C.cream], [C.teal, C.gold, C.cream], ['#ff6a9c', C.rani, C.cream], ['#b07cff', C.rani, C.cream], [C.coral, C.gold, C.cream]].map(p => p.map(c => new THREE.Color(c)));
const heartXY = a => [16 * Math.sin(a) ** 3 / 16, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.5) / 16];

export class Fireworks {
  constructor(stage, sparks, fans, audio) { Object.assign(this, { stage, sparks, fans, audio, k: 0, rockets: [], next: [], now: 0 }); }
  soon(t, f) { this.next.push({ t: this.now + t, f }); }
  /* where a star is after t seconds */
  where(p, v, t, d, g) { const e = (1 - Math.exp(-d * t)) / d; return [p.x + v[0] * e, p.y + v[1] * e - g * (t - e) / d, p.z + v[2] * e]; }
  /* R: how far the stars fly */
  burst(p, R = 10, kind = pick(['peony', 'double', 'double', 'ring', 'willow', 'crown', 'cross']), fan = true) {
    if (kind === 'cross') return this.cross(p, R, fan); const crown = kind === 'crown', twin = kind === 'double'; if (crown) kind = 'willow'; if (twin) kind = 'peony';
    const pal = PALS[this.k++ % PALS.length], s = this.sparks, n = Math.round((kind === 'willow' ? 72 : kind === 'heart' ? 110 : 112) * (phone ? .9 : 1.15) * (calm ? .4 : 1)), lags = crown ? 13 : kind === 'willow' ? 10 : 7, drag = crown ? .95 : kind === 'willow' ? 1.1 : 1.9, pops = [], tilt = rand(0, TAU), z = Math.abs(p.z - 7) / 60;
    for (let i = 0; i < n; i++) {
      let x, y, w; if (kind === 'heart') { [x, y] = heartXY(i / n * TAU); w = rand(-.06, .06); const q = rand(.95, 1.03); x *= q; y *= q; } else if (kind === 'ring' && i < n * .55) { const a = i / (n * .55) * TAU; x = Math.cos(a) * 1.15; y = Math.sin(a) * .42; w = Math.sin(a) * 1.05; const c = Math.cos(tilt), q = Math.sin(tilt); [x, y] = [x * c - y * q, x * q + y * c]; } else { const u = 1 - 2 * (i + .5) / n, a = i * 2.39996, q = Math.sqrt(1 - u * u), v = rand(.82, 1.06) * (kind === 'ring' ? .6 : 1); x = Math.cos(a) * q * v; y = u * v; w = Math.sin(a) * q * v; }
      const c = kind === 'willow' ? PALS[1][0] : kind === 'heart' ? PALS[3][i % 2] : pal[i % 5 ? (kind === 'ring' && i < n * .55 ? 2 : 0) : 2], life = (crown ? 3.5 : kind === 'willow' ? 2.9 : kind === 'heart' ? 2.5 : 1.75) * rand(.85, 1.15), sz = (kind === 'willow' ? .62 : .95) * Math.max(.5, z);
      if (crown && i % 2) pops.push([x * R * 1.2 * drag, y * R * 1.2 * drag, w * R * 1.2 * drag]);
      for (let j = 0; j < lags; j++) s.add(p.x, p.y, p.z, x * R * 1.2 * drag, y * R * 1.2 * drag, w * R * 1.2 * drag, c, life, sz, j * .03, drag, kind === 'willow' ? 7.5 : 3.2);
    }
    /* a second, smaller flower opens inside the first */
    if (twin) this.soon(.16, () => { const m = phone ? 46 : 60; for (let i = 0; i < m; i++) { const u = 1 - 2 * (i + .5) / m, a = i * 2.39996, q = Math.sqrt(1 - u * u), V = R * .62 * 1.9; for (let j = 0; j < 4; j++) s.add(p.x, p.y, p.z, Math.cos(a) * q * V, u * V, Math.sin(a) * q * V, pal[1], rand(1.3, 1.9), 1.05 * Math.max(.5, z), j * .03, 1.9, 3); } });
    /* the golden crown hangs in the air and crackles */
    if (crown) { for (const v of pops) { const t = rand(1.5, 2.9); this.soon(t, () => { const [x, y, w] = this.where(p, v, t, drag, 7.5); for (let j = 0; j < 5; j++) s.add(x, y, w, rand(-5, 5), rand(-5, 5), rand(-5, 5), PALS[1][2], rand(.14, .34), .75 * Math.max(.5, z), 0, 3, 1); }); } this.soon(1.7, () => this.audio.crackle()); }
    for (let i = 0; i < 14; i++) s.add(p.x, p.y, p.z, rand(-1, 1) * R, rand(-1, 1) * R, 0, PALS[1][2], rand(.25, .5), 1.1 * z, 0, 3, 0);
    this.stage.light(pal[0], calm ? .08 : .42); const u = this.stage.sky.u.uFlashAt.value, c = this.stage.cam.position, q = 120 / Math.max(20, c.z - p.z); u.set((p.x - c.x) * q, (p.y - c.y) * q); if (fan) this.fans.open(p, R * rand(.34, .46)); this.audio.boom(clamp(R / 18, .3, .7));
  }
  /* stars that fly out and each split into four */
  cross(p, R, fan) {
    const s = this.sparks, pal = PALS[this.k++ % PALS.length], n = 13, z = Math.max(.5, Math.abs(p.z - 7) / 60), d = 1.5, g = 3, T = .62, tilt = rand(0, TAU); for (let i = 0; i < n; i++) { const a = i / n * TAU + tilt, q = i % 2 ? 1 : .62, v = [Math.cos(a) * R * 1.5 * q, Math.sin(a) * R * 1.5 * q, rand(-.4, .4) * R]; for (let j = 0; j < 8; j++) s.add(p.x, p.y, p.z, ...v, pal[0], T + j * .02, 1.1 * z, j * .025, d, g); this.soon(T, () => { const [x, y, w] = this.where(p, v, T, d, g); for (let k = 0; k < 4; k++) { const b = a + Math.PI / 4 + k * Math.PI / 2, V = R * .95; for (let j = 0; j < 7; j++) s.add(x, y, w, Math.cos(b) * V, Math.sin(b) * V, 0, k % 2 ? pal[2] : pal[0], rand(.9, 1.3), .9 * z, j * .03, 2, 3); } for (let k = 0; k < 4; k++) s.add(x, y, w, rand(-4, 4), rand(-4, 4), 0, PALS[1][2], .25, 1.4 * z, 0, 3, 0); }); }
    this.stage.light(pal[0], calm ? .08 : .34); if (fan) this.fans.open(p, R * .4); this.audio.boom(clamp(R / 18, .3, .7)); this.soon(T, () => this.audio.crackle());
  }
  rocket(p, R, kind, fan) { if (calm) { this.burst(p, R, kind, fan); return; } this.rockets.push({ p, R, kind, fan, t: 0, T: rand(.65, .95), from: new THREE.Vector3(p.x + rand(-4, 4), -4, p.z), ph: rand(0, 9) }); }
  update(dt) {
    this.now += dt; for (let i = this.next.length; i--;) if (this.next[i].t <= this.now) this.next.splice(i, 1)[0].f();
    for (let i = this.rockets.length; i--;) { const r = this.rockets[i]; r.t += dt; const k = Math.min(1, r.t / r.T), e = 1 - (1 - k) ** 2; const x = lerp(r.from.x, r.p.x, e) + Math.sin(r.t * 20 + r.ph) * .15, y = lerp(r.from.y, r.p.y, e); for (let j = 0; j < 3; j++) this.sparks.add(x + rand(-.1, .1), y - j * .35, r.p.z, rand(-.6, .6), rand(-3, -1), 0, PALS[1][0], rand(.25, .6), .42, 0, 2, 2); if (k >= 1) { this.rockets.splice(i, 1); this.burst(r.p, r.R, r.kind, r.fan); } }
  }
}

/* ---------- pleated paper fans that swing open into rosettes ---------- */
export class Fans {
  constructor(cap = 16) {
    const pos = [], nor = [], id = [], N = 26, ring = (r0, r1, z, j) => { for (let i = 0; i < N * 2; i++) { const a0 = i / (N * 2), a1 = (i + 1) / (N * 2), z0 = (i % 2 ? 1 : -1) * .05, z1 = -z0, s = i % 2 ? 1 : -1, v = [[a0, r0, z0 * .5], [a0, r1, z0], [a1, r1, z1], [a0, r0, z0 * .5], [a1, r1, z1], [a1, r0, z1 * .5]]; for (const [a, r, q] of v) { pos.push(a, r, q + z); nor.push(s, 0, 0); id.push((i % 4 < 2 ? 0 : 1) + (j === 1 ? .0 : .0), j); } } }; ring(.12, 1, 0, 0); ring(.1, .7, .06, 1); ring(.06, .4, .12, 2);
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(nor.filter((_, i) => i % 3 === 0), 1)); g.setAttribute('aI', new THREE.Float32BufferAttribute(id, 2)); const I = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * k), k).setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }; this.c0 = I('c0', 3); this.c1 = I('c1', 3); this.c2 = I('c2', 3); this.op = I('aOpen', 1);
    this.u = { uSky: { value: new THREE.Color() }, uFlash: { value: new THREE.Color() } };
    this.mesh = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide,
      vertexShader: 'attribute float aS, aOpen; attribute vec2 aI; attribute vec3 c0, c1, c2; varying vec3 vC; varying float vL, vR; void main(){ float a = (position.x * aOpen - .25) * 6.28318, r = position.y; vec3 p = vec3(cos(a) * r, sin(a) * r, position.z); vec2 t = vec2(-sin(a), cos(a)) * aS; vec3 n = normalize(mat3(instanceMatrix) * vec3(t * .62, .8)); vL = .5 + .62 * max(0., dot(n, normalize(vec3(-.5, .75, .6)))); vR = r; vec3 A = aI.y < .5 ? c0 : aI.y < 1.5 ? c1 : c2, B = aI.y < .5 ? c2 : aI.y < 1.5 ? c0 : c1; vC = aI.x < .5 ? A : B; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.); }',
      fragmentShader: 'varying vec3 vC; varying float vL, vR; uniform vec3 uSky, uFlash; void main(){ gl_FragColor = vec4(vC * vL * (uSky + uFlash) , 1.); }' }), cap);
    this.mesh.frustumCulled = false; this.list = Array.from({ length: cap }, () => ({ on: false })); this.n = 0; this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.s = new THREE.Vector3(); this.hide();
  }
  hide() { this.list.forEach((f, i) => { f.on = false; this.mesh.setMatrixAt(i, this.m.makeScale(0, 0, 0)); }); this.mesh.instanceMatrix.needsUpdate = true; }
  open(p, r, keep = false, delay = 0) { let i = this.list.findIndex(f => !f.on); if (i < 0) i = this.list.findIndex(f => !f.keep); if (i < 0) return; const pal = pick(PALS); this.list[i] = { on: true, p: p.clone(), r, keep, t: -delay, life: rand(2.6, 3.8), rot: rand(0, TAU), v: rand(.08, .22) * pick([1, -1]), tx: rand(-.32, .32), ty: rand(-.36, .36), close: 0 }; [this.c0, this.c1, this.c2].forEach((a, j) => { a.setXYZ(i, pal[j].r, pal[j].g, pal[j].b); a.needsUpdate = true; }); }
  closeAll() { this.list.forEach(f => { if (f.on && !f.close) f.close = .001 + Math.random() * .2; }); }
  update(dt, light, flash) {
    this.u.uSky.value.copy(light); this.u.uFlash.value.copy(flash).multiplyScalar(.5); let any = false; this.list.forEach((f, i) => { if (!f.on) return; any = true; f.t += dt; if (!f.keep && f.t > f.life && !f.close) f.close = .001; if (f.close) f.close += dt; const a = clamp(f.t / .75, 0, 1), o = 1 - (1 - a) ** 3, c = f.close ? clamp(f.close / .6, 0, 1) : 0, k = 1 + 2.2 * (a - 1) ** 3 + 1.2 * (a - 1) ** 2, s = Math.max(.0001, f.r * k * (1 - c * c)); f.rot += f.v * dt; if (f.close) f.p.y -= dt * 5 * c; this.op.setX(i, o); this.q.setFromEuler(this.e.set(f.tx, f.ty + Math.sin(f.t * .6 + i) * .12, f.rot)); this.mesh.setMatrixAt(i, this.m.compose(f.p, this.q, this.s.setScalar(f.t < 0 ? .0001 : s))); if (c >= 1) { f.on = false; this.mesh.setMatrixAt(i, this.m.makeScale(0, 0, 0)); } });
    this.mesh.visible = any; if (any) { this.mesh.instanceMatrix.needsUpdate = this.op.needsUpdate = true; }
  }
}

/* ---------- petals, confetti and hearts ---------- */
const petalGeo = () => { const p = new THREE.PlaneGeometry(1, 1.3, 4, 5), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const t = (a.getY(i) + .65) / 1.3, x = a.getX(i) * Math.max(0, Math.sin(Math.PI * Math.min(1, t * .93 + .07))) ** .6; a.setXYZ(i, x, (t - .5) * 1.3, x * x * .9 + Math.sin(t * 2.6) * .26); } p.computeVertexNormals(); return p; };
export class Flock {
  constructor(kind, cap) {
    const geo = kind === 'petal' ? petalGeo() : kind === 'heart' ? (() => { const g = puff(HEART, 14, 9, 4); g.applyMatrix4(at(0, 0, 0, Math.PI, 0, 0, .0135)); return g; })() : new THREE.PlaneGeometry(.8, 1.05);
    this.mesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ side: kind === 'heart' ? THREE.FrontSide : THREE.DoubleSide }), cap); this.mesh.frustumCulled = false; this.cap = cap; this.list = []; this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.s = new THREE.Vector3(); this.p = new THREE.Vector3(); this.c = new THREE.Color(); this.mesh.setColorAt(0, this.c); this.mesh.count = 0;
  }
  add(p, v, color, s, o = {}) { if (this.list.length >= this.cap) this.list.shift(); this.list.push({ x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, c: color, s: s * rand(.75, 1.25), r: [rand(0, TAU), rand(0, TAU), rand(0, TAU)], w: [rand(-2.6, 2.6), rand(-2.6, 2.6), rand(-1.5, 1.5)], t: 0, life: 12, fall: rand(.55, 1.1), sway: rand(.2, .7), f: rand(1, 2.4), ph: rand(0, TAU), ...o }); }
  clear() { this.list.length = 0; }
  update(dt, t) {
    const L = this.list; for (let i = L.length; i--;) { const b = L[i]; b.t += dt; if (b.t > b.life) { L.splice(i, 1); continue; } if (b.home && b.t > b.wait) { const k = 1 - Math.exp(-dt * 1.9), h = b.home; b.x += (h.x - b.x) * k; b.y += (h.y - b.y) * k; b.z += (h.z - b.z) * k; b.r[2] += dt * .2; b.r[0] = lerp(b.r[0], Math.sin(t + b.ph) * .5, k); b.r[1] = lerp(b.r[1], Math.cos(t * .8 + b.ph) * .5, k); } else { const k = Math.exp(-dt * 1.5); b.vx *= k; b.vz *= k; b.vy = lerp(-b.fall, b.vy, k); b.x += (b.vx + Math.sin(t * b.f + b.ph) * b.sway) * dt; b.y += b.vy * dt; b.z += b.vz * dt; for (let j = 0; j < 3; j++) b.r[j] += b.w[j] * dt; } }
    const n = Math.min(this.cap, L.length); for (let i = 0; i < n; i++) { const b = L[i], s = b.s * Math.min(1, b.t * 5) * Math.min(1, (b.life - b.t) * 1.6); this.mesh.setMatrixAt(i, this.m.compose(this.p.set(b.x, b.y, b.z), this.q.setFromEuler(this.e.set(...b.r)), this.s.setScalar(Math.max(s, .0001)))); this.mesh.setColorAt(i, this.c.set(b.c)); } this.mesh.count = n; this.mesh.visible = n > 0; if (n) { this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true; }
  }
}
export const PETALS = ['#d61f69', '#ff8a1f', '#ffab2e', '#ef4f86', '#fff1dc', '#e83a7d'], PAPERS = ['#ff4f93', '#ffb03b', '#fff1dc', '#1fa39c', '#ff6f4d'];

/* ---------- birds and kites for the morning ---------- */
export class Morning {
  constructor() {
    const g = this.group = new THREE.Group(); g.visible = false; 
    this.kites = [[-11, 17, -38, '#d61f69', '#ffb43c'], [11.5, 19.5, -42, '#1f9a96', '#fff1dc'], [-8.5, 11.5, -34, '#8e1a5e', '#3fc9c4'], [9.2, 13, -36, '#ffb43c', '#d61f69'], [24, 15, -40, '#ff6f4d', '#fff1dc'], [-25, 14, -40, '#3fc9c4', '#8e1a5e']].map(([x, y, z, a, b], i) => { const k = new Kit(i), s = new THREE.Shape(); s.moveTo(0, 1); s.lineTo(.82, .12); s.lineTo(0, -.8); s.lineTo(-.82, .12); const q = new THREE.Shape(); q.moveTo(0, 1); q.lineTo(.82, .12); q.lineTo(0, .12); const f = new THREE.Shape(); f.moveTo(-.24, -.62); f.lineTo(.24, -.62); f.lineTo(0, -1.08); k.add(new THREE.ShapeGeometry(s), a); k.add(new THREE.ShapeGeometry(q), b, at(0, 0, .012)); k.add(new THREE.ShapeGeometry(f), b, at(0, 0, .012)); k.box(0, -.8, .02, .03, 1.8, .02, '#5a2a3a'); const o = new THREE.Mesh(k.geo(), paper(.8, { side: THREE.DoubleSide })); const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, .1, .05), new THREE.Vector3(x > 0 ? -3 : 3, -9, 6)]), new THREE.LineBasicMaterial({ color: '#fff6e6', transparent: true, opacity: .28 })); o.add(line); o.userData = { x, y, z, p: i * 1.9 }; o.scale.setScalar(1.15); g.add(o); return o; }); sane(g);
  }
  start() { this.group.visible = true; this.t = 0; }
  update(dt, t) { if (!this.group.visible) return; this.t += dt; this.kites.forEach((k, i) => { const u = k.userData, e = 1 - Math.exp(-Math.max(0, this.t - i * .35) * 1.1); k.position.set(u.x + Math.sin(t * .7 + u.p) * .9, lerp(-6, u.y, e) + Math.sin(t * 1.1 + u.p) * .5, u.z); k.rotation.set(-.2, Math.sin(t * .8 + u.p) * .3, Math.sin(t * .9 + u.p) * .28); }); }
}
export { heartXY };
