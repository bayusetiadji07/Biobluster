/**
 * Model 3D prosedural Bio Blaster (tanpa file aset tambahan).
 * Semua karakter dibuat dengan radius ~1 dan WAJAH menghadap +Z; renderer yang
 * memutar serta menskalakannya ke arena.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const UP = new THREE.Vector3(0, 1, 0);
const tmpObj = new THREE.Object3D();

/* ---------- Alat bantu geometri ---------- */

/** Siapkan satu bagian: warna per-vertex + transformasi, agar bisa digabung jadi 1 draw call. */
function part(geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], dir = null } = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  Object.keys(g.attributes).forEach((n) => { if (n !== 'position' && n !== 'normal') g.deleteAttribute(n); });
  tmpObj.position.set(...p);
  if (dir) tmpObj.quaternion.setFromUnitVectors(UP, dir);
  else tmpObj.rotation.set(...r);
  tmpObj.scale.set(...(Array.isArray(s) ? s : [s, s, s]));
  tmpObj.updateMatrix();
  g.applyMatrix4(tmpObj.matrix);
  const c = new THREE.Color(color);
  const arr = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < arr.length; i += 3) { arr[i] = c.r; arr[i + 1] = c.g; arr[i + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return g;
}

const merge = (parts) => mergeGeometries(parts, false);
const ball = (seg = 16) => new THREE.SphereGeometry(1, seg, Math.max(8, Math.round(seg * 0.7)));

function fibonacciDirs(n) {
  const out = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - ((i + 0.5) / n) * 2;
    const r = Math.sqrt(1 - y * y);
    out.push(new THREE.Vector3(Math.cos(i * golden) * r, y, Math.sin(i * golden) * r));
  }
  return out;
}

/** Bola bergelombang; warna lebih gelap di lekukan. */
function lumpySphere(color, amount = 0.05, freq = 5, dark = 0.68) {
  const g = part(new THREE.SphereGeometry(1, 30, 20), color);
  const pos = g.attributes.position;
  const col = g.attributes.color;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = Math.sin(v.x * freq + 1.3) * Math.sin(v.y * freq * 1.1 + 0.4) * Math.sin(v.z * freq * 0.9 + 2.1);
    v.multiplyScalar(1 + n * amount);
    pos.setXYZ(i, v.x, v.y, v.z);
    const k = THREE.MathUtils.lerp(dark, 1.08, THREE.MathUtils.clamp(n * 0.8 + 0.6, 0, 1));
    col.setXYZ(i, col.getX(i) * k, col.getY(i) * k, col.getZ(i) * k);
  }
  return g; // normal bola asli dipertahankan: tampak mulus
}

/** Wajah marah: mata, pupil, alis, mulut + taring. */
function angryFace({ eye = '#FFFFFF', pupil = '#0F172A', brow = '#1B0B14', y = 0.18, gap = 0.34, size = 0.25, z = 0.86, mouth = 'open', teeth = 2 } = {}) {
  const parts = [];
  [-1, 1].forEach((side) => {
    parts.push(part(ball(18), eye, { p: [side * gap, y, z], s: [size, size * 1.05, size * 0.55] }));
    parts.push(part(ball(12), pupil, { p: [side * (gap - 0.05), y - 0.02, z + size * 0.42], s: [size * 0.48, size * 0.58, size * 0.25] }));
    parts.push(part(ball(8), '#FFFFFF', { p: [side * (gap - 0.05) + 0.05, y + 0.06, z + size * 0.62], s: size * 0.14 }));
    parts.push(part(new RoundedBoxGeometry(size * 2.4, size * 0.52, size * 0.7, 2, 0.05), brow, {
      p: [side * gap, y + size * 0.85, z + 0.08], r: [0, 0, side * 0.45]
    }));
  });
  if (mouth === 'open') {
    parts.push(part(ball(16), '#3B0A16', { p: [0, y - 0.52, z - 0.06], s: [0.34, 0.2, 0.16] }));
    parts.push(part(ball(12), '#F0647C', { p: [0, y - 0.62, z + 0.02], s: [0.2, 0.08, 0.1] }));
    for (let i = 0; i < teeth; i++) {
      const tx = teeth === 1 ? 0 : -0.18 + (0.36 * i) / (teeth - 1);
      parts.push(part(new THREE.ConeGeometry(0.06, 0.15, 8), '#FFFBEB', { p: [tx, y - 0.4, z + 0.09], r: [Math.PI, 0, 0] }));
    }
  } else {
    parts.push(part(new THREE.TorusGeometry(0.17, 0.045, 8, 14, Math.PI), brow, { p: [0, y - 0.58, z] }));
  }
  return merge(parts);
}

/** Paku protein (spike) berujung bulat. Kerucut depan dikosongkan untuk wajah. */
function spikes({ count, len, thick, knob, color, knobColor, faceGap = 0.68 }) {
  const parts = [];
  fibonacciDirs(count).forEach((d) => {
    if (d.z > faceGap) return;
    const mid = d.clone().multiplyScalar(0.94 + len / 2);
    const tip = d.clone().multiplyScalar(0.94 + len);
    parts.push(part(new THREE.CylinderGeometry(thick * 0.75, thick * 1.35, len, 8), color, { p: mid.toArray(), dir: d }));
    parts.push(part(ball(8), knobColor, { p: tip.toArray(), dir: d, s: [knob, knob * 0.72, knob] }));
  });
  return parts;
}

function crown(y = 0.92, s = 1) {
  const parts = [part(new THREE.CylinderGeometry(0.46, 0.4, 0.2, 20), '#FBBF24', { p: [0, y, 0], s })];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    parts.push(part(new THREE.ConeGeometry(0.13, 0.42, 8), '#FDE047', { p: [Math.cos(a) * 0.4 * s, y + 0.26 * s, Math.sin(a) * 0.4 * s], s }));
    parts.push(part(ball(8), i % 2 ? '#F43F5E' : '#38BDF8', { p: [Math.cos(a) * 0.4 * s, y + 0.5 * s, Math.sin(a) * 0.4 * s], s: 0.075 * s }));
  }
  return parts;
}

function tentacle(color, length = 1.5, thick = 0.17, bend = 0.5) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, bend * 0.55, -length * 0.35),
    new THREE.Vector3(0, bend * 0.2, -length * 0.7), new THREE.Vector3(0, bend, -length)
  ]);
  const g = part(new THREE.TubeGeometry(curve, 18, thick, 8, false), color);
  // Meruncing ke ujung
  const pos = g.attributes.position;
  const c = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp(-pos.getZ(i) / length, 0, 1);
    curve.getPoint(t, c);
    const k = 1 - t * 0.78;
    pos.setX(i, c.x + (pos.getX(i) - c.x) * k);
    pos.setY(i, c.y + (pos.getY(i) - c.y) * k);
  }
  return g;
}

function flagellum(color, length = 1.7, turns = 2.2, amp = 0.16, thick = 0.045) {
  const pts = [];
  for (let i = 0; i <= 28; i++) {
    const t = i / 28;
    const a = t * turns * Math.PI * 2;
    const r = amp * Math.min(1, t * 3);
    pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, -t * length));
  }
  return part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 56, thick, 6, false), color);
}

/* ---------- Material ---------- */

const glossy = (extra = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.02, ...extra });
const glowing = () => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });

/* ---------- Geometri bersama (dibuat sekali saat dibutuhkan) ---------- */

const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

export function antibodyGeometry() {
  return once('antibody', () => {
    const arm = new THREE.CapsuleGeometry(0.2, 0.85, 4, 10);
    const parts = [part(arm, '#FBBF24', { p: [0, -0.5, 0] })];
    [-1, 1].forEach((s) => {
      parts.push(part(arm, '#FDE047', { p: [s * 0.42, 0.46, 0], r: [0, 0, -s * 0.75] }));
      parts.push(part(arm, '#FB923C', { p: [s * 0.72, 0.46, 0], r: [0, 0, -s * 0.75], s: [0.62, 0.55, 0.62] }));
      parts.push(part(ball(10), '#FEF9C3', { p: [s * 0.8, 0.88, 0], s: 0.24 }));
    });
    return merge(parts);
  });
}

/** Eritrosit bikonkaf memakai persamaan bentuk Evans & Fung. */
export function redCellGeometry() {
  return once('rbc', () => {
    const pts = [];
    const h = (r) => 0.5 * Math.sqrt(Math.max(0, 1 - r * r)) * (0.207 + 2.003 * r * r - 1.123 * r ** 4);
    for (let i = 0; i <= 8; i++) { const r = Math.sin((i / 8) * Math.PI / 2); pts.push(new THREE.Vector2(r, -h(r))); }
    for (let i = 7; i >= 0; i--) { const r = Math.sin((i / 8) * Math.PI / 2); pts.push(new THREE.Vector2(r, h(r))); }
    return new THREE.LatheGeometry(pts, 18);
  });
}

/* ---------- Pabrik karakter: mengembalikan { root, body, animate(t, info), mat } ---------- */

function actor({ spin = null, still = null, mats = {} }) {
  const root = new THREE.Group();
  const mat = glossy(mats);
  let spinMesh = null;
  if (spin) { spinMesh = new THREE.Mesh(spin, mat); root.add(spinMesh); }
  if (still) root.add(new THREE.Mesh(still, mat));
  return { root, mat, spinMesh, animate() {} };
}

function makeVirus(mutant) {
  const pal = mutant
    ? { main: '#A21CAF', knob: '#F0ABFC', count: 30, len: 0.34, eye: '#FDE68A' }
    : { main: '#E5322D', knob: '#FF8A7A', count: 24, len: 0.3, eye: '#FFFFFF' };
  const spin = once(`virus-${mutant}`, () => merge([
    lumpySphere(pal.main, mutant ? 0.09 : 0.05, mutant ? 6 : 5),
    ...spikes({ count: pal.count, len: pal.len, thick: 0.075, knob: 0.16, color: pal.main, knobColor: pal.knob })
  ]));
  const face = once(`virus-face-${mutant}`, () => angryFace({ eye: pal.eye, mouth: mutant ? 'open' : 'frown', teeth: 3 }));
  const a = actor({ spin, still: face });
  a.animate = (t) => { a.spinMesh.rotation.z = t * 0.9; };
  return a;
}

function makeBacteria() {
  const still = once('bact', () => {
    const parts = [part(new THREE.CapsuleGeometry(0.66, 1.15, 10, 24), '#4CC93F', { r: [Math.PI / 2, 0, 0], p: [0, 0, -0.25] })];
    for (let ring = 0; ring < 5; ring++) {
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * Math.PI * 2 + ring * 0.35;
        const d = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
        const p = d.clone().multiplyScalar(0.76).setZ(0.32 - ring * 0.3);
        parts.push(part(new THREE.ConeGeometry(0.035, 0.3, 5), '#A7F07A', { p: p.toArray(), dir: d }));
      }
    }
    [[0.35, 0.5, -0.4], [-0.42, 0.42, -0.75], [0.1, 0.62, -0.95]].forEach((p) => parts.push(part(ball(10), '#2C9A2B', { p, s: 0.13 })));
    parts.push(angryFace({ z: 0.88, y: 0.24, gap: 0.27, size: 0.23, mouth: 'open', teeth: 2 }));
    return merge(parts);
  });
  const a = actor({ still });
  const tail = once('bact-tail', () => merge([
    flagellum('#A7F07A'), flagellum('#7ADB5C').rotateZ(2.1).translate(0.2, 0.1, 0), flagellum('#7ADB5C').rotateZ(4.2).translate(-0.18, -0.12, 0)
  ]));
  const tailMesh = new THREE.Mesh(tail, a.mat);
  tailMesh.position.z = -1.35;
  a.root.add(tailMesh);
  a.animate = (t) => { tailMesh.rotation.z = t * 7; a.root.children[0].rotation.z = Math.sin(t * 2.4) * 0.12; };
  return a;
}

function addTentacles(a, geo, count, radius, z) {
  const arms = [];
  for (let i = 0; i < count; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.z = (i / count) * Math.PI * 2;
    const arm = new THREE.Mesh(geo, a.mat);
    arm.position.set(0, radius, z);
    pivot.add(arm);
    a.root.add(pivot);
    arms.push(arm);
  }
  return (t, speed = 3) => arms.forEach((m, i) => {
    m.rotation.x = 0.95 + Math.sin(t * speed + i * 1.3) * 0.3; // mekar ke luar supaya terlihat dari depan
    m.rotation.y = Math.cos(t * speed * 0.7 + i) * 0.22;
  });
}

function makeParasite() {
  const still = once('para', () => merge([lumpySphere('#9A45E8', 0.06, 4), angryFace({ eye: '#FEF3A0', mouth: 'frown' })]));
  const a = actor({ still });
  const wave = addTentacles(a, once('para-arm', () => tentacle('#8332D1', 1.5, 0.18, 0.5)), 7, 0.72, -0.2);
  a.animate = (t) => wave(t, 3.4);
  return a;
}

export function createEnemyModel(type) {
  if (type === 'BACTERIA') return makeBacteria();
  if (type === 'PARASITE') return makeParasite();
  return makeVirus(type === 'MUTANT_VIRUS');
}

export function createBossModel(type) {
  if (type === 'BACTERIAL_GIANT' || type === 'TOXIC_BACTERIA') {
    const [main, rod, knob, tail] = type === 'TOXIC_BACTERIA' ? ['#D97706', '#FACC15', '#FEF08A', '#FB923C'] : ['#6FB81C', '#9BDB3A', '#C6F26B', '#A3E635'];
    const spinParts = [lumpySphere(main, 0.1, 6)];
    fibonacciDirs(40).forEach((d, i) => {
      if (d.z > 0.62) return;
      const s = 0.1 + (i % 3) * 0.035;
      spinParts.push(part(new THREE.CapsuleGeometry(0.07, 0.2, 4, 8), rod, { p: d.clone().multiplyScalar(1.06).toArray(), dir: d }));
      spinParts.push(part(ball(10), knob, { p: d.clone().multiplyScalar(1.22).toArray(), s }));
    });
    const a = actor({ spin: merge(spinParts), still: angryFace({ eye: '#FEF08A', size: 0.27, teeth: 4 }) });
    const wave = addTentacles(a, merge([flagellum(tail, 1.7, 2, 0.15, 0.055)]), 5, 0.4, -0.75);
    a.animate = (t) => { a.spinMesh.rotation.z = t * 0.35; wave(t, 2.6); };
    return a;
  }
  if (type === 'PARASITE_KING' || type === 'PARASITE_QUEEN') {
    const [main, arm] = type === 'PARASITE_QUEEN' ? ['#BE185D', '#F472B6'] : ['#7E2BD0', '#A855F7'];
    const a = actor({ still: merge([lumpySphere(main, 0.08, 5), angryFace({ eye: '#FDE047', size: 0.27, teeth: 4 }), ...crown(0.98)]) });
    const wave = addTentacles(a, tentacle(arm, 1.7, 0.24, 0.7), 9, 0.74, -0.1);
    a.animate = (t) => wave(t, 2.6);
    return a;
  }
  const conf = {
    MUTANT_VIRUS_BOSS: { main: '#DC1F45', knob: '#FFC24D', count: 34, eye: '#FEF08A' },
    VIRUS_COMMANDER: { main: '#C62828', knob: '#AEBBCB', count: 32, eye: '#FDE047' },
    VIRUS_OVERLORD: { main: '#A1123F', knob: '#FFC24D', count: 46, eye: '#6FF5EA' },
    STEALTH_VIRUS: { main: '#334155', knob: '#4ADE80', count: 30, eye: '#86EFAC' },
    VARIANT_VIRUS: { main: '#1D4ED8', knob: '#F0ABFC', count: 40, eye: '#FEF08A' },
    PANDEMIC_OVERLORD: { main: '#3B0764', knob: '#FB3B5E', count: 52, eye: '#FB7185' }
  }[type] || { main: '#DC1F45', knob: '#FFC24D', count: 34, eye: '#FEF08A' };
  const still = [angryFace({ eye: conf.eye, size: 0.28, teeth: 4 })];
  if (type === 'VIRUS_COMMANDER') {
    still.push(part(new THREE.SphereGeometry(1.1, 32, 14, 0, Math.PI * 2, 0, Math.PI * 0.36), '#8391A5'));
    still.push(part(new THREE.TorusGeometry(0.99, 0.07, 10, 36), '#4B5768', { p: [0, 0.47, 0], r: [Math.PI / 2, 0, 0] }));
    still.push(part(new RoundedBoxGeometry(0.16, 0.2, 1.9, 2, 0.05), '#F43F5E', { p: [0, 1.12, 0] }));
  }
  const crowned = type === 'VIRUS_OVERLORD' || type === 'PANDEMIC_OVERLORD';
  if (crowned) still.push(...crown(1.02, 1.15));
  const a = actor({
    spin: merge([lumpySphere(conf.main, 0.08, 6), ...spikes({ count: conf.count, len: 0.32, thick: 0.08, knob: 0.15, color: conf.main, knobColor: conf.knob, faceGap: 0.62 })]),
    still: merge(still)
  });
  if (type === 'VIRUS_COMMANDER' || crowned) {
    // Paku tidak boleh menembus helm/mahkota: goyang pelan, bukan berputar penuh
    a.animate = (t) => { a.spinMesh.rotation.z = Math.sin(t * 0.8) * 0.25; };
  } else a.animate = (t) => { a.spinMesh.rotation.z = t * 0.4; };
  return a;
}

/* ---------- WBC-01 ---------- */

/** Bagian khas tiap tokoh (aksesori), semuanya digabung ke satu mesh badan. */
function heroExtras(look) {
  const out = [];
  if (look.extra === 'FIN') {
    out.push(part(new THREE.TorusGeometry(0.98, 0.09, 8, 36), look.suit, { p: [0, 0.5, 0], r: [Math.PI / 2 - 0.25, 0, 0], s: [0.93, 0.93, 1] }));
    [-1, 1].forEach((s) => out.push(part(new THREE.ConeGeometry(0.2, 0.95, 4), look.visor, { p: [s * 1.02, 0.42, -0.62], r: [-1.9, 0, s * -0.35] })));
  } else if (look.extra === 'PSEUDOPOD') {
    [[-1.15, 0.55, -0.1], [1.15, 0.55, -0.1], [-1.1, -0.6, 0.1], [1.1, -0.6, 0.1], [0, 1.2, -0.2]].forEach((p) => {
      out.push(part(ball(14), look.low, { p, s: 0.36 }));
      out.push(part(ball(12), look.alt, { p: p.map((v) => v * 1.24), s: 0.23 }));
    });
  } else if (look.extra === 'ANTIBODY') {
    const rod = (p, r, len) => part(new THREE.CapsuleGeometry(0.1, len, 6, 12), '#FFC22E', { p, r: [0, 0, r] });
    out.push(rod([0, 1.28, 0], 0, 0.5), rod([-0.24, 1.72, 0], 0.7, 0.46), rod([0.24, 1.72, 0], -0.7, 0.46));
  } else if (look.extra === 'GRANULE') {
    fibonacciDirs(46).forEach((d) => { if (d.z < 0.35 || d.y > 0.6) out.push(part(ball(8), '#F43F5E', { p: d.clone().multiplyScalar(1.08).toArray(), s: 0.105 })); });
  } else if (look.extra === 'MOHAWK') {
    for (let i = 0; i < 6; i++) {
      const a = 0.45 - i * 0.36;
      out.push(part(new THREE.ConeGeometry(0.17, 0.62, 5), i % 2 ? '#F0ABFC' : look.visor, { p: [0, Math.cos(a) * 1.25, Math.sin(a) * 1.25], dir: new THREE.Vector3(0, Math.cos(a), Math.sin(a)) }));
    }
  }
  return out;
}

/** Pelat bahu & punggung: muncul mulai Lv.2, menjadi emas pada Lv.4. */
function armorPlates(lv) {
  if (lv < 2) return [];
  const c = lv >= 4 ? '#F5B82E' : '#94A3B8', trim = lv >= 4 ? '#FFF3C4' : '#E2E8F0';
  const out = [];
  [-1, 1].forEach((s) => {
    out.push(part(new THREE.SphereGeometry(0.42, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), c, { p: [s * 0.88, 0.62, -0.05], r: [0, 0, -s * 0.75] }));
    out.push(part(ball(10), trim, { p: [s * 1.17, 0.92, -0.05], s: 0.1 }));
  });
  if (lv >= 3) out.push(part(new RoundedBoxGeometry(1.15, 0.4, 0.2, 3, 0.08), c, { p: [0, -0.62, 0.86], r: [0.5, 0, 0] }));
  if (lv >= 5) out.push(part(new THREE.TorusGeometry(1.0, 0.08, 8, 36), trim, { p: [0, -0.28, 0], r: [Math.PI / 2, 0, 0] }));
  return out;
}

export function createHero(look, { armor = 1, dmg = 1 } = {}) {
  const parts = [part(ball(36), look.base, { s: 0.92 }), ...heroExtras(look), ...armorPlates(armor)];
  fibonacciDirs(120).forEach((d, i) => {
    if (d.z > 0.42 && d.y < 0.55 && Math.abs(d.x) < 0.85) return; // area wajah
    const s = 0.2 + ((i * 7) % 5) * 0.018;
    const tint = d.y < -0.25 ? look.low : i % 4 === 0 ? look.alt : look.base;
    parts.push(part(ball(10), tint, { p: d.clone().multiplyScalar(0.9).toArray(), s }));
  });
  // Kacamata pelindung
  parts.push(part(new RoundedBoxGeometry(1.5, 0.68, 0.34, 4, 0.16), look.visor, { p: [0, 0.16, 0.76] }));
  parts.push(part(new RoundedBoxGeometry(1.32, 0.5, 0.34, 4, 0.14), '#BFE6FF', { p: [0, 0.16, 0.8] }));
  [-1, 1].forEach((s) => {
    parts.push(part(ball(14), '#FFFFFF', { p: [s * 0.3, 0.15, 0.95], s: [0.22, 0.21, 0.08] }));
    parts.push(part(ball(12), '#0B2A6B', { p: [s * 0.27, 0.14, 1.02], s: [0.12, 0.15, 0.05] }));
    parts.push(part(ball(8), '#FFFFFF', { p: [s * 0.27 + 0.05, 0.2, 1.07], s: 0.035 }));
    parts.push(part(new RoundedBoxGeometry(0.44, 0.1, 0.1, 2, 0.04), '#16244F', { p: [s * 0.3, 0.36, 1.0], r: [0, 0, s * 0.38] }));
    // Headphone
    parts.push(part(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 22), '#17305F', { p: [s * 1.0, 0.08, 0], r: [0, 0, Math.PI / 2] }));
    parts.push(part(new THREE.CylinderGeometry(0.24, 0.28, 0.12, 22), '#DCE7F5', { p: [s * 1.17, 0.08, 0], r: [0, 0, Math.PI / 2] }));
    // Sepatu & tangan
    parts.push(part(ball(14), look.suit, { p: [s * 0.42, -1.02, 0.12], s: [0.28, 0.2, 0.36] }));
    parts.push(part(ball(14), '#F8FBFF', { p: [s * 0.5, -0.5, 0.98], s: 0.24 }));
    // Tabung jetpack
    parts.push(part(new THREE.CapsuleGeometry(0.24, 0.5, 6, 14), look.suit, { p: [s * 0.34, -0.05, -1.12] }));
    parts.push(part(new THREE.CylinderGeometry(0.17, 0.26, 0.2, 14), '#475569', { p: [s * 0.34, -0.5, -1.2], r: [0.5, 0, 0] }));
  });
  parts.push(part(ball(12), '#C81E3A', { p: [0, -0.36, 0.86], s: [0.17, 0.12, 0.08] }));
  const root = new THREE.Group();
  const mat = glossy({ roughness: 0.55, color: '#D2DAEA' });
  const body = new THREE.Mesh(merge(parts), mat);
  root.add(body);

  // Bio-Blaster
  const gun = new THREE.Group();
  gun.add(new THREE.Mesh(merge([
    part(new RoundedBoxGeometry(0.42, 0.4, 0.9, 3, 0.1), '#E8F0FB', { p: [0, 0, 0.1] }),
    part(new THREE.CylinderGeometry(0.21, 0.25, 0.5, 18), look.suit, { p: [0, 0.02, 0.72], r: [Math.PI / 2, 0, 0] }),
    part(new RoundedBoxGeometry(0.16, 0.14, 0.6, 2, 0.04), '#17305F', { p: [0, 0.25, 0.1] })
  ]), mat));
  const muzzleMat = new THREE.MeshBasicMaterial({ color: '#53F0E5', toneMapped: false });
  const muzzle = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.055, 10, 22), muzzleMat);
  muzzle.position.set(0, 0.02, 0.98);
  gun.add(muzzle);
  if (dmg >= 3) { // laras samping saat Kekuatan Tembak tinggi
    gun.add(new THREE.Mesh(merge([-1, 1].map((s) => part(new THREE.CylinderGeometry(0.1, 0.12, 0.75, 12), dmg >= 5 ? '#F5B82E' : '#94A3B8', { p: [s * 0.32, 0, 0.55], r: [Math.PI / 2, 0, 0] }))), mat));
  }
  gun.scale.setScalar(1 + (dmg - 1) * 0.05);
  gun.position.set(0, -0.5, 0.95);
  root.add(gun);

  // Bagian menyala
  const glowParts = [];
  [-1, 1].forEach((s) => {
    glowParts.push(part(new THREE.TorusGeometry(0.29, 0.045, 8, 24), '#35D6FF', { p: [s * 1.15, 0.08, 0], r: [0, Math.PI / 2, 0] }));
    glowParts.push(part(new RoundedBoxGeometry(0.07, 0.42, 0.05, 1, 0.02), '#53F0E5', { p: [s * 0.34, -0.02, -1.37] }));
  });
  root.add(new THREE.Mesh(merge(glowParts), glowing()));

  // Semburan jetpack
  const flameMat = new THREE.MeshBasicMaterial({ color: '#3FC6FF', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const flameGeo = new THREE.ConeGeometry(0.19, 1, 14, 1, true).translate(0, -0.5, 0);
  const flames = [-1, 1].map((s) => {
    const f = new THREE.Mesh(flameGeo, flameMat);
    f.position.set(s * 0.34, -0.56, -1.24);
    f.rotation.x = 1.0;
    root.add(f);
    return f;
  });

  // Perisai heksagonal
  const shield = new THREE.Group();
  shield.add(new THREE.Mesh(new THREE.SphereGeometry(1.62, 32, 22), new THREE.MeshStandardMaterial({ color: '#27B8FF', transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false })));
  shield.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.DodecahedronGeometry(1.64, 1), 1), new THREE.LineBasicMaterial({ color: '#7DE8FF', transparent: true, opacity: 0.75, toneMapped: false })));
  root.add(shield);

  return { root, body, mat, gun, muzzleMat, flames, flameMat, shield };
}

/* ---------- Makrofag ---------- */

export function createMacrophage() {
  const root = new THREE.Group();
  const geo = new THREE.SphereGeometry(1, 34, 24);
  const base = geo.attributes.position.array.slice();
  const cell = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#8CC2FF', transparent: true, opacity: 0.62, roughness: 0.15, depthWrite: false }));
  const inner = [part(ball(20), '#4F46E5', { p: [0.12, 0.05, -0.3], s: [0.42, 0.36, 0.34] })];
  fibonacciDirs(12).forEach((d, i) => inner.push(part(ball(8), i % 2 ? '#F9A8D4' : '#FDE68A', { p: d.clone().multiplyScalar(0.62).toArray(), s: 0.08 })));
  root.add(new THREE.Mesh(merge(inner), glossy()));
  root.add(cell);
  let frame = 0;
  return {
    root,
    animate(t, engulf) {
      if (frame++ % 2) return; // 30x/detik sudah cukup mulus
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2];
        // Pseudopodia menjulur ke depan (+Z)
        const k = 1 + 0.1 * Math.sin(x * 5 + t * 2.2) * Math.sin(y * 5 - t * 1.7) + 0.07 * Math.sin(z * 6 + t * 3)
          + Math.max(0, z) * (0.2 + engulf * 0.6) * Math.abs(Math.sin(Math.atan2(y, x) * 2.5));
        p.setXYZ(i, x * k, y * k, z * k);
      }
      p.needsUpdate = true;
      geo.computeVertexNormals();
    }
  };
}

/* ---------- Power-up ---------- */

const POWER_STYLES = {
  ANTIBODY_Y: ['#0284C7', '#FDE047'], ENERGY_CELL: ['#15803D', '#86EFAC'], DOUBLE: ['#1D4ED8', '#7DD3FC'],
  SHIELD: ['#0369A1', '#53F0E5'], TURBO: ['#D97706', '#FEF08A'], HEAL: ['#DC2626', '#FFFFFF'],
  EXTRA_LIFE: ['#DB2777', '#FEF9C3'], ROCKET: ['#B91C1C', '#FDE047'], CRYO: ['#0284C7', '#E0F2FE'], PLASMA_NOVA: ['#7E22CE', '#F0ABFC'], ANTIGEN: ['#A21CAF', '#FFFFFF']
};

function iconTexture(type) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  x.translate(64, 64); x.scale(4, 4);
  x.lineCap = x.lineJoin = 'round';
  const line = (color, w, ...paths) => {
    x.strokeStyle = color; x.lineWidth = w; x.beginPath();
    paths.forEach((p) => p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))));
    x.stroke();
  };
  const poly = (color, pts) => { x.fillStyle = color; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); };
  if (type === 'ANTIGEN') { x.fillStyle = '#FFF'; [[0, 0, 6], [-9, -7, 3], [9, -7, 3], [-9, 7, 3], [9, 7, 3]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }); }
  else if (type === 'ANTIBODY_Y') line('#FDE047', 5, [[-8, -9], [0, 0], [8, -9]], [[0, 0], [0, 11]]);
  else if (type === 'ENERGY_CELL') { x.fillStyle = '#FFF'; x.fillRect(-3, -12, 6, 3); x.fillRect(-7, -9, 14, 20); x.fillStyle = '#22C55E'; x.fillRect(-5, -2, 10, 11); }
  else if (type === 'DOUBLE') { x.fillStyle = '#FFF'; x.beginPath(); x.roundRect(-11, -8, 21, 6, 3); x.roundRect(-11, 2, 21, 6, 3); x.fill(); }
  else if (type === 'SHIELD') poly('#FFFFFF', [[0, -12], [10, -7], [8, 5], [0, 12], [-8, 5], [-10, -7]]);
  else if (type === 'TURBO') line('#FFFFFF', 4.5, [[-8, -8], [0, 0], [-8, 8]], [[2, -8], [10, 0], [2, 8]]);
  else if (type === 'HEAL') { x.fillStyle = '#FFF'; x.fillRect(-3.5, -11, 7, 22); x.fillRect(-11, -3.5, 22, 7); }
  else if (type === 'EXTRA_LIFE') { x.fillStyle = '#FFF'; x.beginPath(); x.moveTo(0, 10); x.bezierCurveTo(-18, -2, -8, -15, 0, -5); x.bezierCurveTo(8, -15, 18, -2, 0, 10); x.fill(); }
  else if (type === 'ROCKET') { x.rotate(-0.7); poly('#FDE047', [[-7, -4], [-14, 0], [-7, 4]]); x.fillStyle = '#FFF'; x.beginPath(); x.ellipse(1, 0, 10, 5, 0, 0, 7); x.fill(); }
  else if (type === 'CRYO') for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3; line('#FFFFFF', 3, [[Math.cos(a) * -11, Math.sin(a) * -11], [Math.cos(a) * 11, Math.sin(a) * 11]]); }
  else poly('#FDE047', [[3, -13], [-8, 2], [-1, 2], [-4, 13], [8, -2], [1, -2]]);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createPowerup(type) {
  const [bg, ring] = POWER_STYLES[type] || POWER_STYLES.SHIELD;
  const root = new THREE.Group();
  const orb = new THREE.Mesh(once('orb', () => ball(26)), once(`orb-${type}`, () => new THREE.MeshStandardMaterial({ color: bg, emissive: bg, emissiveIntensity: 0.45, roughness: 0.12, transparent: true, opacity: 0.78 })));
  const icon = new THREE.Sprite(once(`icon-${type}`, () => new THREE.SpriteMaterial({ map: iconTexture(type), depthTest: false, toneMapped: false })));
  icon.scale.setScalar(1.55);
  icon.renderOrder = 5;
  const halo = new THREE.Mesh(once('ring', () => new THREE.TorusGeometry(1.22, 0.075, 10, 36)), once(`ring-${type}`, () => new THREE.MeshBasicMaterial({ color: ring, toneMapped: false })));
  root.add(orb, halo, icon);
  return { root, animate(t) { halo.rotation.set(t * 1.3, t * 1.9, 0); } };
}

export function createRocket() {
  return new THREE.Mesh(once('rocket', () => {
    const parts = [
      part(new THREE.CapsuleGeometry(0.4, 1.2, 6, 14), '#F8FAFC', { r: [Math.PI / 2, 0, 0] }),
      part(new THREE.ConeGeometry(0.42, 0.7, 14), '#EF4444', { p: [0, 0, 1.15], r: [Math.PI / 2, 0, 0] }),
      part(new THREE.ConeGeometry(0.34, 1.1, 12), '#FDBA3B', { p: [0, 0, -1.4], r: [-Math.PI / 2, 0, 0] })
    ];
    for (let i = 0; i < 4; i++) parts.push(part(new THREE.BoxGeometry(0.08, 1.4, 0.4), '#EF4444', { p: [0, 0, -0.7], r: [0, 0, (i * Math.PI) / 2] }));
    return merge(parts);
  }), once('rocket-mat', () => glossy({ emissive: '#7F1D1D', emissiveIntensity: 0.4 })));
}
