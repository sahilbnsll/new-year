/* All the sounds are made in the browser. The song starts at midnight and loops until she leaves. */
import { $ } from './util.js';
let songFile = null, tries = 0;
function fetchSong() { if (tries++ > 3) return; songFile = new Promise(r => setTimeout(r, tries > 1 ? 3000 : 0)).then(() => fetch(import.meta.env.BASE_URL + 'media/song.mp3')).then(q => { if (!q.ok) throw 0; return q.arrayBuffer(); }); songFile.catch(() => {}); }
fetchSong();
export const audio = (() => {
  let ac, out, wet, noise, on = true, step = 0, next = 0, bright = false, playing = false, lastBoom = 0, songBuf, songNode, songG, loading, wanted = false;
  const hz = m => 440 * 2 ** ((m - 69) / 12), chords = [[50, 57, 62, 66, 69], [49, 57, 61, 64, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62]], arp = [0, 2, 3, 4, 3, 2, 1, 2];
  const tune = [78, 0, 0, 76, 74, 0, 0, 0, 73, 0, 76, 0, 69, 0, 0, 0, 71, 0, 0, 74, 78, 0, 76, 0, 74, 0, 0, 71, 69, 0, 0, 0];
  function init() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { navigator.audioSession.type = 'playback'; } catch {} ac = new AC(); out = ac.createGain(); out.gain.value = on ? .55 : 0; const comp = ac.createDynamicsCompressor(); out.connect(comp); comp.connect(ac.destination);
    const rate = ac.sampleRate, ir = ac.createBuffer(2, rate * 2.6, rate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
    const conv = ac.createConvolver(); conv.buffer = ir; wet = ac.createGain(); wet.gain.value = .32; wet.connect(conv); conv.connect(out); noise = ac.createBuffer(1, rate, rate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function pluck(m, t, v = .1, d = 1.7) { [[1, 1], [2, .28], [3.01, .07]].forEach(([k, a]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz(m) * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d / Math.sqrt(k)); o.connect(g); g.connect(out); g.connect(wet); o.start(t); o.stop(t + d + .05); }); }
  function thump(t, f, v) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .5, t + .18); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .26); o.connect(g); g.connect(out); o.start(t); o.stop(t + .3); }
  function hiss(v, d, f0, f1, type = 'lowpass', at = 0) { const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(g); g.connect(out); g.connect(wet); s.start(t); s.stop(t + d); }
  function run() { if (!playing || ac.state !== 'running') return; if (next < ac.currentTime) next = ac.currentTime + .06; while (next < ac.currentTime + .4) { const b = step % 32, ch = chords[b >> 3], i = b % 8; pluck(ch[arp[i]], next, i ? .055 : .1, i ? 1.5 : 2.6); if (bright) { if (tune[b]) pluck(tune[b], next, .11, 2); if (i === 4) pluck(ch[0] + 12, next, .05); } else if (tune[b] && step % 64 >= 32) pluck(tune[b], next, .06, 2.2); next += bright ? .27 : .37; step++; } }
  const ok = () => ac && on && ac.state === 'running', tone = () => ok() && !songNode;
  /* the song: downloaded as soon as the card opens, starts at midnight, then loops until she leaves */
  function loadSong() {
    if (songBuf || loading || !ac || !songFile) return; loading = true;
    songFile.then(b => { const spare = b.slice(0); return Promise.resolve().then(() => new OfflineAudioContext(2, 1, 32000).decodeAudioData(b)).catch(() => ac.decodeAudioData(spare)); }).then(b => { songBuf = b; if (wanted) playSong(); }).catch(() => { loading = false; fetchSong(); });
  }
  function stopSong(fade) { if (!songNode) return; const s = songNode, t = ac.currentTime; songNode = null; songG.gain.cancelScheduledValues(t); songG.gain.setTargetAtTime(0, t, fade / 3); s.stop(t + fade + .2); }
  function playSong() { wanted = false; if (!songBuf) return; stopSong(.2); playing = false; const t = ac.currentTime, s = ac.createBufferSource(), g = ac.createGain(); s.buffer = songBuf; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1.15, t + .15); s.connect(g); g.connect(out); s.start(t); songNode = s; songG = g; }
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (on) ac.resume(); });
  ['touchend', 'click'].forEach(k => addEventListener(k, () => { if (ac && on && ac.state !== 'running') ac.resume(); }, { capture: true, passive: true }));
  $('sound').onclick = () => { on = !on; $('sound').setAttribute('aria-pressed', on); if (ac) { out.gain.setTargetAtTime(on ? .55 : 0, ac.currentTime, .08); if (on) ac.resume(); } };
  let begun = false;
  return {
    /* the slow part, done behind the envelope; the sound itself may only start when she taps */
    prepare() { if (!ac) try { init(); } catch { ac = null; } },
    start() { if (!begun) { if (!ac) init(); if (!ac) return; begun = true; playing = true; setInterval(() => { loadSong(); run(); }, 90); } if (on) ac.resume(); }, hush() { playing = false; wanted = false; stopSong(1.2); },
    celebrate() { if (!ac) return; bright = true; step = 0; if (songBuf) { if (ok()) hiss(.5, 1.5, 1100, 60); playSong(); return; } wanted = true; if (ok()) { hiss(.8, 1.5, 1100, 60); [62, 66, 69, 74, 78, 81].forEach((m, i) => pluck(m, ac.currentTime + i * .07, .13, 3)); } setTimeout(() => { next = 0; if (!songNode) playing = true; }, 1500); },
    chime(i) { if (tone()) { const s = [74, 76, 78, 81, 83, 86], t = ac.currentTime; pluck(s[i % 6], t, .12, 2); pluck(s[(i + 2) % 6], t + .09, .08, 2); } },
    sweet() { if (tone()) [74, 78, 81, 86].forEach((m, i) => pluck(m, ac.currentTime + i * .09, .11, 2.4)); },
    heartbeat() { if (ok()) { const t = ac.currentTime; thump(t, 74, .9); thump(t + .2, 62, .6); } }, boom(v) { const t = performance.now(); if (ok() && t - lastBoom > 90) { lastBoom = t; hiss(v * .6, 1, 750, 70); hiss(v * .10, .35, 3000, 1200, 'bandpass'); } },
    crackle() { if (ok()) for (let i = 0; i < 16; i++) hiss(.05 + Math.random() * .06, .035, 3000 + Math.random() * 2600, 2200, 'bandpass', Math.random() * .8); },
    fizz(d) { if (ok()) hiss(.1, d, 5200, 2600, 'bandpass'); },
    chirp() { if (!ok()) return; const t = ac.currentTime; for (const [d, a, b] of [[0, 2300, 3300], [.13, 2700, 3700], [.34, 2100, 3000], [.45, 2600, 3500]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(a, t + d); o.frequency.exponentialRampToValueAtTime(b, t + d + .05); o.frequency.exponentialRampToValueAtTime(a * .9, t + d + .1); g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime(.05, t + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d + .11); o.connect(g); g.connect(out); o.start(t + d); o.stop(t + d + .13); } },
    meow() { if (!ok()) return; const t = ac.currentTime, o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(430, t); o.frequency.linearRampToValueAtTime(720, t + .13); o.frequency.exponentialRampToValueAtTime(390, t + .5); f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1900, t + .16); f.frequency.exponentialRampToValueAtTime(700, t + .5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + .55); o.connect(f); f.connect(g); g.connect(out); g.connect(wet); o.start(t); o.stop(t + .6); },
    whoosh() { if (ok()) { hiss(.5, .7, 300, 1400); hiss(.16, 1.3, 900, 240); } },
    paper() { if (ok()) hiss(.09, .45, 2600, 5200, 'bandpass'); }, crack() { if (ok()) { hiss(.35, .09, 3200, 900, 'bandpass'); thump(ac.currentTime, 160, .3); } }, tear() { if (ok()) for (let i = 0; i < 7; i++) hiss(.16 + Math.random() * .1, .07, 2200 + i * 420, 3600 + i * 420, 'bandpass', i * .042); },
    sunrise() { if (tone()) [50, 57, 62, 66, 69, 74, 78, 81, 86].forEach((m, i) => pluck(m, ac.currentTime + i * .11, .12, 3.4)); }
  };
})();
