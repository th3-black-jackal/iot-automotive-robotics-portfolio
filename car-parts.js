/* Detailed 3D models for the vehicle E/E explorer, built in code (no downloads).
   Generic shapes based on how these parts typically look, not any manufacturer's CAD.
   Local frame for every part: +x = front / outward, y = up, z = across. Units are metres. */
(function () {
'use strict';
if (!window.PartKit) return;
const { T, PI, H, makeMats, Part, label, uiMap, uiCluster, smooth, lensStack, motor, fan, pcb } = window.PartKit;

/* ================= the 30 parts ================= */
const PARTS = {
gw(q) { // finned aluminium gateway with vehicle connectors and Ethernet ports
  q.rbox('alu', .19, .034, .15, [0, 0, 0], .012); q.fins('alu', 15, .12, .012, .125, [.02, .022, 0]); q.ears('alu', .1, .062, -.012, .012);
  q.conn([-.094, 0, .034], PI, .056, .024, 12, 3); q.conn([-.094, 0, -.034], PI, .056, .024, 12, 3, 'blue');
  for (let i = 0; i < 5; i++) q.coax([.094, 0, -.05 + i * .025], 0, i % 2 ? 'bus' : 'white');
  q.plate('label', label('GATEWAY', 'CAN FD  LIN  FR  ETH'), .042, .1, [-.064, .0175, 0], [0, 0, 0]); q.sph('led', .003, [.088, .018, .06]); q.sph('amber', .003, [.088, .018, .05]); },
ecm(q) { // die-cast engine ECU, two large lever connectors
  q.rbox('cast', .2, .02, .19, [0, -.012, 0], .014); q.rbox('alu', .17, .026, .175, [.012, .006, 0], .014); q.fins('alu', 13, .09, .014, .15, [.04, .024, 0], .004); q.ears('cast', .102, .09, -.016, .014);
  [.046, -.046].forEach(z => { q.conn([-.088, .004, z], PI, .078, .034, 14, 4); q.at([-.1, .024, z], null, w => w.box('grey', .012, .004, .086, [0, .002, 0]).box('grey', .02, .026, .004, [0, -.01, .043]).box('grey', .02, .026, .004, [0, -.01, -.043])); });
  q.plate('label', label('ECM', 'ENGINE CONTROL'), .05, .1, [-.036, .0195, 0]); q.cyl('black', .009, .009, .004, 'y', [-.05, .021, .07], 20); },
tcm(q) { // mechatronic unit: valve body with solenoids and round connector
  q.rbox('cast', .2, .03, .13, [0, -.012, 0], .016); q.rbox('black', .1, .022, .11, [-.045, .012, 0], .01); q.plate('label', label('TCM', 'MECHATRONIC'), .05, .09, [-.05, .0235, 0]);
  for (let i = 0; i < 4; i++) { const z = -.045 + i * .03; q.cyl('steel', .011, .011, .05, 'x', [.052, .014, z], 20); q.cyl('bus', .0115, .0115, .012, 'x', [.04, .014, z], 20); q.cyl('black', .007, .007, .014, 'x', [.084, .014, z], 16); q.box('copper', .03, .002, .003, [.01, .018, z]); }
  q.cyl('black', .02, .02, .03, 'z', [-.05, .006, .072], 28); q.tor('bus', .02, .003, 'z', [-.05, .006, .084]); for (let i = 0; i < 8; i++) q.cyl('gold', .0014, .0014, .012, 'z', [-.05 + Math.cos(i * PI / 4) * .012, .006 + Math.sin(i * PI / 4) * .012, .086], 8);
  [[.088, .055], [.088, -.055], [-.088, -.055], [0, .058]].forEach(a => q.bolt([a[0], .005, a[1]], .005)); },
abs(q) { // hydraulic block with pump motor, brake pipes and bolted-on ECU
  q.rbox('alu', .06, .1, .11, [0, 0, 0], .006); motor(q, .04, .085, [-.075, -.004, 0]); q.add('steel', new T.CylinderGeometry(.04, .04, .004, 32), [-.031, -.004, 0], [0, 0, H]);
  q.rbox('black', .045, .11, .125, [.052, 0, 0], .01); q.conn([.05, .004, .062], -H, .036, .06, 6, 8); q.plate('label', label('ABS / ESC', 'HYDRAULIC UNIT'), .06, .1, [.0752, 0, 0], [0, PI, H]);
  [[-.015, .036], [-.015, .012], [-.015, -.012], [-.015, -.036], [.014, .024], [.014, -.024]].forEach((a, i) => { q.cyl('steel', .0075, .0075, .012, 'y', [a[0], .056, a[1]], 6); q.tube(i < 4 ? 'steel' : 'copper', [[a[0], .06, a[1]], [a[0], .085, a[1]], [a[0] - .02, .1, a[1] * 1.3], [a[0] - .07, .1 + i * .003, a[1] * 2.2]], .0026, 24); });
  q.box('iron', .09, .004, .13, [-.01, -.054, 0]); [[.02, .05], [.02, -.05]].forEach(a => q.cyl('rubber', .012, .012, .016, 'y', [a[0], -.064, a[1]], 20)); },
eps(q) { // steering assist motor with control unit, worm gear housing and pinion shaft
  motor(q, .042, .1, [.02, 0, 0], 'z'); q.cyl('alu', .047, .047, .04, 'z', [.02, 0, -.068], 32); q.fins('alu', 1, .01, .01, 0, [.02, .048, -.068], .034); q.cyl('black', .046, .044, .014, 'z', [.02, 0, -.094], 32); q.conn([.02, -.0, -.1], H, .04, .024, 6, 2);
  q.lathe('cast', [[.0, -.034], [.05, -.034], [.054, -.02], [.054, .02], [.05, .034], [0, .034]], 'y', [0, 0, .1]); q.cyl('cast', .026, .022, .16, 'y', [0, -.1, .1], 24); q.cyl('steel', .011, .011, .11, 'y', [0, .08, .1], 16); q.cyl('steel', .017, .017, .03, 'y', [0, .13, .1], 12);
  for (let i = 0; i < 6; i++) q.bolt([Math.cos(i * PI / 3) * .043, .037, .1 + Math.sin(i * PI / 3) * .043], .004); q.plate('label', label('EPS', 'ASSIST MOTOR'), .036, .06, [.02, .0428, .0]); },
chs(q) { q.rbox('alu', .15, .032, .12, [0, 0, 0], .01); q.fins('alu', 9, .09, .01, .09, [-.02, .02, 0]); q.ears('alu', .08, .046, -.012, .011); q.conn([.074, 0, 0], 0, .08, .024, 16, 3); q.plate('label', label('CHASSIS', 'DAMPER CONTROL'), .034, .09, [.05, .0165, 0]); },
acu(q) { // airbag ECU: cast base, plastic lid, yellow restraint connectors, forward arrow
  q.rbox('cast', .15, .012, .12, [0, -.018, 0], .02); q.rbox('black', .115, .03, .1, [-.004, .002, 0], .012); [[.066, .046], [.066, -.046], [-.068, 0]].forEach(a => { q.cyl('cast', .013, .013, .014, 'y', [a[0], -.018, a[1]], 20); q.bolt([a[0], -.008, a[1]], .006); });
  q.conn([-.058, .002, .024], PI, .042, .024, 10, 3, 'yellow'); q.conn([-.058, .002, -.026], PI, .042, .024, 10, 3);
  q.plate('label', label('SRS', 'AIRBAG CONTROL'), .04, .08, [-.03, .0175, 0]); q.ext('yellow', [[-.02, -.006], [.004, -.006], [.004, -.014], [.022, 0], [.004, .014], [.004, .006], [-.02, .006]], .001, [.026, .018, 0], 0, [-H, 0, 0]); },
bcm(q) { // body controller with relays, fuses and a wall of connectors
  q.rbox('black', .15, .034, .19, [0, 0, 0], .01); q.box('grey', .136, .003, .176, [0, .018, 0]);
  for (let i = 0; i < 4; i++) q.rbox('gloss', .026, .024, .026, [-.04, .03, -.066 + i * .032], .003); q.rbox('white', .026, .022, .026, [-.04, .029, .064], .003);
  ['red', 'blue', 'yellow', 'amber', 'red', 'led', 'blue', 'yellow', 'red', 'amber'].forEach((c, i) => { q.box(c, .013, .013, .005, [i < 5 ? .0 : .022, .025, -.066 + (i % 5) * .014]); });
  q.plate('label', label('BCM', 'BODY CONTROL'), .05, .07, [.022, .0205, .045]);
  [-.066, -.022, .022, .066].forEach((z, i) => q.conn([.074, 0, z], 0, .038, .024, 9, 3, ['bus', 'white', 'yellow', 'bus'][i])); [[-.08, .085], [-.08, -.085]].forEach(a => { q.cyl('black', .012, .012, .008, 'y', [a[0], -.012, a[1]], 20); q.bolt([a[0], -.004, a[1]], .005); }); },
adas(q) { // big heat-sinked computer with blower, coolant pipes and coax camera inputs
  q.rbox('alu', .25, .036, .21, [0, 0, 0], .012); q.fins('alu', 22, .15, .024, .19, [-.035, .028, 0], .0028);
  q.lathe('black', [[.036, -.012], [.044, -.012], [.044, .012], [.036, .012]], 'y', [.082, .03, .045]); q.cyl('gloss', .013, .013, .02, 'y', [.082, .03, .045], 24); q.at([.082, .03, .045], [H, 0, 0], w => fan('grey', w, .034, [0, 0, 0], 9, .014));
  for (let i = 0; i < 8; i++) q.coax([.125, .004, -.088 + i * .015], 0, ['bus', 'blue', 'bus', 'white', 'bus', 'yellow', 'bus', 'blue'][i]); q.conn([.124, .002, .064], 0, .06, .024, 12, 3);
  [.05, -.05].forEach(z => { q.cyl('steel', .009, .009, .035, 'x', [-.14, 0, z], 20); q.tor('steel', .009, .002, 'x', [-.152, 0, z]); }); q.ears('alu', .11, .112, -.012, .012); q.plate('label', label('ADAS', 'DOMAIN CONTROLLER'), .05, .08, [.082, .0185, -.045]); },
radar(q) { // long-range radar: domed radome on a finned die-cast back
  q.at([0, 0, 0], [0, 0, -H], w => { w.rbox('cast', .1, .022, .11, [0, -.018, 0], .012); w.rbox('gloss', .096, .016, .106, [0, 0, 0], .016); w.fins('cast', 11, .08, .014, .09, [0, -.034, 0]); });
  q.sph('gloss', .05, [.006, 0, 0], [.12, .82, .92]); q.tor('bus', .028, .0012, 'x', [.0125, 0, 0]);
  [[.046, .06], [.046, -.06], [-.046, .06]].forEach(a => { q.box('black', .008, .02, .022, [-.012, a[0], a[1]]); q.bolt([-.004, a[0], a[1] * 1.05], .0045, 'x'); }); q.at([-.026, -.03, .05], [0, -H, 0], w => w.conn([0, 0, 0], 0, .03, .02, 6, 2)); },
fcam(q) { // windscreen camera: wedge housing, stray-light hood, lens
  q.ext('black', [[-.055, -.018], [.05, -.018], [.05, -.008], [.012, .014], [-.05, .022]], .1, [0, 0, 0], .004); q.ext('rubber', [[.012, .006], [.078, -.022], [.078, -.018], [.014, .0135]], .07, [0, 0, 0]);
  [.034, -.034].forEach(z => q.ext('black', [[.02, -.018], [.078, -.024], [.078, -.018], [.016, .012]], .003, [0, 0, z])); q.at([.043, .001, 0], null, w => lensStack(w, .012, 0)); q.fins('alu', 7, .05, .01, .07, [-.02, -.022, 0]);
  q.conn([-.054, 0, .02], PI, .03, .016, 6, 2); q.coax([-.054, 0, -.024], PI, 'bus'); [.054, -.054].forEach(z => q.rbox('grey', .03, .006, .014, [-.01, .012, z], .003)); },
svc(q) { // compact fisheye camera
  q.at([0, 0, 0], [0, 0, H], w => w.rbox('black', .024, .026, .024, [0, .006, 0], .004)); q.at([0, 0, 0], [0, 0, H], w => w.rbox('cast', .021, .014, .021, [0, .022, 0], .003));
  q.at([.008, 0, 0], null, w => lensStack(w, .0095, 0)); q.coax([-.028, 0, 0], PI, 'bus'); q.tube('rubber', [[-.05, 0, 0], [-.064, -.003, 0], [-.07, -.018, .004]], .003, 14); [1, -1].forEach(z => { q.box('black', .004, .008, .012, [-.004, 0, z * .016]); q.bolt([-.001, 0, z * .018], .002, 'x'); }); },
uss(q) { // ultrasonic sensor: aluminium membrane, decoupling ring, clip housing
  q.cyl('alu', .0085, .0085, .012, 'x', [.02, 0, 0], 32); q.cyl('steel', .0072, .0072, .0012, 'x', [.0264, 0, 0], 32); q.cyl('rubber', .0108, .0108, .009, 'x', [.0155, 0, 0], 32); q.cyl('black', .0125, .0125, .024, 'x', [0, 0, 0], 32);
  q.tor('bus', .0126, .0014, 'x', [.008, 0, 0]); q.at([-.008, .01, 0], [0, 0, 0], w => w.rbox('black', .024, .018, .016, [0, 0, 0], .003)); q.conn([-.016, .012, 0], PI, .016, .012, 3, 1); [1, -1].forEach(z => q.box('grey', .014, .008, .002, [.002, 0, z * .0145], [0, z * .2, 0])); },
wss(q) { // wheel speed sensor reading a toothed tone ring
  const R = .062, n = 44; q.lathe('iron', [[.046, -.006], [R - .005, -.006], [R - .005, .006], [.046, .006], [.046, -.006]], 'z', [0, 0, 0], 44); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; q.box('steel', .007, .0045, .012, [Math.cos(a) * (R - .002), Math.sin(a) * (R - .002), 0], [0, 0, a]); }
  q.cyl('black', .008, .008, .036, 'y', [0, R + .024, 0], 24); q.cyl('steel', .0055, .0055, .006, 'y', [0, R + .005, 0], 20); q.rbox('black', .05, .008, .018, [.012, R + .036, 0], .006); q.bolt([.028, R + .044, 0], .0055); q.tor('bus', .0082, .0014, 'y', [0, R + .02, 0]);
  q.tube('rubber', [[0, R + .042, 0], [0, R + .06, 0], [-.02, R + .075, .0], [-.06, R + .078, 0]], .0035, 24); q.rbox('black', .024, .012, .014, [-.07, R + .078, 0], .003); q.cyl('bus', .0045, .0045, .008, 'x', [-.05, R + .078, 0], 12); },
tpms(q) { // valve-stem pressure sensor: curved body, metal valve, cap
  q.ext('black', [[-.026, -.004], [-.02, -.0075], [0, -.009], [.02, -.0075], [.026, -.004], [.024, .006], [.012, .009], [-.012, .009], [-.024, .006]], .022, [0, 0, 0], .002); q.plate('label', label('433 MHz', 'TYRE PRESSURE'), .03, .015, [0, .0092, 0]); q.cyl('bus', .003, .003, .001, 'y', [.018, .0085, 0], 16);
  q.cyl('steel', .0042, .0042, .012, 'z', [0, -.001, .016], 20); q.cyl('rubber', .0075, .0062, .007, 'z', [0, -.001, .0225], 24); q.cyl('steel', .007, .007, .004, 'z', [0, -.001, .028], 6); q.cyl('gold', .0036, .0036, .018, 'z', [0, -.001, .038], 20); q.cyl('gloss', .0052, .0046, .01, 'z', [0, -.001, .05], 12); },
hu(q) { // centre touchscreen with its metal head-unit box behind (screen faces the cabin)
  q.at([-.03, .02, 0], [0, 0, .16], w => { w.at([0, 0, 0], [0, 0, H], v => v.rbox('gloss', .175, .012, .285, [0, 0, 0], .012)); w.at([0, 0, 0], [0, 0, H], v => v.rbox('steel', .179, .006, .289, [0, -.004, 0], .014)); w.screen(uiMap(), .268, .158, [-.0068, 0, 0]); });
  q.rbox('steel', .13, .07, .19, [.055, -.01, 0], .004); q.fins('black', 9, .06, .003, .14, [.06, .026, 0]); q.box('iron', .1, .05, .006, [.05, -.01, .098]).box('iron', .1, .05, .006, [.05, -.01, -.098]); q.conn([.12, -.012, .045], 0, .06, .026, 10, 3); for (let i = 0; i < 4; i++) q.coax([.12, -.012, -.02 - i * .02], 0, ['bus', 'blue', 'white', 'yellow'][i]); q.cyl('gloss', .012, .012, .02, 'x', [-.05, -.085, 0], 32); q.cyl('steel', .0125, .0125, .004, 'x', [-.05, -.085, 0], 32); },
ic(q) { // digital instrument cluster under its hood
  q.at([0, 0, 0], [0, 0, .2], w => { w.at([0, 0, 0], [0, 0, H], v => v.rbox('gloss', .115, .016, .31, [0, 0, 0], .02)); w.screen(uiCluster(), .29, .1, [-.0088, 0, 0]); w.at([.022, 0, 0], [0, 0, H], v => v.rbox('black', .1, .03, .28, [0, 0, 0], .014)); });
  q.ext('black', [[-.055, .058], [.05, .074], [.05, .08], [-.055, .066]], .34, [0, 0, 0], .002); q.conn([.036, .0, .06], 0, .05, .022, 10, 2); q.coax([.036, 0, -.04], 0, 'bus'); },
tcu(q) { // slim roof module: modem, back-up battery, antenna ports
  q.rbox('black', .15, .024, .11, [0, 0, 0], .012); q.rbox('grey', .055, .016, .075, [-.036, -.018, 0], .006); q.plate('label', label('TELEMATICS', 'LTE/5G  GNSS  eCall'), .05, .09, [.03, .0126, 0]); q.fins('alu', 8, .05, .008, .08, [-.04, .015, 0]);
  ['bus', 'blue', 'white', 'yellow'].forEach((c, i) => q.coax([-.074, 0, -.036 + i * .017], PI, c)); q.conn([-.074, 0, .04], PI, .028, .018, 6, 2); q.ears('black', .06, .06, -.006, .01); q.rbox('steel', .018, .003, .013, [.062, -.0125, .03], .002); },
ant(q) { // shark fin: tapered shell on a rubber gasket
  const s = new T.Shape(); s.moveTo(.095, 0); s.bezierCurveTo(.05, .012, .01, .045, -.045, .068); s.bezierCurveTo(-.062, .073, -.075, .066, -.077, .05); s.bezierCurveTo(-.078, .03, -.076, .012, -.082, 0); s.lineTo(.095, 0);
  const g = new T.ExtrudeGeometry(s, { depth: .056, bevelEnabled: true, bevelThickness: .006, bevelSize: .004, bevelSegments: 4, curveSegments: 20, steps: 4 }); g.translate(0, 0, -.028);
  { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = Math.max(0, a.getY(i)), x = a.getX(i); a.setZ(i, a.getZ(i) * (1 - .82 * Math.pow(Math.min(1, y / .072), .7)) * (x > 0 ? 1 - .75 * x / .1 : 1)); } smooth(g); }
  q.add('blue', g, [0, 0, 0]); q.add('rubber', new T.CylinderGeometry(.5, .52, .006, 40), [0, 0, 0]); const r = q.b.rubber[0]; r.applyMatrix4(new T.Matrix4().makeScale(.19, 1, .078)); r.computeVertexNormals();
  q.cyl('steel', .01, .01, .03, 'y', [0, -.016, 0], 6); ['bus', 'white', 'yellow'].forEach((c, i) => { q.tube('rubber', [[-.02 + i * .02, 0, 0], [-.02 + i * .02, -.03, 0], [-.04 + i * .022, -.045, .02 * (i - 1)]], .0025, 16); q.box(c, .01, .014, .01, [-.04 + i * .022, -.05, .02 * (i - 1)]); }); },
conn(q) { // radio module: board, shield can, printed antenna, coax sockets
  pcb(q, .07, .05, [0, 0, 0]); q.rbox('steel', .036, .0045, .036, [-.008, .003, 0], .002); q.plate('label', label('Wi-Fi + BT', '2.4 / 5 GHz  BLE'), .024, .032, [-.008, .0056, 0]);
  for (let i = 0; i < 6; i++) { q.box('gold', .0014, .0006, .036, [.018 + i * .003, .0012, 0]); if (i < 5) q.box('gold', .003, .0006, .0014, [.0195 + i * .003, .0012, i % 2 ? .018 : -.018]); }
  [.021, -.021].forEach(z => { q.cyl('gold', .002, .002, .003, 'y', [-.02, .002, z], 16); q.tube('black', [[-.02, .004, z], [-.03, .012, z], [-.05, .008, z * 1.4]], .0009, 14); }); for (let i = 0; i < 12; i++) q.box('gold', .004, .0022, .0018, [-.034, 0, -.021 + i * .0038]); q.sph('bus', .0018, [.012, .002, -.021]); },
usb(q) { // two USB-C sockets in a trim panel
  q.at([0, 0, 0], [0, 0, H], w => w.rbox('gloss', .032, .008, .075, [0, 0, 0], .008)); q.at([.014, 0, 0], [0, 0, H], w => w.rbox('black', .026, .026, .066, [0, 0, 0], .003));
  [.018, -.018].forEach(z => { q.at([-.006, 0, z], [0, 0, H], w => { w.rbox('bus', .0098, .003, .0168, [0, 0, 0], .0048); w.rbox('steel', .0068, .006, .0132, [0, .001, 0], .0033); w.rbox('rubber', .005, .0064, .0112, [0, .001, 0], .0024); }); q.box('gold', .005, .0012, .0068, [-.0075, 0, z]); });
  q.sph('lit', .0013, [-.0045, .0, 0]); q.conn([.026, 0, 0], 0, .036, .014, 8, 2); },
key(q) { // keyless receiver module, LF antenna rod and a key fob
  q.rbox('black', .085, .02, .065, [0, 0, 0], .008); q.plate('label', label('KEYLESS', '125 kHz / 433 MHz'), .04, .055, [.012, .0106, 0]); q.conn([-.042, 0, 0], PI, .044, .015, 10, 2); q.cyl('black', .0065, .0065, .09, 'z', [.058, 0, 0], 20); q.cyl('copper', .0072, .0072, .05, 'z', [.058, 0, 0], 20);
  q.at([.0, .032, 0], [.0, .5, .12], w => { w.rbox('gloss', .062, .013, .034, [0, 0, 0], .014); w.rbox('steel', .064, .003, .036, [0, 0, 0], .015); [-.014, .002, .018].forEach((x, i) => w.rbox(i === 1 ? 'bus' : 'grey', .011, .003, .02, [x, .007, 0], .004)); w.tor('steel', .009, .0016, 'y', [-.038, 0, 0]); }); },
rls(q) { // rain/light sensor: optical pads against the glass
  q.cyl('black', .019, .021, .012, 'y', [0, -.004, 0], 40); q.cyl('glass', .0175, .0175, .003, 'y', [0, .003, 0], 40); [0, 1, 2, 3].forEach(i => { const a = i * H + PI / 4; q.sph('lens', .0045, [Math.cos(a) * .0095, .0035, Math.sin(a) * .0095], [1, .5, 1], true); }); q.cyl('amber', .0028, .0028, .002, 'y', [0, .005, 0], 20);
  q.tor('steel', .021, .001, 'y', [0, -.001, 0]); q.rbox('black', .024, .01, .018, [-.024, -.006, 0], .003); q.conn([-.034, -.006, 0], PI, .015, .009, 3, 1); [1, -1].forEach(z => q.box('steel', .01, .001, .008, [0, 0, z * .024])); },
door(q) { // door module with window-lift motor and cable drum (faces outward)
  q.at([0, 0, 0], [0, 0, H], w => { w.rbox('black', .12, .022, .1, [0, 0, 0], .01); w.plate('label', label('DOOR ECU', 'WINDOW  MIRROR  LOCK'), .07, .08, [.014, .0118, .0], [0, 0, 0]); }); q.conn([0, -.056, 0], 0, .06, .02, 10, 2);
  q.at([.03, .0, .085], null, w => { motor(w, .019, .06, [0, -.045, 0], 'y'); w.lathe('white', [[0, -.01], [.036, -.01], [.036, -.005], [.03, -.003], [.03, .003], [.036, .005], [.036, .01], [0, .01]], 'x', [0, .022, 0], 40); w.cyl('cast', .012, .012, .026, 'x', [0, .022, 0], 6); w.tor('steel', .031, .0014, 'x', [0, .022, 0]); }); },
seat(q) { // seat module with an adjuster motor and spindle
  q.rbox('black', .1, .024, .07, [0, 0, .02], .008); q.plate('label', label('SEAT', 'MEMORY  HEATING'), .05, .055, [0, .0125, .02]); q.conn([-.05, 0, .02], PI, .05, .018, 9, 2); q.conn([.05, 0, .02], 0, .04, .018, 6, 2, 'white'); motor(q, .016, .07, [-.02, 0, -.045]); q.cyl('steel', .005, .005, .09, 'x', [.07, 0, -.045], 12); for (let i = 0; i < 14; i++) q.tor('steel', .0052, .0011, 'x', [.034 + i * .006, 0, -.045], 0, 14); },
hvac(q) { // climate unit: blower scroll with fan, air box, flap motors, pipes
  q.at([0, 0, -.06], null, w => { w.lathe('black', [[.05, -.045], [.082, -.045], [.085, -.03], [.085, .03], [.082, .045], [.05, .045]], 'z', [0, 0, 0], 40); w.lathe('grey', [[.03, -.04], [.064, -.04], [.064, -.036], [.03, -.036]], 'z', [0, 0, 0], 40); for (let i = 0; i < 30; i++) { const a = i / 30 * 2 * PI; w.box('white', .012, .0016, .075, [Math.cos(a) * .058, Math.sin(a) * .058, 0], [0, 0, a + .7]); } w.cyl('steel', .018, .018, .07, 'z', [0, 0, 0], 24); });
  q.rbox('black', .15, .13, .15, [-.02, .01, .07], .016); q.fins('alu', 16, .1, .07, .1, [-.02, .046, .07], .0016); q.box('grey', .02, .02, .12, [-.096, .04, .07]);
  [[.05, .03, .15], [-.03, -.02, .15]].forEach((p, i) => { q.rbox('white', .04, .034, .02, p, .005); q.cyl('steel', .006, .006, .012, 'z', [p[0], p[1], p[2] - .01], 12); q.box('bus', .014, .01, .012, [p[0], p[1] - .02, p[2]]); });
  [.03, .055].forEach((z, i) => q.tube('alu', [[.05, .0 + i * .03, z], [.09, i * .03, z], [.12, .02 + i * .03, z]], .008, 16)); q.plate('label', label('CLIMATE', 'HVAC CONTROL'), .05, .08, [-.03, .0755, .07]); q.conn([-.02, -.058, .07], 0, .05, .02, 8, 2); },
ibs(q) { // battery sensor on the negative pole clamp
  q.lathe('steel', [[.0095, -.009], [.0165, -.009], [.0165, .009], [.0095, .009], [.0095, -.009]], 'y', [0, 0, 0], 32); q.cyl('iron', .0092, .0085, .02, 'y', [0, 0, 0], 24); [1, -1].forEach(z => q.box('steel', .02, .016, .005, [.022, 0, z * .005])); q.cyl('steel', .0028, .0028, .03, 'z', [.026, 0, 0], 12); q.cyl('steel', .0055, .0055, .005, 'z', [.026, 0, .013], 6);
  q.rbox('black', .034, .018, .03, [-.03, 0, 0], .005); q.plate('label', label('IBS', '12 V  U  I  T'), .02, .026, [-.03, .0095, 0]); q.box('copper', .02, .003, .014, [-.054, 0, 0]); q.cyl('steel', .006, .006, .005, 'y', [-.058, .004, 0], 6); q.conn([-.03, 0, .014], -H, .014, .01, 2, 1); q.tube('rubber', [[-.06, -.001, 0], [-.085, -.004, 0], [-.11, -.03, .01], [-.12, -.07, .02]], .0065, 24); },
hl(q) { // LED headlamp: clear cover, three projector modules, daytime strip (z+ = outboard)
  const out = [[.08, -.045], [.095, .0], [.045, .055], [-.09, .06], [-.09, -.05]];
  q.ext('black', [[-.09, -.045], [.03, -.045], [.045, .0], [.0, .045], [-.09, .052]], .25, [-.01, 0, 0], .006); q.ext('clear', out, .29, [0, 0, 0], .008);
  [-.08, 0, .08].forEach((z, i) => q.at([.045 - (z + .08) * .12, -.002, z], [0, -(z + .08) * .9, 0], w => { w.cyl('gloss', .03, .032, .034, 'x', [-.008, 0, 0], 6); w.cyl('steel', .027, .029, .01, 'x', [.008, 0, 0], 32); w.sph('lit', .024, [.01, 0, 0], [.55, 1, 1], 'x'); w.tor('bus', .0285, .0016, 'x', [.013, 0, 0]); }));
  q.tube('lit', [[.07, -.036, -.13], [.066, -.036, 0], [.05, -.034, .1], [.03, -.02, .13], [-.03, .03, .138]], .004, 40); q.tube('amber', [[.05, .036, -.12], [.044, .036, 0], [.02, .036, .12]], .003, 30);
  q.at([-.1, 0, 0], null, w => { w.fins('alu', 12, .024, .05, .16, [0, 0, 0]); w.conn([-.01, -.03, .1], PI, .034, .022, 6, 2); }); },
tl(q) { // rear lamp: red cover, light guide, stop LEDs, indicator (+x = rearward, z+ = outboard)
  q.ext('black', [[-.05, -.045], [.0, -.045], [.0, .05], [-.05, .05]], .28, [0, 0, 0], .004); q.ext('redglass', [[-.03, -.05], [.03, -.046], [.045, .0], [.03, .052], [-.03, .055]], .3, [0, 0, 0], .008);
  q.tube('litred', [[.024, .034, -.13], [.026, .036, .06], [.018, .03, .12], [.016, -.02, .13], [.022, -.032, .06], [.026, -.032, -.13]], .0045, 60); for (let i = 0; i < 9; i++) q.at([.012, .002, -.11 + i * .018], [0, 0, -H], w => { w.rbox('litred', .024, .006, .012, [0, 0, 0], .002); });
  for (let i = 0; i < 4; i++) q.box('amber', .006, .026, .009, [.014, .002, .065 + i * .014]); q.fins('alu', 9, .02, .05, .14, [-.06, 0, -.02]); q.conn([-.056, -.02, .1], PI, .03, .02, 6, 2); },
obd(q) { // J1962 socket: D-shaped shell with 16 contacts, facing the cabin
  const sh = (a, b, h) => [[-a, h], [a, h], [b, -h], [-b, -h]]; q.at([0, 0, 0], [0, -H, 0], w => { // x = across, z = outward after the turn
    const o = new T.Shape(sh(.0245, .02, .0095).map(p => new T.Vector2(p[0], p[1]))), i = new T.Path(sh(.0225, .0184, .0076).map(p => new T.Vector2(p[0], p[1]))); o.holes.push(i); w.add('black', new T.ExtrudeGeometry(o, { depth: .022, bevelEnabled: true, bevelThickness: .001, bevelSize: .001, bevelSegments: 1 }), [0, 0, 0]);
    w.ext('black', sh(.0225, .0184, .0076), .003, [0, 0, .001]); w.box('bus', .034, .0028, .017, [0, 0, .01]); for (let r = 0; r < 2; r++) for (let c = 0; c < 8; c++) w.box('gold', .0022, .0012, .012, [(c - 3.5) * (r ? .0042 : .0048), r ? -.0042 : .0042, .011]);
    w.box('black', .066, .022, .003, [0, 0, -.001]); [-.0285, .0285].forEach(x => w.bolt([x, 0, .003], .003, 'z')); for (let c = 0; c < 8; c++) w.tube(['red', 'bus', 'yellow', 'white'][c % 4], [[(c - 3.5) * .0045, 0, -.002], [(c - 3.5) * .004, .002, -.02], [(c - 3.5) * .002, .012, -.04]], .001, 12); }); }
};

/* How much larger than life each small part is drawn so it can be seen, and which way each unit faces. */
const SCALE = { svc: 2, uss: 1.9, tpms: 1.7, wss: 1, conn: 1.5, usb: 1.5, rls: 1.6, obd: 1.7, ibs: 1.3, fcam: 1.15, key: 1.2 };
const side = p => p[2] < 0 ? -1 : 1;
const POSE = {
  tcm: () => ({ r: [-H, 0, 0] }), eps: () => ({ r: [0, 0, 0] }), fcam: () => ({ r: [0, 0, -.12] }), rls: () => ({ r: [0, 0, -.6] }), usb: () => ({ r: [0, 0, -.5] }), obd: () => ({ r: [0, 0, .45] }), conn: () => ({ r: [0, 0, .25] }),
  svc: p => Math.abs(p[2]) > .5 ? { r: [side(p) * .7, -side(p) * H, 0] } : { r: [0, p[0] > 0 ? 0 : PI, 0] },
  uss: p => { const c = Math.abs(p[2]) > .5 ? .7 * side(p) : 0; return { r: [0, p[0] > 0 ? -c : PI + c, 0] }; },
  tpms: p => ({ mz: side(p) }), hl: p => ({ mz: side(p) }), tl: p => ({ r: [0, PI, 0], mz: -side(p) }), door: p => ({ r: [0, -side(p) * H, 0] })
};

/* ================= the rest of the car ================= */
function scenery() {
  const S = new Part(), G = new Part(); // S = solid mechanicals, G = see-through trim
  /* engine: block, sump, cam cover, coil packs, intake, exhaust manifold, belt drive */
  S.at([1.74, .5, .02], null, q => {
    q.rbox('cast', .46, .2, .24, [0, 0, 0], .02); for (let i = 0; i < 6; i++) q.box('cast', .01, .17, .26, [-.2 + i * .08, 0, 0]); q.rbox('iron', .4, .09, .19, [0, -.14, 0], .03); q.rbox('alu', .46, .07, .22, [0, .13, 0], .012); q.rbox('black', .44, .045, .19, [0, .185, 0], .03);
    for (let i = 0; i < 4; i++) { q.cyl('gloss', .017, .017, .03, 'y', [-.15 + i * .1, .215, 0], 20); q.box('grey', .03, .012, .05, [-.15 + i * .1, .226, .02]); q.tube('alu', [[-.15 + i * .1, .12, .1], [-.15 + i * .1, .15, .18], [-.13 + i * .08, .08, .23], [-.1 + i * .06, .0, .2]], .021, 20); q.tube('copper', [[-.15 + i * .1, .1, -.1], [-.15 + i * .1, .08, -.17], [-.12 + i * .06, .0, -.19], [-.06, -.1, -.17]], .016, 20); }
    q.cyl('alu', .034, .034, .4, 'x', [0, .0, .2], 24); q.cyl('gold', .014, .014, .03, 'y', [.14, .215, .06], 12);
    [[0, -.07, .075], [-.0, .1, .055], [.0, .02, .04]].forEach((a, i) => { const z = [0, 0, .1][i]; q.lathe('iron', [[.01, -.012], [a[2], -.012], [a[2] - .006, 0], [a[2], .012], [.01, .012]], 'x', [.25, a[1], z], 36); q.cyl('steel', .014, .014, .03, 'x', [.25, a[1], z], 6); });
    q.tube('rubber', [[.25, -.145, 0], [.25, -.08, .08], [.25, .03, .143], [.25, .12, .055], [.25, .155, 0], [.25, .1, -.057], [.25, -.07, -.076], [.25, -.145, 0]], .006, 60);
    q.cyl('alu', .05, .05, .11, 'x', [.13, -.06, -.17], 28); q.lathe('steel', [[0, -.01], [.03, -.01], [.03, .01], [0, .01]], 'x', [.21, -.06, -.17]); });
  /* radiator and fan */
  S.box('iron', .02, .36, .9, [2.15, .52, 0]); S.fins('alu', 40, .024, .32, .84, [2.15, .52, 0], .002); [.46, -.46].forEach(z => S.box('black', .035, .38, .04, [2.15, .52, z]));
  S.lathe('black', [[.15, -.012], [.165, -.012], [.165, .012], [.15, .012]], 'x', [2.1, .52, 0]); S.at([2.1, .52, 0], [0, H, 0], q => fan('black', q, .15, [0, 0, 0], 7, .035)); S.cyl('gloss', .035, .035, .03, 'x', [2.1, .52, 0]);
  /* gearbox, propshaft, differential, exhaust */
  S.lathe('cast', [[0, 1.5], [.15, 1.5], [.15, 1.46], [.11, 1.34], [.1, 1.3], [.1, 1.04], [.07, .98], [.055, .86], [0, .86]], 'x', [0, .44, 0], 32); for (let i = 0; i < 5; i++) S.tor('cast', .102, .005, 'x', [1.08 + i * .05, .44, 0]);
  S.cyl('steel', .026, .026, 2.1, 'x', [-.2, .3, 0], 20); [.84, -1.24].forEach(x => S.cyl('iron', .04, .04, .06, 'x', [x, .3 + (x > 0 ? .08 : .0), 0], 20)); S.tube('steel', [[.86, .42, 0], [.84, .38, 0], [.82, .3, 0]], .03, 10);
  S.sph('cast', .1, [-1.43, .32, 0], [1.1, .95, 1]); S.cyl('cast', .05, .07, .16, 'x', [-1.32, .31, 0]);
  S.tube('copper', [[1.66, .38, -.17], [1.5, .27, -.25], [1.0, .24, -.27], [-.7, .24, -.27], [-1.2, .25, -.42], [-1.75, .3, -.46]], .022, 70); S.rbox('iron', .34, .1, .2, [-1.95, .32, -.46], .045); [-.42, -.5].forEach(z => S.cyl('steel', .022, .022, .2, 'x', [-2.2, .32, z], 24, true)); S.cyl('iron', .05, .05, .26, 'x', [.75, .24, -.27]);
  /* steering: rack, bellows, column and wheel */
  S.cyl('alu', .022, .022, .7, 'z', [1.28, .35, 0]); [1, -1].forEach(s => { for (let i = 0; i < 7; i++) S.tor('rubber', .026 - i * .0016, .006, 'z', [1.28, .35, s * (.36 + i * .014)]); S.cyl('steel', .008, .008, .2, 'z', [1.28, .35, s * .54]); S.tube('steel', [[1.28, .35, s * .62], [1.32, .35, s * .65], [1.36, .35, s * .66]], .01, 10); });
  S.tube('steel', [[1.28, .64, .42], [1.1, .74, .41], [.8, .87, .4], [.66, .91, .4]], .012, 30);
  S.at([.6, .92, .4], [0, 0, -.35], q => { q.tor('black', .175, .014, 'x', [0, 0, 0], 0, 56); q.sph('black', .055, [-.005, 0, 0], [.45, 1, 1]); [0, PI, -H].forEach(a => q.at([0, 0, 0], [a, 0, 0], w => w.box('grey', .01, .026, .13, [0, 0, .1]))); q.cyl('steel', .014, .014, .003, 'x', [-.03, 0, 0]); [1, -1].forEach(z => q.box('gloss', .012, .028, .034, [-.008, .0, z * .085])); });
  /* 12 V battery */
  S.at([1.95, .56, -.4], null, q => { q.rbox('black', .19, .16, .27, [0, 0, 0], .01); q.rbox('grey', .196, .022, .276, [0, .085, 0], .01); for (let i = 0; i < 6; i++) q.cyl('black', .012, .012, .004, 'y', [-.05, .098, -.1 + i * .04], 20); q.cyl('red', .017, .017, .024, 'y', [.05, .105, .1]); q.cyl('iron', .009, .0085, .026, 'y', [0, .105, -.02]); q.box('yellow', .002, .07, .16, [.0965, 0, 0]); });
  /* wheels: alloy, tyre, brake disc, caliper, hub, damper and spring */
  const wheels = new Part();
  [[1.45, 1], [1.45, -1], [-1.45, 1], [-1.45, -1]].forEach(([x, s]) => {
    S.at([x, .34, .78 * s], [s < 0 ? PI : 0, 0, 0], q => { // local z+ = outboard
      q.lathe('alu', [[.215, -.11], [.236, -.11], [.236, -.1], [.21, -.07], [.205, .06], [.225, .09], [.238, .105], [.238, .112], [.228, .112], [.2, .08]], 'z', [0, 0, 0], 48);
      for (let i = 0; i < 5; i++) [-.13, .13].forEach(o => q.at([0, 0, .085], [0, 0, i / 5 * 2 * PI + H], w => w.add('alu', new T.BoxGeometry(.18, .02, .022), [.13, o * .16, -.004], [0, .06, o * .9]))); q.cyl('alu', .052, .044, .03, 'z', [0, 0, .088], 32); q.cyl('gloss', .024, .024, .006, 'z', [0, 0, .105], 28); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI + .63; q.cyl('steel', .006, .006, .012, 'z', [Math.cos(a) * .036, Math.sin(a) * .036, .104], 6); }
      q.lathe('steel', [[.075, -.012], [.158, -.012], [.158, -.003], [.075, -.003]], 'z', [0, 0, .0], 48); q.lathe('steel', [[.075, .005], [.158, .005], [.158, .014], [.075, .014]], 'z', [0, 0, 0], 48); for (let i = 0; i < 30; i++) { const a = i / 30 * 2 * PI; q.box('iron', .08, .004, .008, [Math.cos(a) * .115, Math.sin(a) * .115, .001], [0, 0, a]); } q.cyl('iron', .07, .06, .05, 'z', [0, 0, .025], 32);
      q.cyl('iron', .04, .045, .06, 'z', [0, 0, -.075], 28); });
    S.at([x + (x > 0 ? -.125 : .125), .36, .78 * s], null, q => q.rbox('red', .055, .12, .075, [0, 0, 0], .014));
    G.at([x, .34, .78 * s], null, q => { q.lathe('rubber', [[.236, -.1], [.262, -.118], [.3, -.12], [.33, -.108], [.34, -.085], [.34, .085], [.33, .108], [.3, .12], [.262, .118], [.236, .1]], 'z', [0, 0, 0], 56); });
    const zz = s * .58, h = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * 6 * 2 * PI; h.push([x + Math.cos(a) * .05, .52 + i / 90 * .22, zz + Math.sin(a) * .05]); } S.tube('red', h, .0065, 180); S.cyl('iron', .024, .024, .24, 'y', [x, .46, zz]); S.cyl('steel', .01, .01, .3, 'y', [x, .66, zz]); S.cyl('iron', .06, .05, .02, 'y', [x, .75, zz]); S.cyl('iron', .058, .058, .008, 'y', [x, .515, zz]);
    S.tube('iron', [[x - .12, .26, s * .3], [x, .24, s * .52], [x, .27, s * .68]], .014, 16); S.tube('iron', [[x + .12, .26, s * .3], [x, .24, s * .52]], .014, 12); if (x < 0) S.cyl('steel', .016, .016, .5, 'z', [x, .34, s * .4]); });
  /* seats */
  const seat = (x, z) => G.at([x, 0, z], null, q => { q.rbox('grey', .48, .1, .34, [0, .5, 0], .06); [1, -1].forEach(s => q.rbox('grey', .46, .12, .08, [0, .52, s * .2], .035)); q.at([-.25, .54, 0], [0, 0, .24], w => { w.at([0, .3, 0], [0, 0, H], v => { v.rbox('grey', .56, .09, .32, [0, 0, 0], .07); [1, -1].forEach(s => v.rbox('grey', .46, .11, .08, [-.03, -.02, s * .19], .035)); v.rbox('grey', .15, .08, .24, [.39, 0, 0], .05); }); [.05, -.05].forEach(d => w.cyl('steel', .006, .006, .1, 'y', [0, .6, d])); }); [1, -1].forEach(s => q.box('steel', .5, .02, .025, [0, .4, s * .17])); });
  seat(-.02, .4); seat(-.02, -.4);
  G.rbox('grey', .48, .11, 1.24, [-.98, .53, 0], .06); G.at([-1.26, .56, 0], [0, 0, .3], q => q.at([0, .28, 0], [0, 0, H], w => { w.rbox('grey', .52, .09, 1.24, [0, 0, 0], .06); [-.4, .4].forEach(z => w.rbox('grey', .13, .08, .24, [.34, 0, z], .05)); }));
  /* dashboard, console, door mirrors */
  G.ext('grey', [[.6, .74], [.72, .9], [.92, .93], [1.02, .88], [1.0, .72], [.86, .64]], 1.36, [0, 0, 0], .012); G.rbox('grey', .62, .16, .2, [.28, .5, 0], .03);
  [1, -1].forEach(s => { G.at([.86, 1.02, s * .98], null, q => { q.sph('blue', .1, [.01, .012, 0], [.62, .72, 1.05]); q.tube('black', [[.02, -.05, -s * .12], [.02, -.05, -s * .02]], .016, 6); }); S.at([.813, 1.03, s * .98], [0, 0, H], q => q.rbox('glass', .1, .004, .16, [0, 0, 0], .03)); });
  return { solid: S.bake(), ghost: G.bake() };
}

/* ================= public ================= */
window.CarParts = {
  has: id => !!PARTS[id],
  /* one shared set of geometry and materials per part; instance(p) returns a posed copy */
  make(id, busColor) {
    const q = new Part(); PARTS[id](q); const geo = q.bake(), mats = makeMats(new T.Color(busColor)), list = Object.keys(geo).map(k => [geo[k], mats.get(k, q.tex[k])]);
    const box = new T.Box3(); list.forEach(([g]) => { g.computeBoundingBox(); box.union(g.boundingBox); }); const s = SCALE[id] || 1, size = box.getSize(new T.Vector3()).multiplyScalar(s);
    const raw = () => { const g = new T.Group(); list.forEach(([a, m]) => { const e = new T.Mesh(a, m); if (m.userData.o < 1) e.renderOrder = 2; g.add(e); }); return g; };
    return { mats: mats.all(), radius: size.length() / 2, center: box.getCenter(new T.Vector3()).multiplyScalar(s), scale: s, raw,
      instance(p) { const o = new T.Group(), g = raw(), c = POSE[id] ? POSE[id](p) : {}; if (c.r) g.rotation.set(c.r[0], c.r[1], c.r[2]); g.scale.set(s, s, s * (c.mz || 1)); o.add(g); o.position.set(p[0], p[1], p[2]); return o; } };
  },
  scenery() {
    const { solid, ghost } = scenery(), M = makeMats(new T.Color(0x54ddce)), N = makeMats(new T.Color(0x54ddce)), g = new T.Group(), mats = [];
    for (const k in solid) { const m = M.get(k); m.userData.o = 1; m.color.multiplyScalar(.5); m.envMapIntensity *= .7; g.add(new T.Mesh(solid[k], m)); mats.push(m); }
    for (const k in ghost) { const m = N.get(k), o = k === 'rubber' && m.color.setHex(0x3a444e) ? .62 : k === 'steel' ? .6 : .3; m.transparent = true; m.opacity = m.userData.o = o; m.depthWrite = false;
      const pre = new T.Mesh(ghost[k], new T.MeshBasicMaterial({ colorWrite: false, side: T.FrontSide })); pre.renderOrder = 3; const e = new T.Mesh(ghost[k], m); e.renderOrder = 4; pre.material.transparent = true; g.add(pre, e); mats.push(m); }
    return { group: g, mats };
  },
  environment: window.PartKit.environment
};
})();
