/* The camera, the lights and the glow. */
import * as THREE from 'three';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, VignetteEffect, ToneMappingEffect, ToneMappingMode } from 'postprocessing';
import { Lens } from './lens.js';
import { clamp, lerp, phone, calm, $ } from './util.js';
import { Sky } from './sky.js';

export const FOV = 50, HOME = { p: [0, 2.25, 7.6], l: [0, 6.45, -30] };

export class Stage {
  constructor() {
    const r = this.r = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: false, stencil: false, depth: false, powerPreference: 'high-performance' });
    r.info.autoReset = false; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.NoToneMapping;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(FOV, 1, .08, 420); this.sky = new Sky(); this.scene.add(this.sky.mesh); this.scene.fog = new THREE.Fog('#1d6474', 26, 205);
    this.hemi = new THREE.HemisphereLight('#fff', '#000', 1); this.key = new THREE.DirectionalLight('#fff', 1); this.key.position.set(-17, 30, 26); this.key.target.position.set(0, -4, -22); this.key.castShadow = true; const c = this.key.shadow; c.mapSize.set(2048, 2048); Object.assign(c.camera, { left: -32, right: 32, top: 26, bottom: -26, near: 1, far: 105 }); c.bias = -.0006; c.normalBias = .05; c.intensity = .72;
    /* a second, tight shadow for the roof, where we look from close by */
    this.near = new THREE.DirectionalLight('#fff', 0); this.near.position.set(-2.6, 6.2, 5.2); this.near.target.position.set(0, 1, 0); this.near.castShadow = true; const n = this.near.shadow; n.mapSize.set(1024, 1024); Object.assign(n.camera, { left: -4.4, right: 4.4, top: 3, bottom: -2.4, near: 1, far: 14 }); n.bias = -.0008; n.normalBias = .012; n.intensity = .8;
    this.boom = new THREE.DirectionalLight('#fff', 0); this.boom.position.set(0, 20, 8); this.scene.add(this.hemi, this.key, this.key.target, this.near, this.near.target, this.boom);
    this.flash = new THREE.Color(0, 0, 0); this.rig = { p: new THREE.Vector3(...HOME.p), l: new THREE.Vector3(...HOME.l), roll: 0, sway: 1, follow: 1, clear: 0 }; this.ptr = { x: 0, y: 0, sx: 0, sy: 0 };
    this.still = true; /* the speed is not judged while the envelope is on screen */ this.moon = { y: .53, r: .3, x: 0 }; this.beat = 0; this.v = new THREE.Vector3(); this.q = new THREE.Vector3(); this.size();
    this.fx = new EffectComposer(r, { frameBufferType: THREE.HalfFloatType, multisampling: phone ? 2 : 4 }); this.fx.addPass(new RenderPass(this.scene, this.cam)); this.bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1.02, luminanceSmoothing: .25, intensity: 1.15, radius: .72, levels: phone ? 6 : 7 });
    /* the glow blurs over the whole screen, so a single broken pixel would black out everything: it never gets in */
    const lum = this.bloom.luminanceMaterial, read = 'vec4 texel=texture2D(inputBuffer,vUv);'; if (!lum.fragmentShader.includes(read)) console.warn('glow guard not in place'); lum.fragmentShader = lum.fragmentShader.replace(read, read + 'texel.rgb=min(max(texel.rgb,0.),60.);if(!(texel.r+texel.g+texel.b<200.))texel=vec4(0.);');
    this.fx.addPass(new EffectPass(this.cam, this.bloom, new VignetteEffect({ offset: .3, darkness: .36 }), new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), this.lens = new Lens())); this.size();
    addEventListener('resize', () => { clearTimeout(this.rt); this.rt = setTimeout(() => this.size(), 120); });
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { this.ptr.x = e.clientX / this.W * 2 - 1; this.ptr.y = e.clientY / this.H * 2 - 1; } }, { passive: true });
    if (typeof DeviceOrientationEvent !== 'undefined' && !DeviceOrientationEvent.requestPermission) addEventListener('deviceorientation', e => { if (e.gamma === null || e.beta === null) return; this.ptr.x = clamp(e.gamma / 26, -1, 1); this.ptr.y = clamp((e.beta - 45) / 40, -1, 1); });
  }
  size() {
    this.W = innerWidth; this.H = innerHeight; this.a = this.W / this.H; this.cam.aspect = this.a; this.cam.fov = FOV; this.cam.updateProjectionMatrix(); this.dpr = Math.min(devicePixelRatio || 1, phone ? 2 : 1.75);
    this.r.setPixelRatio(this.dpr); if (this.fx) { this.fx.setSize(this.W, this.H, false); this.inner(); } else this.r.setSize(this.W, this.H, false); this.tan = Math.tan(FOV * Math.PI / 360); this.onsize?.();
  }
  /* half the width of what is visible at a distance */
  half(d) { return d * this.tan * this.a; }
  /* where a spot on the screen (-1..1) lies in the world, seen from the resting camera */
  spot(x, y, dist, rig = HOME) { const p = new THREE.Vector3(...rig.p), l = new THREE.Vector3(...rig.l), f = l.sub(p).normalize(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(r, f); return p.addScaledVector(f, dist).addScaledVector(r, x * this.half(dist)).addScaledVector(u, y * dist * this.tan); }
  project(v) { this.v.copy(v).project(this.cam); return [(this.v.x + 1) / 2 * this.W, (1 - this.v.y) / 2 * this.H, this.v.z < 1]; }
  mood(name, dur, gsap) { this.sky.set(name); if (!dur) { this.sky.mix = 1; return; } gsap.killTweensOf(this.sky); gsap.to(this.sky, { mix: 1, duration: dur, ease: 'sine.inOut' }); }
  light(c, k) { this.flash.r = Math.min(1.1, this.flash.r + c.r * k); this.flash.g = Math.min(1.1, this.flash.g + c.g * k); this.flash.b = Math.min(1.1, this.flash.b + c.b * k); }
  /* On a slow phone draw fewer pixels. */
  /* Slow device: draw the scene smaller and stretch it. The canvas itself must keep its size, because Safari can lose the picture when it changes. */
  inner() { const q = this.q0 || 1, f = this.fx; this.px = this.dpr * q; if (q === 1) return; const w = Math.round(this.W * this.px), h = Math.round(this.H * this.px); f.inputBuffer.setSize(w, h); f.outputBuffer.setSize(w, h); for (const p of f.passes) p.setSize(w, h); }
  pace(dt) {
    if (document.hidden || dt > .2 || this.still) return; (this.ts ||= []).push(dt); if (this.ts.length < 90) return; const s = this.ts.sort((a, b) => a - b), m = s[45]; this.ts = []; if (m > .0235) this.lower(m * 1000);
  }
  /* one step less sharp. Smooth edges matter more than the number of pixels, so those go last; on an ordinary screen it never gets really coarse unless there is no other way */
  lower(ms = 0) {
    const S = [[1, phone ? 2 : 4], ...(phone ? [] : [[1, 2]]), [.84, 2], [.7, 2], [.7, 0], [.58, 0]], n = (this.steps || 0) + 1; if (n >= S.length || this.dpr * S[n][0] < .8 && ms < 34) return false;
    this.steps = n; this.q0 = S[n][0]; if (this.fx.multisampling !== S[n][1]) this.fx.multisampling = S[n][1]; this.inner(); return true;
  }
  /* before anything is seen: draw the real view a few times, wait for the graphics chip each time, and settle how sharp this device can afford to be */
  async tune() {
    const gl = this.r.getContext(), px = new Uint8Array(4), wait = () => { this.r.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }, one = () => { const a = performance.now(); this.r.info.reset(); this.fx.render(.016); wait(); return performance.now() - a; };
    wait(); one(); for (;;) { one(); const ms = Math.min(one(), one(), one()); this.gpu = ms; if (ms < 20 || !this.lower(ms)) break; await new Promise(r => setTimeout(r)); } this.ts = [];
  }
  render(dt, t) {
    const { rig, ptr, cam, sky } = this, n = sky.now, k = 1 - Math.exp(-dt * 3); this.pace(dt); ptr.sx = lerp(ptr.sx, ptr.x, k); ptr.sy = lerp(ptr.sy, ptr.y, k);
    const sw = calm ? 0 : rig.sway, px = (ptr.sx * .55 + Math.sin(t * .23) * .32) * sw, py = (-ptr.sy * .2 + Math.sin(t * .31 + 1) * .09) * sw; this.q.subVectors(rig.l, rig.p).normalize(); this.v.crossVectors(this.q, cam.up).normalize(); cam.position.copy(rig.p).addScaledVector(this.v, px); cam.position.y += py; cam.lookAt(rig.l.x + px * .2, rig.l.y, rig.l.z); if (rig.roll) cam.rotateZ(rig.roll); cam.updateMatrixWorld(); this.held?.();
    sky.update(); this.hemi.color.copy(n.hemi); this.hemi.groundColor.copy(n.ground); this.hemi.intensity = n.hemiI; this.key.color.copy(n.key); this.near.color.copy(n.key); this.key.intensity = n.keyI * .62; this.near.intensity = n.keyI * .62; this.scene.fog.color.copy(n.haze); { const up = Math.max(0, cam.position.y - 4) * rig.clear; this.scene.fog.near = 26 + up * 1.35; this.scene.fog.far = 205 + up * 2.6; }
    this.boom.color.copy(this.flash); this.boom.intensity = 1.5; const u = sky.u; u.uFlash.value.copy(this.flash).multiplyScalar(.55); this.flash.multiplyScalar(Math.exp(-dt * 3.4)); this.beat *= Math.exp(-dt * 4); u.uBeat.value = this.beat;
    /* the moon is placed by where it should appear on screen */
    const D = 172 + HOME.p[2], m = this.spot(this.moon.x, this.moon.y, 1); m.set(m.x - HOME.p[0], m.y - HOME.p[1], m.z - HOME.p[2]); m.multiplyScalar(D / -m.z); u.uMoon.value.set(HOME.p[0] + m.x, HOME.p[1] + m.y, HOME.p[2] + m.z); u.uR.value = this.moon.r * D * this.tan * Math.min(1, this.a * 1.55) * (1 + this.beat * .012); u.uS.value = 10.5 + u.uR.value * .36; u.uCam.value.set(lerp(HOME.p[0], cam.position.x, rig.follow), lerp(HOME.p[1], cam.position.y, rig.follow), lerp(HOME.p[2], cam.position.z, rig.follow)); u.uTime.value = t; u.uPx.value = 2 * this.tan / (this.H * this.dpr);
    this.lens.time(t, this.a); this.r.info.reset(); this.fx.render(dt);
  }
  /* the moon on the page, for the numbers */
  moonPx() { const u = this.sky.u, c = u.uCam.value, m = u.uMoon.value; this.v.set(m.x - c.x, m.y - c.y, m.z - c.z).add(this.cam.position).project(this.cam); return [(this.v.x + 1) / 2 * this.W, (1 - this.v.y) / 2 * this.H, u.uR.value / (172 + c.z) / this.tan * this.H / 2]; }
  shadows() { this.r.shadowMap.needsUpdate = true; }
}
