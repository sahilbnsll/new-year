// Turns the Rozha One web font into outlines three.js can extrude into solid paper letters.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), wawoff = require('wawoff2'), opentype = (await import('opentype.js')).default ?? await import('opentype.js');
const ttf = Buffer.from(await wawoff.decompress(fs.readFileSync('node_modules/@fontsource/rozha-one/files/rozha-one-latin-400-normal.woff2')));
const font = opentype.parse(ttf.buffer.slice(ttf.byteOffset, ttf.byteOffset + ttf.length)), glyphs = {}, r = Math.round;
for (let c = 32; c < 127; c++) {
  const ch = String.fromCharCode(c), g = font.charToGlyph(ch); let o = '';
  for (const k of g.path.commands) o += k.type === 'M' ? `m ${r(k.x)} ${r(k.y)} ` : k.type === 'L' ? `l ${r(k.x)} ${r(k.y)} ` : k.type === 'Q' ? `q ${r(k.x)} ${r(k.y)} ${r(k.x1)} ${r(k.y1)} ` : k.type === 'C' ? `b ${r(k.x)} ${r(k.y)} ${r(k.x1)} ${r(k.y1)} ${r(k.x2)} ${r(k.y2)} ` : '';
  glyphs[ch] = { ha: r(g.advanceWidth), x_min: r(g.xMin || 0), x_max: r(g.xMax || 0), o };
}
fs.mkdirSync('src/generated', { recursive: true });
fs.writeFileSync('src/generated/rozha.json', JSON.stringify({ glyphs, familyName: 'Rozha One', ascender: font.ascender, descender: font.descender, underlinePosition: -100, underlineThickness: 50, boundingBox: { xMin: 0, xMax: 1000, yMin: font.descender, yMax: font.ascender }, resolution: font.unitsPerEm }));
console.log('glyphs', Object.keys(glyphs).length, fs.statSync('src/generated/rozha.json').size);
