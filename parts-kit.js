/* Shared modelling kit for the 3D labs: materials, a small geometry builder, printed labels and studio reflections.
   Used by car-parts.js and factory-parts.js. Load it before them. */
(function () {
'use strict';
const T = window.THREE; if (!T) return;
const PI = Math.PI, H = PI / 2;

/* ================= materials ================= */
const DEF = {
  alu:    { color: 0xc9d0d6, metalness: .85, roughness: .36 },
  cast:   { color: 0x8a939c, metalness: .75, roughness: .55 },
  steel:  { color: 0xdfe4e8, metalness: .95, roughness: .2 },
  iron:   { color: 0x59626b, metalness: .6,  roughness: .6 },
  black:  { color: 0x2b323a, metalness: .1,  roughness: .5 },
  gloss:  { color: 0x161b21, metalness: .3,  roughness: .12 },
  grey:   { color: 0x6d7883, metalness: .1,  roughness: .6 },
  white:  { color: 0xe8ebee, metalness: 0,   roughness: .5 },
  rubber: { color: 0x1c2126, metalness: 0,   roughness: .9 },
  gold:   { color: 0xe7bd5a, metalness: .95, roughness: .28 },
  copper: { color: 0xd08a55, metalness: .9,  roughness: .3 },
  pcb:    { color: 0x1f7a4c, metalness: .1,  roughness: .5 },
  yellow: { color: 0xf2c230, metalness: 0,   roughness: .5 },
  red:    { color: 0xd93636, metalness: .05, roughness: .35 },
  blue:   { color: 0x3f7fd0, metalness: .05, roughness: .4 },
  glass:  { color: 0x0f1c2c, metalness: .6,  roughness: .04 },
  lens:   { color: 0x5a7fd6, metalness: .7,  roughness: .05, emissive: 0x1a2c66, emissiveIntensity: .7 },
  clear:  { color: 0xdceaf5, metalness: .1,  roughness: .05, opacity: .22, side: T.DoubleSide },
  redglass:{ color: 0xff2a2a, metalness: .1, roughness: .1, emissive: 0x7a0808, emissiveIntensity: .8, opacity: .5, side: T.DoubleSide },
  lit:    { color: 0xffffff, emissive: 0xdff0ff, emissiveIntensity: .9, roughness: .4 },
  litred: { color: 0xff5a4a, emissive: 0xff2010, emissiveIntensity: .9, roughness: .4 },
  amber:  { color: 0xffb040, emissive: 0xff8a10, emissiveIntensity: .7, roughness: .4 },
  paint:  { color: 0xaeb8c1, metalness: .15, roughness: .42 },
  dark:   { color: 0x46525e, metalness: .2,  roughness: .5 },
  orange: { color: 0xf07a1e, metalness: .1,  roughness: .38 },
  navy:   { color: 0x2f64a8, metalness: .15, roughness: .4 },
  carton: { color: 0xb98c5a, metalness: 0,   roughness: .85 },
  wood:   { color: 0xc6a06a, metalness: 0,   roughness: .85 },
  belt:   { color: 0x262d34, metalness: 0,   roughness: .8 },
  pane:   { color: 0x9fd4e6, metalness: .2,  roughness: .05, opacity: .16, side: T.DoubleSide },
  film:   { color: 0xe6f3fa, metalness: .1,  roughness: .15, opacity: .2, side: T.DoubleSide },
  fluff:  { color: 0xeaf4fb, metalness: 0,   roughness: .9, opacity: .42 },
  led:    { color: 0x9dff9a, emissive: 0x4dff6a, emissiveIntensity: 1, roughness: .4 }
};
function makeMats(busColor) {
  const cache = {};
  return {
    get(k, tex) {
      if (cache[k]) return cache[k];
      let m;
      if (k === 'bus') m = new T.MeshStandardMaterial({ color: busColor, emissive: busColor, emissiveIntensity: .35, roughness: .45, metalness: .05 });
      else if (k.startsWith('label')) m = new T.MeshStandardMaterial({ map: tex, roughness: .6 });
      else if (k.startsWith('screen')) m = new T.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .95, roughness: .15 });
      else m = new T.MeshStandardMaterial(DEF[k]);
      if (k.startsWith('label') || k === 'white') m.color.multiplyScalar(.62);
      m.envMapIntensity = m.metalness > .5 ? 1.9 : .55;
      m.userData.o = m.opacity; if (m.opacity < 1) { m.transparent = true; m.depthWrite = false; }
      m.userData.e = m.emissiveIntensity;
      return cache[k] = m;
    },
    all: () => Object.values(cache)
  };
}

/* ================= geometry builder: merges everything of one material into one mesh ================= */
class Part {
  constructor() { this.b = {}; this.m = [new T.Matrix4()]; this.tex = {}; }
  add(k, g, p, r) {
    const o = new T.Object3D(); if (p) o.position.set(p[0], p[1], p[2]); if (r) o.rotation.set(r[0], r[1], r[2]); o.updateMatrix();
    g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(o.matrix); g.applyMatrix4(this.m[this.m.length - 1]);
    (this.b[k] = this.b[k] || []).push(g); return this;
  }
  at(p, r, f) { const o = new T.Object3D(); o.position.set(p[0], p[1], p[2]); if (r) o.rotation.set(r[0], r[1], r[2]); o.updateMatrix();
    this.m.push(this.m[this.m.length - 1].clone().multiply(o.matrix)); f(this); this.m.pop(); return this; }
  box(k, w, h, d, p, r) { return this.add(k, new T.BoxGeometry(w, h, d), p, r); }
  /* rounded housing: footprint w (x) by d (z), height h (y), corner radius c */
  rbox(k, w, h, d, p, c, r, bv) {
    c = Math.min(c == null ? .01 : c, w / 2.02, d / 2.02); const b = Math.min(c * .5, h * .22, bv || .006), W = w / 2 - b, D = d / 2 - b, q = Math.max(.0005, c - b), s = new T.Shape();
    s.moveTo(-W + q, -D); s.lineTo(W - q, -D); s.absarc(W - q, -D + q, q, -H, 0); s.lineTo(W, D - q); s.absarc(W - q, D - q, q, 0, H);
    s.lineTo(-W + q, D); s.absarc(-W + q, D - q, q, H, PI); s.lineTo(-W, -D + q); s.absarc(-W + q, -D + q, q, PI, 1.5 * PI);
    const g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 5 });
    g.translate(0, 0, -(h - 2 * b) / 2); g.rotateX(-H); return this.add(k, g, p, r);
  }
  /* cylinder along axis 'x' | 'y' | 'z' */
  cyl(k, r1, r2, len, ax, p, seg, open) { const g = new T.CylinderGeometry(r2, r1, len, seg || 24, 1, !!open); if (ax === 'x') g.rotateZ(-H); if (ax === 'z') g.rotateX(H); return this.add(k, g, p); }
  sph(k, r, p, s, half) { const g = half ? new T.SphereGeometry(r, 24, 12, 0, 2 * PI, 0, H) : new T.SphereGeometry(r, 24, 16); if (half === 'x') g.rotateZ(-H); if (s) g.scale(s[0], s[1], s[2]); return this.add(k, g, p); }
  tor(k, R, r, ax, p, arc, seg) { const g = new T.TorusGeometry(R, r, 10, seg || 36, arc || 2 * PI); if (ax === 'x') g.rotateY(H); if (ax === 'y') g.rotateX(H); return this.add(k, g, p); }
  lathe(k, pts, ax, p, seg) { const g = new T.LatheGeometry(pts.map(a => new T.Vector2(a[0], a[1])), seg || 32); if (ax === 'x') g.rotateZ(-H); if (ax === 'z') g.rotateX(H); return this.add(k, g, p); }
  tube(k, pts, r, n) { return this.add(k, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a => new T.Vector3(a[0], a[1], a[2]))), n || pts.length * 8, r, 8, false)); }
  /* extrude an x-y outline across z */
  ext(k, pts, d, p, bev, r) { const s = new T.Shape(pts.map(a => new T.Vector2(a[0], a[1]))); bev = bev || 0;
    const g = new T.ExtrudeGeometry(s, { depth: d - 2 * bev, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -(d - 2 * bev) / 2); return this.add(k, g, p, r); }
  /* flat printed plane lying on top (facing +y), text reading along z */
  plate(k, tex, w, d, p, r) { this.tex[k] = tex; const along = d >= w, g = new T.PlaneGeometry(along ? d : w, along ? w : d); g.rotateX(-H); if (along) g.rotateY(-H); return this.add(k, g, p, r); }
  /* upright display facing the cabin (-x) */
  screen(tex, w, h, p) { this.tex.screen = tex; return this.add('screen', new T.PlaneGeometry(w, h), p, [0, -H, 0]); }
  /* upright printed or lit panel facing +z */
  face(k, tex, w, h, p, r) { if (tex) this.tex[k] = tex; return this.add(k, new T.PlaneGeometry(w, h), p, r); }
  bolt(p, r, ax) { r = r || .005; ax = ax || 'y'; this.cyl('steel', r, r, r * .9, ax, p, 6); return this.cyl('steel', r * 1.5, r * 1.5, r * .3, ax, [p[0] - (ax === 'x' ? r * .5 : 0), p[1] - (ax === 'y' ? r * .5 : 0), p[2] - (ax === 'z' ? r * .5 : 0)], 16); }
  /* automotive connector opening towards +x: shroud, gold pins, colour-coded lock */
  conn(p, yaw, w, h, cols, rows, col) {
    return this.at(p, [0, yaw || 0, 0], q => { const L = .026, t = .0025; col = col || 'bus';
      q.box('black', .006, h, w, [0, 0, 0]);
      q.box('black', L, t, w, [L / 2, h / 2, 0]).box('black', L, t, w, [L / 2, -h / 2, 0]).box('black', L, h, t, [L / 2, 0, w / 2]).box('black', L, h, t, [L / 2, 0, -w / 2]);
      q.box(col, L * .55, t * 1.6, w * .5, [L * .62, h / 2 + t, 0]); q.box(col, .003, h * .82, w * .9, [.005, 0, 0]);
      for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) q.box('gold', .014, .0014, .0014, [.012, rows > 1 ? (r / (rows - 1) - .5) * h * .55 : 0, cols > 1 ? (c / (cols - 1) - .5) * w * .8 : 0]); });
  }
  /* round coax connector (FAKRA style) towards +x */
  coax(p, yaw, col) { return this.at(p, [0, yaw || 0, 0], q => { q.box(col || 'bus', .012, .013, .013, [.006, 0, 0]); q.cyl(col || 'bus', .0055, .0055, .014, 'x', [.018, 0, 0], 16, true); q.cyl('gold', .0015, .0015, .014, 'x', [.018, 0, 0], 8); }); }
  fins(k, n, w, h, d, p, th) { for (let i = 0; i < n; i++) this.box(k, w, h, th || .003, [p[0], p[1], p[2] + (n > 1 ? (i / (n - 1) - .5) * d : 0)]); return this; }
  ears(k, w, d, y, r) { [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => { this.cyl(k, r, r, .006, 'y', [a * w, y, b * d], 20); this.bolt([a * w, y + .006, b * d], r * .42); }); return this; }
  bake() {
    const out = {};
    for (const k in this.b) { const gs = this.b[k]; let n = 0; gs.forEach(g => n += g.attributes.position.count);
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
      gs.forEach(g => { const a = g.attributes; P.set(a.position.array, o * 3); N.set(a.normal.array, o * 3); if (a.uv) U.set(a.uv.array, o * 2); o += a.position.count; g.dispose(); });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); out[k] = g; }
    return out;
  }
}

/* ================= printed labels and screens ================= */
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
const label = (a, b, dark) => canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = dark ? '#20272e' : '#eef1f3'; g.fillRect(0, 0, w, h); g.fillStyle = dark ? '#dfe6ec' : '#12181e';
  g.font = '700 34px Arial,sans-serif'; g.fillText(a, 14, 42); g.font = '18px Arial,sans-serif'; g.fillText(b, 14, 68);
  let x = 14, s = 7; while (x < 168) { s = (s * 31 + 11) % 97; const bw = 1 + s % 4; g.fillRect(x, 80, bw, 34); x += bw + 1 + s % 3; }
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { s = (s * 37 + 17) % 101; if (s % 2 || !i || j === 8) g.fillRect(190 + i * 5.6, 64 + j * 5.6, 5.6, 5.6); } });
const uiMap = () => canvasTex(512, 300, (g, w, h) => {
  g.fillStyle = '#0d1824'; g.fillRect(0, 0, w, h); g.strokeStyle = '#24384a'; g.lineWidth = 9;
  [[0, 70, 330, 40], [40, 300, 150, 0], [0, 210, 330, 170], [230, 300, 270, 0], [0, 140, 200, 300]].forEach(l => { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); });
  g.strokeStyle = '#3aa0ff'; g.lineWidth = 11; g.lineJoin = 'round'; g.beginPath(); g.moveTo(95, 290); g.lineTo(122, 196); g.lineTo(248, 180); g.lineTo(262, 60); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(122, 178); g.lineTo(136, 210); g.lineTo(122, 202); g.lineTo(108, 210); g.fill();
  g.fillStyle = '#15222f'; g.fillRect(335, 0, 177, h); g.fillStyle = '#54ddce'; g.fillRect(352, 20, 142, 92); g.fillStyle = '#0d1824'; g.font = '700 26px Arial'; g.fillText('10:42', 366, 74);
  g.fillStyle = '#e9f0f5'; g.font = '600 20px Arial'; g.fillText('Media', 352, 144); g.fillStyle = '#31475a'; g.fillRect(352, 156, 142, 8); g.fillStyle = '#cbef8a'; g.fillRect(352, 156, 84, 8);
  ['#3b73c4', '#8b55d6', '#e0a019', '#2f9e57', '#c4504a', '#5d7486'].forEach((c, i) => { g.fillStyle = c; g.fillRect(352 + (i % 3) * 50, 186 + Math.floor(i / 3) * 50, 40, 40); }); });
const uiCluster = () => canvasTex(640, 220, (g, w, h) => {
  g.fillStyle = '#080d13'; g.fillRect(0, 0, w, h);
  [[120, '64', 'km/h', .55, '#54ddce'], [520, '1.8', 'x1000 rpm', .32, '#f0cf9c']].forEach(([x, a, b, f, c]) => { g.lineWidth = 12; g.strokeStyle = '#22323f'; g.beginPath(); g.arc(x, 112, 82, .75 * PI, 2.25 * PI); g.stroke(); g.strokeStyle = c; g.beginPath(); g.arc(x, 112, 82, .75 * PI, (.75 + 1.5 * f) * PI); g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 50px Arial'; g.fillText(a, x, 124); g.font = '17px Arial'; g.fillStyle = '#9aaab8'; g.fillText(b, x, 152); });
  g.fillStyle = '#1a2733'; g.beginPath(); g.moveTo(235, 200); g.lineTo(300, 60); g.lineTo(340, 60); g.lineTo(405, 200); g.fill(); g.strokeStyle = '#cbef8a'; g.lineWidth = 5; g.beginPath(); g.moveTo(250, 200); g.lineTo(305, 60); g.moveTo(390, 200); g.lineTo(335, 60); g.stroke();
  g.fillStyle = '#e9f0f5'; g.fillRect(306, 132, 28, 40); g.font = '700 26px Arial'; g.fillText('D', 320, 40); });

/* average normals of touching faces, for sculpted shapes */
function smooth(g) { g.computeVertexNormals(); const a = g.attributes.position, n = g.attributes.normal, m = {}, key = i => [a.getX(i), a.getY(i), a.getZ(i)].map(v => Math.round(v * 5000)).join();
  for (let i = 0; i < a.count; i++) { const v = m[key(i)] || (m[key(i)] = new T.Vector3()); v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); } for (let i = 0; i < a.count; i++) { const v = m[key(i)].clone().normalize(); n.setXYZ(i, v.x, v.y, v.z); } }

/* ================= shared pieces ================= */
function lensStack(q, r, x) { q.cyl('black', r * 1.35, r * 1.25, r * .9, 'x', [x, 0, 0], 28); q.tor('steel', r * 1.12, r * .07, 'x', [x + r * .46, 0, 0]); q.cyl('gloss', r * 1.05, r * 1.05, r * .1, 'x', [x + r * .43, 0, 0], 28); q.sph('lens', r * .92, [x + r * .4, 0, 0], [.55, 1, 1], 'x'); }
function motor(q, r, len, p, ax) { ax = ax || 'x'; const o = (d) => [p[0] + (ax === 'x' ? d : 0), p[1] + (ax === 'y' ? d : 0), p[2] + (ax === 'z' ? d : 0)];
  q.cyl('steel', r, r, len, ax, p, 32); q.cyl('iron', r * 1.03, r * 1.03, len * .12, ax, o(-len * .3), 32); q.cyl('black', r * .9, r * .8, len * .14, ax, o(len * .56), 32); q.cyl('steel', r * .22, r * .22, len * .2, ax, o(len * .68), 16); }
function fan(k, q, r, p, n, w) { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; q.add(k, new T.BoxGeometry(r * .75, .002, w), [p[0] + Math.cos(a) * r * .55, p[1] + Math.sin(a) * r * .55, p[2]], [.7, 0, a]); } }
const pcb = (q, w, d, p) => { q.box('pcb', w, .0016, d, p); let s = 5; for (let i = 0; i < 16; i++) { s = (s * 29 + 13) % 89; const x = (s / 89 - .5) * w * .8; s = (s * 29 + 13) % 89; const z = (s / 89 - .5) * d * .8; q.box(i % 3 ? 'black' : 'steel', .004 + s % 5 * .001, .002, .004 + s % 4 * .001, [p[0] + x, p[1] + .0018, p[2] + z]); } };

window.PartKit = { T, PI, H, DEF, makeMats, Part, canvasTex, label, uiMap, uiCluster, smooth, lensStack, motor, fan, pcb,
  /* fade a set of materials to a fraction of their normal opacity */
  fade(mats, f) { mats.forEach(m => { const o = m.userData.o * f; m.opacity = o; m.transparent = o < 1; m.depthWrite = m.userData.o === 1 && f === 1; }); },
  /* soft studio reflections so metal and glass read as metal and glass */
  environment(renderer) {
    const s = new T.Scene(); s.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: 0x5d6b79, side: T.BackSide })));
    [[0, 9, 0, 9, .2, 5, 0xffffff], [9, 2, 0, .2, 6, 7, 0xb9d3ea], [-9, 3, 4, .2, 7, 4, 0xf3e6d2], [0, 2, -9, 9, 3, .2, 0x9fc4d8], [3, 3, 9, 4, 6, .2, 0xffffff], [0, -9.5, 0, 18, .2, 18, 0x10161c]].forEach(a => { const m = new T.Mesh(new T.BoxGeometry(a[3], a[4], a[5]), new T.MeshBasicMaterial({ color: a[6] })); m.position.set(a[0], a[1], a[2]); s.add(m); });
    const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, .03).texture; p.dispose(); return t;
  }
};
})();
