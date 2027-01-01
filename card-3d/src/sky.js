/* The sky: sheets of paper with holes cut through them, one behind another, all the way back to the moon.
   It is drawn on one surface, but every sheet is found by following the eye's own line of sight, so they slide past each other as the camera moves. */
import * as THREE from 'three';
import { col } from './util.js';
import { grainTex, cloudTex } from './kit.js';
import { rng } from './util.js';

/* the face of the moon: seas, craters and rays as a landscape, lit from the upper left */
const moonTex = (() => {
  const N = 384, H = new Float32Array(N * N), A = new Float32Array(N * N).fill(1), r = rng(19), nz = cloudTex.image.data, ns = (x, y) => nz[((Math.floor(y) & 255) * 256 + (Math.floor(x) & 255)) * 4] / 255, seas = [[-.4, .36, .36, .3], [-.12, .5, .22, .16], [.34, .3, .24, .2], [.5, .02, .2, .22], [-.5, -.06, .24, .3], [-.18, -.2, .2, .15], [.2, -.06, .17, .13]];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N * 2 - 1, y = j / N * 2 - 1, k = j * N + i, w = (ns(i * .9, j * .9) - .5) * .34; let sea = 0; for (const [a, b, c, d] of seas) { const e = Math.hypot((x - a) / c, (y - b) / d) + w * 1.6; sea = Math.max(sea, Math.min(1, Math.max(0, (1.12 - e) / .34))); } A[k] = 1 - .2 * sea * (.8 + .4 * ns(i * 2.3, j * 2.3)) - .07 * (ns(i * 1.7 + 40, j * 1.7) - .5); H[k] = (ns(i * 2, j * 2 + 90) - .5) * .5 * (1 - sea * .7) - sea * .25; }
  for (let c = 0; c < 74; c++) { const big = c < 9, R = big ? .05 + r() * .065 : .012 + r() * .026, a = r() * 6.283, d = Math.sqrt(r()) * .95, x = Math.cos(a) * d, y = Math.sin(a) * d, x0 = Math.max(0, Math.floor((x - R * 1.9 + 1) / 2 * N)), x1 = Math.min(N - 1, Math.ceil((x + R * 1.9 + 1) / 2 * N)), y0 = Math.max(0, Math.floor((y - R * 1.9 + 1) / 2 * N)), y1 = Math.min(N - 1, Math.ceil((y + R * 1.9 + 1) / 2 * N)); for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const e = Math.hypot(i / N * 2 - 1 - x, j / N * 2 - 1 - y) / R; if (e > 1.9) continue; const k = j * N + i; H[k] += R * 24 * (e < 1 ? e * e * 1.25 - .95 : .3 * Math.exp(-(e - 1) * 4.5)); if (e > .8 && e < 1.25) A[k] += .05; } }
  /* one young crater with bright rays */
  { const X = .2, Y = -.56; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N * 2 - 1 - X, y = j / N * 2 - 1 - Y, e = Math.hypot(x, y), a = Math.atan2(y, x), ray = Math.max(0, Math.sin(a * 7 + 1.3) * .6 + Math.sin(a * 11) * .5 - .25) * Math.exp(-e * 3.4) * Math.min(1, e * 14); A[j * N + i] += ray * .16 + .1 * Math.exp(-e * e * 900); } }
  const d = new Uint8Array(N * N * 4); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, hx = H[j * N + Math.min(N - 1, i + 1)] - H[j * N + Math.max(0, i - 1)], hy = H[Math.min(N - 1, j + 1) * N + i] - H[Math.max(0, j - 1) * N + i], sh = 1 + Math.max(-.22, Math.min(.16, (hx * .72 - hy * .7) * .62)), v = Math.max(0, Math.min(1, A[k] * sh * .84)); d[k * 4] = d[k * 4 + 1] = d[k * 4 + 2] = v * 255; d[k * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
})();

/* ramp: from the glow around the moon out to the nearest sheet. The rest lights the city. */
const mood = (ramp, hemi, ground, hemiI, key, keyI, haze, stars, lamps, mist = .5) => ({ ramp: ramp.map(col), hemi: col(hemi), ground: col(ground), hemiI, key: col(key), keyI, haze: col(haze), stars, lamps, mist });
export const MOODS = {
  night: mood(['#f2c777', '#4aa39c', '#23798a', '#175e72', '#114a5e', '#0d394c', '#0a2a3c'], '#8fb0dc', '#7a3560', 1.2, '#dfe4f4', 1.2, '#1d6474', 1, 1, .55),
  gala: mood(['#ffb53c', '#ff8534', '#f7525c', '#e02f70', '#b01c66', '#7d165b', '#531049'], '#d98ae0', '#8a1f78', 1.55, '#ffc9a8', 1.35, '#c02a78', .35, 1, .3),
  ember: mood(['#f4b468', '#b9588a', '#7b3b8c', '#54307c', '#3b2569', '#2a1c57', '#1c1446'], '#8f8ade', '#4c2558', 1.12, '#b6b4ff', .78, '#43296e', 1, 1, .5),
  voyage: mood(['#ffd08a', '#f58a86', '#c95d97', '#8b4aa0', '#5b3c92', '#3a2c78', '#241e5c'], '#e6c8ff', '#b0508c', 2.3, '#ffe9d0', 1.9, '#4d3a8c', 1, 1, .6),
  pre: mood(['#c98aa0', '#9a6c9c', '#7a5a96', '#5f4c88', '#493f78', '#383366', '#2b2954'], '#a99ae0', '#7a4a80', 1.45, '#d8c4f0', .9, '#6d5a98', .5, .9, .7),
  dawn: mood(['#ffeab0', '#ffd27e', '#ffb673', '#ffa67c', '#f78f8c', '#e58aa4', '#c58bb4'], '#ffd9cc', '#d8708a', 2.0, '#fff0cc', 1.75, '#ffc79a', 0, .15, .95)
};
const COLS = ['hemi', 'ground', 'key', 'haze'], NUMS = ['hemiI', 'keyI', 'stars', 'lamps', 'mist'];
const clone = m => ({ ramp: m.ramp.map(c => c.clone()), ...Object.fromEntries(COLS.map(k => [k, m[k].clone()])), ...Object.fromEntries(NUMS.map(k => [k, m[k]])) });

export class Sky {
  constructor() {
    this.now = clone(MOODS.night); this.from = clone(MOODS.night); this.to = MOODS.night; this.mix = 1;
    this.u = { uCam: { value: new THREE.Vector3() }, uMoon: { value: new THREE.Vector3(0, 74, -172) }, uR: { value: 24 }, uS: { value: 24 }, uCol: { value: this.now.ramp }, uSun: { value: 0 }, uTime: { value: 0 }, uStars: { value: 1 }, uFlash: { value: new THREE.Color(0, 0, 0) }, uFlashAt: { value: new THREE.Vector2() }, uPx: { value: .001 }, uGrain: { value: grainTex }, uBeat: { value: 0 }, uMoonT: { value: moonTex }, uCloud: { value: cloudTex }, uMist: { value: .5 } };
    const m = new THREE.ShaderMaterial({
      uniforms: this.u, depthTest: true, depthWrite: false, /* drawn after the city and only where nothing stands in front of it */
      vertexShader: 'varying vec3 vD; void main(){ vec4 v = inverse(projectionMatrix) * vec4(position.xy, 1., 1.); vD = mat3(inverse(viewMatrix)) * (v.xyz / v.w); gl_Position = vec4(position.xy, 1., 1.); gl_Position.z = gl_Position.w; }',
      fragmentShader: /* glsl */`
        varying vec3 vD; uniform vec3 uCam, uMoon, uCol[7], uFlash; uniform vec2 uFlashAt; uniform float uR, uS, uSun, uTime, uStars, uPx, uBeat; uniform sampler2D uGrain, uMoonT, uCloud; uniform float uMist;
        float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float hole(float i, float a){ float k = 2.05 + i * .98 + i * i * .1; float w = .3 + .7 * smoothstep(0., 2., i); return uS * k * (1. + w * (.07 * sin(a * 3. + i * 2.1 + uTime * .05 * (mod(i, 2.) * 2. - 1.)) + .045 * sin(a * 5. - i * 1.7 + uTime * .04) + .02 * sin(a * 9. + i * 4.))) + uBeat * (1.2 + i * .5); }
        void main(){
          vec3 rd = normalize(vD); /* far to the side the sheets would stretch for ever, so the sky bends around us there */ float fl = length(rd.xz); rd = normalize(vec3(rd.x, rd.y, min(rd.z, -.42 * fl))); float zz = min(rd.z, -.04);
          float t = (uMoon.z - uCam.z) / zz; vec2 p = uCam.xy + rd.xy * t - uMoon.xy; float r = length(p), px = uPx * t * 1.2;
          /* sheet after sheet, from the near one to the far one: where a sheet covers everything, whatever is behind it is never worked out */
          vec3 sum = vec3(0.), c; float T = 1.; float tex = float(textureSize(uGrain, 0).x) * .021;
          for (int i = 6; i > 0; i--) {
            float f = float(i), z = uMoon.z + f * 9., tt = (z - uCam.z) / zz; vec2 w = uCam.xy + rd.xy * tt - uMoon.xy; w.y *= .94; float d = length(w) - hole(f - 1., atan(w.y, w.x)), e = uPx * tt * 1.1, k = smoothstep(-e, e, d);
            if (k > 0.) {
              vec3 s = uCol[i] * (.93 + .14 * smoothstep(uS * 1.6, 0., d)) + uCol[i] * .5 * smoothstep(e * 2.6, e * .6, d) * .55;
              s *= 1. + (textureLod(uGrain, w * .021 + f * .37, max(0., log2(uPx * tt * tex))).r - .5) * .3;
              s += uFlash * (.22 + .9 * exp(-length(w + uMoon.xy - uFlashAt) * .028));
              sum += T * k * s;
            }
            T *= (1. - k) * mix(.52, 1., smoothstep(0., uS * .34, -d + uS * .02)); if (T < .003) break;
          }
          if (T >= .003) {
          c = mix(uCol[0] * 1.12, mix(uCol[0], uCol[1], .62) * .96, smoothstep(uR * .9, uS * 2.3, r)) * (1. + .5 * exp(-max(r - uR, 0.) / (uR * .5)) * (.5 + .1 * uSun));
          /* the moon, or the sun */
          float disc = smoothstep(px, -px, r - uR); vec2 q = p / uR;
          float lit = disc > 0. ? textureLod(uMoonT, q * .5 + .5, max(0., log2(px / uR * 192.))).r : .8, limb = 1. - .3 * smoothstep(.6, 1.02, length(q - vec2(-.14, .14)));
          vec3 moon = mix(vec3(.82, .6, .42), vec3(1.2, 1.1, .9), smoothstep(.5, .92, lit)) * limb * 1.03, sun = mix(vec3(1.35, .78, .2), vec3(1.5, 1.12, .5), smoothstep(1.05, .2, length(q)));
          c = mix(c * (1. - .35 * smoothstep(uR * 1.25, uR, r) * (1. - uSun)), mix(moon, sun, uSun), disc);
          sum += T * c; } c = sum;
          vec3 v = normalize(vD);
          /* stars: dust, small steady ones, and a few large ones with long rays. They are placed by compass direction, so they stay put whichever way the drone looks */
          if (uStars > .01) { vec2 g0 = vec2(atan(v.x, -v.z), v.y / max(length(v.xz), .05)); float away = smoothstep(uS * 1.5, uS * 3.4, r), mw = exp(-pow(dot(v, normalize(vec3(.62, .5, .42))) * 3.4, 2.)) * (.35 + .9 * textureLod(uCloud, g0 * vec2(.34, .5), 1.).r), s0 = 0.; vec3 st = vec3(0.);
            { vec2 g = g0 * 74., id = floor(g); float n = h21(id); vec2 f = fract(g) - .5 - (vec2(h21(id + 3.1), h21(id + 7.7)) - .5) * .8; s0 += step(.9 - mw * .34, n) * smoothstep(.15, .03, length(f)) * (.18 + .5 * fract(n * 91.)); }
            { vec2 g = g0 * 27., id = floor(g); float n = h21(id + 17.); vec2 f = fract(g) - .5 - (vec2(h21(id + 1.1), h21(id + 5.7)) - .5) * .7; float d = length(f), tw = .6 + .4 * sin(uTime * (.7 + n * 2.6) + n * 60.); st += step(.8, n) * (smoothstep(.085, .03, d) * 1.1 + .05 / (1. + d * d * 220.)) * tw * mix(vec3(1., .82, .62), vec3(.78, .9, 1.25), fract(n * 37.)); }
            { vec2 g = g0 * 9., id = floor(g); float n = h21(id + 41.); vec2 f = fract(g) - .5 - (vec2(h21(id + 2.1), h21(id + 8.7)) - .5) * .56; float d = length(f), tw = .5 + .5 * sin(uTime * (.5 + n * 1.5) + n * 50.), ray = .0016 / (abs(f.x) + .004) * smoothstep(.26 + .1 * tw, 0., abs(f.y)) + .0016 / (abs(f.y) + .004) * smoothstep(.2 + .08 * tw, 0., abs(f.x)); st += step(.72, n) * (smoothstep(.034, .012, d) * 1.7 + .012 / (.02 + d * d * 30.) * smoothstep(.34, .05, d) * .3 + ray * .9 * smoothstep(.34, .0, d)) * (.45 + .55 * tw) * vec3(1.15, 1.02, .84); }
            c += (st + s0 * vec3(.95, .95, 1.1)) * away * uStars + uCol[2] * mw * .26 * away * uStars; }
          /* thin clouds drift past in front of it all, silver where the moon is behind them */
          { float tt = (uMoon.z + 62. - uCam.z) / zz; vec2 w = uCam.xy + rd.xy * tt - uMoon.xy; float dm = length(w), lod = max(0., log2(uPx * tt * 1.1)); vec2 m1 = vec2(w.x * .0046 + uTime * .0021, w.y * .0118), m2 = vec2(w.x * .0112 + uTime * .0038, w.y * .027 + .3); float n = textureLod(uCloud, m1, lod).r * .66 + textureLod(uCloud, m2, lod + .6).r * .34, hgt = smoothstep(uS * 3.2, -uS * .5, w.y) * (.45 + .55 * smoothstep(-.02, .12, v.y)), a = smoothstep(.47, .78, n) * hgt * uMist; float rim = smoothstep(.47, .58, n) * smoothstep(.72, .56, n); vec3 cl = mix(uCol[2] * 1.15 + .03, uCol[0] * 1.25, exp(-dm / (uS * 1.7))) * (.82 + .5 * n) + uCol[0] * rim * exp(-dm / (uS * 2.2)) * .55 + uFlash * .7; c = mix(c, cl, a * .72 * (1. - .45 * smoothstep(uR * 1.15, uR * .9, dm))); }
          gl_FragColor = vec4(c, 1.);
        }` });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1000;
  }
  set(name) { this.from = clone(this.now); this.to = MOODS[name] || name; this.mix = 0; }
  /* colours travel outwards from the moon, one sheet at a time */
  update() {
    const { now: n, from: a, to: b, mix } = this;
    for (let i = 0; i < 7; i++) { const t = Math.min(1, Math.max(0, mix * 1.9 - i * .15)); n.ramp[i].copy(a.ramp[i]).lerp(b.ramp[i], t * t * (3 - 2 * t)); }
    for (const k of COLS) n[k].copy(a[k]).lerp(b[k], mix); for (const k of NUMS) n[k] = a[k] + (b[k] - a[k]) * mix; this.u.uStars.value = n.stars; this.u.uMist.value = n.mist;
  }
}
