/* See-through body for the vehicle explorer: an original two-door muscle coupe, not a real model.
   The skin is lofted from the tables below, so its shape can be tuned by changing numbers. +x = front, y = up. Metres. */
(function () {
'use strict';
const T = window.THREE; if (!T) return;
/* station x: half width, shoulder height, centre-line height, underside height */
const HULL = [[-2.38, .80, .86, .93, .34], [-2.33, .88, .92, .985, .28], [-2.15, .945, .945, .985, .22], [-1.45, 1.0, .94, .985, .19], [-.7, .90, .885, .97, .17], [.2, .875, .87, .96, .17], [.95, .905, .865, .955, .17], [1.45, .955, .85, .93, .18], [2.0, .915, .785, .855, .19], [2.28, .86, .725, .78, .21], [2.38, .79, .68, .735, .25], [2.42, .70, .635, .685, .29]];
/* station x: roof height, half width where the glass meets the body */
const CABIN = [[-1.74, .985, .5], [-1.6, 1.05, .64], [-1.4, 1.145, .71], [-1.1, 1.24, .75], [-.7, 1.297, .775], [-.2, 1.307, .785], [.15, 1.265, .785], [.45, 1.17, .77], [.74, 1.05, .735], [1.0, .95, .67]];
function at(tab, x) { // smooth interpolation through the table
  const n = tab.length; if (x <= tab[0][0]) return tab[0].slice(1); if (x >= tab[n - 1][0]) return tab[n - 1].slice(1);
  let i = 0; while (x > tab[i + 1][0]) i++; const a = tab[i], b = tab[i + 1], h = b[0] - a[0], t = (x - a[0]) / h, p = tab[Math.max(0, i - 1)], q = tab[Math.min(n - 1, i + 2)];
  return a.slice(1).map((_, k) => { k++; const d = (b[k] - a[k]) / h, d0 = i ? (a[k] - p[k]) / (a[0] - p[0]) : d, d1 = i < n - 2 ? (q[k] - b[k]) / (q[0] - b[0]) : d, m = (u, v) => u * v <= 0 ? 0 : 2 * u * v / (u + v), m0 = m(d0, d), m1 = m(d, d1), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * h * m1; }); }
const bell = (v, c, s) => Math.exp(-(((v - c) / s) ** 2));
const ROWS = 34, SIDE = 20;
function section(x) { // half section, from the underside up the flank and over to the centre line
  const [w, sh, top, bot] = at(HULL, x), hollow = .034 * bell(x, 0, .75), out = [];
  for (let r = 0; r <= SIDE; r++) { const t = r / SIDE, y = bot + (sh - bot) * t, belly = .86 + .14 * Math.sin(Math.min(1, t / .42) * Math.PI / 2); out.push([y, w * (belly - .05 * Math.max(0, (t - .72) / .28) ** 2) - hollow * bell(t, .52, .22)]); }
  const z0 = out[SIDE][1]; for (let r = 1; r <= ROWS - SIDE; r++) { const t = r / (ROWS - SIDE), z = z0 * (1 - t), k = 1 - (1 - t) ** 2.2; out.push([sh + (top - sh) * k + .012 * bell(z, .3, .1) * (x > 1 ? Math.min(1, (x - 1) * 4) * Math.max(0, Math.min(1, (2.2 - x) * 2)) : 0), z]); }
  return out; }
function roof(x, f) { // f: 0 at the door top, 1 on the centre line
  const [y, w] = at(CABIN, x), base = at(HULL, x)[1] + .02, h = Math.max(.004, y - base), a = f * Math.PI / 2; return [base + h * Math.sin(a) ** .62, (w - .24 * h * Math.sin(a) ** .8) * Math.cos(a) ** .5]; }
const inCabin = (x, z) => x > -1.71 && x < .98 && z < at(CABIN, x)[1] * .99;
function mesh(rows, cols, fn, skip) { const pos = [], idx = []; for (const s of [1, -1]) { const o = pos.length / 3; for (let i = 0; i <= cols; i++) for (let r = 0; r <= rows; r++) { const p = fn(i, r); pos.push(p[0], p[1], p[2] * s); }
    for (let i = 0; i < cols; i++) for (let r = 0; r < rows; r++) { if (skip && skip(i, r)) continue; const a = o + i * (rows + 1) + r, b = a + rows + 1; s > 0 ? idx.push(a, a + 1, b, b, a + 1, b + 1) : idx.push(a, b, a + 1, b, b + 1, a + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let k = 0; k < n.count; k++) if (Math.abs(pos[k * 3 + 2]) < 1e-6) { n.setZ(k, 0); } n.needsUpdate = true; return g; }
const VS = 'varying vec3 vN,vV,vP;void main(){vP=position;vec4 m=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-m.xyz;gl_Position=projectionMatrix*m;}';
const FS = 'uniform vec3 tint;uniform float base,rim,dim;varying vec3 vN,vV,vP;void main(){if(abs(vP.z)>.45&&vP.y<.8){vec2 d=vec2(abs(vP.x)-1.45,vP.y-.36);if(dot(d,d)<.176)discard;}vec3 n=normalize(vN);float f=pow(1.-abs(dot(n,normalize(vV))),2.4);float s=pow(max(0.,abs(normalize(n).y)),6.)*.05;gl_FragColor=vec4(tint*(.72+.5*f),(base+rim*f+s)*dim);}';
const skin = (tint, base, rim) => new T.ShaderMaterial({ uniforms: { tint: { value: new T.Color(tint) }, base: { value: base }, rim: { value: rim }, dim: { value: 1 } }, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: T.DoubleSide });

window.CarBody = { make(paintColor) {
  const g = new T.Group(), mats = [], lines = [];
  /* ---- skin ---- */
  const N = 150, xs = []; for (let i = 0; i <= N; i++) xs.push(-2.38 + 4.8 * i / N); const secs = xs.map(section);
  const paint = skin(0x9dbcd2, .1, .62), glass = skin(0x6fd6dc, .05, .42); mats.push(paint, glass);
  g.add(new T.Mesh(mesh(ROWS, N, (i, r) => [xs[i], secs[i][r][0], secs[i][r][1]], (i, r) => r >= SIDE && inCabin(xs[i], secs[i][r][1])), paint));
  [0, N].forEach(e => { const S = secs[e]; g.add(new T.Mesh(mesh(ROWS, 6, (i, r) => { const k = 1 - i / 6; return [xs[e] + (e ? 1 : -1) * .018 * (1 - k * k), S[r][0], S[r][1] * k]; }), paint)); });
  const M = 110, cx = i => -1.74 + 2.74 * i / M; g.add(new T.Mesh(mesh(22, M, (i, r) => { const p = roof(cx(i), r / 22); return [cx(i), p[0], p[1]]; }), glass));
  /* ---- panel lines ---- */
  const flank = (x, y) => { const S = section(x); for (let r = 0; r < SIDE; r++) if (y <= S[r + 1][0]) { const t = (y - S[r][0]) / (S[r + 1][0] - S[r][0]); return S[r][1] + (S[r + 1][1] - S[r][1]) * Math.max(0, t); } return S[SIDE][1]; };
  const deckY = (x, z) => { const S = section(x); for (let r = SIDE; r < ROWS; r++) if (z >= S[r + 1][1]) { const t = (S[r][1] - z) / (S[r][1] - S[r + 1][1]); return S[r][0] + (S[r + 1][0] - S[r][0]) * t; } return S[ROWS][0]; };
  const inside = (x, y, z) => { const [, sh, , bot] = at(HULL, x); return y >= bot && (y <= sh ? Math.abs(z) <= flank(x, y) : y <= deckY(x, Math.abs(z))); };
  const endX = (y, z, dir) => { const tip = dir > 0 ? 2.42 : -2.38; if (inside(tip, y, z)) { const q = z / flank(tip, y); return tip + dir * (.018 * Math.max(0, 1 - q * q) + .002); } let k = 0; while (k < .7 && !inside(tip - dir * k, y, z)) k += .02; let lo = k - .02, hi = k; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; inside(tip - dir * m, y, z) ? hi = m : lo = m; } return tip - dir * hi + dir * .003; };
  const seg = [], bright = [];
  const line = (pts, both, to) => { for (const s of both === false ? [1] : [1, -1]) for (let i = 0; i < pts.length - 1; i++) (to || seg).push(pts[i][0], pts[i][1], pts[i][2] * s, pts[i + 1][0], pts[i + 1][1], pts[i + 1][2] * s); };
  const run = (a, b, n, f) => { const o = []; for (let i = 0; i <= n; i++) o.push(f(a + (b - a) * i / n)); return o; };
  const poly = (pts, n) => { const o = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; for (let k = 0; k < n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } o.push(o[0]); return o; };
  const side = (x, y) => [x, y, flank(x, y) + .003];
  line(run(-2.33, 2.36, 120, x => { const S = section(x)[SIDE]; return [x, S[0], S[1]]; }));                                  // shoulder
  line(run(-1.0, 1.0, 60, x => side(x, .32)));                                            // sill
  line(run(-1.0, .95, 50, x => side(x, .60 + .10 * ((.95 - x) / 1.95) ** 1.6)));                                              // rising flank crease
  line(poly([[.80, .37], [.86, .60], [.80, .845], [-.62, .868], [-.68, .62], [-.52, .39]], 12).map(p => side(p[0], p[1])));   // the single long door
  line(run(0, 1, 6, t => side(-.38 - .15 * t, .79)));                                                                         // door handle
  [1.45, -1.45].forEach(c => line(run(-.16, Math.PI + .16, 46, a => { const x = c + Math.cos(a) * .424, y = .36 + Math.sin(a) * .424; return [x, y, flank(x, y) + .006]; }), true, bright)); // wheel arches
  line(run(1.02, 2.27, 40, x => { const z = .69 - .05 * (x - 1.02); return [x, deckY(x, z) + .003, z]; })); line(run(-.64, .64, 24, z => [2.27 + .05 * (1 - (z / .64) ** 2), deckY(2.27, Math.abs(z)) + .003, z]), false); // bonnet
  line(run(1.12, 2.12, 30, x => { const z = .3 - .11 * (x - 1.12); return [x, deckY(x, z) + .004, z]; }));                    // bonnet creases
  const cab = (x, f) => { const p = roof(x, f); return [x, p[0] + .002, p[1] + .002]; };
  line(run(-1.7, .97, 80, x => cab(x, 0)));                                                                                  // glass line
  line([...run(.80, .22, 24, x => cab(x, .34 - .27 * (x - .22) / .58)), ...run(.22, -.86, 34, x => cab(x, .34)), ...run(-.86, -1.08, 8, x => cab(x, .34 - .27 * (-.86 - x) / .22)), ...run(-1.08, .80, 40, x => cab(x, .07))]); // side window
  line(run(0, 1, 20, f => cab(.2, f))); line(run(0, 1, 20, f => cab(.95 + .03 * f, f))); line(run(.95, .2, 24, x => cab(x, .44 - .27 * Math.min(1, Math.max(0, (x - .22) / .58)))));  // windscreen
  line(run(.3, 1, 14, f => cab(-1.12, f))); line(run(-1.12, -1.66, 26, x => cab(x, .42))); line(run(.42, 1, 14, f => cab(-1.66, f)));   // rear window
  line(run(-.85, .15, 24, x => cab(x, .72)));                                                                                // roof channels
  line(run(-.80, .80, 40, z => { const x = -2.31; return [x, deckY(x, Math.abs(z)) + .012, z]; }), false, bright); line(run(-.60, .60, 30, z => [-1.84, deckY(-1.84, Math.abs(z)) + .003, z]), false); // tail lip, boot
  const face = (pts, dir, to, n) => line(poly(pts, n || 10).map(([z, y]) => [endX(y, z, dir), y, z]), true, to);
  face([[.42, .600], [.60, .665], [.80, .675], [.78, .600], [.54, .555]], 1, bright);                                       // lamp lenses
  face([[.10, .30], [.14, .47], [.52, .49], [.72, .36], [.60, .30]], 1); line(run(-.10, .10, 6, z => [endX(.40, z, 1), .40, z]), false);  // two lower intakes
  face([[.36, .845], [.74, .885], [.83, .83], [.70, .78], [.40, .795]], -1, bright);                                        // rear lamps
  line(run(-.70, .70, 30, z => [endX(.62, z, -1), .62, z]), false); face([[.0, .33], [.0, .43], [.46, .43], [.56, .34]], -1); // bumper, diffuser
  [-.0, .16, .32].forEach(z => line([[endX(.335, z, -1), .335, z], [endX(.42, z, -1), .42, z]]));
  const L = (arr, col, o) => { const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(arr, 3)); const m = new T.LineBasicMaterial({ color: col, transparent: true, opacity: o }); m.userData.o = o; lines.push(m); g.add(new T.LineSegments(e, m)); };
  L(seg, 0xb4cbde, .85); L(bright, 0x9ff2ea, 1);

  /* ---- bolt-on parts: bonnet scoop, tail wing, splitter and skirts, shared by both finishes ---- */
  const loft = (st, n) => mesh(n, st.length - 1, (i, r) => { const [x, y, h, w, e] = st[i], a = r / n * Math.PI / 2; return [x, y + h * Math.sin(a) ** (e || .5), w * Math.cos(a) ** (e || .5)]; });
  const scoop = []; for (let i = 0; i <= 26; i++) { const t = i / 26, x = 1.24 + .72 * t; scoop.push([x, deckY(x, .2) - .006, .012 + .066 * (1 - t) ** .75, .235 - .06 * t, .42]); }
  const slab = (pts, z0, z1) => { const S = new T.Shape(); pts.forEach((p, i) => i ? S.lineTo(p[0], p[1]) : S.moveTo(p[0], p[1])); const e = new T.ExtrudeGeometry(S, { depth: z1 - z0, bevelEnabled: true, bevelThickness: .008, bevelSize: .006, bevelSegments: 2 }); e.translate(0, 0, z0); return e; };
  const bolt = [loft(scoop, 14), slab([[-2.37, 1.066], [-2.36, 1.082], [-2.16, 1.05], [-2.15, 1.038]], -.80, .80)];
  [-.52, .52].forEach(z => bolt.push(slab([[-2.28, .97], [-2.31, 1.06], [-2.21, 1.05], [-2.16, .97]], z - .012, z + .012)));
  const low = [slab([[2.32, .235], [2.475, .24], [2.475, .256], [2.32, .262]], -.62, .62)]; [1, -1].forEach(k => low.push(slab([[-.98, .172], [.98, .172], [.98, .215], [-.98, .215]], k * .79 - .03, k * .79 + .03)));
  [...bolt, ...low].forEach(e => g.add(new T.Mesh(e, paint)));
  line(run(1.24, 1.94, 20, x => { const t = (x - 1.24) / .72; return [x, deckY(x, .2) + .002, .235 - .06 * t]; })); line(run(0, 1, 16, t => { const a = t * Math.PI / 2, c = scoop[0]; return [c[0], c[1] + c[2] * Math.sin(a) ** .42, c[3] * Math.cos(a) ** .42]; }));

  /* ---- painted finish: the same surfaces, solid ---- */
  const solid = new T.Group(), std = (c, m, r, o) => new T.MeshStandardMaterial(Object.assign({ color: c, metalness: m, roughness: r, side: T.DoubleSide, envMapIntensity: 1 }, o));
  const coat = std(paintColor || 0x0f7f7c, .45, .3), dark = std(0x0c1117, .3, .6), win = std(0x0b161d, .6, .12, { transparent: true, opacity: .9 }), lampF = new T.MeshBasicMaterial({ color: 0xf4fbff, side: T.DoubleSide }), lampR = new T.MeshBasicMaterial({ color: 0xff3327, side: T.DoubleSide });
  coat.color.multiplyScalar(.85);
  coat.onBeforeCompile = m => { m.vertexShader = m.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;'); m.fragmentShader = m.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('void main() {', 'void main() {\nif(abs(vQ.z)>.45&&vQ.y<.8){vec2 d=vec2(abs(vQ.x)-1.45,vQ.y-.36);if(dot(d,d)<.176)discard;}'); };
  g.children.filter(o => o.isMesh).forEach(o => solid.add(new T.Mesh(o.geometry, low.includes(o.geometry) ? dark : o.material === glass ? win : coat)));
  const pil = x => .34 - .27 * Math.min(1, Math.max(0, (x - .22) / .58));
  // roof and pillars are painted, the glass sits between them
  const strip = (x0, x1, f0, f1, n, m) => mesh(m, n, (i, r) => { const x = x0 + (x1 - x0) * i / n, p = roof(x, f0 + (f1 - f0) * r / m); return [x, p[0] + .004, p[1] + .004]; });
  [strip(-1.12, .2, .34, 1, 40, 14), strip(-1.72, -1.06, 0, .42, 24, 10), mesh(4, 26, (i, r) => { const x = .16 + .72 * i / 26, p = roof(x, pil(x) + .1 * r / 4); return [x, p[0] + .005, p[1] + .005]; }), strip(-1.72, .97, 0, .07, 70, 2)].forEach(e => solid.add(new T.Mesh(e, coat)));
  const patch = (pts, dir, mat, off) => { const o = poly(pts, 8), n = o.length - 1, c = pts.reduce((q, v) => [q[0] + v[0] / pts.length, q[1] + v[1] / pts.length], [0, 0]); solid.add(new T.Mesh(mesh(8, n, (i, r) => { const k = 1 - r / 8, z = c[0] + (o[i % n][0] - c[0]) * k, y = c[1] + (o[i % n][1] - c[1]) * k; return [endX(y, z, dir) + dir * off, y, z]; }), mat)); };
  const HEAD = [[.42, .600], [.60, .665], [.80, .675], [.78, .600], [.54, .555]], TAIL = [[.36, .845], [.74, .885], [.83, .83], [.70, .78], [.40, .795]], shrink = (P, k) => { const c = P.reduce((q, v) => [q[0] + v[0] / P.length, q[1] + v[1] / P.length], [0, 0]); return P.map(v => [c[0] + (v[0] - c[0]) * k, c[1] + (v[1] - c[1]) * k]); };
  patch(HEAD, 1, dark, .004); patch(shrink(HEAD, .72), 1, lampF, .008); patch(TAIL, -1, dark, .004); patch(shrink(TAIL, .78), -1, lampR, .008);
  patch([[.10, .30], [.14, .47], [.52, .49], [.72, .36], [.60, .30]], 1, dark, .004); patch([[.0, .33], [.0, .43], [.46, .43], [.56, .34]], -1, dark, .004);
  [1, -1].forEach(k => { const m = new T.Mesh(new T.SphereGeometry(.105, 24, 16), coat); m.scale.set(.68, .77, 1.08); m.position.set(.716, .992, k * .98); solid.add(m); const mg = new T.Mesh(new T.CircleGeometry(.07, 32), dark); mg.scale.set(1.2, .78, 1); mg.rotation.y = -Math.PI / 2; mg.position.set(.642, .992, k * .98); solid.add(mg); const arm = new T.Mesh(new T.BoxGeometry(.05, .022, .26), dark); arm.position.set(.73, .935, k * .84); arm.rotation.x = -k * .25; solid.add(arm); // mirrors, wheel wells
    [1.45, -1.45].forEach(x => { const c = new T.Mesh(new T.CylinderGeometry(.425, .425, .46, 40, 1, true, Math.PI / 2 - .3, Math.PI + .6), dark); c.rotation.x = Math.PI / 2; c.position.set(x, .36, k * (x > 0 ? .69 : .72)); solid.add(c); const w = new T.Mesh(new T.CircleGeometry(.43, 40), dark); w.position.set(x, .36, k * .47); solid.add(w); }); });
  const floor = new T.Mesh(new T.BoxGeometry(4.3, .012, 1.0), dark); floor.position.set(0, .2, 0); solid.add(floor);
  const Lk = (arr) => { const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(arr, 3)); solid.add(new T.LineSegments(e, new T.LineBasicMaterial({ color: 0x05090d, transparent: true, opacity: .8 }))); }; Lk(seg.map((v, i) => v * (i % 3 === 2 ? 1.003 : 1)));
  const clear = new T.Group(); clear.add(...g.children); g.add(clear, solid); solid.visible = false;
  return { group: g, paint(on, color) { clear.visible = !on; solid.visible = on; if (color) coat.color.set(color).multiplyScalar(.85); }, dim(f) { mats.forEach(m => m.uniforms.dim.value = f); lines.forEach(m => m.opacity = m.userData.o * f); } };
} };
})();
