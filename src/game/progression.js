/**
 * Data progres Bio Blaster: tingkat kesulitan, tokoh, dan peningkatan perlengkapan.
 * Semua angka keseimbangan ada di sini supaya mudah disetel.
 */

/** drop = peluang power-up jatuh per patogen. hp/speed/spawn berlaku untuk patogen, damage untuk luka yang diterima pemain. */
export const DIFFICULTIES = {
  MUDAH: { label: 'Mudah', drop: 0.14, hp: 0.8, boss: 0.75, speed: 0.88, damage: 0.65, spawn: 1.2, infection: 0.7, reward: 0.8, desc: 'Untuk pemula. Patogen lebih lemah, hadiah 80%.' },
  NORMAL: { label: 'Normal', drop: 0.1, hp: 1, boss: 1, speed: 1, damage: 1, spawn: 1, infection: 1, reward: 1, desc: 'Tantangan standar dengan hadiah penuh.' },
  SULIT: { label: 'Sulit', drop: 0.08, hp: 1.3, boss: 1.35, speed: 1.12, damage: 1.3, spawn: 0.86, infection: 0.9, reward: 1.4, desc: 'Patogen lebih kuat dan cepat, hadiah 140%.' },
  EKSTREM: { label: 'Ekstrem', drop: 0.06, hp: 1.65, boss: 1.8, speed: 1.22, damage: 1.65, spawn: 0.74, infection: 0.9, reward: 2, desc: 'Untuk yang sudah punya perlengkapan kuat, hadiah 200%.' }
};

/** Isi power-up yang jatuh dari patogen. Pemulihan lebih sering daripada senjata ekstra. */
export const DROPS = [
  { type: 'HEAL', weight: 5 }, { type: 'ENERGY_CELL', weight: 3 }, { type: 'ANTIBODY_Y', weight: 3 },
  { type: 'SHIELD', weight: 2 }, { type: 'TURBO', weight: 2 }, { type: 'DOUBLE', weight: 2 },
  { type: 'CRYO', weight: 1.5 }, { type: 'ROCKET', weight: 1 }, { type: 'PLASMA_NOVA', weight: 0.6 }, { type: 'EXTRA_LIFE', weight: 0.4 }
];

/** price: { coins } atau { gems }. Stat berupa pengali terhadap nilai dasar. */
export const HEROES = [
  {
    id: 'WBC', name: 'WBC-01', cell: 'Leukosit', role: 'Serba Bisa', price: null,
    hp: 1, speed: 1, dmg: 1, rate: 1, crit: 0.05,
    skill: 'Seimbang di semua kemampuan.',
    fact: 'Leukosit adalah sebutan umum untuk semua sel darah putih.',
    look: { base: '#F4F8FF', low: '#C9D3FA', alt: '#DDE5FF', suit: '#2563EB', visor: '#1D9BF0' }
  },
  {
    id: 'NEUTRO', name: 'NEUTRO', cell: 'Neutrofil', role: 'Penyerbu Cepat', price: { coins: 600 },
    hp: 0.85, speed: 1.2, dmg: 0.95, rate: 1.25, crit: 0.05,
    skill: 'Bergerak 20% dan menembak 25% lebih cepat.',
    fact: 'Neutrofil adalah leukosit terbanyak dan termasuk yang pertama tiba di lokasi infeksi.',
    look: { base: '#E9FFF6', low: '#9FE3CB', alt: '#C9F7E4', suit: '#0D9488', visor: '#10B981', extra: 'FIN' }
  },
  {
    id: 'MAKRO', name: 'MAKRO', cell: 'Makrofag', role: 'Penjaga Tangguh', price: { coins: 1200 },
    hp: 1.5, speed: 0.86, dmg: 1.05, rate: 0.9, crit: 0.05, eats: true,
    skill: 'Fagositosis: menelan virus dan patogen yang lemah saat disentuh, lalu pulih 5 HP.',
    fact: 'Makrofag berukuran besar dan menelan patogen melalui fagositosis.',
    look: { base: '#DCEBFF', low: '#7FA8F0', alt: '#B4CFFB', suit: '#4338CA', visor: '#6366F1', extra: 'PSEUDOPOD', size: 1.14 }
  },
  {
    id: 'BETA', name: 'BETA', cell: 'Limfosit B', role: 'Ahli Antibodi', price: { coins: 1800 },
    hp: 0.95, speed: 1, dmg: 0.95, rate: 1, crit: 0.05, antibody: 0.4,
    skill: 'Tembakan berpeluang 40% mengikat antigen sehingga patogen melambat. Antibodi membantu di semua level.',
    fact: 'Limfosit B yang aktif menjadi sel plasma penghasil antibodi.',
    look: { base: '#FFF9E3', low: '#F3D27A', alt: '#FFEDB3', suit: '#B45309', visor: '#F59E0B', extra: 'ANTIBODY' }
  },
  {
    id: 'EOSIN', name: 'EOSIN', cell: 'Eosinofil', role: 'Pemburu Parasit', price: { gems: 15 },
    hp: 1.05, speed: 1.05, dmg: 1, rate: 1, crit: 0.08, antiParasite: 1.8,
    skill: 'Serangan 80% lebih kuat terhadap parasit, termasuk boss parasit.',
    fact: 'Eosinofil melepaskan zat dari granulanya untuk melawan parasit seperti cacing.',
    look: { base: '#FFE9E4', low: '#F2A08C', alt: '#FFC9BB', suit: '#BE123C', visor: '#FB7185', extra: 'GRANULE' }
  },
  {
    id: 'KILLER', name: 'KILLER-T', cell: 'Limfosit T Sitotoksik', role: 'Penyerang Kritis', price: { gems: 30 },
    hp: 0.85, speed: 1.05, dmg: 1.25, rate: 1, crit: 0.25,
    skill: 'Kerusakan 25% lebih besar dan peluang serangan kritis 25%.',
    fact: 'Limfosit T sitotoksik menghancurkan sel tubuh yang terinfeksi virus.',
    look: { base: '#F1E8FF', low: '#B79AF0', alt: '#D9C6FF', suit: '#6D28D9', visor: '#A855F7', extra: 'MOHAWK' }
  }
];

export const MAX_UPGRADE = 5;
export const DEFAULT_UPGRADES = { dmg: 1, rate: 1, crit: 1, hp: 1, armor: 1, shield: 1 };
export const upgradeCost = (lv) => [150, 350, 650, 1000][lv - 1];

const pct = (v) => `${Math.round(v * 100)}%`;
/** value(lv) dipakai langsung oleh logika permainan; show(lv) untuk ditampilkan. */
export const UPGRADES = [
  { key: 'dmg', group: 'SENJATA', icon: 'bolt', name: 'Kekuatan Tembak', value: (lv) => 1 + (lv - 1) * 0.22, show: (lv) => `+${pct((lv - 1) * 0.22)} kerusakan` },
  { key: 'rate', group: 'SENJATA', icon: 'gauge', name: 'Kecepatan Tembak', value: (lv) => 1 - (lv - 1) * 0.1, show: (lv) => `${lv > 1 ? '-' : ''}${pct((lv - 1) * 0.1)} jeda tembakan` },
  { key: 'crit', group: 'SENJATA', icon: 'target', name: 'Bidikan Kritis', value: (lv) => (lv - 1) * 0.06, show: (lv) => `+${pct((lv - 1) * 0.06)} peluang kerusakan ganda` },
  { key: 'hp', group: 'ARMOR', icon: 'heart', name: 'Ketahanan HP', value: (lv) => 100 + (lv - 1) * 20, show: (lv) => `${100 + (lv - 1) * 20} HP dasar` },
  { key: 'armor', group: 'ARMOR', icon: 'shield', name: 'Pelat Armor', value: (lv) => 1 - (lv - 1) * 0.08, show: (lv) => `${lv > 1 ? '-' : ''}${pct((lv - 1) * 0.08)} luka diterima` },
  { key: 'shield', group: 'ARMOR', icon: 'hex', name: 'Hex-Shield Awal', value: (lv) => (lv - 1) * 2, show: (lv) => `${(lv - 1) * 2} detik perisai di awal level` }
];
export const upgradeValue = (upgrades, key) => UPGRADES.find((u) => u.key === key).value(upgrades[key] || 1);

/** Wajah sel untuk kartu tokoh dan HUD. */
export function heroFace(hero, size) {
  const l = hero.look;
  const lumps = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    return `<circle cx="${(30 + Math.cos(a) * 18).toFixed(1)}" cy="${(30 + Math.sin(a) * 18).toFixed(1)}" r="8" fill="${i % 2 ? l.alt : l.base}" stroke="${l.suit}" stroke-width="2"/>`;
  }).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 60 60" fill="none" aria-hidden="true">${lumps}<circle cx="30" cy="30" r="20" fill="${l.base}"/><rect x="15" y="20" width="30" height="13" rx="6.5" fill="${l.visor}" stroke="${l.suit}" stroke-width="2.5"/><circle cx="24" cy="26.5" r="3" fill="#FFF"/><circle cx="36" cy="26.5" r="3" fill="#FFF"/><path d="M25 39Q30 43 35 39" stroke="#0F172A" stroke-width="3" stroke-linecap="round"/></svg>`;
}
