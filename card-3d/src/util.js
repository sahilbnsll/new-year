import * as THREE from 'three';
export const $ = id => document.getElementById(id), TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
export const rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
export function rng(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const col = h => new THREE.Color(h);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const phone = Math.min(innerWidth, innerHeight) < 600;
export const buzz = p => { try { navigator.vibrate?.(p); } catch { /* iPhones don't allow it */ } };
export const C = { rani: '#ff4f93', pink: '#d61f69', gold: '#ffb03b', cream: '#fff1dc', teal: '#3fc9c4', coral: '#ff6f4d', wine: '#8e1a5e', deep: '#0f7d86', warm: '#ffc65c' };
