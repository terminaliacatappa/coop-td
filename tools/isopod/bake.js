/* Bakes the Jupiter isopod (model.js, a three.js model built in code) into pixel-art frames through src/fred3d.js's own pipeline (pix.js), so it looks
   like Freddie: 24 directions, 15 degrees apart, as Freddie rounds his. node tools/isopod/bake.js src (needs `npm i three`, and ImageMagick with WebP).
   Writes src/isopod.webp: a column per direction, yaw -180 first, and a row per frame (ROWS). Cells are all the same size, the foot at FOOT.
   Also writes src/isopod.json: the cell, the foot, the rows, and the nine stills for cards at 1 px per picture pixel as a small PNG, inlined in the page. */
const fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
let clock = 0; globalThis.performance = {now: () => clock};
const THREE = require('three'); THREE.ColorManagement.enabled = false;   // colours as written, as pix.js expects
const build = require('./model.js');
const {render, trisFrom, W, HT} = require('./pix.js');
const out = process.argv[2] || 'src';
const IPAL = ['#1f0e1f','#140b12','#3b1446','#58245f','#7a3a82','#a35a95','#cf7fa6','#e59aae','#f3c6d1','#fbf3f1','#d8c6cc','#ad9aa8','#f5b995','#fcd7bf','#d4977b','#a86f62'];
const SCALE = .8, FOOT = Math.round(HT / 2 + .55 * Math.cos(26 * Math.PI / 180) * 24), YAWS = [...Array(24)].map((_, i) => -180 + i * 15);
const iso = build(THREE); iso.pixelLook(true);
const wrap = new THREE.Group(); wrap.scale.setScalar(SCALE); wrap.add(iso.root);
const set = (c, tuck, speed, mode) => { iso.state.mode = mode; iso.state.c = c; iso.state.tuck = tuck; iso.state.speed = speed; };
function roll(tris, cy, cz, a) {
  const c = Math.cos(a), s = Math.sin(a), rp = p => [p[0], cy + (p[1] - cy) * c - (p[2] - cz) * s, cz + (p[1] - cy) * s + (p[2] - cz) * c], rn = n => [n[0], n[1] * c - n[2] * s, n[1] * s + n[2] * c];
  return tris.map(t => ({...t, p: t.p.map(rp), n: t.n.map(rn)}));
}
function tip(tris, a, lift) {   // nose down by a, for digging
  const c = Math.cos(a), s = Math.sin(a), rp = p => [p[0], p[1] * c - p[2] * s + lift, p[1] * s + p[2] * c], rn = n => [n[0], n[1] * c - n[2] * s, n[1] * s + n[2] * c];
  return tris.map(t => ({...t, p: t.p.map(rp), n: t.n.map(rn)}));
}
const poses = [];   // [name, tris]
const PER = 1 / 1.6;   // one walk cycle, in model seconds
set(0, 0, 1, 'walk'); for (let i = 0; i < 200; i++) { clock += 16; iso.update(1 / 60); }
for (let f = 0; f < 6; f++) { clock += 104; iso.update(PER / 6); set(0, 0, 1, 'walk'); poses.push(['walk', trisFrom(THREE, wrap)]); }
set(0, .6, 0, 'rest'); clock += 500; iso.update(1e-6); poses.push(['rest', trisFrom(THREE, wrap)]);
for (let f = 0; f < 4; f++) { set(0, .2, 1.6, 'walk'); clock += 90; iso.update(PER / 4 / 1.6); set(0, .2, 1.6, 'walk'); poses.push(['dig', tip(trisFrom(THREE, wrap), .2 + .04 * (f & 1), .1)]); }
for (const c of [.2, .4, .6, .8]) { set(c, c, 1 - c, 'curl'); iso.update(1e-6); set(c, c, 1 - c, 'curl'); iso.update(1e-6); poses.push(['curl', trisFrom(THREE, wrap)]); }
set(1, 1, 0, 'curl'); iso.update(1e-6); set(1, 1, 0, 'curl'); iso.update(1e-6);
const ball = trisFrom(THREE, wrap), box = new THREE.Box3().setFromObject(wrap, true), cc = box.getCenter(new THREE.Vector3());
for (let f = 0; f < 8; f++) poses.push(['ball', roll(ball, cc.y, cc.z, f * Math.PI / 4)]);
/* every pose from every side */
const cells = poses.map(([, tris]) => YAWS.map(yaw => render(tris, {yaw, pal: IPAL})));
let x0 = W, y0 = HT, x1 = 0, y1 = 0;
for (const row of cells) for (const px of row) for (let y = 0; y < HT; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
const CW = x1 - x0, CH = y1 - y0, SW = CW * YAWS.length, SH = CH * poses.length, img = Buffer.alloc(SW * SH * 4);
cells.forEach((row, r) => row.forEach((px, c) => { for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const s = ((y + y0) * W + x + x0) * 4, d = ((r * CH + y) * SW + c * CW + x) * 4; for (let i = 0; i < 4; i++) img[d + i] = px[s + i]; } }));
const rgba = (file, w, h, buf, args) => { const raw = file + '.rgba'; fs.writeFileSync(raw, buf); execFileSync('convert', ['-size', w + 'x' + h, '-depth', '8', 'rgba:' + raw, ...args, file]); fs.unlinkSync(raw); };
rgba(path.join(out, 'isopod.webp'), SW, SH, img, ['-define', 'webp:lossless=true', '-define', 'webp:method=6']);
/* The stills, facing -60 like Freddie's: sit, sit, four of the walk, dig, ball, rest */
const ROWS = {walk: 0, rest: 6, dig: 7, curl: 11, ball: 15}, col = YAWS.indexOf(-60), pick = [ROWS.rest, ROWS.rest, 0, 1, 3, 4, ROWS.dig, ROWS.ball, ROWS.rest], still = Buffer.alloc(CW * pick.length * CH * 4);
pick.forEach((r, i) => { for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const s = ((r * CH + y) * SW + col * CW + x) * 4, d = (y * CW * pick.length + i * CW + x) * 4; for (let k = 0; k < 4; k++) still[d + k] = img[s + k]; } });
const tmp = path.join(out, 'isopod-stills.png'); rgba(tmp, CW * pick.length, CH, still, ['-define', 'png:compression-level=9']);
const png = fs.readFileSync(tmp).toString('base64'); fs.unlinkSync(tmp);
fs.writeFileSync(path.join(out, 'isopod.json'), JSON.stringify({cw: CW, ch: CH, fx: W / 2 - x0, fy: FOOT - y0, yaws: YAWS.length, rows: ROWS, n: poses.length, stills: 'data:image/png;base64,' + png}) + '\n');
console.log('cell', CW + 'x' + CH, 'foot', W / 2 - x0, FOOT - y0, 'sheet', SW + 'x' + SH, fs.statSync(path.join(out, 'isopod.webp')).size, 'bytes, stills', png.length);
