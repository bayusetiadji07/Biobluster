/**
 * Lingkungan 3D tiap zona: terowongan organ + dekorasi khas organ tersebut.
 * Zona 1 pembuluh darah (eritrosit), 2 saluran napas (silia + lendir),
 * 3 saluran cerna (vili), 4 jaringan kulit (sel + kolagen), 5 pusat pertahanan (limfosit).
 */
import * as THREE from 'three';
import { redCellGeometry } from './models.js';

const PERIOD = 14;          // panjang pola yang berulang
const X_MIN = -14;
const LENGTH = PERIOD * 3;
const TAU = Math.PI * 2;
const TUNNEL_MIN = -26;     // terowongan juga memanjang ke belakang (terlihat saat kamera pembuka)
const TUNNEL_LENGTH = PERIOD * 5;
/** Tinggi relief: rata di lantai agar tak menyentuh arena, tebal di dinding. */
const reliefAmp = (a) => 0.14 + 0.28 * THREE.MathUtils.smoothstep(Math.sin(a), -0.75, 0.1);

export const ZONES = [
  { deep: '#4A0716', high: '#C92A30', fog: '#3A0716', sky: '#FFB4A8', ground: '#5B0F2A', kind: 'BLOOD' },
  { deep: '#7A2B58', high: '#DB7598', fog: '#35133F', sky: '#FFD3E6', ground: '#4C1D95', kind: 'AIRWAY' },
  { deep: '#7C2D12', high: '#DB7549', fog: '#2E1420', sky: '#FFE0B8', ground: '#0F5C57', kind: 'GUT' },
  { deep: '#8A3F34', high: '#E29D78', fog: '#3A1E3C', sky: '#FFE9CF', ground: '#4338CA', kind: 'SKIN' },
  { deep: '#3B1466', high: '#B55CE0', fog: '#1C0A38', sky: '#D9C2FF', ground: '#9F1239', kind: 'LYMPH' },
  { deep: '#1F5B4A', high: '#7FD6A8', fog: '#0B2A2A', sky: '#D6FFE9', ground: '#1D4ED8', kind: 'LYMPH' },
  { deep: '#8E1B12', high: '#FF7A45', fog: '#4A0F0A', sky: '#FFD9A8', ground: '#7F1D1D', kind: 'SKIN' },
  { deep: '#8A6A3C', high: '#F0D9A8', fog: '#3B2A1A', sky: '#FFF6DC', ground: '#7F1D1D', kind: 'MARROW' },
  { deep: '#123C7A', high: '#58A6F0', fog: '#0A1E42', sky: '#CFE8FF', ground: '#0F766E', kind: 'BLOOD' },
  { deep: '#2A0A2E', high: '#8E2C6E', fog: '#12061C', sky: '#FFB8D9', ground: '#1E3A8A', kind: 'AIRWAY' }
];

let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const wrap = (x) => ((((x - X_MIN) % LENGTH) + LENGTH) % LENGTH) + X_MIN;

/** Penampang terowongan: lantai landai, dinding & atap membulat. */
function section(a, out) {
  const c = Math.cos(a), s = Math.sin(a);
  out.y = s >= 0 ? s * 3.5 : -1.3 * Math.abs(s) ** 0.6;
  out.z = 4.15 * Math.sign(c) * Math.abs(c) ** 0.8;
  return out;
}

function makeRelief(kind) {
  const k = TAU / PERIOD;
  if (kind === 'BLOOD') return (x, a) => 0.5 + 0.28 * Math.sin(a * 7 + Math.sin(x * k * 2) * 1.4) + 0.22 * Math.sin(x * k * 3 + a * 2);
  if (kind === 'AIRWAY') return (x, a) => 0.35 + 0.45 * Math.abs(Math.sin(x * k * 5)) ** 0.6 + 0.12 * Math.sin(a * 9 + x * k * 2);
  if (kind === 'GUT') return (x, a) => 0.15 + 0.75 * Math.abs(Math.sin(x * k * 4 + 0.5 * Math.sin(a * 3))) + 0.1 * Math.sin(a * 11);
  // Kulit & jaringan limfa: pola sel poligonal (Worley, berulang di sumbu x)
  const pts = Array.from({ length: kind === 'SKIN' ? 170 : 90 }, () => [rnd() * PERIOD, rnd() * TAU]);
  return (x, a) => {
    let d1 = 9, d2 = 9;
    const px = ((x % PERIOD) + PERIOD) % PERIOD;
    const pa = ((a % TAU) + TAU) % TAU;
    for (const [qx, qa] of pts) {
      let dx = Math.abs(px - qx); dx = Math.min(dx, PERIOD - dx);
      let da = Math.abs(pa - qa); da = Math.min(da, TAU - da) * 2.6;
      const d = Math.hypot(dx, da);
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
    }
    return THREE.MathUtils.clamp((d2 - d1) * 1.7, 0, 1);
  };
}

function buildTunnel(zone, relief) {
  const NX = 200, NA = 64;
  const pos = [], col = [], idx = [];
  const lo = new THREE.Color(zone.deep), hi = new THREE.Color(zone.high), c = new THREE.Color();
  const q = { y: 0, z: 0 };
  for (let i = 0; i <= NX; i++) {
    const x = TUNNEL_MIN + (i / NX) * TUNNEL_LENGTH;
    for (let j = 0; j <= NA; j++) {
      const a = (j / NA) * TAU;
      section(a, q);
      const h = relief(x, a);
      const amp = reliefAmp(a);
      const len = Math.hypot(q.y, q.z);
      const f = 1 - (h * amp) / len;
      pos.push(x, q.y * f, q.z * f);
      c.copy(lo).lerp(hi, THREE.MathUtils.clamp(h, 0, 1) * 0.85);
      col.push(c.r, c.g, c.b);
    }
  }
  const row = NA + 1;
  for (let i = 0; i < NX; i++) for (let j = 0; j < NA; j++) {
    const a = i * row + j, b = a + row;
    idx.push(a, a + 1, b, b, a + 1, b + 1); // menghadap ke DALAM: sisi terdekat kamera luar otomatis hilang
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 }));
}

export function createEnvironment(scene) {
  const group = new THREE.Group();
  scene.add(group);
  let tunnel = null, decor = [], zoneIndex = -1, scroll = 0;
  const m = new THREE.Object3D();
  const UP = new THREE.Vector3(0, 1, 0);

  function addFloaters(geo, mat, count, { size, colors = null, flat = false }) {
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;
    const items = Array.from({ length: count }, (_, i) => {
      const under = rnd() < 0.42;
      if (colors) mesh.setColorAt(i, new THREE.Color(colors[i % colors.length]));
      const side = rnd() < 0.5 ? -1 : 1;
      return {
        x: X_MIN + rnd() * LENGTH,
        y: under ? -0.95 + rnd() * 0.3 : -0.5 + rnd() * 2.7,
        z: under ? (rnd() - 0.5) * 6 : side * (3.0 + rnd() * 0.45),
        s: size * (0.65 + rnd() * 0.7) * (under ? 0.75 : 1), v: 0.75 + rnd() * 0.7,
        r: [rnd() * 6, rnd() * 6, rnd() * 6], w: (rnd() - 0.5) * (flat ? 0.5 : 1.4)
      };
    });
    group.add(mesh);
    decor.push({
      mesh,
      update(dt, t, speed, sideView) {
        items.forEach((o, i) => {
          o.x = wrap(o.x - speed * o.v * dt);
          m.position.set(o.x, o.y + Math.sin(t * 0.8 + i) * 0.06, o.z);
          m.rotation.set(o.r[0] + t * o.w, o.r[1], o.r[2] + t * o.w * 0.6);
          m.scale.setScalar(sideView && o.y > -0.3 ? 0.0001 : o.s); // dari samping: jangan menutupi arena
          m.updateMatrix();
          mesh.setMatrixAt(i, m.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
      }
    });
  }

  /** Tonjolan yang menempel di dinding (silia / vili) dan melambai. */
  function addRooted(geo, mat, count, { height, thick, sway, relief }) {
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;
    const q = { y: 0, z: 0 }, q2 = { y: 0, z: 0 };
    const items = Array.from({ length: count }, () => {
      const x = X_MIN + rnd() * LENGTH, a = rnd() * TAU;
      section(a, q); section(a + 0.01, q2);
      const n = new THREE.Vector3(0, -(q2.z - q.z), q2.y - q.y).normalize();
      if (n.y * q.y + n.z * q.z > 0) n.negate(); // arah ke dalam
      const amp = reliefAmp(a);
      const f = 1 - (relief(x, a) * amp * 0.8) / Math.hypot(q.y, q.z);
      const floor = Math.sin(a) < -0.5;
      return { x, y: q.y * f, z: q.z * f, n, h: height * (0.7 + rnd() * 0.6) * (floor ? 0.6 : 1), p: rnd() * 0.8 };
    });
    group.add(mesh);
    const d = new THREE.Vector3();
    decor.push({
      mesh,
      update(dt, t, speed) {
        items.forEach((o, i) => {
          o.x = wrap(o.x - speed * dt);
          d.copy(o.n);
          d.x += Math.sin(t * 3.2 + (o.x + scroll) * 1.6 + o.p) * sway; // gelombang metakronal
          d.normalize();
          m.position.set(o.x, o.y, o.z);
          m.quaternion.setFromUnitVectors(UP, d);
          m.scale.set(thick, o.h, thick);
          m.updateMatrix();
          mesh.setMatrixAt(i, m.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
      }
    });
  }

  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.35, ...o });

  function setZone(index, lowDetail) {
    zoneIndex = index;
    seed = 97 + index * 131;
    if (tunnel) { group.remove(tunnel); tunnel.geometry.dispose(); tunnel.material.dispose(); }
    decor.forEach((d) => { group.remove(d.mesh); d.mesh.material.dispose(); d.mesh.dispose(); });
    decor = [];
    const zone = ZONES[index];
    const relief = makeRelief(zone.kind);
    tunnel = buildTunnel(zone, relief);
    group.add(tunnel);
    const n = (x) => Math.round(x * (lowDetail ? 0.5 : 1));
    const sphere = new THREE.SphereGeometry(1, 16, 12);
    if (zone.kind === 'BLOOD') {
      addFloaters(redCellGeometry(), std({ color: '#E3262E', side: THREE.DoubleSide }), n(95), { size: 0.36 });
    } else if (zone.kind === 'MARROW') {
      addFloaters(redCellGeometry(), std({ color: '#E3262E', side: THREE.DoubleSide }), n(40), { size: 0.3 });
      addFloaters(new THREE.IcosahedronGeometry(1, 3), std({}), n(34), { size: 0.24, colors: ['#FFFFFF', '#DDE5FF', '#C9B6FF'] });
    } else if (zone.kind === 'AIRWAY') {
      addRooted(new THREE.ConeGeometry(1, 1, 6).translate(0, 0.5, 0), std({ color: '#FFB9CC' }), n(1100), { height: 0.36, thick: 0.03, sway: 0.55, relief });
      addFloaters(sphere, std({ color: '#C9F2D8', emissive: '#4FBF8A', emissiveIntensity: 0.35, transparent: true, opacity: 0.45, roughness: 0.05, depthWrite: false }), n(34), { size: 0.24 });
    } else if (zone.kind === 'GUT') {
      addRooted(new THREE.CapsuleGeometry(1, 1.4, 4, 9).scale(1, 0.3, 1).translate(0, 0.5, 0), std({ color: '#FF9E80' }), n(430), { height: 0.55, thick: 0.13, sway: 0.18, relief });
      addFloaters(sphere, std({ color: '#FFE08A', transparent: true, opacity: 0.55, roughness: 0.1, depthWrite: false }), n(22), { size: 0.15 });
    } else if (zone.kind === 'SKIN') {
      addFloaters(new THREE.CylinderGeometry(1, 1.08, 0.3, 6), std({ flatShading: true }), n(48), { size: 0.3, flat: true, colors: ['#FFD9B8', '#F8B08C', '#FFC6A5'] });
      addFloaters(new THREE.CapsuleGeometry(0.1, 5, 4, 8), std({ color: '#FFF3DC' }), n(26), { size: 0.26, flat: true });
    } else {
      addFloaters(new THREE.IcosahedronGeometry(1, 3), std({}), n(52), { size: 0.27, colors: ['#C9B6FF', '#8E7BFF', '#7DD3FC', '#F0ABFC'] });
    }
    scroll = 0;
    return zone;
  }

  return {
    setZone,
    get zoneIndex() { return zoneIndex; },
    update(dt, t, speed, sideView) {
      if (!tunnel) return;
      scroll += speed * dt;
      tunnel.position.x = -(scroll % PERIOD);
      decor.forEach((d) => d.update(dt, t, speed, sideView));
    }
  };
}
