import '@fontsource/rozha-one/latin-400.css';
import '@fontsource/kalam/latin-400.css';
import '@fontsource/kalam/latin-700.css';
import './style.css';
import * as THREE from 'three';
import gsap from 'gsap';
import { CARD } from './card.js';
import { $, TAU, clamp, lerp, rand, pick, buzz, calm, phone } from './util.js';
import { Stage, HOME } from './stage.js';
import { City } from './city.js';
import { Roof } from './roof.js';
import { Sparks, Fireworks, Fans, Flock, Morning, PETALS, PAPERS, heartXY } from './fx.js';
import { Title } from './letters.js';
import { Months, makeEnv } from './months.js';
import { MONTHS } from './art.js';
import { Flight, CUES, LENGTH } from './flight.js';
import { FIRE, SEAT, BYFIRE, WISHCAM, slipMat } from './fire.js';
import { Follow } from './follow.js';
import { Magic } from './magic.js';
import { audio } from './audio.js';
import { pic, quiet, jpg, photoMesh, useRenderer } from './media.js';
import { sane, grainTex } from './kit.js';
import { shadeWorld } from './bake.js';
import { Lanterns, WishLantern } from './lanterns.js';
import { Clouds } from './clouds.js';
import { Birds, Drift, Fireflies, lightFrom } from './nature.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), root = document.documentElement, ready = window.__load || (() => {});
document.fonts.load('400 40px "Rozha One"'); document.fonts.load('700 40px Kalam');
/* let the picture on screen move on before the next big piece of work */
const breathe = () => new Promise(r => { const t = setTimeout(r, 80); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); r(); })); });

/* ---------- the world ---------- */
ready(.23, 'Cutting the paper'); await breathe();
const st = new Stage(), { scene, rig, moon } = st; ready(.34, 'Folding up Jaipur'); await breathe();
const city = new City(); ready(.56); await breathe();
const roof = new Roof(); ready(.67, 'Setting out two chais'); await breathe();
const sparks = new Sparks(), fans = new Fans(), petals = new Flock('petal', phone ? 260 : 380), confetti = new Flock('paper', 130), hearts = new Flock('heart', 90), lanterns = new Lanterns(), wish = new WishLantern(lanterns.u), clouds = new Clouds(), deck = new Clouds(), morning = new Morning();
const magic = new Magic(sparks, st), fw = new Fireworks(st, sparks, fans, audio), hello = new Title('#7a6a58', '#8e1440', '#f2e0c6', '#5a0a2c'), love = new Title('#a8195c', '#fff6e6', '#3a0820', '#8a7a68', .03);
const months = new Months(st, { sparks, hearts, confetti, petals }, audio, { change: monthCta, end: () => dawnAgain(), photo: (k, list) => view(list, list.indexOf(k)) });
makeEnv(st.r); useRenderer(st.r); scene.add(city.group, roof.group, sparks.mesh, fans.mesh, petals.mesh, confetti.mesh, hearts.mesh, lanterns.mesh, wish.group, clouds.mesh, deck.mesh, morning.group, hello.group, love.group, months.group); scene.add(roof.warm); sane(scene); ready(.78, 'Lighting the lamps'); await breathe();
const prints = new THREE.Group(); scene.add(prints);
/* who flies where: pigeons around the Hawa Mahal, egrets over the lake, parakeets past our roof, doves at sunrise, butterflies, and two swans who cross the clouds with her */
const birds = { pigeon: new Birds('pigeon', phone ? 20 : 28, { at: [0, 7.5, -41], r: [12, 2.6, 7], size: .62, hues: ['#ffffff', '#fff0f4', '#e6e0ff'] }), egret: new Birds('egret', 9, { at: [-86, 2, -52], r: [17, 2.4, 12], size: 1.15, close: true }), parrot: new Birds('parrot', 6, { at: [0, 4.6, -15], r: [13, 1.1, 8], size: .5, close: true, rate: .8 }), dove: new Birds('dove', phone ? 20 : 30, { at: [0, 13.5, -36], r: [17, 4.5, 9], size: .95, rate: .9 }), butterfly: new Birds('butterfly', 8, { at: [0, 1.75, 1.2], r: [1.5, .5, 1.1], size: .1, rate: 1.1, hues: ['#ff8fb4', '#ffc04a', '#8fd8ff', '#ffffff'] }), swan: new Birds('egret', 2, { at: [0, 80, 0], r: [9, 1.2, 5], size: 1.7, close: true, rate: .55, hues: ['#ffffff', '#ffd6e2'] }) };
const petalsWind = new Drift('petal', phone ? 110 : 170, ['#e2316f', '#ff6f9f', '#c9205f', '#ffc2d2', '#ff9a2e', '#ff5f92', '#fff0df'], .075), leavesWind = new Drift('leaf', phone ? 56 : 90, ['#5aa860', '#9ac25a', '#e8a53a', '#d9743a', '#3f8a5a'], .075), fireflies = new Fireflies(); scene.add(...Object.values(birds).map(b => b.mesh), petalsWind.mesh, leavesWind.mesh, fireflies.mesh);
/* petals, leaves, fireflies, and the flocks that are out, scene by scene */
const AIR = { opening: [.6, .4, 0, 'pigeon egret parrot'], roof: [.32, .3, .9, 'pigeon parrot'], count: [.3, .3, .8, 'pigeon'], midnight: [.9, .2, .3, 'pigeon'], hello: [.75, .25, .4, 'pigeon'], letter: [.5, .3, .6, 'pigeon'], burn: [.1, .34, 1, ''], wish: [.25, .3, 1, ''], ascend: [.4, .2, .5, ''], months: [.62, .08, 0, 'swan'], descend: [.4, .2, 0, 'dove'], dawn: [.45, .3, 0, 'dove'], done: [.85, .3, 0, 'dove butterfly'] }, aim = new THREE.Vector3();
function air(dt, t) { const [p, l, f, out] = AIR[phase] || [0, 0, 0, '']; petalsWind.want = p * (calm ? .4 : 1); leavesWind.want = l * (calm ? .4 : 1); fireflies.want = f; for (const k in birds) { birds[k].show(out.includes(k) && (k !== 'swan' || st.a > 1)); birds[k].update(dt, t); } lightFrom(st.sky.now, st.flash); const c = st.cam.position; aim.subVectors(rig.l, c).normalize(); petalsWind.update(dt, t, c, aim); leavesWind.update(dt, t, c, aim); fireflies.update(dt, t); if (birds.swan.on) birds.swan.c.set(rig.p.x + Math.sin(t * .11) * 2, rig.p.y + 2.6, rig.p.z - 21); }
const gust = k => { petalsWind.gust = leavesWind.gust = k; };
roof.onKiss = p => { if (phase !== 'roof' && phase !== 'hello' && phase !== 'done') return; puffHearts(p, 3, .07); };

/* ---------- helpers ---------- */
let phase = 'sealed', timers = [], lamps = 1, jumpTo = new URLSearchParams(location.search).get('at');
const later = (ms, f) => { const id = setTimeout(f, ms); timers.push(id); return id; }, stop = () => { timers.forEach(clearTimeout); timers = []; };
const fly = (p, l, d, ease = 'power2.inOut', delay = 0) => { const o = { duration: calm ? Math.min(d, .6) : d, ease, delay, overwrite: 'auto' }; if (p) gsap.to(rig.p, { x: p[0], y: p[1], z: p[2], ...o }); if (l) gsap.to(rig.l, { x: l[0], y: l[1], z: l[2], ...o }); };
const moonTo = (o, d, ease = 'power2.inOut') => gsap.to(moon, { ...o, duration: calm ? .4 : d, ease, overwrite: 'auto' });
function cta(list, note) { const row = $('ctaRow'), box = $('cta'); if (!list) { box.classList.remove('on'); return; } row.replaceChildren(...list.map(([t, f, c = '', dis], i) => { const w = document.createElement('span'), b = document.createElement('button'); w.className = 'tagwrap'; if (i % 2) w.style.transform = 'rotate(1.2deg)'; b.className = 'tag ' + c; b.textContent = t; b.disabled = !!dis; b.onclick = f; w.append(b); return w; })); $('ctaNote').hidden = !note; $('ctaNote').textContent = note || ''; box.classList.add('on'); }
function say(a, b) { $('slipwrap').hidden = !a; if (!a) return; $('slip').textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; $('slip').append(s); } if (!calm) $('slip').animate([{ transform: 'translateY(130px) rotate(3deg)', opacity: 0 }, { transform: 'rotate(-1.2deg)', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'both' }); }

/* ---------- words ---------- */
$('addrName').textContent = CARD.greeting; [CARD.alias, ...CARD.address].filter(Boolean).forEach((t, i) => { if (i) $('addrRest').append(document.createElement('br')); $('addrRest').append(t); });
$('dear').textContent = CARD.greeting + ','; $('cap').textContent = CARD.photoCaption; $('clipCap').textContent = CARD.videoCaption; $('snap').src = jpg(CARD.photo);
CARD.letter.forEach(t => { const p = document.createElement('p'); p.textContent = t; $('words').append(p); }); { const p = document.createElement('p'); p.className = 'sign'; p.textContent = 'Always yours, ' + CARD.from; $('words').append(p); }
{ const e = (n, dx, dy) => { let d = ''; for (let i = 0; i < n; i++) d += `l${dx * 2.2} ${dy * 2.2}a2.8 2.8 0 0 0 ${dx * 5.6} ${dy * 5.6}l${dx * 2.2} ${dy * 2.2}`; return d; }; $('perf').setAttribute('d', 'M0 0' + e(10, 1, 0) + e(12, 0, 1) + e(10, -1, 0) + e(12, 0, -1) + 'Z'); }

/* ---------- sizes that depend on the screen ---------- */
const TD = 3.4; /* how far the big letters stand from the camera */
function titles() { const px = 2 * st.tan * TD / st.H, w = 2 * st.half(TD) * .88; for (const [T, a, b] of [[hello, 'Happy New Year,', NAMES[nameAt]], [love, 'I love you,', CARD.name]]) { const sa = Math.min(.113 * st.W, .068 * st.H) * px, sb = Math.min(.172 * st.W, .104 * st.H) * px; T.set(0, a, sa, sb * .98, w); T.set(1, b, sb, 0, w); T.group.position.copy(st.spot(0, T === hello ? .235 : .165, TD)); T.y = T.group.position.y; T.group.rotation.x = .1; } }
const NAMES = [CARD.greeting, ...CARD.otherNames]; let nameAt = 0, nameTime = 0;
st.onsize = () => { roof.layout(st.half(7.6)); roof.place(st.half(3.9), 4.28, 3.7); titles(); placePrints(); st.shadows(); if (phase === 'months') { const s = months.stand(months.i); rig.p.copy(s.p); rig.l.copy(s.l); } root.style.setProperty('--vh', innerHeight / 100 + 'px'); };

/* ---------- the moon keeps the time ---------- */
let digits = '', note = '';
function face(a, b = '') { digits = a; note = b; $('big').textContent = a; $('small').textContent = b; $('small').hidden = !b; $('moon').classList.toggle('on', !!a); }
function dress() { if (!digits) return; const [x, y, r] = st.moonPx(), k = digits.length; $('moon').style.transform = `translate(${x}px,${y}px)`; $('big').style.fontSize = (k < 3 ? r * 1.35 : k >= 5 ? r * .68 : r * .78) + 'px'; $('big').style.top = (note ? -r * .1 : r * .03) + 'px'; $('small').style.fontSize = Math.max(12, r * .165) + 'px'; $('small').style.top = r * .4 + 'px'; }

/* ---------- 1. the envelope ---------- */
let covered = !jumpTo; /* while the paper hides the city, nothing behind it is drawn */
function motes(n, y, far) { const box = $('envelope'), o = $('hang').getBoundingClientRect(), cx = o.x + o.width / 2, cy = o.y + o.height * y; for (let i = 0; i < n; i++) { const m = document.createElement('i'), a = rand(0, TAU), v = rand(.3, 1) * far, k = rand(.35, 1.1), c = pick(['#fff3c8', '#ffcf6a', '#ff8fb4', '#ffb347']); m.className = 'mote'; m.style.cssText = `background:radial-gradient(closest-side,#fff,${c} 35%,transparent)`; box.append(m); const X = Math.cos(a) * v, Y = Math.sin(a) * v; m.animate([{ transform: `translate(${cx - 5}px,${cy - 5}px) scale(${k * 2})`, opacity: 1 }, { transform: `translate(${cx + X * .8}px,${cy + Y * .8 - 30}px) scale(${k * 1.5})`, opacity: 1, offset: .45, easing: 'ease-in' }, { transform: `translate(${cx + X}px,${cy + Y + far * .5}px) scale(0)`, opacity: 0 }], { duration: rand(900, 1900), easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' }).onfinish = () => m.remove(); } }
$('env').onclick = () => {
  const E = $('envelope'), env = $('env'), step = (ms, f) => later(calm ? ms * .25 : ms, f); if (phase !== 'sealed' || !E.classList.contains('ready')) return; phase = 'opening'; root.classList.add('started'); audio.start(); E.classList.add('busy'); { const now = getComputedStyle(env).transform; env.classList.remove('float'); env.style.transform = now; void env.offsetWidth; env.style.transform = ''; } env.classList.add('flip'); audio.paper();
  step(960, () => env.classList.add('press')); step(1120, () => { env.classList.add('crack'); audio.crack(); buzz([18, 30, 30]); if (!calm) motes(26, .6, o2()); covered = false; }); step(1480, () => { env.classList.add('open'); audio.paper(); }); step(2060, () => { env.classList.add('rise'); audio.paper(); audio.sweet(); if (!calm) motes(34, .3, o2() * 1.5); });
  step(3250, () => { E.classList.add('away'); $('paper').classList.add('part'); audio.whoosh(); unfold(); }); step(5600, () => { E.remove(); st.ts = []; st.still = false; });
};
const o2 = () => Math.min(st.W, st.H) * .42;
const fold = { c: 0, r: 0 };
function setFold() { city.fold(fold.c); roof.fold(fold.r); st.shadows(); }
/* the drone */
const drone = new Flight(); let flying = false, cue = -1;
function tell(i) { const b = $('tale'), q = Array.isArray(i) ? i : CARD.story?.[i]; if (Array.isArray(i)) i = 3; if (!q || !q[1]) { b.classList.remove('on'); return; } const write = (el, t, d) => { let j = 0; el.replaceChildren(...t.split(' ').flatMap(word => { const s = document.createElement('span'); s.textContent = word; j += word.length + 1; if (!calm) s.animate([{ opacity: 0, transform: 'translateY(.35em) rotate(6deg)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: d + (j - word.length) * 24, fill: 'backwards', easing: 'cubic-bezier(.2,1.2,.4,1)' }); return [s, document.createTextNode(' ')]; })); el.hidden = !t; }; write($('taleA'), q[0], 0); write($('taleB'), q[1], q[0] ? 380 : 80); b.setAttribute('aria-label', q.join('. ')); b.classList.add('on'); audio.chime(i); }
/* from one scene to the next: 'heart' closes a heart cut out of paper, 'cloud' drifts soft clouds in. Everything that has to change does so while nothing can be seen */
function through(kind, mid, { shut = .72, open = 1, col = kind === 'heart' ? '#5a1040' : '#ffd9cf', y = .5, hold = .12 } = {}) { const L = st.lens; gsap.killTweensOf(L); if (calm) { L.kind(2, col); shut = open = .28; } else L.kind(kind === 'heart' ? 0 : 1, col, .5, y); gsap.to(L, { k: 1, duration: shut, ease: kind === 'heart' ? 'power2.inOut' : 'sine.inOut', onComplete: () => { mid(); if (!calm) L.kind(kind === 'heart' ? 0 : 1, col, .5, .5); gsap.to(L, { k: 0, duration: open, delay: hold, ease: kind === 'heart' ? 'power2.inOut' : 'sine.inOut' }); } }); }
let even = 1 / 60; /* one late picture must not make the drone jump */
function droneFrame(dt) { if (!flying) return; even = lerp(even, Math.min(dt, .05), .1); drone.seek(drone.t + even); rig.p.copy(drone.p); rig.l.copy(drone.l); rig.roll = calm ? 0 : drone.roll; { const k = clamp((drone.t - LENGTH + 3.5) / 3.5, 0, 1); rig.sway = k * k * (3 - 2 * k); } const c = CUES.findIndex(([a, b]) => drone.t >= a && drone.t < b); if (c !== cue) { cue = c; if (c < 0) $('tale').classList.remove('on'); else tell(CUES[c][2]); } if (drone.t > LENGTH - 6) { rig.follow = lerp(.3, 1, clamp((drone.t - LENGTH + 6) / 5, 0, 1)); } if (drone.t >= LENGTH) land(); }
/* the same steady camera for the climb with her lantern */
function ride(f, soon) { f.build(false, .6, .7); const q = { t: 0 }; gsap.to(q, { t: f.length, duration: f.length, ease: 'none', onUpdate() { f.seek(q.t); rig.p.copy(f.p); rig.l.copy(f.l); if (soon && q.t > f.length - .5) { soon(); soon = null; } } }); }
function land() { if (!flying) return; flying = false; $('skip').hidden = true; rig.p.set(...HOME.p); rig.l.set(...HOME.l); rig.roll = 0; rig.sway = rig.follow = 1; rig.clear = 0; later(900, () => { $('tale').classList.remove('on'); cue = -1; }); arrive(); }
$('skip').onclick = () => { if (!flying) return; $('skip').hidden = true; cue = -1; $('tale').classList.remove('on'); audio.paper(); through('heart', () => { gsap.killTweensOf(fold); fold.c = fold.r = 1; setFold(); drone.t = Math.max(drone.t, LENGTH - 1.8); }); };
function unfold() {
  if (!calm) { phase = 'opening'; drone.build(st.a < 1); drone.seek(0); rig.p.copy(drone.p); rig.l.copy(drone.l); rig.clear = 1; rig.follow = .3; flying = true; Object.assign(moon, { y: .53, r: .3 }); gsap.to(fold, { c: 1, duration: 4.4, delay: .35, ease: 'none', onUpdate: setFold }); gsap.to(fold, { r: 1, duration: 2.4, delay: 2.4, ease: 'none', onUpdate: setFold, onComplete: setFold }); [.5, 1, 1.5, 2, 2.6, 3.2, 3.8].forEach(s => later(s * 1000, () => audio.paper())); later(1800, () => { if (flying) $('skip').hidden = false; }); return; }
  phase = 'opening'; const T = calm ? .6 : 3.9; fly(HOME.p, HOME.l, T, 'power3.inOut'); gsap.to(fold, { c: 1, duration: T * .86, ease: 'none', onUpdate: setFold }); gsap.to(fold, { r: 1, duration: T * .62, delay: T * .36, ease: 'none', onUpdate: setFold, onComplete: setFold }); moonTo({ y: .53, r: .3 }, T * .9, 'power2.out');
  [.3, .9, 1.4, 1.9, 2.4, 2.9].forEach(s => later(s * 1000, () => audio.paper())); later(T * 1000 + 250, arrive);
}
/* ---------- 2. the rooftop, before midnight ---------- */
let told = 0, tries = 0;
let nextStar = 0;
function arrive() { phase = 'roof'; nextStar = performance.now() + 7000; face('11:59', 'almost midnight'); say('Some windows are still dark.', 'Tap one. Each of them hides a note.'); later(5200, () => { if (phase === 'roof' && !told) startCta(); }); }
function startCta() { say(''); cta([['Start the countdown', count, 'hot']], told ? '' : 'Or keep tapping windows.'); }
function tapWindow(x, y) {
  let best = null, bd = 52; for (const w of city.windows) { if (w.name === 'hills') continue; const [a, b, ok] = st.project(w.p); if (!ok) continue; const d = Math.hypot(a - x, b - y) + (w.want ? 26 : 0) + (w.name === 'hawa' ? 0 : 9); if (d < bd) { bd = d; best = w; } } if (!best) return false;
  city.light(best); for (const w of city.windows) if (!w.want && w.p.distanceTo(best.p) < 2.6) w.at = performance.now() / 1000 + w.p.distanceTo(best.p) * .09; const p = best.p; for (let i = 0; i < 34; i++) { const a = rand(0, TAU), v = rand(.8, 5); sparks.add(p.x, p.y, p.z + .4, Math.cos(a) * v, Math.sin(a) * v + 1, rand(0, 2), pick(['#ffd27a', '#ffb03b', '#fff1dc']), rand(.5, 1.2), .3, 0, 2, 1.4); }
  audio.chime(told % 12); buzz(12); const n = told % CARD.windowNotes.length; told++; cta(null); say(CARD.windowNotes[n], told === CARD.windowNotes.length ? "That's all of them. The rest is waiting for midnight." : ''); stopCta && clearTimeout(stopCta); stopCta = later(told < 3 ? 4200 : 3200, () => { if (phase === 'roof') startCta(); }); return true;
}
let stopCta = 0;
/* the cat, the chai, the fire and the two of us answer when she touches them */
const puffHearts = (p, n, s = .17) => { for (let i = 0; i < n; i++) later(i * 70, () => hearts.add(V(p.x + rand(-.16, .16), p.y, p.z + .15), V(rand(-.42, .42), rand(.45, .95), rand(0, .2)), pick(['#ff5f97', '#fff0f4', '#ffd0dd', '#ffc22e']), s * rand(.75, 1.2), { life: 2.8, fall: -.3, /* facing us all the way up */ r: [0, rand(-.4, .4), rand(-.3, .3)], w: [0, rand(-.3, .3), rand(-.2, .2)] })); };
function tapThing(x, y) {
  const W = o => o.getWorldPosition(V()), list = [['cat', W(roof.cat).add(V(0, .17, 0)), .2], ['us', W(roof.couple).add(V(-.04, .72, 0)), .4]]; if (roof.love.place && roof.love.group.visible) list.push(['birds', roof.love.place.clone(), .17]); if (!roof.fireOn) list.push(['chai', V(-.65, .76, .1), .13]); else list.push(['fire', V(FIRE.x, .6, FIRE.z), .42]); let best, bd = 1e9; for (const [k, p, r] of list) { const [a, b, ok] = st.project(p); if (!ok) continue; const d = Math.hypot(a - x, b - y), R = Math.max(22, r * st.H / (2 * st.tan * p.distanceTo(st.cam.position))); if (d < R && d / R < bd) { bd = d / R; best = [k, p]; } } if (!best) return false; const [k, p] = best; buzz(15);
  if (k === 'cat') { audio.meow(); const y0 = roof.fireOn ? .02 : roof.catHome[1]; gsap.killTweensOf([roof.cat.position, roof.cat.scale]); gsap.timeline().to(roof.cat.scale, { y: .86, x: 1.08, duration: .1 }).to(roof.cat.position, { y: y0 + .16, duration: .2, ease: 'power2.out' }).to(roof.cat.scale, { y: 1.1, x: .95, duration: .2 }, '<').to(roof.cat.position, { y: y0, duration: .22, ease: 'power2.in' }).to(roof.cat.scale, { x: 1, y: 1, duration: .6, ease: 'elastic.out(1.2,.4)' }, '>-.03'); puffHearts(p, 3); }
  else if (k === 'us') { audio.chime(4); puffHearts(p.add(V(0, .4, 0)), 9); gsap.timeline().to(roof.lean, { her: .06, him: -.035, duration: .5, ease: 'sine.out' }).to(roof.lean, { her: 0, him: 0, duration: 1.4, ease: 'sine.inOut' }, '+=1.2'); } else if (k === 'birds') { audio.chirp(); roof.love.nudge(); puffHearts(p, 5, .09); } else if (k === 'chai') { audio.chime(7); puffHearts(p, 4, .12); } else { audio.whoosh(); roof.camp.power = 1.55; for (let i = 0; i < 50; i++) sparks.add(p.x + rand(-.15, .15), p.y, p.z, rand(-.5, .5), rand(.7, 2.6), rand(-.3, .3), pick(['#ffcf5a', '#ff8b33', '#ff5a1f']), rand(.7, 2), rand(.015, .04), 0, .9, -.5); }
  if (phase === 'roof' && CARD.touch?.[k]) { cta(null); say(CARD.touch[k]); clearTimeout(stopCta); stopCta = later(3400, () => { if (phase === 'roof') startCta(); }); } return true;
}
function tapLetter(x, y) { const p = roof.letter.getWorldPosition(V()); p.y -= .2; const [a, b] = st.project(p); if (Math.hypot(a - x, b - y) > Math.max(34, st.H * .045)) return false; roof.letter.userData.swing = .32; audio.paper(); buzz([20, 40, 20]); cta(null); say(CARD.notYet[Math.min(tries++, CARD.notYet.length - 1)], 'This opens at midnight.'); clearTimeout(stopCta); stopCta = later(3000, () => { if (phase === 'roof') startCta(); }); return true; }
function count() {
  if (phase !== 'roof') return; phase = 'count'; clearTimeout(stopCta); cta(null); say(''); audio.hush(); city.dim(.85); gsap.to({ v: lamps }, { v: .35, duration: 1.4, onUpdate() { lamps = this.targets()[0].v; } }); fly([0, 1.95, 6.5], [0, 7.6, -30], 10.5, 'sine.in'); let n = 10;
  const tick = () => { if (phase !== 'count') return; if (!n) { midnight(); return; } face(String(n)); $('live').textContent = n; st.beat = 3.4; audio.heartbeat(); buzz([25, 110, 18]); if (!calm) $('big').animate([{ transform: 'translate(-50%,-50%) scale(1.4)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,-50%) scale(.95)', opacity: 1 }], { duration: 960, easing: 'ease-out' }); n--; later(1000, tick); }; later(700, tick);
}
/* ---------- 3. midnight ---------- */
const skyAt = (x, y, d) => st.spot(x, y, d);
function crack() { const L = roof.letter; audio.crack(); for (const [m, x, z] of [[roof.waxL, -1, .9], [roof.waxR, 1, -.9]]) { gsap.to(m.position, { x: x * .22, y: -1.5, duration: 1.1, ease: 'power2.in' }); gsap.to(m.rotation, { z: z * 2, duration: 1.1 }); } gsap.to(roof.waxH.scale, { x: .001, y: .001, z: .001, duration: .3 }); gsap.to(L.position, { z: 3.4, y: 1.3, duration: 1.5, delay: .7, ease: 'power2.in' }); gsap.to(L.scale, { x: .001, y: .001, z: .001, duration: .25, delay: 2.1 }); }
function midnight() {
  phase = 'midnight'; document.title = `Happy New Year, ${CARD.petName}`; $('live').textContent = "It's midnight. Happy New Year."; audio.celebrate(); buzz([60, 60, 140]); crack(); $('flash').animate([{ opacity: 0 }, { opacity: calm ? .15 : .85, offset: .09 }, { opacity: 0 }], { duration: 1200, easing: 'ease-out' });
  face('2027'); if (!calm) $('big').animate([{ transform: 'translate(-50%,-50%) scale(.2) rotate(-14deg)' }, { transform: 'translate(-50%,-50%)' }], { duration: 900, easing: 'cubic-bezier(.3,1.7,.4,1)' }); st.beat = 7; st.mood('gala', 2.1, gsap); gsap.to({ v: lamps }, { v: 1, duration: .6, onUpdate() { lamps = this.targets()[0].v; } }); city.wave(V(0, 0, -45), 24); birds.pigeon.scare(); gust(1.6); fly([0, 2.25, 8], HOME.l, 1.1, 'back.out(1.6)'); fly(HOME.p, null, 2.6, 'sine.inOut', 1.3);
  const a = Math.min(st.a, 1.5) / .52, X = k => k * Math.min(1, st.a * 1.7) / Math.min(1, st.a * 1.7); [[-.66, -.02, 62, 11, 0], [.7, .02, 66, 12, .25], [0, .12, 72, 15, .6], [-.72, .66, 76, 11, .95], [.74, .6, 70, 12, 1.3]].forEach(([x, y, d, R, t]) => later(t * 1000, () => fw.rocket(skyAt(x, y, d), R, null || undefined)));
  [[-.72, -.02, 90, 6.8, .5], [.76, -.03, 92, 7.2, .7], [-.86, .76, 96, 6.2, 1.1], [.88, .64, 94, 6.4, 1.3], [.03, .0, 98, 6.6, .9]].forEach(([x, y, d, r, t]) => fans.open(skyAt(x, y, d), r * (calm ? .9 : 1), true, t));
  if (!calm) { for (let i = 0; i < 90; i++) { const q = rand(-Math.PI, 0), v = rand(2, 9); confetti.add(V(rand(-.4, .4), 3.2, -2), V(Math.cos(q) * v * .7, Math.abs(Math.sin(q)) * v * .8, rand(-2, 4)), pick(PAPERS), rand(.07, .13), { life: 9 }); } for (let i = 0; i < 70; i++) petals.add(skyAt(rand(-1.1, 1.1), rand(1.05, 1.9), rand(4, 14)), V(0, -1, 0), pick(PETALS), rand(.07, .12), { life: 13, fall: rand(.7, 1.3) }); }
  if (!calm) { const X = Math.min(roof.kx * .62, 2.2); for (const s of [-1, 1]) { magic.anar(s * X, .64, .12, 7, .5); if (X > 1.6) magic.anar(s * (X + .9), .64, .12, 6, 1); } audio.fizz(6); } moonTo({ y: .744, r: .172 }, 1.7); later(1700, () => fw.rocket(skyAt(0, .5, 90), 22, 'heart', false)); later(2300, () => { nameAt = 0; titles(); hello.show(); audio.paper(); }); later(3800, () => { phase = 'hello'; cta([['Read your letter', openLetter]], calm ? '' : 'Tap the sky, or draw on it.'); }); nextFw = performance.now() + 2600;
}
let nextFw = 0;
function show(now) { /* fireworks that keep going on their own */
  if (phase === 'roof' && !calm && now > nextStar) { nextStar = now + rand(7000, 13000); magic.shoot(); }
  const busy = { midnight: 1, hello: 1, letter: 3.2, burn: 2.6, wish: 2.4 }[phase]; if (!busy || now < nextFw || calm && phase !== 'hello') return; nextFw = now + rand(900, 1900) * busy; const side = Math.random() < .5 ? -1 : 1, v = rand(-.02, .8); fw.rocket(skyAt(side * rand(.25, 1), v, rand(64, 92)), rand(8, 15), pick([undefined, undefined, undefined, 'heart']), (v < .03 || v > .62) && Math.random() < .7);
}
function tapSky(x, y) { const u = x / st.W * 2 - 1, v = Math.max(-.05, 1 - y / st.H * 2); fw.rocket(skyAt(u, v, rand(58, 76)), rand(9, 14), pick([undefined, undefined, 'heart', 'willow']), v < .03 || v > .55); const now = performance.now(); if (now - nameTime < 700) return; nameTime = now; nameAt = (nameAt + 1) % NAMES.length; const sb = Math.min(.172 * st.W, .104 * st.H) * 2 * st.tan * TD / st.H; hello.rise(hello.set(1, NAMES[nameAt], sb, 0, 2 * st.half(TD) * .88), 0, .034); $('live').textContent = 'Happy New Year, ' + NAMES[nameAt]; audio.chime(nameAt); }

/* ---------- 4. the letter ---------- */
let rereading = false;
function openLetter() { phase = rereading ? 'reread' : 'letter'; cta(null); hello.hide(); face(''); $('closeLetter').textContent = rereading ? 'Back to the sunrise' : 'One more thing'; $('letter').scrollTop = 0; $('clipPic').replaceChildren(pic(CARD.letterVideo)); $('letter').classList.add('on'); audio.paper(); if (!rereading) fly([1.5, 1.62, 3.1], [-.25, 1.5, -1], 3.2, 'power2.inOut'); }
$('closeLetter').onclick = () => { $('letter').classList.remove('on'); later(600, () => { quiet($('clipPic')); $('clipPic').replaceChildren(); }); if (rereading) { rereading = false; phase = 'done'; endCta(); return; } if (phase !== 'letter') return; phase = 'turning'; audio.paper(); through('heart', burnScene, { shut: .85, open: 1.15 }); };
document.querySelectorAll('.photo').forEach((f, i) => f.onclick = () => view([CARD.photo, CARD.letterVideo], i));

/* ---------- 5. burn what stays in 2026 ---------- */
let toBurn = 0; const head = (a, b) => { $('leaveHead').textContent = a; $('leaveSub').textContent = b; };
function burnScene() {
  phase = 'burn'; $('leave').hidden = false; $('leave').classList.remove('gone'); $('wishBox').hidden = true; $('slips').replaceChildren(); toBurn = CARD.leaveBehind.length; burnt = 0; gsap.killTweensOf([rig.p, rig.l]); st.mood('ember', 1.6, gsap); roof.camp.set(true, st); rig.sway = .6; rig.p.set(-.9, 3.4, 9.2); rig.l.set(.1, 1.1, 0); fly(BYFIRE.p, BYFIRE.l, 3.2, 'power2.out'); head("Let's leave these in 2026.", 'Tap one, and we throw it in the fire.'); if (!toBurn) { wishScene(); return; }
  CARD.leaveBehind.forEach((t, i) => { const b = document.createElement('button'); b.className = 'scrap'; b.textContent = t; b.style.setProperty('--r', [-2.6, 1.9, -1.3, 2.5, -1.8][i % 5] + 'deg'); b.onclick = () => burn(b); $('slips').append(b); if (!calm) b.animate([{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: `rotate(var(--r))` }], { duration: 500, delay: 1300 + i * 120, fill: 'backwards', easing: 'cubic-bezier(.2,1.3,.4,1)' }); });
}
let burnt = 0;
/* a point in the world behind a spot on the page */
function behind(x, y, d) { const v = V(x / st.W * 2 - 1, 1 - y / st.H * 2, .5).unproject(st.cam).sub(st.cam.position).normalize(), f = V().subVectors(rig.l, rig.p).normalize(); return v.multiplyScalar(d / v.dot(f)).add(st.cam.position); }
function burn(b) {
  if (b.disabled) return; b.disabled = true; audio.paper(); buzz(15); const o = b.getBoundingClientRect(), D = 2.9, from = behind(o.x + o.width / 2, o.y + o.height / 2, D), w = Math.max(.34, b.offsetWidth / st.W * 2 * st.half(D)), n = burnt++; b.style.visibility = 'hidden';
  roof.camp.toss(b.textContent, from, w, n % 2 ? 'him' : 'her', { gsap, catchFire: p => {
    audio.crack(); audio.whoosh(); buzz(20); roof.camp.power = 1.5; st.light(new THREE.Color('#ff8b33'), .2); for (let i = 0; i < 90; i++) sparks.add(p.x + rand(-.12, .12), p.y + rand(-.05, .15), p.z, rand(-.55, .55), rand(.7, 2.9), rand(-.35, .4), pick(['#ffcf5a', '#ff8b33', '#ff5a1f']), rand(.8, 2.2), rand(.015, .04), 0, .9, -.5); for (let i = 0; i < 9; i++) confetti.add(V(p.x, p.y + .2, p.z), V(rand(-.4, .4), rand(.7, 1.7), rand(-.2, .3)), pick(['#3a1a2a', '#5a2a2a', '#2a1020']), .03, { life: 2.6, fall: -.5 });
  }, done: () => { const L = CARD.burnLines || []; if (phase !== 'burn') return; if (L.length) { const q = $('leaveSub'); q.textContent = L[Math.min(n, L.length - 1)]; q.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.2,1.4,.4,1)' }); } hearts.add(V(SEAT.x + rand(-.1, .5), SEAT.y + 1.15, SEAT.z + .1), V(rand(-.12, .12), rand(.45, .7), 0), pick(['#ff6f9f', '#ff4f93', '#ffd0dd']), .055, { life: 2.6, fall: -.35 });
    if (!--toBurn) later(calm ? 200 : 700, () => { if (phase === 'burn') allGone(); }); } });
}
/* nothing left but the two of us: the fire throws a heart into the sky */
function allGone() {
  head('All gone.', "It's just us now."); roof.camp.power = 1.8; audio.whoosh(); audio.sweet(); buzz([20, 50, 40]); st.light(new THREE.Color('#ff8b33'), .5); gsap.to(roof.lean, { her: .055, duration: 1.4, ease: 'sine.inOut' }); const y = 2.35, k = calm ? .5 : .62; for (let i = 0; i < 420; i++) { const a = rand(0, TAU), [x, h] = heartXY(a), q = i < 320 ? rand(.96, 1.03) : rand(.2, .95); sparks.add(FIRE.x - .5, y - .4, FIRE.z, x * q * k * 2.1, (h * q * k + .4) * 2.1, rand(-.05, .05), pick(['#ffcf5a', '#ff8b33', '#ff6f9f', '#ffb0c8']), rand(2.2, 3.5), rand(.03, .055), 0, 2.1, -.03); }
  later(calm ? 900 : 3300, () => { if (phase === 'burn') wishScene(); });
}
function wishScene() {
  phase = 'wish'; $('leave').hidden = false; $('leave').classList.remove('gone'); $('slips').replaceChildren(); head('Now send up a wish for 2027.', "Write it on the lantern. I won't peek."); $('wishBox').hidden = false; $('wishIn').value = ''; wish.write(''); audio.sweet(); if (!roof.fireOn) { st.mood('ember', 0); roof.camp.set(true, st); } rig.sway = .6; fly(WISHCAM.p, WISHCAM.l, 2.4); const k = .8, under = 1 - 2 * ($('leave').querySelector('p').getBoundingClientRect().bottom + 12) / st.H, /* hangs just below the words, whatever the screen */ s = st.spot(0, Math.min(.13, under - k * .96 / (4.4 * st.tan)), 4.4, WISHCAM); wish.group.visible = true; gsap.killTweensOf([wish.group.position, wish.group.scale, wish.group.rotation]); wish.group.rotation.set(0, 0, 0); wish.group.position.set(s.x, s.y - 1.6, s.z); wish.group.scale.setScalar(.2); gsap.to(wish.group.position, { y: s.y, duration: calm ? .2 : 1.5, delay: .7, ease: 'back.out(1.3)' }); gsap.to(wish.group.scale, { x: k, y: k, z: k, duration: 1.3, delay: .7, ease: 'back.out(1.3)' }); gsap.to(wish.light, { intensity: 5, duration: 1.2, delay: .9 });
}
$('wishIn').oninput = () => wish.write($('wishIn').value.trim()); $('wishIn').onblur = () => scrollTo(0, 0); $('wishIn').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); $('wishIn').blur(); } };
$('wishGo').onclick = () => { if (phase !== 'wish') return; $('wishIn').blur(); ascend(); };
/* where her lantern waits while she turns the months: in the open sky beside the calendar, or above it on a phone */
const rest = () => st.a < 1 ? [.5, .775, 19] : [.72, .46, 17], spotOf = new THREE.Vector3();
function ascend() {
  phase = 'ascend'; $('leave').classList.add('down'); $('wishBox').hidden = true; head('There it goes.', 'May every bit of it come true.'); audio.sweet(); buzz(20); lanterns.start(); const g = wish.group, s = months.stand(0), up = { p: [0, 12.6, 13.2], l: [0, .3, 2.5] }, B = calm ? 1600 : 7600, E = B / 1000 + 6.4, landed = () => { if (phase !== 'ascend') return; phase = 'months'; months.show(0); }; gsap.killTweensOf([g.position, g.rotation, rig.p, rig.l]);
  /* the lantern leads and the camera goes with it: first it rises over the palace, then it floats beside the two of us down there, then it climbs ahead of us into the clouds, and it waits above the calendar. The words are at the foot of the screen, so it keeps to the upper half */
  { const from = Follow.seen(st, g.position), slim = st.a < 1, clock = gsap.globalTimeline, t0 = clock.time(), way = new Follow(calm ? [[0, ...from], [B / 1000, .2, .2, 6], [E, ...rest()]] : [[0, ...from], [2.1, .05, .26, 5.2], [4.4, slim ? .36 : .26, .25, 5.4], [7.4, slim ? .42 : .32, .27, 5.6], [9.3, .2, .12, 5.8], [11.2, .06, .1, 7], [12.9, slim ? .34 : .5, .36, 11.5], [E, ...rest()]]), lean = new THREE.Vector3();
    st.held = () => { if (phase !== 'ascend') { st.held = null; return; } const t = clock.time() - t0; Follow.place(st, way.at(t), g.position); st.cam.getWorldDirection(lean); const k = Math.min(1, t / 2); g.rotation.x = Math.asin(clamp(lean.y, -1, 1)) * .42 * k; /* tipped towards us when we look down on it, so her wish can still be read */ g.rotation.z = Math.sin(t * 1.1) * .05 * k; }; }
  /* up over our own roof first: the two of us by the fire, and every other roof letting a lantern go */
  if (!calm) { const a = rig.p.toArray(), b = rig.l.toArray(), q = s.p.toArray(), w = s.l.toArray(), end = B / 1000 + 6.4; ride(new Flight([[0, a, b], [1.7, [a[0], a[1] + .25, a[2] + .3], [b[0], b[1] + .9, b[2]]], [6.3, up.p, up.l, 1, 1], [8.3, [0, 14.4, 13.9], [0, 1.2, 1.6], 1, 1], [10.9, [q[0] * .4, 38, lerp(13.9, q[2], .45)], [w[0] * .4, 33, -14]], [end, q, w]]), landed); gsap.to(rig, { sway: 0, duration: 1.2 }); gsap.to(rig, { sway: .6, duration: 2, delay: end }); gsap.to(rig, { clear: 1, duration: 3, delay: 1.6 }); later(4300, () => { if (phase === 'ascend') head('Look, down there.', "That's us."); }); }
  later(B - 400, () => $('leave').classList.add('gone')); later(B + 400, () => { $('leave').hidden = true; $('leave').classList.remove('down'); }); later(B + 1900, () => tell(CARD.between?.months)); later(B + 5600, () => $('tale').classList.remove('on'));
  later(B, () => { const d = 6.4; clouds.mesh.visible = deck.mesh.visible = true; clouds.lift(months.Y - 1); deck.lift(36); st.mood('voyage', 4.6, gsap); moonTo({ y: .7, r: .14, x: st.a < 1 ? -.56 : -.46 }, 4.6); gsap.to(rig, { follow: .03, clear: 0, duration: d * .6, ease: 'sine.inOut' }); if (calm) { gsap.killTweensOf([rig.p, rig.l]); gsap.to(rig.p, { x: s.p.x, y: s.p.y, z: s.p.z, duration: d, ease: 'power2.inOut' }); gsap.to(rig.l, { x: s.l.x, y: s.l.y, z: s.l.z, duration: d, ease: 'power2.inOut' }); } months.make(0); months.group.visible = true; fans.closeAll(); later(1500, () => { petals.clear(); confetti.clear(); }); later(d * 1000 * .62, () => { city.group.visible = roof.group.visible = false; }); if (calm) later(d * 1000 - 500, landed); });
}
/* ---------- 7. twelve months ---------- */
function monthCta(i) { $('live').textContent = `${MONTHS[i]} 2027. ${CARD.wishes[i]}`; cta([...(i ? [['Back', () => months.go(-1), 'small']] : []), [i < 11 ? MONTHS[i + 1] : 'Bring on the sunrise', () => months.go(1), i < 11 ? '' : 'hot']], i === 0 ? 'Scratch the gold. Swipe for the next month.' : ''); }
/* ---------- 8. back down, for the first sunrise ---------- */
let rise = 0, holding = false;
function dawnAgain() {
  if (phase !== 'months') return; phase = 'descend'; cta(null); const T = calm ? .3 : 1; gsap.to(rig.p, { y: '+=7', z: '-=3', duration: 1.9 * T, ease: 'sine.in' }); audio.whoosh?.();
  through('cloud', () => { months.clear(); wish.group.visible = false; lanterns.mesh.visible = false; gsap.killTweensOf([rig.p, rig.l, rig, moon]); fans.hide(); toDawnSky(); rig.follow = 1; rig.p.set(0, 44, 15); rig.l.set(0, 30, -30); rig.roll = 0; clouds.lift(30); deck.mesh.visible = false; rig.sway = 0; gsap.to(rig, { sway: 1, duration: 2, delay: 4 * T }); fly(HOME.p, HOME.l, 5.2 * T, 'sine.inOut'); later(900 * T, () => tell(CARD.between?.dawn)); later(4300 * T, () => $('tale').classList.remove('on')); later(5300 * T, () => { clouds.mesh.visible = deck.mesh.visible = false; phase = 'dawn'; rise = 0; $('ctaDawn').classList.add('on'); }); }, { shut: 1.5, open: 2.1 });
}
function toDawnSky() { city.group.visible = roof.group.visible = true; roof.letter.visible = false; roof.camp.set(false, st); rig.sway = 1; roof.lean.her = 0; st.mood('pre', 0); Object.assign(moon, { x: 0, y: -.5, r: .165 }); roof.sag = .1; roof.layout(st.half(7.6)); st.sky.u.uSun.value = 1; city.dim(.55); lamps = .9; st.shadows(); }
function sunFrame(dt) {
  if (phase !== 'dawn' || !holding && rise === 0) return; if (!rise) { st.sky.set('dawn'); } rise = clamp(rise + (holding ? dt / 3.6 : -dt / 2.2), 0, 1); const e = rise * .6 + .4 * rise * rise * (3 - 2 * rise); st.sky.mix = e; moon.y = lerp(-.5, .725, e); lamps = .9 * (1 - e * .8); $('hold').style.setProperty('--p', rise.toFixed(3)); if (rise === 1) finale();
}
function finale() {
  phase = 'done'; holding = false; $('ctaDawn').classList.remove('on'); audio.sunrise(); buzz([30, 60, 90]); st.beat = 5; st.light(new THREE.Color('#ffd98a'), .5); morning.start(); $('live').textContent = `I love you, ${CARD.name}. Here's to 2027, and to us.`; gsap.to(roof.lean, { her: .05, duration: 2 });
  const n = calm ? 90 : phone ? 170 : 230, D = 15, pts = []; let last = heartXY(0), len = 0; for (let i = 1; i <= 400; i++) { const q = heartXY(i / 400 * TAU); len += Math.hypot(q[0] - last[0], q[1] - last[1]); pts.push([len, q]); last = q; } const k = .255; for (let i = 0, j = 0; i < n; i++) { while (pts[j][0] < i / n * len) j++; const [x, y] = pts[j][1], q = 1 + rand(-.07, .07), h = st.spot(x * q * k / st.a, .715 + y * q * k, D + rand(-.5, .5)); petals.add(st.spot(rand(-1.5, 1.5), rand(-1.2, -.2), D), V(0, 1, 0), pick(['#d61f69', '#e83a7d', '#b3164f', '#ff6fa3', '#c9205f']), rand(.13, .21), { home: h, wait: rand(0, 1.5), life: 1e9 }); }
  if (!calm) for (let i = 0; i < 60; i++) petals.add(skyAt(rand(-1.1, 1.1), rand(1.05, 2.4), rand(4, 11)), V(0, -1, 0), pick(PETALS), rand(.07, .12), { life: 14, fall: rand(.6, 1.1) });
  later(600, () => { titles(); love.show(); }); later(1700, hangPrints); later(3000, endCta);
}
function endCta() { if (phase !== 'done') return; cta([['Our photos', () => view(CARD.stringPhotos, 0), 'hot small'], ['Your letter', () => { rereading = true; openLetter(); }, 'small'], ['Replay', replay, 'small']], "Here's to 2027, and to us."); }
/* photos on the string of lights */
function hangPrints() { clearPrints(); const n = st.a < 1 ? 4 : 6, h = st.a < 1 ? .37 : .46; CARD.stringPhotos.slice(0, n).forEach((k, i) => { const g = new THREE.Group(), m = photoMesh(k, a => { a = clamp(a, .8, 1.25); return { w: h * Math.min(a, 1), h: h * Math.min(a, 1) / a }; }, ({ w, h: hh }) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w + .05, hh + .09, .012), months.frame); b.position.y = -.012; b.position.z = -.008; b.castShadow = true; const c = new THREE.Mesh(new THREE.BoxGeometry(.022, .075, .03), roof.wireMat); c.position.y = hh / 2 + .045; const f = new THREE.Group(); f.add(b, m, c); f.position.y = -hh / 2 - .05; g.add(f); gsap.from(g.scale, { x: .001, y: .001, z: .001, duration: .8, delay: i * .13, ease: 'back.out(1.8)' }); }); m.material.toneMapped = false; g.userData = { m, i, n }; m.userData.play(); prints.add(g); }); placePrints(); }
function placePrints() { prints.children.forEach(g => { const { i, n } = g.userData, t = (i + .5) / n * .92 + .04, p = roof.line(t); g.position.set(p.x, p.y, p.z + .07 + (i % 2) * .03); }); }
function clearPrints() { [...prints.children].forEach(g => { g.userData.m.userData.dispose(); prints.remove(g); }); }
function replay() {
  stop(); gsap.killTweensOf([rig.p, rig.l, rig, moon]); cta(null); love.hide(); clearPrints(); petals.clear(); hearts.clear(); morning.group.visible = false; phase = 'opening'; audio.hush(); told = tries = 0; through('heart', () => { st.mood('night', 0); roof.lean.her = 0; fans.hide(); st.sky.u.uSun.value = 0; gsap.killTweensOf(moon); Object.assign(moon, { x: 0, y: .05, r: .1 }); moonTo({ y: .53, r: .3 }, 1.9, 'back.out(1.3)'); resetLetter(); st.shadows(); lamps = 1; rig.p.set(...HOME.p); rig.l.set(...HOME.l); later(1700, arrive); }, { shut: .9, open: 1.2 });
}
function resetLetter() { const L = roof.letter; L.visible = true; L.scale.setScalar(1); gsap.killTweensOf([L.position, L.scale, roof.waxL.position, roof.waxR.position]); roof.waxL.position.set(0, -.2, .02); roof.waxR.position.set(0, -.2, .02); roof.waxL.rotation.z = roof.waxR.rotation.z = 0; roof.waxH.scale.setScalar(1); roof.sag = undefined; roof.layout(st.half(7.6)); }
const hold = $('hold'), press = v => { holding = v && phase === 'dawn'; };
hold.addEventListener('pointerdown', e => { if (e.button === 0) { press(true); try { hold.setPointerCapture(e.pointerId); } catch { /* not every browser can */ } } }); ['pointerup', 'pointercancel', 'lostpointercapture', 'blur', 'keyup'].forEach(k => hold.addEventListener(k, () => press(false))); hold.addEventListener('contextmenu', e => e.preventDefault()); hold.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); hold.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(true); } });

/* ---------- looking at a photo ---------- */
let album = [], showing = 0;
function view(list, i) { album = list; showing = i % list.length; quiet($('big1')); $('big1').replaceChildren(pic(list[showing])); $('moreHint').hidden = list.length < 2; $('moreHint').textContent = `Tap the photo for the next one. ${showing + 1} of ${list.length}`; $('viewer').classList.add('on'); audio.paper(); if (!calm) $('big1').animate([{ transform: 'translateY(60px) rotate(5deg) scale(.86)', opacity: 0 }, { transform: 'rotate(-1.6deg)', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,1.2,.4,1)' }); }
const closePic = () => { $('viewer').classList.remove('on'); setTimeout(() => { if (!$('viewer').classList.contains('on')) { quiet($('big1')); $('big1').replaceChildren(); } }, 500); };
$('big1').onclick = () => album.length > 1 ? view(album, showing + 1) : closePic(); $('closePic').onclick = closePic;
addEventListener('keydown', e => { if (e.key === 'Escape') closePic(); if (phase === 'months' && !$('viewer').classList.contains('on')) { if (e.key === 'ArrowRight') months.go(1); if (e.key === 'ArrowLeft') months.go(-1); } });

/* ---------- touch ---------- */
const cv = $('gl'); let tap = null, fizzed = 0; const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
cv.addEventListener('pointerdown', e => { tap = { x: e.clientX, y: e.clientY }; if (phase === 'months') { try { cv.setPointerCapture(e.pointerId); } catch { /* fine */ } months.down(e); } });
cv.addEventListener('pointermove', e => { if (!tap) return; if (phase === 'months') months.move(e); else if (phase === 'hello' || phase === 'done' || phase === 'roof' || phase === 'midnight') { if (magic.last || Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 12) { magic.sparkler(e.clientX, e.clientY, behind); if (performance.now() - fizzed > 900) { fizzed = performance.now(); audio.fizz(.9); } } } });
cv.addEventListener('pointercancel', e => { if (phase === 'months') months.up({ clientX: tap?.x ?? 0, clientY: tap?.y ?? 0 }); tap = null; });
cv.addEventListener('pointerup', e => { const t = tap; tap = null; magic.lift(); if (phase === 'months') { months.up(e); return; } if (!t || Math.hypot(e.clientX - t.x, e.clientY - t.y) > 14) return; const { clientX: x, clientY: y } = e;
  if (phase === 'roof') { if (magic.caught(x, y)) { audio.sweet(); buzz([20, 40, 20]); cta(null); say(CARD.touch?.star || 'Make a wish.'); clearTimeout(stopCta); stopCta = later(3800, () => { if (phase === 'roof') startCta(); }); } else if (!tapLetter(x, y) && !tapThing(x, y)) tapWindow(x, y); } else if (phase === 'hello') { if (!tapThing(x, y)) tapSky(x, y); } else if (phase === 'burn' || phase === 'wish') tapThing(x, y);
  else if (phase === 'done') { v2.set(x / st.W * 2 - 1, 1 - y / st.H * 2); ray.setFromCamera(v2, st.cam); const h = ray.intersectObjects(prints.children.map(g => g.userData.m), false)[0]; if (h) { view(CARD.stringPhotos, CARD.stringPhotos.indexOf(h.object.userData.k)); return; } const p = st.spot(v2.x, v2.y, 6); for (let i = 0; i < 12; i++) { const a = rand(0, TAU), v = rand(.6, 2.2); hearts.add(p, V(Math.cos(a) * v, Math.sin(a) * v + .6, rand(-.5, .5)), pick(['#ff5b96', '#d61f69', '#fff1dc', '#ffc22e']), .13, { life: 3, fall: .7 }); } audio.chime(Math.floor(rand(0, 6))); } });

/* ---------- every frame ---------- */
let last = performance.now(), T = 0; const light = new THREE.Color();
function frame(now) {
  requestAnimationFrame(frame); if (covered) { last = now; return; } if (import.meta.env.DEV) (window.__dt ||= []).push(now - last); const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; show(now); sunFrame(dt); droneFrame(dt); if (city.group.visible) { city.wide.shape = st.a; city.update(dt, T, lamps, st.cam.position); roof.update(dt, T, lamps); roof.camp.update(dt, T, sparks); }
  magic.update(dt); fw.update(dt); sparks.update(T, st.H * st.px / (2 * st.tan)); const n = st.sky.now; light.copy(n.key).multiplyScalar(.62).add(n.hemi.clone().multiplyScalar(.34)); fans.update(dt, light, st.flash); petals.update(dt, T); confetti.update(dt, T); hearts.update(dt, T); lanterns.update(dt, T, st.cam.position, n.haze); clouds.update(T, st.cam.position); deck.update(T, st.cam.position); morning.update(dt, T); months.update(dt, T); { const c = st.cam.position; hello.update(T, c.x, c.y - HOME.p[1]); love.update(T, c.x, c.y - HOME.p[1]); }
  air(dt, T); prints.children.forEach((g, i) => { g.rotation.z = Math.sin(T * 1.2 + i * 1.7) * .07; g.rotation.y = Math.sin(T * .8 + i) * .16; }); if (phase === 'months' && wish.group.visible) { const k = 1 - Math.exp(-dt * 3), [x, y, d] = rest(); wish.group.position.lerp(Follow.place(st, [x, y + Math.sin(T * .6) * .012, d], spotOf), k); wish.group.rotation.x *= 1 - k; } else if (phase === 'wish' || phase === 'ascend') wish.group.rotation.y = Math.sin(T * .7) * .14;
  st.render(dt, T); dress();
}

/* ---------- start ---------- */
/* ?at= opens the card at one scene: roof, midnight, letter, burn, wish, month3, dawn, end */
function jump(s) {
  $('envelope').remove(); root.classList.add('started'); st.still = false; fold.c = fold.r = 1; setFold(); rig.p.set(...HOME.p); rig.l.set(...HOME.l); Object.assign(moon, { y: .53, r: .3 }); const gala = () => { st.mood('gala', 0); Object.assign(moon, { y: .744, r: .172 }); roof.letter.visible = false; city.windows.forEach(w => w.want = 1); };
  if (s === 'roof') arrive(); else if (s === 'midnight') midnight(); else if (s === 'letter') { gala(); openLetter(); } else if (s === 'burn') { gala(); burnScene(); } else if (s === 'wish') { gala(); wishScene(); } else if (s.startsWith('month')) { const i = (parseInt(s.slice(5)) || 1) - 1, q = months.stand(i); st.mood('voyage', 0); Object.assign(moon, { y: .7, r: .14, x: st.a < 1 ? -.56 : -.46 }); rig.follow = .03; rig.p.copy(q.p); rig.l.copy(q.l); city.group.visible = roof.group.visible = false; clouds.mesh.visible = true; clouds.lift(months.Y - 1); lanterns.start(); lanterns.u.uT.value = 40; lanterns.rate = .4; wish.group.visible = true; wish.group.scale.setScalar(1.1); wish.group.position.copy(q.p); phase = 'months'; months.show(i); } else if (s === 'dawn') { toDawnSky(); phase = 'dawn'; $('ctaDawn').classList.add('on'); } else if (s === 'end') { toDawnSky(); st.sky.set('dawn'); st.sky.mix = 1; moon.y = .725; lamps = .2; finale(); }
}
Object.assign(rig.l, V(0, 1, -26)); rig.p.set(0, 17, 21); Object.assign(moon, { y: .2, r: .12 }); st.onsize(); st.mood('night', 0);
/* warm everything up behind the envelope, so nothing stutters later */
(async () => {
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]); fold.c = fold.r = 1; setFold(); const hid = [lanterns.mesh, wish.group, clouds.mesh, morning.group, hello.group, love.group, petalsWind.mesh, leavesWind.mesh, fireflies.mesh, ...Object.values(birds).map(b => b.mesh), fans.mesh, petals.mesh, hearts.mesh, confetti.mesh, months.group, roof.camp.group, deck.mesh], was = hid.map(h => h.visible); petals.mesh.count = hearts.mesh.count = confetti.mesh.count = 1; hid.forEach(h => { h.visible = true; }); months.make(0); ready(.84); await breathe(); { const t0 = performance.now(); try { await shadeWorld(st.r, city, roof, breathe); } catch (e) { console.warn('no soft shade here', e); } window.__bake = Math.round(performance.now() - t0); } ready(.9);
  const extra = new THREE.Group(), foils = []; extra.add(months.foil({ foils }, null, 1, 1), new THREE.Mesh(new THREE.PlaneGeometry(1, 1), slipMat(grainTex)), new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: grainTex })), new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: grainTex, transparent: true, depthWrite: false })), new THREE.Mesh(new THREE.PlaneGeometry(1, 1), months.frame), ...months.keep(), ...[[true, true], [false, true], [false, false]].map(([toneMapped, video]) => { const t = video ? new THREE.VideoTexture(document.createElement('video')) : grainTex; if (video) t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, toneMapped })); })); extra.position.set(0, 2, -10); scene.add(extra); const culled = []; scene.traverse(o => { if (o.frustumCulled) { culled.push(o); o.frustumCulled = false; } });
  /* the programs depend on what we draw into, so get them ready for exactly that */
  st.r.setRenderTarget(st.fx.inputBuffer); let drawn; try { drawn = st.r.compileAsync(scene, st.cam); } catch { /* it will compile on the way */ } st.r.setRenderTarget(null); try { await Promise.race([drawn, new Promise(r => setTimeout(r, 6000))]); } catch { /* the same */ } st.render(.016, 0); culled.forEach(o => { o.frustumCulled = true; }); extra.visible = false; months.clear(); hid.forEach((h, i) => { h.visible = was[i]; }); st.cam.position.set(...HOME.p); st.cam.lookAt(...HOME.l); st.cam.updateMatrixWorld(); city.wide.view(st.a); ready(.95, 'Hanging up the moon'); await breathe(); try { await st.tune(); } catch { /* then it finds out on the way */ } fold.c = fold.r = 0; setFold(); requestAnimationFrame(frame); root.dataset.ready = '1'; if (import.meta.env.DEV) window.__card = { wish, st, magic, months, city, roof, lanterns, phase: () => phase, gsap, THREE, drone, tell, hold: t => { flying = false; drone.build(st.a < 1); drone.seek(t); rig.p.copy(drone.p); rig.l.copy(drone.l); rig.roll = drone.roll; rig.clear = 1; rig.follow = .3; rig.sway = 0; const c = CUES.findIndex(([a, b]) => t >= a && t < b); if (c < 0) $('tale').classList.remove('on'); else tell(CUES[c][2]); } }; /* only while developing */
  if (jumpTo) { jump(jumpTo); return; } audio.prepare(); ready(1);
  /* every lamp gets its turn, even where everything loads at once. Then the envelope comes down */
  const E = $('envelope'), wait = ms => new Promise(r => setTimeout(r, ms)); await wait(Math.max(calm ? 0 : 900, (window.__first || 0) + (calm ? 300 : 3000) - performance.now())); E.classList.add('here'); audio.paper?.(); await wait(calm ? 50 : 1250); ready(1, 'Tap to open'); E.classList.add('ready');
})();
document.addEventListener('visibilitychange', () => { last = performance.now(); });
cv.addEventListener('webglcontextlost', e => e.preventDefault()); /* a phone may take the graphics away, for instance after a long phone call. Then the card comes back at the scene she was in */
const again = () => { const w = { months: 'month' + (months.i + 1), midnight: 'midnight', hello: 'midnight', letter: 'letter', turning: 'burn', burn: 'burn', wish: 'wish', ascend: 'month1', descend: 'dawn', dawn: 'dawn', done: 'end', reread: 'end', roof: 'roof', count: 'roof' }[phase]; location.replace(location.pathname + (w ? '?at=' + w : '')); };
cv.addEventListener('webglcontextrestored', again); cv.addEventListener('webglcontextlost', () => setTimeout(again, 4000));
