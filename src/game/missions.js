/**
 * Misi tiap level dan data level 6-10.
 *
 * Misi utama (diselesaikan sebelum boss muncul):
 *   WAVES   - kalahkan semua gelombang        COLLECT - kumpulkan sampel antigen
 *   SURVIVE - bertahan selama target detik    HUNT    - buru jenis patogen tertentu
 *   DEFEND  - gelombang + meter infeksi (patogen lolos menambah infeksi, 100% = kalah)
 * Misi bonus: NO_LIFE, POWER, COMBO, ESCAPE, TIME, INFECTION
 */
export const MISSIONS = {
  1: { type: 'WAVES', bonus: [{ type: 'NO_LIFE' }, { type: 'POWER', n: 8 }] },
  2: { type: 'WAVES', bonus: [{ type: 'NO_LIFE' }, { type: 'COMBO', n: 5 }] },
  3: { type: 'WAVES', bonus: [{ type: 'POWER', n: 12 }, { type: 'ESCAPE', n: 8 }] },
  4: { type: 'WAVES', bonus: [{ type: 'NO_LIFE' }, { type: 'ESCAPE', n: 8 }] },
  5: { type: 'WAVES', bonus: [{ type: 'COMBO', n: 5 }, { type: 'TIME', n: 150 }] },
  6: { type: 'COLLECT', target: 15, bonus: [{ type: 'POWER', n: 8 }, { type: 'ESCAPE', n: 6 }] },
  7: { type: 'SURVIVE', target: 75, bonus: [{ type: 'NO_LIFE' }, { type: 'COMBO', n: 5 }] },
  8: { type: 'DEFEND', bonus: [{ type: 'INFECTION', n: 40 }, { type: 'POWER', n: 15 }] },
  9: { type: 'HUNT', target: 15, enemy: 'MUTANT_VIRUS', bonus: [{ type: 'NO_LIFE' }, { type: 'TIME', n: 100 }] },
  10: { type: 'DEFEND', bonus: [{ type: 'NO_LIFE' }, { type: 'INFECTION', n: 50 }] }
};

export const ESCAPE_INFECTION = { VIRUS: 5, BACTERIA: 6, PARASITE: 8, MUTANT_VIRUS: 10 };

export function missionTitle(m, waves) {
  if (m.type === 'COLLECT') return `Kumpulkan ${m.target} sampel antigen`;
  if (m.type === 'SURVIVE') return `Bertahan ${m.target} detik`;
  if (m.type === 'HUNT') return `Buru ${m.target} virus mutan`;
  if (m.type === 'DEFEND') return `Cegah infeksi 100% selama ${waves} gelombang`;
  return `Kalahkan ${waves} gelombang patogen`;
}

export function bonusTitle(b) {
  return {
    NO_LIFE: 'Tidak kehilangan nyawa',
    POWER: `Ambil ${b.n} power-up`,
    COMBO: `Capai combo x${b.n}`,
    ESCAPE: `Paling banyak ${b.n} patogen lolos`,
    TIME: `Selesai dalam ${b.n} detik`,
    INFECTION: `Infeksi tidak lebih dari ${b.n}%`
  }[b.type];
}

/** run = catatan satu level: { livesLost, powerups, maxCombo, escaped, maxInfection, time } */
export function bonusDone(b, run) {
  if (b.type === 'NO_LIFE') return run.livesLost === 0;
  if (b.type === 'POWER') return run.powerups >= b.n;
  if (b.type === 'COMBO') return run.maxCombo >= b.n;
  if (b.type === 'ESCAPE') return run.escaped <= b.n;
  if (b.type === 'TIME') return run.time <= b.n;
  return run.maxInfection <= b.n;
}

const svg = (inner) => `<svg width="100" height="100" viewBox="0 0 120 120">${inner}</svg>`;

export const EXTRA_LEVELS = [
  {
    id: 6, name: 'LYMPH NODE ACADEMY', zoneTitle: 'Kelenjar Getah Bening', icon: '🫘',
    waves: 1, spawnInterval: 0.95, enemyPool: ['VIRUS', 'BACTERIA', 'BACTERIA', 'PARASITE'],
    bossType: 'STEALTH_VIRUS', bossName: 'STEALTH VIRUS', bossHp: 1650, bossPattern: 'FAN',
    hasPhagocytes: false, hasAntibodies: true,
    startTip: 'Patogen yang kalah menjatuhkan sampel antigen. Kumpulkan untuk ditunjukkan kepada limfosit T!',
    bioKnowledge: {
      title: 'Pengenalan Antigen di Kelenjar Getah Bening',
      fact: 'Sel dendritik membawa potongan antigen ke kelenjar getah bening, lalu menunjukkannya kepada limfosit T agar respons imun spesifik dimulai.',
      relation: 'Hubungan Gameplay: Sampel antigen yang kamu kumpulkan menggambarkan antigen yang dibawa ke kelenjar getah bening.',
      svg: svg('<path d="M60 14C92 14 104 40 98 66C92 94 70 108 52 104C28 98 18 74 24 48C28 28 42 14 60 14Z" fill="#C4B5FD" stroke="#6D28D9" stroke-width="5"/><circle cx="48" cy="46" r="11" fill="#7DD3FC"/><circle cx="74" cy="52" r="11" fill="#F0ABFC"/><circle cx="56" cy="76" r="11" fill="#FFD166"/>')
    }
  },
  {
    id: 7, name: 'INFLAMMATION ALERT', zoneTitle: 'Luka Meradang', icon: '🔥',
    waves: 1, spawnInterval: 0.82, enemyPool: ['BACTERIA', 'BACTERIA', 'BACTERIA', 'VIRUS', 'PARASITE'],
    bossType: 'TOXIC_BACTERIA', bossName: 'TOXIC BACTERIA', bossHp: 1850, bossPattern: 'RING',
    hasPhagocytes: true, hasAntibodies: false,
    startTip: 'Bakteri masuk lewat luka! Bertahanlah sampai bala bantuan leukosit tiba.',
    bioKnowledge: {
      title: 'Respons Inflamasi (Peradangan)',
      fact: 'Saat jaringan terluka, histamin melebarkan pembuluh darah sehingga lebih banyak leukosit tiba. Tandanya kemerahan, panas, bengkak, dan nyeri.',
      relation: 'Hubungan Gameplay: Kamu bertahan sampai waktu habis, seperti tubuh menahan bakteri sambil menunggu leukosit berdatangan.',
      svg: svg('<rect x="12" y="42" width="96" height="58" rx="12" fill="#FDBA9A" stroke="#9A3412" stroke-width="4"/><path d="M44 42L60 74L76 42Z" fill="#DC2626"/><circle cx="34" cy="82" r="8" fill="#E0F2FE" stroke="#0284C7" stroke-width="3"/><circle cx="60" cy="88" r="8" fill="#E0F2FE" stroke="#0284C7" stroke-width="3"/><circle cx="86" cy="82" r="8" fill="#E0F2FE" stroke="#0284C7" stroke-width="3"/>')
    }
  },
  {
    id: 8, name: 'BONE MARROW BASTION', zoneTitle: 'Sumsum Tulang', icon: '🦴',
    waves: 3, spawnInterval: 0.9, enemyPool: ['PARASITE', 'PARASITE', 'VIRUS', 'BACTERIA'],
    bossType: 'PARASITE_QUEEN', bossName: 'PARASITE QUEEN', bossHp: 2050, bossPattern: 'SUMMON',
    hasPhagocytes: true, hasAntibodies: true,
    startTip: 'Lindungi pabrik sel darah! Setiap patogen yang lolos menaikkan meter infeksi.',
    bioKnowledge: {
      title: 'Sumsum Tulang dan Timus',
      fact: 'Sel darah dibentuk di sumsum tulang. Limfosit B matang di sumsum tulang, sedangkan limfosit T matang di kelenjar timus.',
      relation: 'Hubungan Gameplay: Jika infeksi mencapai 100%, sumsum tulang gagal dilindungi dan level harus diulang.',
      svg: svg('<path d="M30 24C18 24 16 40 28 42L78 92C76 106 94 108 94 94C108 94 106 76 92 78L42 28C44 14 26 12 30 24Z" fill="#FFF7E6" stroke="#A16207" stroke-width="4"/><circle cx="50" cy="50" r="6" fill="#DC2626"/><circle cx="62" cy="62" r="6" fill="#38BDF8"/><circle cx="74" cy="74" r="6" fill="#DC2626"/>')
    }
  },
  {
    id: 9, name: 'VACCINE TRAINING', zoneTitle: 'Latihan Vaksin', icon: '💉',
    waves: 1, spawnInterval: 0.88, enemyPool: ['MUTANT_VIRUS', 'MUTANT_VIRUS', 'VIRUS', 'BACTERIA'],
    bossType: 'VARIANT_VIRUS', bossName: 'VARIANT VIRUS', bossHp: 2250, bossPattern: 'BURST',
    hasPhagocytes: false, hasAntibodies: true,
    startTip: 'Vaksin sudah mengenalkan antigen virus ini. Sel memori siap, buru semua virus mutan!',
    bioKnowledge: {
      title: 'Vaksin dan Sel Memori',
      fact: 'Vaksin mengenalkan antigen secara aman agar tubuh membentuk antibodi dan sel memori. Saat patogen asli datang, respons imun menjadi lebih cepat dan kuat.',
      relation: 'Hubungan Gameplay: Kamu memburu satu jenis virus, seperti sel memori mengenali patogen yang pernah dijumpai.',
      svg: svg('<rect x="38" y="30" width="30" height="58" rx="6" fill="#E0F2FE" stroke="#0369A1" stroke-width="4"/><rect x="42" y="56" width="22" height="28" fill="#4ADE80"/><path d="M53 88V108M40 20H66M53 20V30" stroke="#0369A1" stroke-width="5" stroke-linecap="round"/><path d="M82 34L92 46L102 34M92 46V64" stroke="#D97706" stroke-width="5" stroke-linecap="round" fill="none"/>')
    }
  },
  {
    id: 10, name: 'TOTAL IMMUNITY', zoneTitle: 'Pertahanan Total', icon: '🌍',
    waves: 4, spawnInterval: 0.9, enemyPool: ['VIRUS', 'BACTERIA', 'PARASITE', 'MUTANT_VIRUS', 'MUTANT_VIRUS'],
    bossType: 'PANDEMIC_OVERLORD', bossName: 'PANDEMIC OVERLORD', bossHp: 2900, triPhase: true,
    hasPhagocytes: true, hasAntibodies: true,
    startTip: 'Pertempuran terakhir! Semua sel imun bersatu, jangan biarkan infeksi menyebar.',
    bioKnowledge: {
      title: 'Gangguan Sistem Imun',
      fact: 'Sistem imun dapat terganggu. Alergi adalah reaksi berlebihan terhadap zat yang umumnya tidak berbahaya, autoimun menyerang sel tubuh sendiri, dan HIV melemahkan limfosit T hingga dapat menyebabkan AIDS.',
      relation: 'Hubungan Gameplay: Kerja sama semua sel imun menentukan kemenangan, sehingga gangguan pada satu bagian dapat melemahkan seluruh pertahanan.',
      svg: svg('<path d="M60 12L100 28V58C100 84 82 100 60 110C38 100 20 84 20 58V28Z" fill="#38BDF8" stroke="#1E3A8A" stroke-width="5"/><path d="M66 24L50 54L66 60L52 92" stroke="#FDE047" stroke-width="6" fill="none" stroke-linejoin="round"/>')
    }
  }
];
