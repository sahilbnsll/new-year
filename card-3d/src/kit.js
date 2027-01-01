/* Tools for building things out of coloured paper: every wall, dome and petal is a small shape that gets a colour and is glued into one mesh. */
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { rng } from './util.js';

export function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d', { willReadFrequently: true }), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/* seen at about its own size, so no smaller copies are needed; making those takes long */
export const single = t => { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };

const grain = canvasTex(256, 256, (g, w, h) => {
  const im = g.createImageData(w, h), r = rng(7);
  for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() - .5) * 120; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); g.globalAlpha = .55; g.drawImage(g.canvas, 1, 1); g.globalAlpha = 1;
  for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, a = r() * 6.3; g.strokeStyle = r() < .5 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.14)'; g.lineWidth = .8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7, x + Math.cos(a + .8) * 15, y + Math.sin(a + .8) * 15); g.stroke(); }
}, false);
grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
export const grainTex = grain;
/* soft noise without seams: clouds, smoke, fire and the face of the moon all come out of this one small picture */
export const cloudTex = (() => { const N = 256, r = rng(77), A = new Float32Array(N * N); let amp = 1; for (const P of [4, 8, 16, 32, 64]) { const g = Array.from({ length: P * P }, () => r()), c = N / P; for (let y = 0; y < N; y++) { const v = y / c, j = Math.floor(v), fy = v - j, sy = fy * fy * (3 - 2 * fy), j1 = (j + 1) % P; for (let x = 0; x < N; x++) { const u = x / c, i = Math.floor(u), fx = u - i, sx = fx * fx * (3 - 2 * fx), i1 = (i + 1) % P; A[y * N + x] += amp * ((g[j * P + i] * (1 - sx) + g[j * P + i1] * sx) * (1 - sy) + (g[j1 * P + i] * (1 - sx) + g[j1 * P + i1] * sx) * sy); } } amp *= .55; } let lo = 9, hi = -9; for (const v of A) { lo = Math.min(lo, v); hi = Math.max(hi, v); } const d = new Uint8Array(N * N * 4); for (let i = 0; i < A.length; i++) { const v = (A[i] - lo) / (hi - lo); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v * 255; d[i * 4 + 3] = 255; } const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
/* remember what was painted white before the soft shade is baked in, so it can still take the colour of its owner */
export function mark(g) { const c = g.attributes.color.array, a = new Float32Array(c.length / 3); for (let i = 0; i < a.length; i++) a[i] = Math.min(c[i * 3], c[i * 3 + 1], c[i * 3 + 2]) > .93 && Math.max(c[i * 3], c[i * 3 + 1], c[i * 3 + 2]) < 1.2 ? 1 : 0; g.setAttribute('aT', new THREE.BufferAttribute(a, 1)); return g; }

/* paper fibres on any lit material; scale = how many times the fibre pattern repeats per metre */
export function fibres(m, scale = .5, amount = .34) {
  m.onBeforeCompile = (s, r) => {
    s.uniforms.uGrain = { value: grain }; s.uniforms.uGs = { value: scale }; s.uniforms.uGa = { value: amount };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGp; varying vec3 vGn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGp = position; vGn = normal;\n#ifdef USE_INSTANCING\nvGp += instanceMatrix[3].xyz;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGp; varying vec3 vGn; uniform sampler2D uGrain; uniform float uGs, uGa;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ vec3 q = abs(vGn); vec2 u = q.z > .6 ? vGp.xy : q.x > .6 ? vGp.zy : vGp.xz; float a = texture2D(uGrain, u * uGs).r, b = texture2D(uGrain, u * uGs + vec2(.010, .014)).r, c = texture2D(uGrain, u * uGs * .13 + .37).r; /* fibres, the light catching on them, and large soft stains */ diffuseColor.rgb *= 1. + (a - .5) * uGa + (a - b) * uGa * .8 + (c - .5) * .3; }');
    m.userData.extra?.(s, r); 
  };
  m.customProgramCacheKey = () => 'fibres' + (m.userData.key || ''); return m;
}
/* a triangle with no area has no direction; give it one, or its black speck spreads through the glow */
export function sane(root) { root.traverse(o => { const a = o.geometry?.attributes?.normal?.array; if (!a || o.geometry.userData.sane) return; o.geometry.userData.sane = true; for (let i = 0; i < a.length; i += 3) { const l = Math.hypot(a[i], a[i + 1], a[i + 2]); if (!(l > .2)) { a[i] = a[i + 1] = 0; a[i + 2] = 1; } } }); return root; }
/* the soft edge of light around people and the things near them; its colour follows the sky */
export const paper = (scale, o = {}) => fibres(new THREE.MeshLambertMaterial({ vertexColors: true, ...o }), scale);

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
export const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz));
const unit = new THREE.BoxGeometry(1, 1, 1), tmp = new THREE.Color(), cut = {}, sliced = (a, b, c) => cut[a + '.' + b + '.' + c] ||= new THREE.BoxGeometry(1, 1, 1, a, b, c);

export class Kit {
  /* cell: large walls are divided into squares of about this size, so soft shade can lie on them */
  constructor(seed = 1, cell = 0) { this.g = []; this.r = rng(seed); this.cell = cell; }
  add(geo, color, m, flat = false) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.morphAttributes = {}; if (m) { g.applyMatrix4(m); if (m.determinant() < 0) flip(g); } if (flat) g.computeVertexNormals();
    const n = g.attributes.position.count, a = new Float32Array(n * 3), j = 1 + (this.r() - .5) * .07; tmp.set(color).multiplyScalar(j);
    for (let i = 0; i < n; i++) { a[i * 3] = tmp.r; a[i * 3 + 1] = tmp.g; a[i * 3 + 2] = tmp.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.g.push(g); return this;
  }
  /* a block standing on y, centred on x and z */
  box(x, y, z, w, h, d, c, ry = 0) { const n = v => this.cell ? Math.min(18, Math.max(1, Math.round(v / this.cell))) : 1; return this.add(this.cell ? sliced(n(w), n(h), n(d)) : unit, c, at(x, y + h / 2, z, 0, ry, 0, w, h, d)); }
  geo() { const g = mergeGeometries(this.g); g.groups = []; this.g = []; return g; }
  mesh(mat, cast = true, receive = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = cast; m.receiveShadow = receive; return m; }
}
function flip(g) { for (const k of ['position', 'normal']) { const a = g.attributes[k].array; for (let i = 0; i < a.length; i += 9) for (let j = 0; j < 3; j++) { const t = a[i + 3 + j]; a[i + 3 + j] = a[i + 6 + j]; a[i + 6 + j] = t; } } }
/* darken towards the ground, so things sit on it instead of floating */
export function ground(g, y0, y1, low = .55) { const p = g.attributes.position.array, c = g.attributes.color.array; for (let i = 0; i < p.length; i += 3) { const t = Math.min(1, Math.max(0, (p[i + 1] - y0) / (y1 - y0))), k = low + (1 - low) * t; c[i] *= k; c[i + 1] *= k; c[i + 2] *= k; } return g; }

/* ---------- shapes that come back again and again ---------- */
export const prism = (r0, r1, h, n = 8) => { const g = new THREE.CylinderGeometry(r1, r0, h, n).rotateY(Math.PI / n).translate(0, h / 2, 0).toNonIndexed(); g.computeVertexNormals(); return g; };
export const lathe = (pts, n = 14) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n);
/* the onion dome of Rajasthan, one metre in radius */
export const DOME = lathe([[1, 0], [1.1, .1], [1.13, .28], [1.04, .52], [.84, .76], [.58, .97], [.32, 1.13], [.14, 1.24], [.06, 1.36], [0, 1.4]], 14);
export const DOMEs = lathe([[1, 0], [1.1, .16], [.98, .5], [.6, .88], [.24, 1.12], [0, 1.36]], 9);
/* the same, for places nobody sees from close by */
export const KALASHs = lathe([[.06, 0], [.17, .16], [.05, .32], [.1, .42], [0, .8]], 5), DOMEt = lathe([[1, 0], [1.1, .2], [.78, .74], [.3, 1.08], [0, 1.36]], 8);
export const KALASH = lathe([[.05, 0], [.13, .06], [.17, .16], [.1, .27], [.05, .32], [.1, .39], [.09, .46], [.03, .52], [.015, .74], [0, .8]], 8);
/* the pointed battlement on every wall */
export const MERLON = (() => { const s = new THREE.Shape(); s.moveTo(-.5, 0); s.lineTo(-.5, .55); s.bezierCurveTo(-.5, .85, -.12, .9, 0, 1.2); s.bezierCurveTo(.12, .9, .5, .85, .5, .55); s.lineTo(.5, 0); const g = new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: false, curveSegments: 3 }); g.translate(0, 0, -.25); return g; })();
export function merlons(k, x0, x1, y, z, s, c) { const n = Math.max(2, Math.round((x1 - x0) / (s * 1.18))), d = (x1 - x0) / n; for (let i = 0; i < n; i++) k.add(MERLON, c, at(x0 + (i + .5) * d, y, z, 0, 0, 0, s)); }

/* a scalloped Rajput arch cut out of a sheet: w wide, legs to ys, top at y1 */
export function cusps(path, w, ys, y1, lobes = 7) {
  const pt = i => { const a = Math.PI * (1 - i / lobes); return [Math.cos(a) * w / 2, ys + Math.sin(a) * (y1 - ys)]; };
  path.moveTo(-w / 2, 0); path.lineTo(-w / 2, ys);
  for (let i = 0; i < lobes; i++) { const [x0, y0] = pt(i), [x1, yy] = pt(i + 1), mx = (x0 + x1) / 2, my = (y0 + yy) / 2, k = 1.34; path.quadraticCurveTo(mx * k, ys + (my - ys) * k, x1, yy); }
  path.lineTo(w / 2, 0); path.lineTo(-w / 2, 0); return path;
}
export function archSheet(w, h, aw, ys, y1, depth, lobes) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.holes.push(cusps(new THREE.Path(), aw, ys, y1, lobes)); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -depth / 2); }

/* ---------- drawings turned into soft solid shapes ---------- */
const loader = new SVGLoader();
export const svgShapes = d => loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap(p => p.toShapes());
export function puff(d, depth = 8, bevel = 7, seg = 4, curve = 9) {
  let g = new THREE.ExtrudeGeometry(typeof d === 'string' ? svgShapes(d) : d, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: curve });
  g.translate(0, 0, -depth / 2); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g.groups = []; g = mergeVertices(g, .01); g.computeVertexNormals(); return g;
}
/* a thread laid along a drawn line */
export function thread(d, r = 1, z = 0) {
  return loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap(p => p.subPaths.map(s => { const pts = s.getSpacedPoints(16).map(q => new THREE.Vector3(q.x, q.y, z)); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, r, 5); }));
}
export { M, mergeGeometries };
