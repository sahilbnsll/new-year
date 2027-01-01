/* Soft clouds you can fly through. Four shapes are piled up from round puffs while the card loads, with the direction every spot faces,
   so moonlight, sunrise and the lanterns below can each colour the side they shine on. */
import * as THREE from 'three';
import { rng, phone } from './util.js';
import { cloudTex } from './kit.js';
import { LIGHT } from './nature.js';

const puffs = (() => {
  const w = 256, h = 160, W = w * 2, H2 = h * 2, d = new Uint8Array(W * H2 * 4), nz = cloudTex.image.data, ns = (x, y) => nz[((Math.floor(y) & 255) * 256 + (Math.floor(x) & 255)) * 4] / 255, F = new Float32Array(w * h);
  for (let v = 0; v < 4; v++) {
    const r = rng(31 + v * 7), B = []; /* a wide, flat foot, and heaps on top of it */ for (let i = 0; i < 9; i++) { const x = (i / 8 - .5) * 2.1; B.push([x, -.36 + r() * .08, r() * .2, .2 + r() * .1 + (1 - Math.abs(x)) * .12]); } for (let i = 0; i < 12; i++) { const x = (r() - .5) * 1.5 * (v === 3 ? 1.2 : 1), t = (1 - (x / .95) ** 2) * (v === 3 ? .45 : .72); B.push([x, -.3 + r() * t, .1 + r() * .3, .2 + r() * .17]); }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n1 = ns(i * .8 + v * 60, j * .8), n2 = ns(i * 2.1, j * 2.1 + v * 40), x = (i / w - .5) * 3 + (n1 - .5) * .24 + (n2 - .5) * .07, y = (j / h - .46) * 1.9 + (n2 - .5) * .1 + (n1 - .5) * .12; let f = -9; for (let k = 0; k < B.length; k++) { const b = B[k], dx = x - b[0], dy = (y - b[1]) * 1.12, z = b[2] + b[3] * (1.25 - (dx * dx + dy * dy) / (b[3] * b[3])), q = f - z; f = q > .16 ? f : q < -.16 ? z : Math.max(f, z) + (.16 - Math.abs(q)) ** 2 / .64; } if (y < -.4) f -= (-.4 - y) * 3.2; F[j * w + i] = f + (n2 - .5) * .13 + (ns(i * 4.3, j * 4.3) - .5) * .05; }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i, f = F[k], nx = F[j * w + Math.max(0, i - 2)] - F[j * w + Math.min(w - 1, i + 2)], ny = F[Math.max(0, j - 2) * w + i] - F[Math.min(h - 1, j + 2) * w + i], l = Math.hypot(nx, ny, .1), o = ((j + (v >> 1) * h) * W + i + (v & 1) * w) * 4, e = Math.min(1, Math.min(i, w - 1 - i, j, h - 1 - j) / 10), a = Math.max(0, Math.min(1, (f + .06) / .42)); d[o] = (nx / l * .5 + .5) * 255; d[o + 1] = (ny / l * .5 + .5) * 255; d[o + 2] = Math.max(0, Math.min(1, f / .62)) * 255; d[o + 3] = a * a * (3 - 2 * a) * e * 255; }
  }
  const t = new THREE.DataTexture(d, W, H2); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
})();
const QUAD = new THREE.PlaneGeometry(1, 1), FRAG = `varying vec2 vU; varying vec3 vK; varying float vA, vS; uniform sampler2D uMap, uNz; uniform float uT, uWarm; uniform vec3 uHemi, uLow, uKey, uFog;
  void main(){ if (vA < .004) discard; vec4 t = texture2D(uMap, vU); float e = texture2D(uNz, vU * vec2(1.7, 1.1) + vec2(uT * .006 + vK.x, vK.y)).r, a = t.a * smoothstep(-.1, .3, t.a * 1.25 + e * .55 - .5) * vA; if (a < .004) discard; vec3 n = normalize(vec3((t.rg * 2. - 1.) * vec2(vS, 1.), .55));
    float up = .5 + .5 * n.y, sun = max(0., dot(n, normalize(vec3(-.45, .7, .55)))), thin = 1. - t.b; vec3 c = mix(uLow * 1.15 + uHemi * .25, uHemi * 1.05, smoothstep(.15, .9, up)) + uKey * (sun * .95 + thin * thin * .34); c *= mix(vec3(1.), vec3(1., .86, .93), vK.z); c += vec3(1.25, .5, .2) * uWarm * pow(max(0., 1. - up), 1.6) * (.35 + .65 * t.b); c = mix(c, uFog, clamp(vK.y * 1.2 - .12, 0., .72)); gl_FragColor = vec4(c, a * .96); }`;
const mat = (v, u) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uMap: { value: puffs }, uNz: { value: cloudTex }, uT: { value: 0 }, uWarm: { value: .5 }, ...LIGHT, ...u }, vertexShader: v, fragmentShader: FRAG });
const PUT = `void put(vec3 w, vec2 s, float kind, float flip, float a, float far, float tint){ vec4 m = viewMatrix * vec4(w, 1.); m.xy += position.xy * s; vS = flip; vec2 q = uv; if (flip < 0.) q.x = 1. - q.x; vU = (q * .984 + .008 + vec2(mod(kind, 2.), floor(kind * .5))) * .5; vA = a; vK = vec3(fract(kind * .37 + tint), far, tint); gl_Position = projectionMatrix * m; }`;

/* a whole sky of them that never ends: each keeps its place, and new ones appear far ahead as the camera moves on. Always drawn from back to front */
export class Clouds {
  constructor(n = phone ? 30 : 46) {
    const g = new THREE.InstancedBufferGeometry(); g.index = QUAD.index; g.setAttribute('position', QUAD.attributes.position); g.setAttribute('uv', QUAD.attributes.uv); g.instanceCount = n; this.u = { uCam: { value: new THREE.Vector3() }, uY: { value: 0 }, uN: { value: n }, uGap: { value: 128 / n } };
    const m = mat(`varying vec2 vU; varying vec3 vK; varying float vA, vS; uniform vec3 uCam; uniform float uT, uY, uN, uGap; float h(float n){ return fract(sin(n * 12.9898 + 4.1) * 43758.5453); } ${PUT}
      void main(){ float c = floor(-uCam.z / uGap) + uN - float(gl_InstanceID), z = -c * uGap, d = uCam.z - z, r1 = h(c), r2 = h(c + 71.3), r3 = h(c + 133.7); bool low = mod(c, 5.) < 3.5; float x = (r1 - .5) * 92.; x += sign(x) * 2.5 + sin(uT * .035 + c) * 2.4; float s = 11. + r3 * 15., y = low ? -5.2 - r2 * 9. - abs(x) * .05 : 8.5 + r2 * 13.; float near = smoothstep(2.5, 15., d); x += sign(x) * 7. * (1. - near); y += (low ? -3. : 3.) * (1. - near) + sin(uT * .11 + c * 2.) * .35;
        put(vec3(x, y + uY, z), vec2(s, s * (.52 + .12 * r2)), floor(r2 * 3.99), r1 > .5 ? 1. : -1., near * smoothstep(128., 92., d), d / 150., r3); }`, this.u);
    this.m = m; this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = -2;
  }
  lift(y) { this.u.uY.value = y; }
  update(t, cam) { if (!this.mesh.visible) return; this.m.uniforms.uT.value = t; this.u.uCam.value.copy(cam); }
}
/* the gates between two months: they stand in the way, and draw aside as she comes through */
export class Gates {
  constructor(list) {
    const g = new THREE.InstancedBufferGeometry(); g.index = QUAD.index; g.setAttribute('position', QUAD.attributes.position); g.setAttribute('uv', QUAD.attributes.uv); list.sort((a, b) => a[2] - b[2]); g.instanceCount = list.length; g.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(l => l.slice(0, 4))), 4)); g.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(l => l.slice(4))), 3)); this.u = { uCam: { value: new THREE.Vector3() } };
    this.m = mat(`varying vec2 vU; varying vec3 vK; varying float vA, vS; attribute vec4 iP; attribute vec3 iS; uniform vec3 uCam; uniform float uT; ${PUT} void main(){ float d = uCam.z - iP.z, k = smoothstep(1.2, 11., d), side = iS.y; vec3 w = iP.xyz; w.x += side * (1. - k) * 5.5 + sin(uT * .16 + iS.z * 9.) * .25; w.y += (1. - k) * (iS.z - .5) * 3. + sin(uT * .2 + iS.z * 20.) * .12; put(w, vec2(iP.w, iP.w * .6), iS.x, side, smoothstep(1., 6.5, d) * smoothstep(52., 34., d), d / 170., iS.z); }`, this.u); this.mesh = new THREE.Mesh(g, this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = -1;
  }
  update(t, cam) { this.m.uniforms.uT.value = t; this.u.uCam.value.copy(cam); }
}
