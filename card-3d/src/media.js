/* Photos and videos, for the page and for the 3D cards. All videos are silent. */
import * as THREE from 'three';
import { VIDEO } from './card.js';
import { single } from './kit.js';
const base = import.meta.env.BASE_URL + 'media/';
export const jpg = k => `${base}${k}.jpg`, mp4 = k => `${base}${k}.mp4`, isVideo = k => k in VIDEO;
export function makeVideo(k) { const v = document.createElement('video'); v.muted = v.defaultMuted = v.loop = v.autoplay = v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.src = mp4(k); v.play().catch(() => {}); return v; }
/* a picture for the page */
export function pic(k) {
  if (!isVideo(k)) { const i = new Image(); i.src = jpg(k); i.alt = 'The two of us'; return i; }
  const o = VIDEO[k], v = makeVideo(k); v.setAttribute('aria-label', 'A short video of the two of us'); if (!o.turn) { v.poster = jpg(k); return v; }
  const box = document.createElement('span'); box.className = 'turned' + (o.up ? ' up' : o.turn > 0 ? ' cw' : ''); box.style.backgroundImage = `url(${jpg(k)})`; box.append(v); v.onerror = () => v.remove(); return box;
}
export const quiet = root => root.querySelectorAll('video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); });
addEventListener('touchend', () => document.querySelectorAll('video').forEach(v => { if (v.paused && v.getAttribute('src')) v.play().catch(() => {}); }), { passive: true });
setInterval(() => document.querySelectorAll('video').forEach(v => { if (v.paused && v.getAttribute('src')) v.play().catch(() => {}); }), 1200);

/* Is there a real picture in the video yet? Until then the photo stays up, so she never sees a black square. */
const probe = document.createElement('canvas'); probe.width = probe.height = 8; const pg = probe.getContext('2d', { willReadFrequently: true });
function showing(v) { try { pg.clearRect(0, 0, 8, 8); pg.drawImage(v, 0, 0, 8, 8); const d = pg.getImageData(0, 0, 8, 8).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return s > 64 * 12; } catch { return false; } }
/* A flat photo in the 3D world, cropped to fill w x h. */
let gpu; export const useRenderer = x => { gpu = x; };
const load = (src, ok) => { const i = new Image(); i.decoding = 'async'; const go = () => { const t = new THREE.Texture(i); t.needsUpdate = true; ok(t); }; i.onload = () => { i.onload = null; (i.decode ? i.decode() : Promise.resolve()).then(go, go); }; i.src = src; };
export function photoMesh(k, pickSize, done) {
  const g = new THREE.PlaneGeometry(1, 1), mat = new THREE.MeshBasicMaterial({ color: '#5b2a45' }), m = new THREE.Mesh(g, mat), o = VIDEO[k]; m.userData.k = k; let vid, vtex, dead = false, size;
  const uv = (srcA, turn, focus = .5) => { /* srcA: shape of the picture when upright */ const A = size.w / size.h, a = g.attributes.uv; let u0 = 0, v0 = 0, uw = 1, vh = 1; if (srcA > A) { uw = A / srcA; u0 = (1 - uw) * focus; } else { vh = srcA / A; v0 = (1 - vh) * (turn && VIDEO[k].up ? 1 - focus : .5); } [[0, 1], [1, 1], [0, 0], [1, 0]].forEach(([x, y], i) => { const u = u0 + x * uw, v = v0 + y * vh; if (turn === -1) a.setXY(i, v, 1 - u); else if (turn === 1) a.setXY(i, 1 - v, u); else a.setXY(i, u, v); }); a.needsUpdate = true; };
  load(jpg(k), t => { if (dead) { t.dispose(); return; } t.colorSpace = THREE.SRGBColorSpace; single(t); gpu?.initTexture(t); const A = t.image.width / t.image.height; size = pickSize(A); m.scale.set(size.w, size.h, 1); uv(A, 0, o?.focus); mat.map = t; mat.color.set('#fff'); mat.needsUpdate = true; m.userData.still = t; done?.(size, m); });
  m.userData.play = () => { if (!o || vid || dead) return; vid = makeVideo(k); vid.className = 'feed'; document.body.append(vid); vid.addEventListener('timeupdate', function once() { if (dead || !vid || vid.currentTime < .05 || !size || !showing(vid)) return; vid.removeEventListener('timeupdate', once); vtex = new THREE.VideoTexture(vid); vtex.colorSpace = THREE.SRGBColorSpace; const s = vid.videoWidth / vid.videoHeight; uv(o.turn ? 1 / s : s, o.turn || 0, o.focus); mat.map = vtex; mat.needsUpdate = true; }); };
  m.userData.keep = () => { if (vid?.paused) vid.play().catch(() => {}); };
  m.userData.stop = () => { if (!vid) return; vid.pause(); vid.removeAttribute('src'); vid.load(); vid.remove(); vtex?.dispose(); vid = vtex = null; if (m.userData.still && size) { const t = m.userData.still; uv(t.image.width / t.image.height, 0, o?.focus); mat.map = t; mat.needsUpdate = true; } };
  m.userData.dispose = () => { dead = true; m.userData.stop(); m.userData.still?.dispose(); mat.dispose(); g.dispose(); };
  return m;
}
