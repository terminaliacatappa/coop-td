// Software copy of src/fred3d.js's pixel-art path: 92x74 picture, 24 px per model unit,
// camera tilted 26 deg, 4x supersample, 3-tone light, palette snap, dark outline.
const ART3 = 24, W = 92, HT = 74, TILT = 26, CY = .55, Q = 4;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

// tris: array of {p:[[x,y,z]x3], n:[[x,y,z]x3], c:[[r,g,b]x3]} in model space (sRGB colours)
function render(tris, o) {
  const y = o.yaw * Math.PI / 180, p = TILT * Math.PI / 180;
  const E = [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)], X = [Math.cos(y), 0, -Math.sin(y)], U = [-Math.sin(y) * Math.sin(p), Math.cos(p), -Math.cos(y) * Math.sin(p)];
  const L = [0, 1, 2].map(i => X[i] * -.35 + U[i] * .75 + E[i] * .56);
  const at = [0, o.cy ?? CY, 0], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const BW = W * Q, BH = HT * Q, s = ART3 * Q;
  const col = new Float32Array(BW * BH * 3), dep = new Float32Array(BW * BH).fill(9), has = new Uint8Array(BW * BH), pri = new Uint8Array(BW * BH);
  const proj = v => { const d = [v[0] - at[0], v[1] - at[1], v[2] - at[2]]; return [BW / 2 + dot(d, X) * s, BH / 2 - dot(d, U) * s, .5 - dot(d, E) / 4.8]; };
  for (const t of tris) {
    const P = t.p.map(proj);
    const area = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1]);
    if (Math.abs(area) < 1e-9) continue;
    const x0 = Math.max(0, Math.floor(Math.min(P[0][0], P[1][0], P[2][0]))), x1 = Math.min(BW - 1, Math.ceil(Math.max(P[0][0], P[1][0], P[2][0])));
    const y0 = Math.max(0, Math.floor(Math.min(P[0][1], P[1][1], P[2][1]))), y1 = Math.min(BH - 1, Math.ceil(Math.max(P[0][1], P[1][1], P[2][1])));
    for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
      const px = xx + .5, py = yy + .5;
      const w0 = ((P[1][0] - px) * (P[2][1] - py) - (P[2][0] - px) * (P[1][1] - py)) / area;
      const w1 = ((P[2][0] - px) * (P[0][1] - py) - (P[0][0] - px) * (P[2][1] - py)) / area;
      const w2 = 1 - w0 - w1; if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = w0 * P[0][2] + w1 * P[1][2] + w2 * P[2][2], k = yy * BW + xx;
      if (z >= dep[k]) continue;
      dep[k] = z; has[k] = 1; pri[k] = t.pri ? 1 : 0;
      let N = [0, 1, 2].map(i => w0 * t.n[0][i] + w1 * t.n[1][i] + w2 * t.n[2][i]); const nl = Math.hypot(...N) || 1; N = N.map(v => v / nl);
      if (dot(N, E) < 0) N = N.map(v => -v);
      const d = dot(N, L) * .5 + .5, kk = d > .8 ? 1.12 : d > .42 ? .97 : .70;
      const sm = Math.min(1, Math.max(0, (d - .3) / .5)), tt = sm * sm * (3 - 2 * sm);
      const tint = [.9 + .13 * tt, .88 + .12 * tt, 1.06 - .11 * tt];
      for (let i = 0; i < 3; i++) col[k * 3 + i] = Math.min(1, (w0 * t.c[0][i] + w1 * t.c[1][i] + w2 * t.c[2][i]) * kk * tint[i]);
    }
  }
  // down: 4x4 blocks, at least half covered, snap to the palette
  const pal = o.pal.map(hex), low = new Float32Array(W * HT * 4);
  for (let yy = 0; yy < HT; yy++) for (let xx = 0; xx < W; xx++) {
    let r = 0, g = 0, b = 0, n = 0, z = 9, pe = 0, pc = null;
    for (let i = 0; i < Q * Q; i++) { const k = (yy * Q + (i / Q | 0)) * BW + xx * Q + i % Q; if (pri[k]) { pe++; pc = [col[k * 3], col[k * 3 + 1], col[k * 3 + 2]]; } if (has[k]) { r += col[k * 3]; g += col[k * 3 + 1]; b += col[k * 3 + 2]; n++; z = Math.min(z, dep[k]); } }
    if (n < Q * Q / 2) continue;
    let c = pe >= 3 ? pc : [r / n, g / n, b / n], best = 9, q = c;
    for (const pc of pal) { const dd = [(pc[0] - c[0]) * .95, (pc[1] - c[1]) * 1.25, (pc[2] - c[2]) * .8], f = dot(dd, dd); if (f < best) { best = f; q = pc; } }
    const k = (yy * W + xx) * 4; low[k] = q[0]; low[k + 1] = q[1]; low[k + 2] = q[2]; low[k + 3] = .1 + .9 * z;
  }
  // up: outline around the shape, and darken where depth jumps
  const ink = pal[0], out = new Uint8ClampedArray(W * HT * 4);
  for (let yy = 0; yy < HT; yy++) for (let xx = 0; xx < W; xx++) {
    const k = (yy * W + xx) * 4; let a = 0, near = 9;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const qx = xx + dx, qy = yy + dy; if (qx < 0 || qy < 0 || qx >= W || qy >= HT) continue; const j = (qy * W + qx) * 4; if (low[j + 3] > .05) { a = 1; near = Math.min(near, low[j + 3]); } }
    let c;
    if (low[k + 3] < .05) { if (!a) continue; c = ink; }
    else { c = [low[k], low[k + 1], low[k + 2]]; if (low[k + 3] - near > .075) c = c.map((v, i) => v * .38 + ink[i] * .62); }
    out[k] = c[0] * 255; out[k + 1] = c[1] * 255; out[k + 2] = c[2] * 255; out[k + 3] = 255;
  }
  return out;
}

// Collect triangles from a three.js object tree.
function trisFrom(THREE, obj) {
  const tris = [], v = new THREE.Vector3(), nm = new THREE.Matrix3();
  obj.updateMatrixWorld(true);
  obj.traverse(m => {
    if (!m.isMesh) return;
    const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, I = g.index, mc = m.material.color;
    nm.getNormalMatrix(m.matrixWorld);
    const cnt = I ? I.count : P.count;
    for (let t = 0; t < cnt; t += 3) {
      const tri = { p: [], n: [], c: [], pri: m.userData.pri };
      for (let q = 0; q < 3; q++) {
        const i = I ? I.getX(t + q) : t + q;
        v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); tri.p.push([v.x, v.y, v.z]);
        v.fromBufferAttribute(N, i).applyMatrix3(nm); tri.n.push([v.x, v.y, v.z]);
        tri.c.push(C ? [C.getX(i), C.getY(i), C.getZ(i)] : [mc.r, mc.g, mc.b]);
      }
      tris.push(tri);
    }
  });
  return tris;
}

module.exports = { render, trisFrom, W, HT };
