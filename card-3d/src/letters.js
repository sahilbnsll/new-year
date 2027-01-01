/* Solid paper letters that stand up one by one. */
import * as THREE from 'three';
import gsap from 'gsap';
import { Font } from 'three/addons/loaders/FontLoader.js';
import rozha from './generated/rozha.json';
import { fibres, sane } from './kit.js';
import { calm } from './util.js';

const font = new Font(rozha), R = rozha.resolution, cache = new Map();
function glyph(ch, bevel) { const key = ch + bevel; if (!cache.has(key)) { const s = font.generateShapes(ch, 1); cache.set(key, s.length ? new THREE.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelThickness: .03, bevelSize: bevel, bevelSegments: 3, curveSegments: 7 }) : null); } return cache.get(key); }
const adv = ch => (rozha.glyphs[ch] || rozha.glyphs['?']).ha / R;

export class Title {
  constructor(front, side, glow = '#000', edge = '#000', bevel = .012) { this.bevel = bevel; this.group = new THREE.Group(); this.mats = [fibres(new THREE.MeshLambertMaterial({ color: front, emissive: glow }), 1.4, .22), new THREE.MeshLambertMaterial({ color: side, emissive: edge })]; this.lines = []; this.group.visible = false; }
  /* lines: [text, letter height in metres, height above the group]. Anything wider than max is made smaller. */
  set(i, text, size, y, max) {
    const old = this.lines[i]; if (old) this.group.remove(old.g); const g = new THREE.Group(), w = [...text].reduce((a, c) => a + adv(c), 0), s = Math.min(size, max / w); let x = -w / 2; const letters = [];
    for (const ch of text) { const geo = glyph(ch, this.bevel), a = adv(ch); if (geo) { const p = new THREE.Group(), m = new THREE.Mesh(geo, this.mats); p.position.x = x + a / 2; m.position.x = -a / 2; p.add(m); g.add(p); letters.push(p); } x += a; } g.scale.setScalar(s); g.position.y = y; this.lines[i] = { g, letters }; this.group.add(g); sane(g); return letters;
  }
  rise(letters, delay = 0, gap = .042) { letters.forEach((p, i) => { gsap.killTweensOf([p.rotation, p.scale]); if (calm) { p.rotation.x = 0; p.scale.setScalar(1); return; } p.rotation.x = -1.75; p.scale.setScalar(.001); gsap.to(p.scale, { x: 1, y: 1, z: 1, duration: .25, delay: delay + i * gap }); gsap.to(p.rotation, { x: 0, duration: 1.15, delay: delay + i * gap, ease: 'elastic.out(1,.62)' }); }); }
  show() { this.group.visible = true; let n = 0; for (const l of this.lines) { this.rise(l.letters, n * .042); n += l.letters.length; } }
  hide() { if (!this.group.visible) return; for (const l of this.lines) l.letters.forEach((p, i) => gsap.to(p.rotation, { x: -1.7, duration: .45, delay: i * .014, ease: 'power2.in' })); gsap.delayedCall(.75, () => { this.group.visible = false; }); }
  update(t, x = 0, y = 0) { if (!this.group.visible) return; this.group.position.x = x * .84; this.group.position.y = (this.y || 0) + y * .84; if (!calm) for (const l of this.lines) l.letters.forEach((p, i) => { p.position.y = Math.sin(t * 1.3 + i * .45) * .012; }); }
}
