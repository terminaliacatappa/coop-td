// Cubaris sp. 'Jupiter' — procedural 3D isopod built from code.
// Works in the browser (window.buildIsopod) and in Node (module.exports).
(function (root) {
function buildIsopod(THREE) {
  const C = h => new THREE.Color(h);
  const P = {
    cream: C(0xf6eeee), peach: C(0xf6bf9f), peachPale: C(0xfbd9c2),
    pink: C(0xe594aa), pinkL: C(0xf2c4d0), purple: C(0x6e2f79),
    purpleD: C(0x3b1446), streak: C(0xdc88ad), belly: C(0xe6d6d7),
    leg: C(0xefe4df), eye: C(0x140b12), head: C(0xf4bfa3)
  };
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // Segments front to back: 1 big head plate, 6 pereon plates, 5 pleon plates, telson.
  const segs = [{ len: .40, kind: 'p1' }];
  for (let i = 0; i < 6; i++) segs.push({ len: .205, kind: 'per', i });
  for (let i = 0; i < 5; i++) segs.push({ len: .055, kind: 'pl', i });
  segs.push({ len: .09, kind: 'tel' });
  let L = 0; segs.forEach(s => { s.s0 = L; L += s.len; s.s1 = L; });
  const W = .60, H = .70, cW = .44 * L;   // half-width, height, widest point

  function prof(s) {
    const q = s < cW ? -0.93 * (cW - s) / cW : (s - cW) / (L - cW);
    const aq = Math.min(1, Math.abs(q));
    const pw = q < 0 ? 2.8 : 2.5, ph = q < 0 ? 2.6 : 2.3;
    return [W * Math.pow(1 - Math.pow(aq, pw), 1 / pw), H * Math.pow(1 - Math.pow(aq, ph), 1 / ph)];
  }
  const zOf = s => L / 2 - s;

  const tA = new THREE.Color(), tB = new THREE.Color();
  function colorAt(sg, u, a, out) {
    if (sg.kind === 'p1') {
      out.copy(P.peach).lerp(P.peachPale, ss(.35, 0, u) * .7);
      const sm = (1 - ss(.15, .55, a)) * ss(.2, .4, u) * (1 - ss(.62, .86, u));
      out.lerp(P.pink, sm * .8);
      tA.copy(P.purple); out.lerp(tA, sm * .18 * (1 - ss(0, .3, a)));
      out.lerp(P.cream, Math.max(ss(.8, .99, u), ss(.74, .94, a)));
      return out;
    }
    if (sg.kind === 'per') {
      const t = .86 + .14 * sg.i / 5;                 // rear plates are darker
      out.copy(P.cream);
      const pinkZone = (1 - ss(.8, .95, u)) * (1 - ss(.78, .92, a));
      out.lerp(P.pinkL, pinkZone);
      tA.copy(P.purple).lerp(P.purpleD, (1 - ss(.08, .32, a)) * .75 * (1 - ss(.3, .55, u)));
      const st = Math.pow(.5 + .5 * Math.sin(a * 62 + u * 5), 3) * ss(.22, .5, a);
      tA.lerp(P.streak, st * .5);
      const band = ss(0, .06, u) * (1 - ss(.62, .8, u)) * (1 - ss(.68, .84, a));
      out.lerp(tA, band * t);
      return out;
    }
    out.copy(P.cream);
    out.lerp(P.pinkL, (1 - ss(0, .6, a)) * .45 * (1 - ss(.6, .95, u)));
    return out;
  }

  const shellMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true, roughness: .42, clearcoat: .55, clearcoatRoughness: .35,
    sheen: .4, sheenColor: C(0xffe6ee), side: THREE.DoubleSide
  });
  const softMat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .55 });
  const legMat = softMat(P.leg), bellyMat = softMat(P.belly), headMat = new THREE.MeshPhysicalMaterial({ color: P.head, roughness: .4, clearcoat: .4 });
  const eyeMat = new THREE.MeshPhysicalMaterial({ color: P.eye, roughness: .15, clearcoat: 1 });

  function plateGeo(k, pivot) {
    const sg = segs[k];
    const f = (sg.kind === 'pl' || sg.kind === 'tel') ? [.84, .92] : [1, 1];
    const rows = [];
    if (k === 0) for (const e of [1, .66, .33]) rows.push({ s: 0, sc: 1, u: 0, fz: .07 * e, ym: 1 - .45 * e * e, wm: 1 - .18 * e * e });
    const sA = k === 0 ? 0 : sg.s0 - .05, sB = sg.s1, nu = 14;
    let last = 1;
    for (let i = 0; i <= nu; i++) {
      const t = i / nu;
      let sc = k === 0 ? 1 : .962 + .038 * ss(0, .35, t);
      sc += .03 * ss(.55, 1, t) + .014 * Math.sin(Math.PI * t);
      rows.push({ s: sA + (sB - sA) * t, sc, u: t, fz: 0, ym: 1, wm: 1 }); last = sc;
    }
    if (sg.kind !== 'tel') rows.push({ s: sB, sc: last - .05, u: 1, fz: 0, ym: 1, wm: 1 });
    const nc = 48, pos = [], col = [], idx = [], c = new THREE.Color(), phis = [], scs = [];
    rows.forEach(r => {
      const [w0, h0] = prof(Math.min(r.s, L));
      const w = w0 * f[0] * r.sc * r.wm, h = h0 * f[1] * r.sc * r.ym;
      for (let j = 0; j <= nc; j++) {
        const ph = -Math.PI / 2 + Math.PI * j / nc, a = Math.abs(2 * j / nc - 1);
        const sn = Math.sin(ph), S = Math.sign(sn) * Math.pow(Math.abs(sn), 2 / 2.3), Cc = Math.pow(Math.abs(Math.cos(ph)), 2 / 2.3);
        const flare = 1 + .06 * ss(.8, 1, a);
        pos.push(w * S * flare - pivot.x, h * Cc + .01 - pivot.y, zOf(r.s) + r.fz - pivot.z);
        colorAt(sg, r.u, a, c); col.push(c.r, c.g, c.b); phis.push(2 * j / nc - 1); scs.push(r.sc);
      }
    });
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < nc; j++) {
      const a = i * (nc + 1) + j, b = a + nc + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals(); g.userData = { phis, scs, lift: k === 0 ? 1.035 : (sg.kind === 'pl' || sg.kind === 'tel') ? .975 : 1 };
    return g;
  }

  // Limb helper: cylinder from p0 to p1 with a ball joint at p1.
  const up = new THREE.Vector3(0, 1, 0);
  function limb(parent, p0, p1, r, mat) {
    const d = new THREE.Vector3().subVectors(p1, p0), len = d.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r * .8, r, len, 8), mat);
    m.position.copy(p0).addScaledVector(d, .5);
    m.quaternion.setFromUnitVectors(up, d.normalize());
    const j = new THREE.Mesh(new THREE.SphereGeometry(r * 1.05, 8, 6), mat);
    j.position.copy(p1);
    m.castShadow = j.castShadow = true;
    parent.add(m, j);
  }

  const root = new THREE.Group();       // whole animal, lifted onto the ground each frame
  const plates = [], legs = [], rigid = [];
  const zero = new THREE.Vector3();
  segs.forEach((sg, k) => {
    const f = (sg.kind === 'pl' || sg.kind === 'tel') ? [.84, .92] : [1, 1];
    const g = plateGeo(k, zero);
    const m = new THREE.Mesh(g, shellMat);
    m.castShadow = true; m.receiveShadow = true; root.add(m);
    plates.push({ m, rest: g.attributes.position.array.slice(), ...g.userData });
    const sm = (sg.s0 + sg.s1) / 2, [wm] = prof(sm);
    const b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), bellyMat);
    b.scale.set(wm * f[0] * .84, .035, sg.len * .62);
    addRigid(b, new THREE.Vector3(0, .05, zOf(sm)), 0);
    // one pair of legs under each of the 7 big plates
    if (sg.kind === 'p1' || sg.kind === 'per') for (const side of [1, -1]) {
      const lg = new THREE.Group(), inner = new THREE.Group();
      lg.add(inner);
      const A = new THREE.Vector3(0, 0, 0), K = new THREE.Vector3(side * .45 * wm, -.02, 0), T = new THREE.Vector3(side * .64 * wm, -.1, 0);
      limb(inner, A, K, .022, legMat); limb(inner, K, T, .017, legMat);
      addRigid(lg, new THREE.Vector3(side * .3 * wm, .05, zOf(sm) + (k === 0 ? .04 : 0)), 0);
      legs.push({ g: inner, side, k });
    }
  });
  function addRigid(o, p, rx) { root.add(o); rigid.push({ o, p, rx }); }

  // Rolling up: bend the whole body around a sideways axis under it.
  const Y0 = .38, Z0 = zOf(0), tmp = new THREE.Vector3();
  let bentC = -1;
  function bend(x, y, z, c, out) {
    if (c < 1e-3) return out.set(x, y, z), 0;
    const R = L / (c * 2 * Math.PI * .9), a = (Z0 - z) / R, r = Math.max(.03, R + y - Y0);
    return out.set(x * (1 - .16 * c), Y0 - R + r * Math.cos(a), Z0 - r * Math.sin(a)), a;
  }
  // Fully rolled, the shell becomes a ball: each plate a ring, its side edges meeting at the two poles.
  const RB = .5, tmp2 = new THREE.Vector3();
  function ballPos(x, z, phi, sc, c, out) {
    const R = L / (c * 2 * Math.PI * .9), a = (Z0 - z) / L * 2 * Math.PI * .97 - 1.1, th = phi * Math.PI / 2 * .985, r0 = RB * sc;
    const rad = r0 * Math.cos(th);
    return out.set(r0 * Math.sin(th), Y0 - R + rad * Math.cos(a), Z0 - R * 0 - rad * Math.sin(a) - 0), a;
  }
  function applyBend(c) {
    if (Math.abs(c - bentC) < 1e-4) return;
    bentC = c;
    const bw = ss(.35, 1, c);
    plates.forEach(p => {
      const pa = p.m.geometry.attributes.position, r = p.rest, A = pa.array;
      for (let i = 0, v = 0; i < r.length; i += 3, v++) {
        bend(r[i], r[i + 1], r[i + 2], c, tmp);
        if (bw > 0) { ballPos(r[i], r[i + 2], p.phis[v], p.scs[v] * p.lift, c, tmp2); tmp.lerp(tmp2, bw); }
        A[i] = tmp.x; A[i + 1] = tmp.y; A[i + 2] = tmp.z;
      }
      pa.needsUpdate = true; p.m.geometry.computeVertexNormals();
    });
    rigid.forEach(q => {
      const a = bend(q.p.x, q.p.y, q.p.z, c, q.o.position);
      if (bw > 0) { ballPos(0, q.p.z, 0, q.inner ?? .55, c, tmp2); tmp2.x = q.p.x * .5; q.o.position.lerp(tmp2, bw); }
      q.o.rotation.x = q.rx - a;
    });
  }


  // Head tucked under the front plate, with eyes and short antennae.
  const eyes = [];
  const head = new THREE.Group(), headTilt = new THREE.Group();
  addRigid(headTilt, new THREE.Vector3(0, .2, zOf(0) - .12), 0);
  rigid[rigid.length - 1].inner = .8;
  headTilt.add(head);
  const hm = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16), headMat);
  hm.scale.set(.3, .1, .16); hm.position.set(0, -.105, .1); hm.castShadow = true;
  head.add(hm);
  for (const side of [1, -1]) {
    const eg = new THREE.Group(), e = new THREE.Mesh(new THREE.OctahedronGeometry(.036, 0), eyeMat);
    e.userData.pri = 1; e.scale.set(1.5, .6, .9); e.rotation.set(0, side * .5, side * .5); eg.add(e);
    eg.position.set(side * .25, -.035, .17); head.add(eg); eyes.push(eg);
    const ant = new THREE.Group(); ant.position.set(side * .11, -.125, .23);
    limb(ant, new THREE.Vector3(), new THREE.Vector3(side * .06, -.02, .1), .014, legMat);
    limb(ant, new THREE.Vector3(side * .06, -.02, .1), new THREE.Vector3(side * .12, -.055, .17), .011, legMat);
    head.add(ant); head.userData['ant' + side] = ant;
  }

  const box = new THREE.Box3(), ctr = new THREE.Vector3();
  const st = { mode: 'walk', c: 0, tuck: 0, speed: 1, t: 0 };
  function update(dt) {
    const tgt = { walk: [0, 0, 1], rest: [0, .6, 0], curl: [1, 1, 0] }[st.mode];
    const k = 1 - Math.exp(-dt * 3);
    st.c += (tgt[0] - st.c) * k; st.tuck += (tgt[1] - st.tuck) * k; st.speed += (tgt[2] - st.speed) * k;
    st.t += dt * st.speed;
    const ph0 = st.t * 2 * Math.PI * 1.6;
    applyBend(st.c);
    head.rotation.x = .35 * st.c; headTilt.scale.setScalar(1 - .18 * st.c);
    legs.forEach(l => {
      const ph = ph0 - l.k * .55 + (l.side < 0 ? Math.PI : 0);
      const sw = .32 * Math.sin(ph) * st.speed, lift = .28 * Math.max(0, -Math.cos(ph)) * st.speed;
      l.g.rotation.set(0, l.side * sw, l.side * (lift - .35 * st.tuck));
      l.g.scale.setScalar((1 - .45 * st.tuck) * (1 - .55 * st.c));
    });
    const tw = performance.now() / 1000;
    for (const side of [1, -1]) {
      const a = head.userData['ant' + side];
      a.rotation.set(-.15 + .12 * Math.sin(tw * 3.1 + side) - .5 * st.tuck, side * .15 * Math.sin(tw * 2.3 + side * 2), 0); a.scale.setScalar(1 - .65 * st.c);
    }
    root.position.set(0, 0, 0); root.updateMatrixWorld(true);
    box.setFromObject(root, true);
    box.getCenter(ctr); if (root.parent) root.parent.worldToLocal(ctr);
    root.position.set(-ctr.x * st.c, -box.min.y + .002 * Math.sin(ph0 * 2) * st.speed, -ctr.z * st.c);
  }
  // Pixel art needs bigger eyes and head to keep them readable, like Freddie's headScale.
  function pixelLook(on) { eyes.forEach(e => e.scale.set(on ? 1.5 : 1, on ? 1.6 : 1, on ? 1.5 : 1)); head.scale.setScalar(on ? 1.15 : 1); }
  return { root, update, state: st, length: L, pixelLook };
}
if (typeof module !== 'undefined') module.exports = buildIsopod; else root.buildIsopod = buildIsopod;
})(this);
