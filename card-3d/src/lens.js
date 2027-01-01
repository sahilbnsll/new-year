/* What lies between two scenes. A sheet of plum-coloured paper with a heart cut out of it closes and opens again, or soft clouds close in from all sides.
   It is worked out in the same last step that adds the glow, so it costs next to nothing. */
import * as THREE from 'three';
import { Effect } from 'postprocessing';
import { cloudTex } from './kit.js';

const FRAG = `uniform float uK, uKind, uAsp, uTm; uniform vec2 uAt; uniform vec3 uCol; uniform sampler2D uNz;
float hrt(vec2 p){ p.x = abs(p.x); if (p.y + p.x > 1.) return sqrt(dot(p - vec2(.25, .75), p - vec2(.25, .75))) - .35355; vec2 a = p - vec2(0., 1.), b = p - .5 * max(p.x + p.y, 0.); return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y); }
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor){ vec3 c = inputColor.rgb;
  if (uK > .0005) { vec2 p = (uv - uAt) * vec2(uAsp, 1.); float n = texture2D(uNz, uv * vec2(uAsp, 1.) * .9).r;
    if (uKind < .5) { float s = pow(1. - uK, 1.5) * 4.2 * max(1., uAsp) + .0001, a = (1. - uK) * .25; vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * p / s + vec2(0., .52); float d = hrt(q) * s, px = .0022; vec3 paper = uCol * (.82 + .36 * n) * (1. - .35 * dot(uv - .5, uv - .5)); c *= 1. - .62 * smoothstep(-.09, 0., d) * step(d, 0.); float ln = smoothstep(.03, .16, s); vec3 gold = vec3(1., .56, .16) * (.75 + .5 * n); paper = mix(paper, gold, smoothstep(px, 0., abs(d - .012) - .0035) * ln); paper = mix(paper, gold * .8, smoothstep(px, 0., abs(d - .028) - .0009) * ln); c = mix(c, paper, smoothstep(-px, px, d)); }
    else if (uKind < 1.5) { float m = texture2D(uNz, uv * vec2(uAsp, 1.) * .42 + vec2(uTm * .02, -uTm * .035)).r * .62 + texture2D(uNz, uv * vec2(uAsp, 1.) * 1.05 - vec2(uTm * .03, uTm * .05)).r * .38, e = length((uv - .5) * vec2(min(uAsp, 1.2), 1.) * 1.5), t = uK * 2.25 - 1.05 + e * .85 + (m - .5) * 1.1, a = smoothstep(0., .55, t), b = smoothstep(.1, .9, t); vec3 cl = mix(uCol * vec3(.86, .72, .9), uCol * 1.12, smoothstep(.3, .75, m)); cl = mix(cl, uCol, b * .55); c = mix(c, cl, a); }
    else c = mix(c, uCol, uK); }
  outputColor = vec4(c + (fract(sin(dot(uv, vec2(12.9898, 78.233)) * 43.7 + uTm) * 43758.5453) - .5) / 340., inputColor.a); }`;
export class Lens extends Effect {
  constructor() { super('Lens', FRAG, { uniforms: new Map([['uK', new THREE.Uniform(0)], ['uKind', new THREE.Uniform(0)], ['uAsp', new THREE.Uniform(1)], ['uTm', new THREE.Uniform(0)], ['uAt', new THREE.Uniform(new THREE.Vector2(.5, .5))], ['uCol', new THREE.Uniform(new THREE.Color('#4a0f36'))], ['uNz', new THREE.Uniform(cloudTex)]]) }); }
  get k() { return this.uniforms.get('uK').value; } set k(v) { this.uniforms.get('uK').value = v; }
  kind(n, col, x = .5, y = .5) { this.uniforms.get('uKind').value = n; this.uniforms.get('uCol').value.set(col); this.uniforms.get('uAt').value.set(x, y); }
  time(t, a) { this.uniforms.get('uTm').value = t % 97; this.uniforms.get('uAsp').value = a; }
}
