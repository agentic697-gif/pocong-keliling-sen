// Pocong Keliling — horror original, kit MURNI Sen Yapardin 2.5D.
// look.js + person.js apa adanya dari kit; karakter L.person flat gambar tangan,
// dunia 3D painted, outline tinta cokelat gelap, glow/haze/depth blur kit, zoom dinamis.
// Cerita/script/caption bikinan sendiri. Pocong = L.person berpakaian putih + prop amplop.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#10162e', fog: '#1a2142', fogDensity: 0.035, exposure: 0.95, focus: 3.4, blur: 6.5,
                    bloom: [0.32, 0.5, 0.9], seed: 23});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, mix, smooth, at} = L;

// ---------- painted textures ----------
const groundTex = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#27351f'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#33482a', 130, 70, 0.4); brush(g, w, h, '#1c2817', 100, 60, 0.4);
  for (let i = 0; i < 420; i++) { const x = rnd() * w, y = rnd() * h; line(g, x, y, x + 3, y - 20, 3.5, i % 3 ? 'rgba(74,110,58,0.8)' : 'rgba(46,74,40,0.8)'); }
}, [4, 4]);
const roadTex = tex(512, 1024, (g, w, h) => {
  g.fillStyle = '#4a3d2c'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#5c4c36', 100, 55, 0.4); brush(g, w, h, '#382d20', 80, 45, 0.4);
  for (let i = 0; i < 60; i++) { const x = rnd() * w, y = rnd() * h; g.fillStyle = 'rgba(140,125,100,0.5)'; g.beginPath(); g.ellipse(x, y, 8 + rnd() * 16, 5 + rnd() * 8, rnd(), 0, 7); g.fill(); }
  line(g, 12, 0, 12, h, 6); line(g, w - 12, 0, w - 12, h, 6);
}, [1, 4]);
const wallTex = (base, trim) => tex(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  brush(g, w, h, shade(base, 0.05), 70, 55, 0.3); brush(g, w, h, shade(base, -0.06), 50, 45, 0.3);
  for (let x = 0; x <= w; x += 64) line(g, x, 0, x, h, 3, 'rgba(43,33,28,0.35)');
  g.fillStyle = trim; g.fillRect(0, h * 0.88, w, 16); line(g, 0, h * 0.88, w, h * 0.88, 4);
});
const roofTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#5a3226'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 42) { brush(g, w, 42, '#6e4030', 24, 30, 0.35); line(g, 0, y, w, y, 5, 'rgba(43,33,28,0.6)'); }
  for (let x = 0; x < w; x += 52) line(g, x, 0, x, h, 3, 'rgba(43,33,28,0.35)');
}, [2, 2]);
const signTex = tex(1024, 300, (g, w, h) => {
  g.fillStyle = '#3d2c1c'; g.fillRect(0, 0, w, h); brush(g, w, h, '#4f3a26', 50, 60, 0.4);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e8dcc0';
  g.font = '900 118px "Arial Rounded MT Bold", "Nunito", "Arial Black", "Segoe UI Black", "DejaVu Sans", sans-serif';
  g.fillText('KUBURAN LAMA', w / 2, h / 2 + 4);
  line(g, 12, 12, w - 12, 12, 10); line(g, w - 12, 12, w - 12, h - 12, 12); line(g, w - 12, h - 12, 12, h - 12, 12); line(g, 12, h - 12, 12, 12, 10);
});
const letterTex = tex(640, 460, (g, w, h) => {
  g.fillStyle = '#f2e8d2'; g.fillRect(0, 0, w, h); brush(g, w, h, '#e2d4b4', 40, 50, 0.35);
  g.textAlign = 'center'; g.fillStyle = '#4a2c20';
  g.font = '700 54px Georgia, "DejaVu Serif", serif'; g.fillText('UNTUK:', w / 2, 120);
  g.font = '900 92px Georgia, "DejaVu Serif", serif'; g.fillText('AKU', w / 2, 245); g.fillText('SENDIRI', w / 2, 355);
  line(g, 16, 16, w - 16, 16, 7); line(g, w - 16, 16, w - 16, h - 16, 8); line(g, w - 16, h - 16, 16, h - 16, 8); line(g, 16, h - 16, 16, 16, 7);
});
const envTex = tex(512, 340, (g, w, h) => {
  g.fillStyle = '#efe3c8'; g.fillRect(0, 0, w, h); brush(g, w, h, '#e0d0aa', 30, 45, 0.35);
  line(g, 0, 0, w / 2, h * 0.55, 6); line(g, w, 0, w / 2, h * 0.55, 6);
  g.fillStyle = '#a83a2e'; g.fillRect(w - 96, 22, 72, 88); line(g, w - 96, 22, w - 24, 22, 4); line(g, w - 24, 22, w - 24, 110, 4);
  line(g, 14, 14, w - 14, 14, 6); line(g, w - 14, 14, w - 14, h - 14, 7); line(g, w - 14, h - 14, 14, h - 14, 7); line(g, 14, h - 14, 14, 14, 6);
});

// ---------- materials ----------
const winLit = () => { const m = new THREE.MeshBasicMaterial({color: '#ffca7a', toneMapped: false}); m.color.multiplyScalar(1.35); return m; };
const M = {
  ground: paint({map: groundTex}), road: paint({map: roadTex}),
  wallA: paint({map: wallTex('#7d7466', '#4a3a30')}), wallB: paint({map: wallTex('#6d7a72', '#37423c')}),
  wallC: paint({map: wallTex('#86755e', '#54402c')}), roof: paint({map: roofTex}),
  wood: paint({color: '#5c4128'}), woodD: paint({color: '#3e2c1c'}), door: paint({color: '#33241a'}),
  trunk: paint({color: '#3a2a1e'}), leaf: paint({color: '#223d24'}), leafL: paint({color: '#2e5230'}),
  stone: paint({color: '#7c8288'}), stoneD: paint({color: '#5c6268'}),
  sign: paint({map: signTex}), letter: paint({map: letterTex}), env: paint({map: envTex}),
  hill: paint({color: '#182238'}), hill2: paint({color: '#1f2c48'}),
  bulb: new THREE.MeshBasicMaterial({color: '#ffd9a0', toneMapped: false}),
  moon: new THREE.MeshBasicMaterial({color: '#f4ecd2', toneMapped: false}),
};
M.bulb.color.multiplyScalar(1.7); M.moon.color.multiplyScalar(1.15);
const winA = winLit(), winB = winLit(), winC = winLit();
const winABase = winA.color.clone(), winBBase = winB.color.clone();

// ---------- set: kampung malam, outdoor ----------
add(new THREE.PlaneGeometry(20, 16), M.ground, [0, 0, -2], [-Math.PI / 2, 0, 0], false);
add(new THREE.PlaneGeometry(1.7, 13), M.road, [0, 0.012, -0.6], [-Math.PI / 2, 0, 0.04], false);
// bukit + bulan latar
for (const [x, y, z, sx, sy, m] of [[-3.4, 1.1, -8.5, 5.5, 2.6, M.hill], [3.2, 0.9, -8.8, 6, 2.2, M.hill2], [0, 0.7, -9.4, 7, 1.8, M.hill]]) {
  const s = add(new THREE.SphereGeometry(1, 20, 14), m, [x, y, z], [0, 0, 0], false); s.scale.set(sx, sy, 1);
}
add(new THREE.CircleGeometry(0.55, 40), M.moon, [-2.7, 4.1, -8.6], [0, 0, 0], false);
add(new THREE.CircleGeometry(0.46, 40), new THREE.MeshBasicMaterial({color: '#141b38'}), [-2.45, 4.28, -8.55], [0, 0, 0], false);

function house(x, z, w, h, wall, winMat, flip) {
  box(w, h, 0.7, wall, [x, h / 2, z], 0.03);
  const roof = add(new THREE.ConeGeometry(w * 0.78, h * 0.52, 4, 1), M.roof, [x, h + h * 0.24, z]);
  roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 1, 0.62);
  box(0.52, 1.15, 0.08, M.door, [x + flip * w * 0.24, 0.58, z + 0.38], 0.02);
  add(new THREE.SphereGeometry(0.035, 10, 8), M.bulb, [x + flip * w * 0.24 - 0.17, 0.62, z + 0.44], [0, 0, 0], false);
  // jendela menyala + kusen
  const wx = x - flip * w * 0.26;
  add(new THREE.PlaneGeometry(0.62, 0.72), winMat, [wx, h * 0.58, z + 0.37], [0, 0, 0], false);
  box(0.7, 0.07, 0.06, M.woodD, [wx, h * 0.58 + 0.4, z + 0.38]); box(0.7, 0.07, 0.06, M.woodD, [wx, h * 0.58 - 0.4, z + 0.38]);
  box(0.06, 0.8, 0.06, M.woodD, [wx, h * 0.58, z + 0.38]);
  box(w * 0.9, 0.1, 0.5, M.wood, [x, 0.05, z + 0.55], 0.02); // teras
}
house(-2.35, -4.4, 2.1, 1.9, M.wallA, winA, 1);
house(0.05, -4.9, 2.3, 2.1, M.wallB, winB, -1);
house(-4.3, -5.4, 2.0, 1.8, M.wallC, winC, 1);

function tree(x, z, s, dead) {
  add(new THREE.CylinderGeometry(0.07 * s, 0.13 * s, 1.5 * s, 8), M.trunk, [x, 0.75 * s, z], [0, 0, 0.06]);
  if (dead) {
    for (const [rz, len, dy] of [[0.8, 1.1, 1.75], [-0.9, 0.95, 1.9], [0.35, 0.8, 2.15], [-0.4, 0.65, 2.3]])
      add(new THREE.CylinderGeometry(0.02 * s, 0.045 * s, len * s, 6), M.trunk, [x + Math.sin(rz) * len * s * 0.4, dy * s, z], [0, 0, rz]);
  } else {
    for (const [dx, dy, r, m] of [[0, 1.95, 0.72, M.leaf], [-0.45, 1.6, 0.5, M.leafL], [0.45, 1.65, 0.52, M.leaf], [0.05, 2.35, 0.5, M.leafL]]) {
      const c = add(new THREE.SphereGeometry(r * s, 14, 10), m, [x + dx * s, dy * s, z]); c.scale.y = 0.82;
    }
  }
}
tree(-1.15, -3.6, 1.05); tree(1.35, -4.2, 0.9); tree(-3.6, -3.2, 1.2); tree(4.15, -3.9, 1.1, true);

// lampu jalan
const lampLights = [];
function lampPost(x, z) {
  add(new THREE.CylinderGeometry(0.035, 0.05, 2.3, 8), M.woodD, [x, 1.15, z]);
  box(0.5, 0.06, 0.06, M.woodD, [x + 0.2, 2.28, z]);
  add(new THREE.SphereGeometry(0.11, 14, 10), M.bulb, [x + 0.42, 2.16, z], [0, 0, 0], false);
  const p = new THREE.PointLight('#ffb45e', 5.5, 6, 1.8); p.position.set(x + 0.42, 2.1, z + 0.3); scene.add(p); lampLights.push(p);
}
lampPost(-1.55, -1.9); lampPost(1.15, -2.6);

// pagar bambu depan rumah
for (let x = -3.4; x <= 1.0; x += 0.28) if (Math.abs(x + 0.2) > 0.55) box(0.07, 0.62, 0.05, M.wood, [x, 0.31, -2.75], 0.015);
box(4.6, 0.06, 0.05, M.wood, [-1.2, 0.5, -2.78]);

// kuburan lama kanan: gerbang + papan + nisan
box(0.16, 2.0, 0.16, M.woodD, [1.95, 1.0, -3.5]); box(0.16, 2.0, 0.16, M.woodD, [3.85, 1.0, -3.5]);
box(2.15, 0.55, 0.09, M.sign, [2.9, 1.95, -3.5], 0.02);
for (const [x, z, h, rz] of [[2.3, -4.3, 0.62, 0.08], [2.95, -4.55, 0.78, -0.06], [3.55, -4.25, 0.55, 0.14], [2.6, -3.15, 0.5, -0.1], [3.3, -3.1, 0.66, 0.05], [4.15, -4.6, 0.7, -0.12]]) {
  box(0.42, h, 0.12, (x * 10) % 2 > 1 ? M.stone : M.stoneD, [x, h / 2, z], 0.16, [0, 0, rz]);
  box(0.56, 0.14, 0.3, M.stoneD, [x, 0.07, z], 0.03);
}
// gundukan tanah makam terakhir, kosong menunggu
const mound = add(new THREE.SphereGeometry(0.55, 16, 10), paint({color: '#3d2f22'}), [2.9, 0.02, -2.35]); mound.scale.set(1.5, 0.32, 0.85);

// ---------- light: malam biru + aksen hangat lampu ----------
const hemi = new THREE.HemisphereLight('#5a72c4', '#241a2a', 1.35); scene.add(hemi);
const moonLight = new THREE.DirectionalLight('#8fa8ff', 1.5);
moonLight.position.set(-3, 5, -4); moonLight.target.position.set(0.5, 0.5, 1);
moonLight.castShadow = true; moonLight.shadow.mapSize.set(2048, 2048); moonLight.shadow.bias = -0.002; moonLight.shadow.radius = 5;
scene.add(moonLight, moonLight.target);

// ---------- aktor ----------
const pocong = L.person({seed: 9, hair: '#e9e4d6', top: '#f4f1e8', topShade: '#c6bfd2', apron: null,
                         buttons: false, zip: false, hat: false, face: 'tired', holding: 'none'}, [0, 0, -0.7], 1.88, 0.42);
// simpul kain kafan di atas kepala + ikatan kain di leher/pinggang/kaki (prop painted
// mengikuti pocong tiap frame di world()) — biar terbaca jelas POCONG berkain kafan.
const shroudMat = new THREE.MeshBasicMaterial({color: '#efe9da'}), shroudShade = new THREE.MeshBasicMaterial({color: '#b9b2c8'});
const knot = new THREE.Group(); scene.add(knot);
{
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), shroudMat);
  ball.scale.set(1.15, 0.85, 0.8); ball.castShadow = true; knot.add(ball);
  for (const s of [-1, 1]) { // dua ujung simpul menjuntai
    const flap = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 10), shroudShade);
    flap.position.set(s * 0.11, -0.1, 0); flap.rotation.z = s * 0.85; flap.castShadow = true; knot.add(flap);
  }
  const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.028, 8, 18), shroudShade);
  wrap.rotation.x = Math.PI / 2.4; knot.add(wrap);
}
const ties = new THREE.Group(); scene.add(ties);
for (const [y, w] of [[0.9, 0.3], [0.58, 0.34], [0.28, 0.26]]) { // ikatan kain kafan
  const band = new THREE.Mesh(new THREE.BoxGeometry(w, 0.055, 0.03), shroudShade);
  band.position.y = y; ties.add(band);
  const nub = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), shroudMat);
  nub.position.set(w * 0.32, y - 0.03, 0.02); nub.scale.set(1.2, 0.8, 0.7); ties.add(nub);
}
const warga = L.person({seed: 4, hair: '#2b211c', top: '#2e6f6a', topShade: '#1f4f4b', apron: null,
                        buttons: false, hat: false, face: 'shock', holding: 'none'}, [0.62, 0, -4.35], 1.7, 0.4);
const warga2 = L.person({seed: 12, hair: '#17120f', top: '#8a4a3a', topShade: '#65342a', apron: null,
                         buttons: false, hat: false, face: 'shock', holding: 'none'}, [-2.9, 0, -3.95], 1.66, 0.4);

// prop amplop di dada pocong
const envelope = new THREE.Group(); scene.add(envelope);
const envMesh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.025), new THREE.MeshBasicMaterial({map: envTex}));
envMesh.castShadow = true; envelope.add(envMesh);
// surat besar final
const letter = add(new THREE.PlaneGeometry(0.6, 0.43), new THREE.MeshBasicMaterial({map: letterTex}), [0, 0.85, 0], [0, 0, 0], false);
const flies = L.dust(60, [-3.5, 0.3, -4], [4, 2.6, 0.5], '#cfe8a8', 0.03, 0.55);

// jalur pocong: kunci [t, x, z]
const PATH = [[0, -1.55, -0.55], [4, -0.95, -0.6], [8, -0.25, -0.75], [11, -1.2, -1.85], [13, -1.2, -1.85],
              [15, 0.35, -2.0], [17, 0.35, -2.0], [20, 0.75, -0.85], [23, 0.25, -0.65], [26, 1.7, -1.55],
              [28.5, 2.15, -1.35], [36, 2.15, -1.35]];
function posAt(t) {
  for (let i = 0; i < PATH.length - 1; i++) {
    const [t0, x0, z0] = PATH[i], [t1, x1, z1] = PATH[i + 1];
    if (t <= t1 || i === PATH.length - 2) { const k = smooth(at(t, t0, t1)); return [x0 + (x1 - x0) * k, z0 + (z1 - z0) * k]; }
  }
}
const hopAmp = t => (t > 11 && t < 13) || (t > 15 && t < 17) ? 0.25 : t < 26 ? 1 : t < 28.5 ? 0.45 : 0;
const faceAt = t => t < 26.8 ? 'tired' : t < 31 ? 'shock' : 'down';

function poseAll(t) {
  const [px, pz] = posAt(t);
  pocong.position.x = px; pocong.position.z = pz;
  L.face(pocong);
  const amp = hopAmp(t), hop = Math.abs(Math.sin(t * 5.2));
  const envPos = [px + 0.3, 0.78 + hop * 0.09 * amp, pz + 0.3];
  L.act(pocong, {face: faceAt(t), lean: Math.sin(t * 5.2) * 5 * amp + (t > 31 ? 4 : 0),
                 tilt: Math.sin(t * 2.6) * 3 * amp, bob: -hop * 52 * amp,
                 blink: (t % 3.7) > 3.55,
                 reach: [envPos[0] + 0.14, envPos[1] - 0.08, envPos[2]], reachL: [envPos[0] - 0.14, envPos[1] - 0.08, envPos[2]]});
  // warga mengintip dari pintu rumah kedua, lalu mundur
  warga.visible = t > 13.6 && t < 19.5;
  if (warga.visible) {
    warga.position.x = 0.62 - smooth(at(t, 16.5, 18)) * 0.34;
    L.face(warga);
    L.act(warga, {face: 'shock', lean: -6 + Math.sin(t * 9) * 1.6, tilt: 5, blink: (t % 2.3) > 2.15});
  }
  warga2.visible = t > 9.6 && t < 12.6;
  if (warga2.visible) {
    L.face(warga2);
    L.act(warga2, {face: 'shock', lean: 5, tilt: -6, blink: t > 11.4 && t < 11.55});
  }
}

// shot helper: kamera dari-ke + look, zoom kit, pose global dari t
const shot = (from, to, camA, camB, look, zoom) => ({
  from, to, zoom, focusOn: t => { const [x, z] = posAt(t); return [x, 1.1, z]; },
  camera(t, k) {
    camera.position.set(...mix(camA, camB, smooth(k)));
    camera.lookAt(...look);
    poseAll(t);
  },
});
const follow = (from, to, dx, dy, dz, zoom) => ({
  from, to, zoom, focusOn: t => { const [x, z] = posAt(t); return [x, 1.1, z]; },
  camera(t, k) {
    const [px, pz] = posAt(t);
    camera.position.set(px * 0.72 + dx, dy, pz + dz);
    camera.lookAt(px * 0.9, 1.08, pz);
    poseAll(t);
  },
});

L.play({
  seconds: 36,
  captions: [
    [0.7, 1.7, 'Tiap malam'], [1.7, 2.7, 'jam dua'], [2.7, 3.6, 'pocong itu'], [3.6, 4.5, 'keliling kampung'],
    [4.5, 5.4, 'Bukan buat'], [5.4, 6.3, 'nakut-nakutin'], [6.3, 7.9, 'Dia nganter surat'],
    [7.9, 9.2, 'Surat buat orang'], [9.2, 10.5, 'besoknya meninggal'],
    [10.5, 11.7, 'Rumah pertama'], [11.7, 12.9, 'lampunya mati'], [12.9, 14.0, 'Rumah kedua'], [14.0, 15.2, 'anjingnya diam'],
    [15.2, 16.7, 'Tak ada yang berani'], [16.7, 18.0, 'buka pintu'], [18.0, 19.5, 'tapi suratnya'], [19.5, 20.8, 'selalu sampai'],
    [20.8, 21.5, 'Bertahun-tahun'], [21.5, 22.2, 'dia keliling'], [22.2, 23.5, 'tak pernah salah'],
    [23.5, 25.0, 'Sampai malam ini'], [25.0, 26.4, 'surat terakhir'], [26.4, 27.8, 'kuburan lama'],
    [27.8, 29.2, 'Namanya...'], [29.2, 30.6, 'namanya sendiri'], [30.6, 32.0, 'Ternyata selama ini'],
    [32.0, 32.7, 'dia cuma nunggu'], [32.7, 33.4, 'gilirannya'], [33.4, 34.8, 'Besok pagi'],
    [34.8, 35.4, 'kampung itu'], [35.4, 36.0, 'tidur nyenyak'],
  ],
  shots: [
    shot(0, 2, [0.4, 2.1, 6.6], [0.2, 2.0, 6.2], [-0.5, 1.25, -2.5], {punches: [[0, 0.15]]}),
    follow(2, 4, 0.55, 1.45, 3.6, {punches: [[2.6, 0.18]]}),
    follow(4, 6, -0.6, 1.35, 3.3, {}),
    follow(6, 8, 0.3, 1.3, 2.7, {start: 1.15, punches: [[6.8, 0.2]]}),
    shot(8, 10, [0.9, 1.7, 4.6], [0.7, 1.65, 4.3], [-0.6, 1.15, -2.2], {}),
    shot(10, 12, [-0.4, 1.5, 2.6], [-0.55, 1.45, 2.3], [-1.7, 1.1, -2.6], {punches: [[11.2, 0.22]]}),
    follow(12, 14, 0.7, 1.4, 3.4, {}),
    shot(14, 16, [1.15, 1.5, 2.2], [1.05, 1.45, 1.9], [0.35, 1.05, -2.4], {start: 1.1, punches: [[15.0, 0.18]]}),
    follow(16, 18, -0.65, 1.35, 3.2, {}),
    shot(18, 20, [-0.8, 1.9, 5.4], [-0.6, 1.85, 5.0], [0.2, 1.15, -2.0], {punches: [[19.2, -0.12]]}),
    follow(20, 22, 0.6, 1.45, 3.5, {}),
    follow(22, 24, -0.35, 1.3, 2.8, {start: 1.12, punches: [[23.4, 0.2]]}),
    shot(24, 26, [0.6, 1.7, 4.4], [0.9, 1.65, 4.0], [1.5, 1.2, -2.4], {}),
    shot(26, 28, [1.5, 1.55, 2.6], [1.65, 1.5, 2.2], [2.6, 1.25, -2.8], {punches: [[27.2, 0.2]]}),
    follow(28, 30, 0.25, 1.32, 3.5, {start: 1.18, punches: [[29.0, 0.22]]}),
    follow(30, 32, -0.3, 1.28, 3.4, {start: 1.1}),
    shot(32, 34, [1.2, 1.6, 3.6], [1.05, 1.65, 4.0], [2.3, 1.1, -2.2], {punches: [[32.8, -0.15]]}),
    shot(34, 36, [0.5, 2.0, 6.0], [0.35, 2.05, 6.5], [0.9, 1.2, -2.6], {start: 1.05, punches: [[34.6, -0.18]]}),
  ],
  world(t) {
    const [px, pz] = posAt(t), amp = hopAmp(t), hop = Math.abs(Math.sin(t * 5.2));
    // simpul + ikatan kafan mengikuti pocong (termasuk lompatan)
    const lift = hop * 0.09 * amp;
    knot.position.set(px, 1.5 + lift, pz + 0.1); knot.scale.setScalar(0.85);
    knot.rotation.z = Math.sin(t * 5.2) * 0.12 * amp;
    ties.position.set(px, lift, pz + 0.16);
    ties.rotation.z = Math.sin(t * 5.2) * 0.05 * amp;
    envelope.visible = t < 26.8;
    envelope.position.set(px + 0.3, 0.78 + hop * 0.09 * amp, pz + 0.3);
    envelope.rotation.z = Math.sin(t * 5.2) * 0.08 * amp;
    letter.visible = t >= 26.8;
    letter.position.set(px + 0.18, 0.82, pz + 0.38);
    letter.rotation.z = -0.04 + Math.sin(t * 1.7) * 0.015;
    // lampu rumah pertama mati, rumah kedua meredup
    winA.color.copy(winABase).multiplyScalar(t < 11.4 ? 1 : Math.max(0.06, 1 - (t - 11.4) * 6));
    winB.color.copy(winBBase).multiplyScalar(t < 15.5 ? 1 : 0.35 + 0.1 * Math.sin(t * 13));
    // fajar di akhir: langit menghangat, lampu jalan padam pelan
    const dawn = smooth(at(t, 32, 36));
    hemi.intensity = 1.35 + dawn * 0.85;
    hemi.color.lerpColors(new THREE.Color('#5a72c4'), new THREE.Color('#e8b48a'), dawn);
    scene.fog.color.lerpColors(new THREE.Color('#1a2142'), new THREE.Color('#7a6a72'), dawn);
    scene.background = scene.fog.color;
    lampLights.forEach(p => { p.intensity = 5.5 * (1 - dawn * 0.75); });
    flies.position.y = Math.sin(t * 0.7) * 0.08;
    flies.rotation.y = t * 0.012;
  },
});
