/* Our rooftop: the wall we sit on, the two of us, the cat, the chai, the lamps, and the letter waiting on the string of lights. */
import * as THREE from 'three';
import { Kit, at, paper, fibres, canvasTex, prism, lathe, puff, thread, KALASH, archSheet, mergeGeometries } from './kit.js';
import { TAU, rng, clamp, lerp } from './util.js';
import { HEART } from './art.js';
import { Campfire, FIRE, SEAT, terrace } from './fire.js';
import { Lovebirds, strew, petalShape } from './nature.js';
import { marigold, rose, leafy, bush } from './plants.js';

const CORAL = '#f0857c', SALMON = '#f7a497', CREAM = '#ffe6d2', GOLD = '#ffb43c', TOP = .62;

function wallArt(g, w, h) {
  g.fillStyle = '#ee857c'; g.fillRect(0, 0, w, h); g.fillStyle = '#f9b3a4'; g.fillRect(0, 0, w, 40); g.fillStyle = '#fff0e2'; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc((i + .5) * w / 16, 40, w / 32, 0, Math.PI); g.fill(); } g.fillRect(0, 0, w, 8);
  for (let p = 0; p < 2; p++) {
    const x = (p + .5) * w / 2, W = w * .36, top = 120; const path = s => { const a = W * s; g.beginPath(); g.moveTo(x - a / 2, h); g.lineTo(x - a / 2, 250); for (let i = 0; i < 7; i++) { const q = k => { const t = Math.PI * (1 - k / 7); return [x + Math.cos(t) * a / 2, 250 - Math.sin(t) * (250 - top) * (.4 + s * .6)]; }, [x0, y0] = q(i), [x1, y1] = q(i + 1); g.quadraticCurveTo(x + ((x0 + x1) / 2 - x) * 1.3, 250 + ((y0 + y1) / 2 - 250) * 1.3, x1, y1); } g.lineTo(x + a / 2, h); g.closePath(); };
    g.fillStyle = '#fff0e2'; path(1.12); g.fill(); g.fillStyle = '#c8506a'; path(1.03); g.fill(); g.save(); path(.94); g.clip(); g.fillStyle = '#4b1740'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f29a8c'; g.lineWidth = 13; for (let i = -12; i < 24; i++) { g.beginPath(); g.moveTo(x - 260, i * 44); g.lineTo(x + 260, i * 44 + 520); g.moveTo(x + 260, i * 44); g.lineTo(x - 260, i * 44 + 520); g.stroke(); } g.restore();
    g.fillStyle = '#fff0e2'; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.beginPath(); g.ellipse(x + s * w * .215 + Math.cos(a) * 14, 120 + Math.sin(a) * 14, 9, 5, a, 0, TAU); g.fill(); }
  }
}

/* ---------- the two of us: my drawing from the paper card, cut out of thick card and rounded at the edges ---------- */
function us() {
  const him = new Kit(2), her = new Kit(4), K = (k, c, d, depth, bevel, z, m) => k.add(puff(d, depth, bevel), c, (m || at()).clone().premultiply(at(0, 0, z))), line = (k, c, d, r, z) => thread(d, r, z).forEach(t => k.add(t, c));
  /* him */
  K(him, '#e8b08c', 'M56 84H82V122H56Z', 16, 8, 0);
  K(him, '#1f9a96', 'M8 201C2 168 8 132 34 119 48 112 56 110 60 106 66 111 74 111 80 106 86 110 98 113 106 122 118 140 118 176 116 201Z', 22, 15, 0);
  for (const d of ['M12 182Q60 190 114 182', 'M11 166Q60 174 113 166', 'M14 150Q61 158 111 150', 'M21 135Q62 143 106 135']) line(him, '#15807f', d, 1.5, 25.4);
  line(him, '#15807f', 'M28 199C24 180 26 160 32 146', 1.3, 25.2); line(him, '#3cc4bd', 'M56 110Q70 119 84 110', 3.4, 23);
  for (const d of ['M40 76a7 9 0 1 0 8-6Z', 'M98 76a7 9 0 1 1-8-6Z']) K(him, '#e8b08c', d, 5, 2.4, 0);
  K(him, '#33202e', 'M45 88C36 62 42 38 58 32 64 26 76 26 82 31 98 36 104 60 95 88 91 99 84 102 80 103 74 99 66 99 60 103 54 101 48 97 45 88Z', 26, 17, 0);
  for (const d of ['M54 48Q62 38 72 40', 'M53 62Q60 50 74 52', 'M88 50Q92 60 90 72', 'M62 74Q70 64 82 70', 'M58 88Q68 80 84 88']) line(him, '#5d3f54', d, 1.2, 29.6);
  /* her, leaning in */
  K(her, '#d61f69', 'M96 201C94 172 98 148 114 139 128 131 150 131 160 141 174 158 176 182 176 201Z', 22, 14, 0);
  for (const [x, y] of [[158, 176], [166, 190], [150, 192], [112, 192], [163, 160], [140, 196], [126, 192]]) her.add(new THREE.SphereGeometry(2.1, 6, 5), '#ffc04a', at(x, y, 23));
  K(her, '#3b1f2f', 'M92 92C86 66 100 48 120 50 140 51 150 68 146 90 146 108 158 126 156 152 155 176 144 192 130 190 116 190 110 172 109 150 106 128 97 112 92 92Z', 26, 15, 9);
  for (const d of ['M104 74Q112 62 126 63', 'M112 100C122 124 118 152 126 180', 'M126 96C138 122 136 150 138 178', 'M138 92C146 116 148 140 146 160', 'M106 96C114 118 113 140 117 162']) line(her, '#6a3a50', d, 1.3, 36.6);
  const petal = puff('M0 0C-6 2-5 9 0 11 5 9 6 2 0 0Z', 1.5, 1, 2); for (const [x, y, s] of [[137, 72, 1.05], [126, 63, .8], [145, 85, .72]]) { for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r * 2; i++) her.add(petal, ['#e8730f', '#ff981f', '#ffc04a'][r], at(x, y, 37 + r * 2, 0, 0, i / (9 - r * 2) * TAU + r * .4, s * (1 - r * .24)).multiply(at(0, 0, 0, .3 + r * .2))); }
  /* his arm around her */
  K(him, '#25aaa4', 'M86 126C112 140 136 146 164 150 172 153 171 168 162 169 134 169 108 164 84 154Z', 12, 9, 40); for (const d of ['M104 139Q100 150 102 161', 'M122 145Q118 155 120 166', 'M140 149Q137 157 139 168']) line(him, '#15807f', d, 1.4, 54.4);
  K(him, '#e8b08c', 'M160 150C170 149 178 153 178 160 178 167 170 170 161 169Z', 9, 6, 40); for (const y of [155, 160, 165]) line(him, '#c98a66', `M166 ${y}H176`, .6, 50);
  /* her dupatta, over the wall */
  K(her, '#ffb03b', 'M150 170C166 178 170 196 178 214 184 232 196 240 192 252 184 258 172 252 168 244 160 224 154 204 146 192Z', 5, 4, 32); line(her, '#e8860f', 'M160 182C168 202 172 226 184 246', 1.2, 38); line(her, '#d61f69', 'M169 246Q180 254 191 250', 1.9, 38);
  const s = .0062, m = at(0, 0, 0, 0, 0, 0, s, -s, s).multiply(at(-94, -200, 0)), mat = paper(3.2), out = new THREE.Group();
  for (const [k, n] of [[him, 'him'], [her, 'her']]) { const g = k.geo(); const kk = new Kit(); g.applyMatrix4(m); const a = g.attributes; for (const q of ['position', 'normal', 'color']) { const r = a[q].array; for (let i = 0; i < r.length; i += 9) for (let j = 0; j < 3; j++) { const t = r[i + 3 + j]; r[i + 3 + j] = r[i + 6 + j]; r[i + 6 + j] = t; } } const mesh = new THREE.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.name = n; out.add(mesh); out[n] = mesh; }
  return out;
}
function cat() {
  const k = new Kit(6), add = (c, d, a, b, z) => k.add(puff(d, a, b), c, at(0, 0, z)), line = (d, r, z, c = '#c9743a') => thread(d, r, z).forEach(t => k.add(t, c));
  line('M26-6C52-4 62 22 50 44 44 56 52 66 60 62', 4.6, 8, '#e59a4f'); add('#f0a85c', 'M-32 0C-36-34-22-62 0-64 22-62 36-34 32 0Z', 18, 11, 0); add('#f0a85c', 'M-23-66C-26-82-24-98-20-104L-9-92Q0-95 9-92L20-104C24-98 26-82 23-66 16-54-16-54-23-66Z', 14, 7, 2);
  for (const d of ['M-8-86V-74', 'M0-89V-75', 'M8-86V-74']) line(d, 1.7, 15.6); for (const d of ['M-24-36Q-14-33-10-38', 'M-25-20Q-15-17-10-22', 'M24-36Q14-33 10-38', 'M25-20Q15-17 10-22']) line(d, 1.7, 19.6); return k;
}

/* ---------- clay lamps ---------- */
const BOWL = lathe([[0, .0], [.16, .0], [.2, .02], [.34, .12], [.4, .2], [.41, .225], [.37, .225], [.3, .17], [0, .15]], 20);
export const FLAME = lathe([[0, 0], [.055, .03], [.085, .09], [.08, .16], [.05, .25], [.02, .34], [0, .42]], 12);
export const flameMat = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 }, uPower: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'varying float vY; varying float vF; uniform float uTime, uPower; void main(){ vY = position.y / .42; vec3 p = position; mat4 m = modelMatrix;\n#ifdef USE_INSTANCING\nm = modelMatrix * instanceMatrix;\n#endif\nfloat s = m[3].x * 7. + m[3].z * 3.; p.x += sin(uTime * 9. + s + vY * 3.) * .03 * vY * vY; p.z += cos(uTime * 7. + s) * .018 * vY * vY; p.y *= (.92 + .1 * sin(uTime * 11. + s) + .05 * sin(uTime * 23. + s)) * uPower; p.xz *= mix(1., uPower, .5); vec4 w = m * vec4(p, 1.); vec3 n = normalize(mat3(m) * normal), v = normalize(cameraPosition - w.xyz); vF = abs(dot(n, v)); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'varying float vY; varying float vF; void main(){ vec3 c = mix(vec3(3.2, 2.3, 1.1), vec3(2.4, .75, .12), smoothstep(.1, .85, vY)); c = mix(vec3(.5, .55, 1.6), c, smoothstep(0., .16, vY)); gl_FragColor = vec4(c * pow(max(vF, 0.), 1.3), 1.); }'
});

export class Roof {
  constructor() {
    const g = this.group = new THREE.Group(), mat = this.mat = paper(1.5); this.small = [];
    /* wall */
    const art = canvasTex(1024, 640, wallArt); art.wrapS = THREE.RepeatWrapping; art.repeat.set(14, 1); const glow = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); for (const x of [.25, .75]) { const r = c.createRadialGradient(x * w, h, 4, x * w, h, h * .8); r.addColorStop(0, '#ffb050'); r.addColorStop(1, '#000'); c.fillStyle = r; c.fillRect((x - .17) * w, h * .3, w * .34, h); } }); glow.wrapS = THREE.RepeatWrapping; glow.repeat.set(14, 1);
    const wall = this.wall = new THREE.Mesh(new THREE.PlaneGeometry(14 * .99, TOP), new THREE.MeshLambertMaterial({ map: art, emissiveMap: glow, emissive: '#ff9a40', emissiveIntensity: .5 })); wall.position.set(0, TOP / 2, .29); wall.receiveShadow = true; g.add(wall);
    const k = new Kit(8); k.box(0, 0, 0, 14, TOP, .56, CORAL); k.box(0, TOP - .05, .02, 14, .075, .72, SALMON); k.box(0, TOP - .075, .02, 14, .03, .66, CREAM); k.box(0, -.3, 4, 14, .3, 8.4, '#c9586c'); const w = k.mesh(mat); g.add(w); g.add(terrace());
    /* kiosks that frame the view; they move apart on a wide screen */
    this.kiosks = [-1, 1].map(s => { const q = this.kiosk(mat); q.scale.x = s; g.add(q); return q; });
    this.lean = { him: 0, her: 0 }; this.couple = us(); this.couple.position.set(0, TOP + .02, .02); g.add(this.couple);
    /* chai for two, the cat, marigolds */
    const chai = new Kit(3); for (const x of [-.72, -.58]) { chai.add(lathe([[.036, 0], [.05, .15], [.046, .15], [.036, .02]], 12), '#fbe9da', at(x, TOP + .025, .1)); chai.add(lathe([[0, .01], [.038, .01], [.044, .115], [0, .118]], 12), '#b8642a', at(x, TOP + .025, .1)); } this.cups = chai.mesh(mat); g.add(this.cups);
    const s = .0036, c = cat(), cg = c.geo(); cg.applyMatrix4(at(0, 0, 0, 0, 0, 0, s, -s, s)); for (const q of ['position', 'normal', 'color']) { const r = cg.attributes[q].array; for (let i = 0; i < r.length; i += 9) for (let j = 0; j < 3; j++) { const t = r[i + 3 + j]; r[i + 3 + j] = r[i + 6 + j]; r[i + 6 + j] = t; } } this.cat = new THREE.Mesh(cg, mat); this.cat.castShadow = true; g.add(this.cat);
    this.pot = this.marigolds(mat); g.add(this.pot);
    /* lamps */
    this.bowls = new THREE.InstancedMesh(BOWL, fibres(new THREE.MeshLambertMaterial({ color: '#cf6233', side: THREE.DoubleSide }), 4), 9); this.flames = new THREE.InstancedMesh(FLAME, flameMat, 9); this.bowls.castShadow = true; g.add(this.bowls, this.flames); this.flames.frustumCulled = this.bowls.frustumCulled = false;
    this.warm = new THREE.PointLight('#ff9d4a', 2.2, 5.5, 1.6); this.warm.position.set(-.9, 1.15, .9); /* stands in the scene itself, always on: a lamp that comes and goes would force every material to be prepared again */
    /* the string of lights */
    this.bulbGeo = new THREE.SphereGeometry(.042, 10, 8).scale(1, 1.25, 1); this.bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.9, .75) }); this.wireMat = new THREE.MeshLambertMaterial({ color: '#f7cfc0' }); this.strings = new THREE.Group(); g.add(this.strings);
    this.letter = this.sealed(); g.add(this.letter); this.camp = new Campfire(this);
    this.branches = [-1, 1].map(s => { const b = this.bougainvillea(s); g.add(b); return b; });
    this.garden(mat); this.love = new Lovebirds(); g.add(this.love.group);
    this.steam = Array.from({ length: 2 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.09, .34, 1, 10), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: flameMat.uniforms.uTime, uS: { value: i * 2.3 } }, vertexShader: 'varying vec2 v; uniform float uTime, uS; void main(){ v = uv; vec3 p = position; p.x += sin(uv.y * 7. - uTime * 1.6 + uS) * .022 * uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }', fragmentShader: 'varying vec2 v; void main(){ float a = smoothstep(.5, .1, abs(v.x - .5)) * smoothstep(0., .25, v.y) * smoothstep(1., .35, v.y); gl_FragColor = vec4(vec3(1., .93, .88), a * .22); }' })); m.position.set(i ? -.58 : -.72, TOP + .35, .12); g.add(m); return m; });
  }
  /* marigold garlands along the wall, roses climbing the pillars, petals where somebody has strewn them */
  garden(mat) {
    const g = this.group, r = rng(44), fm = this.leafMat = leafy('#3a1810'), M = [], L = [], lf = new THREE.PlaneGeometry(.05, .16, 2, 4), la = lf.attributes.position; for (let i = 0; i < la.count; i++) { const t = la.getY(i) / .16 + .5; la.setXYZ(i, la.getX(i) * Math.sin(Math.PI * Math.min(1, t + .06)) * 1.2, la.getY(i), Math.abs(la.getX(i)) * .5 - t * t * .03); } lf.computeVertexNormals(); lf.setAttribute('color', new THREE.Float32BufferAttribute(new Array(la.count * 3).fill(1), 3));
    const ball = (x, y, z, s, c) => M.push([at(x, y, z, Math.PI / 2 + (r() - .5) * .5, r() * 6, 0, s), c]), H = ['#ffffff', '#ffe2a0', '#ffd0a0']; for (let i = -5; i < 5; i++) { const x0 = i * .99, n = 13; for (let j = 0; j <= n; j++) { const t = j / n; ball(x0 + t * .99, TOP - .075 - Math.sin(t * Math.PI) * .135, .385 + r() * .012, .029 + r() * .004, j % 3 === 1 ? H[1] : H[0]); } for (let j = 1; j < 5; j++) ball(x0, TOP - .075 - j * .052, .39, .027, H[j % 2]); for (const q of [-1, 0, 1]) L.push([at(x0 + q * .035, TOP - .15, .375, .1, 0, q * .5), ['#4f9a5c', '#6fb36a'][q & 1]]); ball(x0, TOP - .34, .39, .034, '#ff9ac0'); }
    const mg = marigold(); this.garlands = strew(mg, fm, M); g.add(this.garlands, this.mango = strew(lf, fm, L));
    const pink = rose('#ff5f92'), red = rose('#d61f55'); this.kiosks.forEach((q, ki) => { const A = [], B = [], V = []; for (const [px, pz, top] of [[-.46, .231, 1], [.46, .231, .8]]) { const n = 15, turn = r() * 6; for (let i = 0; i < n; i++) { const t = (i + r() * .5) / n * top, a = turn + t * 15, x = px + Math.cos(a) * .07, y = TOP + .06 + t * 1.24, z = pz + Math.sin(a) * .07; if (Math.sin(a) > -.55) (i % 3 ? A : B).push([at(x + Math.cos(a) * .025, y, z + Math.sin(a) * .025, 1.15, 0, 0, .036 + r() * .016), null]); for (let j = 0; j < 3; j++) { const b = a + (r() - .5) * 2; V.push([at(px + Math.cos(b) * .085, y + (r() - .5) * .09, pz + Math.sin(b) * .085, (r() - .5) * 1.2, -b + Math.PI / 2, (r() - .5) * 2.4, .62 + r() * .3), ['#3f8a5a', '#5aa868', '#2f7350'][j]]); } } } q.add(strew(pink, fm, A), strew(red, fm, B), strew(lf, fm, V)); });
    /* petals on the wall, and a heart of them on the floor around our fire */
    const pt = petalShape().scale(.05, .05, .05); pt.setAttribute('color', new THREE.Float32BufferAttribute(new Array(pt.attributes.position.count * 3).fill(1), 3)); const C = ['#e2316f', '#ff6f9f', '#c9205f', '#ffb0c4', '#ffb03b'], P = [], F2 = []; for (let i = 0; i < 64; i++) P.push([at((r() - .5) * 7.4, TOP + .032, -.16 + r() * .48, -Math.PI / 2 + (r() - .5) * .5, 0, r() * 6, .7 + r() * .6), C[i % 5]]); for (let i = 0; i < 260; i++) { const a = i / 260 * TAU, q = .96 + r() * .1, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); F2.push([at(.02 + x * .125 * q, .03 + r() * .02, 2.5 - y * .104 * q, -Math.PI / 2 + (r() - .5) * .7, (r() - .5) * .5, r() * 6, 1.1 + r() * .7), C[Math.floor(r() * 4)]]); } this.strewn = strew(pt, fm, P); g.add(this.strewn); this.camp.group.add(strew(pt, fm, F2));
    /* two pots of flowers where there is room for them */
    this.pots = [bush(5, ['#ff5f92', '#ff8fb4', '#ffd0dc']), bush(9, ['#b06cff', '#e28aff', '#fff0df'])].map((geo, i) => { const q = new THREE.Group(), k = new Kit(3); k.add(prism(.15, .2, .26, 14), i ? '#2f9a94' : '#c4562f'); k.add(prism(.215, .215, .05, 14), i ? '#4fbdb4' : '#dd7040', at(0, .24, 0)); const b = new THREE.Mesh(geo, fm); b.position.y = .24; b.scale.setScalar(.62); b.castShadow = true; q.add(k.mesh(mat), b); g.add(q); return q; });
  }
  kiosk(mat) {
    const k = new Kit(5), W = 1.16; for (const [x, z] of [[-.46, .42], [.46, .42], [-.46, -.42], [.46, -.42]]) { k.box(x, TOP, z * .55, .13, .1, .13, CREAM); k.add(prism(.052, .045, 1.24, 8), CORAL, at(x, TOP + .1, z * .55)); k.add(prism(.05, .085, .12, 8), SALMON, at(x, TOP + 1.3, z * .55)); }
    for (const z of [-.23, .23]) k.add(archSheet(1.06, .42, .8, .04, .31, .06, 7), SALMON, at(0, TOP + 1.3, z)); for (const x of [-.47, .47]) k.add(archSheet(.56, .42, .36, .04, .28, .06, 5), SALMON, at(x, TOP + 1.3, 0, 0, Math.PI / 2));
    k.box(0, TOP + 1.7, 0, W + .3, .05, .98, CREAM); k.box(0, TOP + 1.75, 0, W + .2, .04, .86, CORAL); k.box(0, TOP + 1.79, 0, W - .08, .1, .68, SALMON); for (let i = 0; i < 11; i++) k.add(new THREE.SphereGeometry(.03, 6, 5), CREAM, at(-W / 2 + .06 + i * (W - .12) / 10, TOP + 1.69, .48));
    const n = 16, prof = [[.96, 0], [1.08, .12], [1.1, .34], [.98, .64], [.74, .92], [.46, 1.14], [.2, 1.3], [.1, 1.42], [0, 1.48]], d = lathe(prof, n * 4), p = d.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), f = 1 + .035 * Math.abs(Math.cos(a * n / 2)) - .02; p.setX(i, x * f); p.setZ(i, z * f); } d.computeVertexNormals();
    k.add(d, CORAL, at(0, TOP + 1.89, 0, 0, 0, 0, .46, .52, .38)); k.add(lathe([[.3, 0], [.34, .05], [.2, .1], [0, .14]], 12), CREAM, at(0, TOP + 2.58, 0, 0, 0, 0, .5)); k.add(KALASH, GOLD, at(0, TOP + 2.63, 0, 0, 0, 0, .44)); return k.mesh(mat);
  }
  marigolds(mat) {
    const k = new Kit(7), r = rng(4); k.add(prism(.13, .19, .28, 14), '#c4562f', at(0, 0, 0)); k.add(prism(.205, .205, .06, 14), '#dd7040', at(0, .26, 0));
    const leaf = puff('M0 0C-9 6-9 20 0 30 9 20 9 6 0 0Z', 1, .8, 1), pet = puff('M0 0C-7 3-6 13 0 16 6 13 7 3 0 0Z', 1.2, .9, 1);
    for (let i = 0; i < 16; i++) k.add(leaf, ['#3d8366', '#4f9a72', '#2f6b56'][i % 3], at(0, .3, 0, 0, i * .8, .5 + r() * .5, .006 + r() * .002).multiply(at(0, 8, 0)));
    for (const [x, y, z, s] of [[0, .62, .06, 1.15], [-.17, .5, .09, .95], [.17, .52, .07, 1], [-.08, .46, .17, .8], [.1, .43, .17, .78], [.27, .66, -.02, .72], [-.27, .64, -.03, .7]]) for (let q = 0; q < 4; q++) { const n = 11 - q * 2; for (let i = 0; i < n; i++) k.add(pet, ['#e8730f', '#f58a16', '#ff9f24', '#ffc04a'][q], at(x, y, z + q * .014, -.15, 0, i / n * TAU + q * .5, s * .0056 * (1 - q * .2)).multiply(at(0, 0, 0, .28 + q * .2))); }
    return k.mesh(mat);
  }
  bougainvillea(side) {
    const g = new THREE.Group(), r = rng(side > 0 ? 5 : 9), n = side > 0 ? 66 : 104, curves = (side > 0 ? [[[.1, .1], [-.12, .1], [-.3, -.02]], [[.1, 0], [0, -.18], [-.05, -.46]]] : [[[-.1, .12], [.2, .14], [.46, .02]], [[-.1, .02], [.06, -.12], [.16, -.3]], [[-.1, -.1], [-.02, -.4], [.01, -.74]]]).map(c => new THREE.QuadraticBezierCurve3(...c.map(([x, y]) => new THREE.Vector3(x, y, (r() - .5) * .2))));
    const k = new Kit(3); curves.forEach(c => k.add(new THREE.TubeGeometry(c, 14, .008, 5), '#6b4a3c')); g.add(k.mesh(this.mat, false, false));
    const bend = (w, l) => { const p = new THREE.PlaneGeometry(w, l, 4, 5), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), t = (a.getY(i) + l / 2) / l, ww = Math.max(0, Math.sin(t * Math.PI)) ** .62 * (1 - t * .15); a.setXYZ(i, x * ww, t * l, x * x * 6 * ww + Math.sin(t * 2.2) * l * .22); } p.computeVertexNormals(); return p; };
    const m3 = []; for (let i = 0; i < 3; i++) m3.push(bend(.1, .115).applyMatrix4(at(0, 0, 0, .5, 0, i / 3 * TAU))); const bract = mergeGeometries(m3), leaf = bend(.085, .15), lam = o => fibres(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, ...o }), 7);
    const B = new THREE.InstancedMesh(bract, lam({ emissive: '#5a0a34' }), n), L = new THREE.InstancedMesh(leaf, lam({ emissive: '#06231c' }), n), c = new THREE.Color(), dots = new THREE.InstancedMesh(new THREE.SphereGeometry(.011, 6, 5), new THREE.MeshLambertMaterial({ color: '#fff3cf' }), n);
    for (let i = 0; i < n; i++) { const q = curves[i % curves.length].getPoint(Math.pow(r(), .8)), s = .52 + r() * .42, m = at(q.x + (r() - .5) * .14, q.y + (r() - .5) * .13, q.z + (r() - .3) * .2, (r() - .5) * 1, (r() - .5) * 1, r() * TAU, s); B.setMatrixAt(i, m); dots.setMatrixAt(i, m.clone().multiply(at(0, 0, .03))); B.setColorAt(i, c.set(['#e8347f', '#ff5b9a', '#d61f69', '#f2478c'][Math.floor(r() * 4)])); const p = curves[(i + 1) % curves.length].getPoint(r()); L.setMatrixAt(i, at(p.x + (r() - .5) * .2, p.y + (r() - .5) * .2, p.z - .05 - r() * .1, (r() - .5) * .9, (r() - .5) * .9, r() * TAU, .55 + r() * .42)); L.setColorAt(i, c.set(['#3d8366', '#4f9a72', '#2c6552'][i % 3])); }
    g.add(L, B, dots); return g;
  }
  sealed() {
    const g = new THREE.Group(), front = canvasTex(480, 336, (c, w, h) => { c.scale(4, 4); const P = (f, d) => { c.fillStyle = f; c.fill(new Path2D(d)); }; c.fillStyle = '#fbe3c8'; c.fillRect(0, 0, 120, 84); P('#f6d8b8', 'M0 84 52 38q8-6 16 0l52 46Z'); c.shadowColor = 'rgba(90,40,20,.4)'; c.shadowBlur = 10; P('#ffefd9', 'M0 0h120L66 46q-6 5-12 0Z'); c.shadowBlur = 0; c.strokeStyle = '#d61f69'; c.lineWidth = 2.4; c.setLineDash([7, 5]); c.stroke(new Path2D('M4 0 57 44q3 2 6 0L116 0')); });
    const box = new THREE.Mesh(new THREE.BoxGeometry(.42, .294, .014), [0, 0, 0, 0, 1, 0].map(i => new THREE.MeshLambertMaterial(i ? { map: front, emissive: '#5a3a30', emissiveMap: front } : { color: '#f3d2b0' }))); box.position.y = -.2; box.castShadow = true; g.add(box);
    const wax = (d, z) => { const k = new Kit(); k.add(puff(d, 3, 3, 3), '#c9205f', at(0, 0, 0, 0, 0, 0, .0035, -.0035, .0035)); const m = k.mesh(paper(4), true, false); m.position.set(0, -.2, .014 + z); return m; };
    this.waxL = wax('M0-19c-11 0-19 8-19 18s8 19 19 19l-3-9 5-9-5-8Z', .006); this.waxR = wax('M0-19l-3 11 5 8-5 9 3 9c11 0 19-9 19-19s-8-18-19-18Z', .006); const h = new Kit(); h.add(puff(HEART, 6, 6, 3), '#ff86ad', at(0, 0, 0, 0, 0, 0, .0009, -.0009, .0009)); this.waxH = h.mesh(paper(4), false, false); this.waxH.position.set(0, -.2, .034); g.add(this.waxL, this.waxR, this.waxH);
    const clip = new Kit(); clip.box(0, -.09, .01, .03, .1, .03, '#d9a05c'); g.add(clip.mesh(this.mat, false)); g.userData.swing = 0; return g;
  }
  /* fit the frame to the screen: half = how much of the wall is visible to either side */
  layout(half) {
    const x = this.kx = clamp(half * .985, 1.5, 3.7); this.kiosks[0].position.set(-x, 0, -.02); this.kiosks[1].position.set(x, 0, -.02); this.pot.position.set(-x + (half > 2 ? .95 : .46), TOP + .025, .16); this.catHome = [half > 2 ? x - .95 : .84, TOP + .025, .16]; this.seatCat(); this.pots.forEach((q, i) => { q.visible = half > 2.6; q.position.set((i ? 1 : -1) * (x - 1.55), TOP + .025, .02); q.userData.on = half > 2.6; });
    const spots = [[-1.02, .17, .72], [.98, .2, .6], [.78, .12, .5], [-2.1, .15, .7], [-2.9, .15, .6], [2.05, .15, .7], [2.6, .17, .55], [-3.2, .2, .7], [3.1, .2, .7]]; if (half < 2) { spots[0][0] = -.9; spots[1] = [1.34, .22, .5]; spots[2] = [.64, .24, .42]; }
    spots.forEach(([X, z, s], i) => { const m = at(X, TOP + .026, z, 0, i, 0, s * .36); this.bowls.setMatrixAt(i, m); this.flames.setMatrixAt(i, at(X, TOP + .026 + .06 * s, z, 0, 0, 0, s * .42)); }); this.bowls.instanceMatrix.needsUpdate = this.flames.instanceMatrix.needsUpdate = true; this.lampAt = new THREE.Vector3(spots[0][0], TOP + .1, spots[0][1]);
    this.strings.clear(); const a = new THREE.Vector3(-x + .5, 2.3, .15), b = new THREE.Vector3(x - .5, 2.3, .15), n = Math.round(clamp((b.x - a.x) * 4.4, 9, 27)); this.line = t => new THREE.Vector3(lerp(a.x, b.x, t), 2.3 - Math.sin(t * Math.PI) * (this.sag ?? clamp(x * .24, .36, .7)), .15);
    const pts = Array.from({ length: 30 }, (_, i) => this.line(i / 29)); this.strings.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 50, .007, 5), this.wireMat)); const im = this.bulbs = new THREE.InstancedMesh(this.bulbGeo, this.bulbMat, n), cap = new THREE.InstancedMesh(new THREE.CylinderGeometry(.018, .022, .045, 6), new THREE.MeshLambertMaterial({ color: '#6a3a50' }), n); for (let i = 0; i < n; i++) { const p = this.line((i + .5) / n); im.setMatrixAt(i, at(p.x, p.y - .075, p.z)); cap.setMatrixAt(i, at(p.x, p.y - .02, p.z)); } this.strings.add(im, cap);
    const l = this.line(.5 + clamp(.30 / x * 1.6, .1, .24)); this.letter.position.copy(l); this.letter.position.z += .05;
  }
  seatCat() { if (this.fireOn) this.cat.position.set(.2, .02, 3.12); else if (this.catHome) this.cat.position.set(...this.catHome); }
  /* pop up with the rest of the city */
  fold(t) { const f = (d, s = .5) => { const k = clamp((t - d) / s, 0, 1), c = 1.5; return Math.max(.001, 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2); }; this.kiosks.forEach((q, i) => q.scale.set(i ? 1 : -1, f(.35 + i * .06), 1)); this.couple.scale.set(1, f(.56), 1); this.couple.rotation.x = (1 - f(.56)) * -.5; this.pot.scale.setScalar(f(.66, .34)); this.cat.scale.setScalar(f(.7, .3)); this.cups.scale.y = f(.66, .3); this.pots.forEach(q => { q.scale.setScalar(f(.66, .34) * .9); q.visible = q.userData.on && t > .67; }); this.love.group.visible = t > .97; for (const o of [this.garlands, this.mango, this.strewn]) o.visible = t > .6; this.strings.scale.y = 1; this.strings.visible = t > .72; this.letter.scale.setScalar(f(.74, .26)); this.branches.forEach((b, i) => b.scale.setScalar(f(.5 + i * .1, .4) * (b.userData.s || 1))); this.flames.visible = this.bowls.visible = t > .7; [[this.couple, .56], [this.pot, .66], [this.cat, .7], [this.cups, .66], [this.letter, .74], ...this.kiosks.map((q, i) => [q, .35 + i * .06]), ...this.branches.map((q, i) => [q, .5 + i * .1])].forEach(([o, d]) => { o.visible = t > d + .01; }); this.steam.forEach(s => s.visible = t > .95); }
  place(half, top, z) { this.branches[0].position.set(-half, top, z); this.branches[1].position.set(half, top, z); const s = clamp(half / .86, 1, 1.5); this.branches.forEach((b, i) => { b.userData.s = half < 1.1 ? [.92, .74][i] : s; }); }
  update(dt, t, lamps) {
    flameMat.uniforms.uTime.value = t; if (this.fireOn) { const k = this.camp.glow || 0; this.warm.position.set(FIRE.x - .06 + Math.sin(t * 7.3) * .03, .72 + Math.sin(t * 11) * .03, FIRE.z + .42); this.warm.intensity = 7.5 * k; this.warm.distance = 7.5; } else { this.warm.position.set(-.9, 1.15, .9); this.warm.distance = 5.5; this.warm.intensity = (2.1 + Math.sin(t * 9) * .12 + Math.sin(t * 23) * .1) * (.25 + .75 * lamps); } this.wall.material.emissiveIntensity = .55 * lamps; this.bulbMat.color.setRGB(3.4 * lamps + .5, 2 * lamps + .42, .8 * lamps + .3);
    this.love.update(dt, t, this.line, this.onKiss);
    this.couple.him.scale.y = 1 + Math.sin(t * 1.5) * .006; this.couple.her.scale.y = 1 + Math.sin(t * 1.5 + .9) * .006; this.couple.her.rotation.z = Math.sin(t * .5) * .008 + this.lean.her; this.couple.him.rotation.z = this.lean.him; this.cat.rotation.z = Math.sin(t * .8) * .02;
    const L = this.letter, u = L.userData; u.swing *= Math.exp(-dt * 1.6); L.rotation.z = Math.sin(t * 1.1) * .05 + Math.sin(t * 11) * u.swing; L.rotation.y = Math.sin(t * .7) * .16; this.branches.forEach((b, i) => { b.rotation.z = Math.sin(t * .6 + i * 2) * .025; b.rotation.y = Math.sin(t * .43 + i) * .05; });
  }
}
