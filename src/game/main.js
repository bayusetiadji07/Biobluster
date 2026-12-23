import { createRenderer3D } from './renderer3d.js';
import { pickQuestions } from './quiz.js';
import { DEFAULT_UPGRADES, DIFFICULTIES, HEROES, MAX_UPGRADE, UPGRADES, heroFace, upgradeCost, upgradeValue } from './progression.js';
import { ESCAPE_INFECTION, EXTRA_LEVELS, MISSIONS, bonusDone, bonusTitle, missionTitle } from './missions.js';

/**
 * ============================================================================
 * BIO BLASTER – THE IMMUNE DEFENSE
 * Game Arcade 3D Edukasi IPA Kelas IX (Sistem Pertahanan Tubuh Manusia)
 * ============================================================================
 */

(function () {
  /** localStorage yang aman: mode privat / iframe terblokir tidak membuat game gagal jalan. */
  const memoryStore = {};
  const storage = {
    getItem(k) { try { return window.localStorage.getItem(k); } catch { return memoryStore[k] ?? null; } },
    setItem(k, v) { try { window.localStorage.setItem(k, v); } catch { memoryStore[k] = v; } }
  };

  const LOGIC_W = 1280;
  const LOGIC_H = 720;
  const ARENA_TOP = 84;
  const ARENA_BOTTOM = LOGIC_H - 64;
  const FAR_X = LOGIC_W + 640;     // patogen datang dari kejauhan terowongan
  const ENTRY_X = LOGIC_W + 45;    // mulai titik ini patogen aktif & bisa ditembak

  const STORAGE_KEYS = {
    HIGH_SCORE: 'bioblaster_highscore_v2',
    UNLOCKED_LEVEL: 'bioblaster_unlocked_v2',
    STARS: 'bioblaster_stars_v2',
    COINS: 'bioblaster_coins_v2',
    GEMS: 'bioblaster_gems_v2',
    UPGRADES: 'bioblaster_upgrades_v2',
    DIFFICULTY: 'bioblaster_difficulty_v3',
    HERO: 'bioblaster_hero_v3',
    HEROES_OWNED: 'bioblaster_heroes_owned_v3',
    BONUS: 'bioblaster_bonus_v3',
    SOUND_ENABLED: 'bioblaster_sound_v2',
    TOUCH_PREF: 'bioblaster_touch_v2',
    CAMERA: 'bioblaster_camera_v3',
    QUALITY: 'bioblaster_quality_v3',
    LIFETIME_KILLS: 'bioblaster_lifetime_kills_v2'
  };

  const GAME_STATES = {
    MENU: 'MENU',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    LEVEL_COMPLETE: 'LEVEL_COMPLETE',
    GAME_OVER: 'GAME_OVER',
    VICTORY: 'VICTORY'
  };

  const LEVELS_DATA = [
    {
      id: 1,
      name: 'BLOODSTREAM VALLEY',
      zoneTitle: 'Pembuluh Darah',
      icon: '🩸',
      bgTop: '#240B1C',
      bgBottom: '#101B35',
      wallColor: '#7F1D1D',
      wallHighlight: '#F05252',
      waves: 3,
      spawnInterval: 1.32,
      enemyPool: ['VIRUS', 'BACTERIA'],
      bossType: 'BACTERIAL_GIANT',
      bossName: 'BACTERIAL GIANT',
      bossHp: 620,
      hasPhagocytes: false,
      hasAntibodies: false,
      startTip: 'Leukosit (Sel Darah Putih) berpatroli di pembuluh darah melawan virus dan bakteri!',
      bioKnowledge: {
        title: 'Peran Leukosit (Sel Darah Putih)',
        fact: 'Sel darah putih atau leukosit berperan dalam pertahanan tubuh terhadap patogen yang masuk ke dalam aliran darah maupun jaringan.',
        relation: 'Hubungan Gameplay: WBC-01 adalah representasi leukosit yang berpatroli di pembuluh darah untuk melumpuhkan virus dan bakteri sebelum berkembang biak.',
        svg: `<svg width="100" height="100" viewBox="0 0 120 120"><circle cx="60" cy="60" r="46" fill="#E0F2FE" stroke="#27B8FF" stroke-width="5"/><rect x="34" y="42" width="52" height="20" rx="10" fill="#0284C7" stroke="#1E3A8A" stroke-width="3"/><circle cx="48" cy="52" r="4" fill="#FFF"/><circle cx="72" cy="52" r="4" fill="#FFF"/><path d="M52 74Q60 82 68 74" stroke="#0F172A" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`
      }
    },
    {
      id: 2,
      name: 'VIRUS INVASION',
      zoneTitle: 'Saluran Napas',
      icon: '🫁',
      bgTop: '#16113A',
      bgBottom: '#0B1229',
      wallColor: '#4C1D95',
      wallHighlight: '#9B72CF',
      waves: 3,
      spawnInterval: 1.15,
      enemyPool: ['VIRUS', 'VIRUS', 'BACTERIA', 'MUTANT_VIRUS'],
      bossType: 'MUTANT_VIRUS_BOSS',
      bossName: 'MUTANT VIRUS',
      bossHp: 820,
      hasPhagocytes: false,
      hasAntibodies: false,
      startTip: 'Virus membutuhkan sel inang untuk bereplikasi, sedangkan bakteri membelah diri secara mandiri.',
      bioKnowledge: {
        title: 'Perbedaan Virus dan Bakteri',
        fact: 'Virus membutuhkan sel inang untuk bereplikasi karena bukan sel utuh, sedangkan bakteri merupakan organisme bersel satu yang dapat membelah diri mandiri.',
        relation: 'Hubungan Gameplay: Gelombang virus bergerak cepat mencari inang, sementara bakteri bergerak berliku menggunakan flagelanya.',
        svg: `<svg width="100" height="100" viewBox="0 0 120 120"><circle cx="40" cy="60" r="22" fill="#F05252" stroke="#7F1D1D" stroke-width="4"/><line x1="40" y1="28" x2="40" y2="38" stroke="#F05252" stroke-width="4"/><circle cx="40" cy="26" r="4" fill="#FFD166"/><rect x="70" y="42" width="26" height="44" rx="13" fill="#34D399" stroke="#065F46" stroke-width="4"/><path d="M83 86Q75 98 86 108" stroke="#53F0E5" stroke-width="3" fill="none"/></svg>`
      }
    },
    {
      id: 3,
      name: 'PHAGOCYTE ARENA',
      zoneTitle: 'Saluran Cerna',
      icon: '🧫',
      bgTop: '#0F293A',
      bgBottom: '#101B35',
      wallColor: '#115E59',
      wallHighlight: '#53F0E5',
      waves: 4,
      spawnInterval: 1.05,
      enemyPool: ['VIRUS', 'BACTERIA', 'PARASITE', 'PARASITE'],
      bossType: 'PARASITE_KING',
      bossName: 'PARASITE KING',
      bossHp: 1020,
      hasPhagocytes: true,
      hasAntibodies: false,
      startTip: 'Sel Makrofag sahabat hadir! Mereka melakukan FAGOSITOSIS dengan menelan dan mencerna patogen.',
      bioKnowledge: {
        title: 'Mekanisme Fagositosis',
        fact: 'Fagositosis adalah proses ketika sel fagosit (makrofag dan neutrofil) mengelilingi, menelan, dan mencerna mikroorganisme asing menggunakan enzim lisosom.',
        relation: 'Hubungan Gameplay: Sel Makrofag sahabat muncul di arena membantu menangkap dan mencerna patogen di sekitarnya!',
        svg: `<svg width="100" height="100" viewBox="0 0 120 120"><path d="M25 60C25 32 52 20 76 30C96 38 100 50 82 58C70 63 70 72 86 78C98 83 86 102 62 100C38 98 25 82 25 60Z" fill="#93C5FD" stroke="#2563EB" stroke-width="4"/><circle cx="88" cy="67" r="11" fill="#F05252"/></svg>`
      }
    },
    {
      id: 4,
      name: 'ANTIBODY FORTRESS',
      zoneTitle: 'Jaringan Kulit',
      icon: '🛡️',
      bgTop: '#1E1B4B',
      bgBottom: '#101B35',
      wallColor: '#4338CA',
      wallHighlight: '#FFD166',
      waves: 4,
      spawnInterval: 0.98,
      enemyPool: ['BACTERIA', 'PARASITE', 'MUTANT_VIRUS', 'VIRUS'],
      bossType: 'VIRUS_COMMANDER',
      bossName: 'VIRUS COMMANDER',
      bossHp: 1220,
      hasPhagocytes: false,
      hasAntibodies: true,
      startTip: 'Antibodi berbentuk huruf Y diproduksi Limfosit B untuk mengikat antigen patogen secara spesifik!',
      bioKnowledge: {
        title: 'Pengikatan Antigen oleh Antibodi',
        fact: 'Antibodi adalah protein berbentuk Y yang dihasilkan limfosit B untuk mengenali antigen secara spesifik dan menetralkan patogen.',
        relation: 'Hubungan Gameplay: Antibodi emas (Y) mengikat antigen patogen sehingga gerakannya melambat, plus Hex-Shield awal untuk WBC-01.',
        svg: `<svg width="100" height="100" viewBox="0 0 120 120"><path d="M35 28L60 56L85 28" stroke="#FFD166" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/><line x1="60" y1="56" x2="60" y2="96" stroke="#FFD166" stroke-width="11" stroke-linecap="round"/><circle cx="32" cy="24" r="8" fill="#F05252"/><circle cx="88" cy="24" r="8" fill="#F05252"/></svg>`
      }
    },
    {
      id: 5,
      name: 'FINAL IMMUNE BATTLE',
      zoneTitle: 'Pertahanan Pusat',
      icon: '🧠',
      bgTop: '#2E1035',
      bgBottom: '#0A1124',
      wallColor: '#9F1239',
      wallHighlight: '#27B8FF',
      waves: 4,
      spawnInterval: 0.9,
      enemyPool: ['VIRUS', 'BACTERIA', 'PARASITE', 'MUTANT_VIRUS'],
      bossType: 'VIRUS_OVERLORD',
      bossName: 'VIRUS OVERLORD',
      bossHp: 1580,
      triPhase: true,
      hasPhagocytes: true,
      hasAntibodies: true,
      startTip: 'Pertahanan nonspesifik (Makrofag) & spesifik (Antibodi Y) bersinergi melawan Virus Overlord!',
      bioKnowledge: {
        title: 'Sinergi Pertahanan Nonspesifik & Spesifik',
        fact: 'Sistem pertahanan tubuh melibatkan pertahanan nonspesifik (sel fagosit, inflamasi) dan pertahanan spesifik (antibodi, limfosit) yang bekerja saling melengkapi.',
        relation: 'Hubungan Gameplay: Seluruh elemen pertahanan—leukosit WBC-01, fagosit, dan antibodi—bersatu mengalahkan Virus Overlord!',
        svg: `<svg width="100" height="100" viewBox="0 0 120 120"><circle cx="60" cy="60" r="46" fill="none" stroke="#53F0E5" stroke-width="4" stroke-dasharray="8 4"/><circle cx="60" cy="62" r="28" fill="#E0F2FE" stroke="#27B8FF" stroke-width="4"/><path d="M84 30L94 42L104 30M94 42V58" stroke="#FFD166" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`
      }
    },
    ...EXTRA_LEVELS
  ];

  /* --------------------------------------------------------------------------
     INFO SISTEM KEKEBALAN TUBUH REAL-TIME SAAT GAME BERJALAN
     -------------------------------------------------------------------------- */
  const IMMUNE_FACTS = [
    { tag: 'FAKTA LEUKOSIT', icon: '⚪', text: 'Sel darah putih (leukosit) diproduksi di sumsum tulang dan berpatroli di seluruh tubuh.' },
    { tag: 'FAGOSITOSIS', icon: '🫧', text: 'Makrofag dan neutrofil menelan serta mencerna mikroba asing menggunakan enzim lisosom.' },
    { tag: 'ANTIBODI (Ig)', icon: '🔱', text: 'Antibodi berbentuk huruf Y dihasilkan sel limfosit B untuk mengikat antigen spesifik.' },
    { tag: 'IMUNITAS AKTIF', icon: '💉', text: 'Vaksin melatih sel memori imun mengenali patogen lebih cepat tanpa membuat tubuh sakit.' },
    { tag: 'RESPON INFLAMASI', icon: '🔥', text: 'Peradangan meningkatkan aliran darah ke area infeksi agar lebih banyak leukosit tiba.' },
    { tag: 'LIMFOSIT T', icon: '🛡️', text: 'Sel Limfosit T sitotoksik mengenali dan menghancurkan sel tubuh yang sudah terinfeksi virus.' },
    { tag: 'BARIER FISIK', icon: '🧬', text: 'Kulit dan selaput lendir (mukus) merupakan garis pertahanan pertama mencegah masuknya patogen.' },
    { tag: 'DEMAM ALAMI', icon: '🌡️', text: 'Peningkatan suhu tubuh (demam) membantu menghambat perkembangbiakan bakteri dan virus.' },
    { tag: 'SEL MEMORI', icon: '🧠', text: 'Sel B dan T memori mengingat patogen lama agar respon kekebalan kedua jauh lebih cepat!' }
  ];

  let liveInfoTimer = 0;
  let liveInfoIndex = 0;

  function pushLiveImmuneInfo(tag, text, icon = '💡', flash = false) {
    const box = document.getElementById('live-immune-info');
    const tagEl = document.getElementById('live-info-tag');
    const iconEl = document.getElementById('live-info-icon');
    const textEl = document.getElementById('trivia-text');
    if (!box || !tagEl || !iconEl || !textEl) return;

    tagEl.textContent = tag;
    iconEl.textContent = icon;
    textEl.textContent = text;

    if (flash) {
      box.classList.remove('flash');
      void box.offsetWidth;
      box.classList.add('flash');
      setTimeout(() => box.classList.remove('flash'), 1200);
    }
    liveInfoTimer = 0;
  }

  /* --------------------------------------------------------------------------
     WEB AUDIO API PROCEDURAL SOUND ENGINE
     -------------------------------------------------------------------------- */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      const saved = storage.getItem(STORAGE_KEYS.SOUND_ENABLED);
      this.enabled = saved === null ? true : saved === 'true';
    }
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }
    toggle() {
      this.enabled = !this.enabled;
      storage.setItem(STORAGE_KEYS.SOUND_ENABLED, String(this.enabled));
      if (this.enabled) {
        this.unlock();
        this.playTone(540, 0.08, 'sine', 0.12);
      }
      return this.enabled;
    }
    playTone(freq, duration, type = 'sine', volume = 0.13, endFreq = null, delay = 0) {
      if (!this.enabled) return;
      this.unlock();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    shoot(weaponType) {
      if (weaponType === 'SPREAD') this.playTone(760, 0.08, 'triangle', 0.1, 300);
      else if (weaponType === 'DOUBLE') this.playTone(680, 0.075, 'sine', 0.1, 280);
      else this.playTone(620, 0.07, 'sine', 0.09, 240);
    }
    enemyHit() { this.playTone(220, 0.055, 'square', 0.06, 130); }
    enemyDestroyed() {
      this.playTone(310, 0.13, 'sawtooth', 0.1, 75);
      this.playTone(460, 0.09, 'triangle', 0.07, 140, 0.02);
    }
    phagocytosis() {
      this.playTone(340, 0.11, 'sine', 0.1, 560);
      this.playTone(560, 0.13, 'sine', 0.08, 780, 0.08);
    }
    powerup() {
      this.playTone(523.25, 0.08, 'triangle', 0.13, null, 0);
      this.playTone(659.25, 0.08, 'triangle', 0.13, null, 0.06);
      this.playTone(783.99, 0.12, 'triangle', 0.14, null, 0.12);
    }
    playerDamaged() {
      this.playTone(190, 0.22, 'sawtooth', 0.15, 65);
      this.playTone(140, 0.2, 'square', 0.11, 55, 0.05);
    }
    bossArrival() {
      this.playTone(130, 0.34, 'sawtooth', 0.14, 95, 0);
      this.playTone(120, 0.42, 'sawtooth', 0.15, 75, 0.35);
    }
    levelComplete() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => this.playTone(n, 0.15, 'triangle', 0.14, null, i * 0.1));
    }
    victory() {
      [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((n, i) => this.playTone(n, 0.17, 'triangle', 0.15, null, i * 0.11));
    }
  }
  const sound = new SoundEngine();

  /* --------------------------------------------------------------------------
     DOM & INPUT (KEYBOARD + VIRTUAL JOYSTICK)
     -------------------------------------------------------------------------- */
  const canvas = document.getElementById('gameCanvas');

  const screens = {
    MENU: document.getElementById('screen-menu'),
    LEVELS: document.getElementById('screen-levels'),
    UPGRADE: document.getElementById('screen-upgrade'),
    HOWTO: document.getElementById('screen-howto'),
    SCIENCE: document.getElementById('screen-science'),
    ACHIEVEMENTS: document.getElementById('screen-achievements'),
    SETTINGS: document.getElementById('screen-settings'),
    PAUSED: document.getElementById('screen-pause'),
    LEVEL_COMPLETE: document.getElementById('screen-level-complete'),
    GAME_OVER: document.getElementById('screen-gameover'),
    VICTORY: document.getElementById('screen-victory')
  };

  const hudLayer = document.getElementById('hud-layer');
  const touchControls = document.getElementById('touch-controls');

  const input = {
    keys: {},
    joyX: 0,
    joyY: 0,
    joyPointerId: null,
    touchShooting: false,
    shootPointerId: null,
    canvasDragId: null,
    canvasDragX: 0,
    canvasDragY: 0
  };

  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (e.repeat && ['Enter', 'KeyP', 'Escape', 'KeyC'].includes(code)) return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) e.preventDefault();
    sound.unlock();
    input.keys[code] = true;

    if (code === 'KeyP' || code === 'Escape') {
      if (isAnyModalOpen()) closeAllModals();
      else if (game.state === GAME_STATES.PLAYING) setGameState(GAME_STATES.PAUSED);
      else if (game.state === GAME_STATES.PAUSED) setGameState(GAME_STATES.PLAYING);
    } else if (/^(Digit|Numpad)[1-4]$|^Key[ABD]$/.test(code) && game.state === GAME_STATES.LEVEL_COMPLETE) {
      answerQuiz(/^Key/.test(code) ? 'ABCD'.indexOf(code[3]) : Number(code.slice(-1)) - 1);
    } else if (code === 'KeyC') {
      if (game.state === GAME_STATES.LEVEL_COMPLETE) answerQuiz(2);
      if (game.state === GAME_STATES.PLAYING) toggleCamera();
    } else if (code === 'Enter') {
      // Bila sebuah tombol sedang fokus, biarkan klik bawaannya saja (mencegah aksi ganda)
      if (e.target instanceof Element && e.target.closest('button')) return;
      if (game.state === GAME_STATES.MENU && !isAnyModalOpen()) startGame(game.unlockedLevel, false);
      else if (game.state === GAME_STATES.LEVEL_COMPLETE) {
        // Materi & kuis tidak boleh terlewati oleh Enter
        if (lcStage === 'summary') showBioKnowledge();
        else if (lcStage === 'knowledge') startQuiz();
        else nextQuizStep();
      }
      else if (game.state === GAME_STATES.GAME_OVER) {
        game.score = game.levelScoreStart;
        player.lives = 3;
        startGame(game.levelIndex + 1, true);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    input.keys[e.code] = false;
  });

  // Pindah tab / jendela: lepas semua tombol dan jeda otomatis
  function autoPause() {
    input.keys = {};
    if (game.state === GAME_STATES.PLAYING) setGameState(GAME_STATES.PAUSED);
  }
  window.addEventListener('blur', autoPause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) autoPause(); });

  const joystickZone = document.getElementById('joystick-zone');
  const joystickKnob = document.getElementById('joystick-knob');

  function getJoyRadius() {
    return Math.max(28, (joystickZone.clientWidth || 120) * 0.34);
  }

  function updateJoystickFromEvent(e) {
    const rect = joystickZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = getJoyRadius();
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    input.joyX = dx / maxR;
    input.joyY = dy / maxR;
  }

  function resetJoystick() {
    input.joyPointerId = null;
    input.joyX = 0;
    input.joyY = 0;
    joystickKnob.style.transform = 'translate(0px, 0px)';
  }

  joystickZone.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sound.unlock();
    if (input.joyPointerId === null) {
      input.joyPointerId = e.pointerId;
      joystickZone.setPointerCapture(e.pointerId);
      updateJoystickFromEvent(e);
    }
  });
  joystickZone.addEventListener('pointermove', (e) => {
    if (e.pointerId === input.joyPointerId) {
      e.preventDefault();
      updateJoystickFromEvent(e);
    }
  });
  joystickZone.addEventListener('pointerup', (e) => { if (e.pointerId === input.joyPointerId) resetJoystick(); });
  joystickZone.addEventListener('pointercancel', (e) => { if (e.pointerId === input.joyPointerId) resetJoystick(); });

  const shootBtn = document.getElementById('shoot-btn');
  shootBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sound.unlock();
    input.shootPointerId = e.pointerId;
    input.touchShooting = true;
    shootBtn.classList.add('pressed');
    shootBtn.setPointerCapture(e.pointerId);
  });
  function releaseShoot(e) {
    if (e.pointerId === input.shootPointerId) {
      input.shootPointerId = null;
      input.touchShooting = false;
      shootBtn.classList.remove('pressed');
    }
  }
  shootBtn.addEventListener('pointerup', releaseShoot);
  shootBtn.addEventListener('pointercancel', releaseShoot);

  // Geser langsung di area kanvas (nyaman untuk PID smartboard, Tablet, dan HP)
  canvas.addEventListener('pointerdown', (e) => {
    if (game.state !== GAME_STATES.PLAYING) return;
    if (e.pointerType === 'touch' || e.pointerType === 'pen') {
      e.preventDefault();
      sound.unlock();
      if (input.canvasDragId === null) {
        input.canvasDragId = e.pointerId;
        input.canvasDragX = e.clientX;
        input.canvasDragY = e.clientY;
        canvas.setPointerCapture(e.pointerId);
      }
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (game.state !== GAME_STATES.PLAYING || e.pointerId !== input.canvasDragId) return;
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const { dx, dy } = view3d.dragDelta(
      input.canvasDragX - rect.left, input.canvasDragY - rect.top, e.clientX - rect.left, e.clientY - rect.top
    );
    input.canvasDragX = e.clientX;
    input.canvasDragY = e.clientY;
    movePlayer(dx, dy);
  });
  function endCanvasDrag(e) {
    if (e.pointerId === input.canvasDragId) input.canvasDragId = null;
  }
  canvas.addEventListener('pointerup', endCanvasDrag);
  canvas.addEventListener('pointercancel', endCanvasDrag);

  function resizeCanvas() {
    view3d.resize();
    syncTouchAndHudLayout();
  }
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 120));

  /* --------------------------------------------------------------------------
     GAME STATE, UPGRADES, & OBJECT POOLING
     -------------------------------------------------------------------------- */
  const MAX_PROJECTILES = 180;
  const MAX_PARTICLES = 220;

  const projectilePool = Array.from({ length: MAX_PROJECTILES }, () => ({
    active: false, owner: 'PLAYER', x: 0, y: 0, vx: 0, vy: 0, radius: 6, damage: 25, color: '#53F0E5', style: 'BASIC'
  }));

  const particlePool = Array.from({ length: MAX_PARTICLES }, () => ({
    active: false, x: 0, y: 0, h: 0, vx: 0, vy: 0, vh: 0, size: 5, color: '#FFD166', alpha: 1, life: 0, maxLife: 0.5
  }));

  function spawnProjectile(owner, x, y, vx, vy, radius, damage, color, style = 'BASIC') {
    for (let i = 0; i < MAX_PROJECTILES; i++) {
      const p = projectilePool[i];
      if (!p.active) {
        p.active = true; p.owner = owner; p.x = x; p.y = y; p.vx = vx; p.vy = vy;
        p.radius = radius; p.damage = damage; p.color = color; p.style = style;
        return p;
      }
    }
    return null;
  }

  function spawnParticles(x, y, color, count = 12, speed = 180) {
    let spawned = 0;
    for (let i = 0; i < MAX_PARTICLES && spawned < count; i++) {
      const pt = particlePool[i];
      if (!pt.active) {
        const angle = Math.random() * Math.PI * 2;
        const spd = (0.3 + Math.random() * 0.7) * speed;
        pt.active = true; pt.x = x; pt.y = y;
        pt.vx = Math.cos(angle) * spd; pt.vy = Math.sin(angle) * spd;
        pt.h = 0; pt.vh = (Math.random() - 0.3) * speed;
        pt.size = 3 + Math.random() * 5; pt.color = color; pt.alpha = 1;
        pt.life = 0; pt.maxLife = 0.28 + Math.random() * 0.3;
        spawned++;
      }
    }
  }

  function loadJSON(key, fallback) {
    try {
      const raw = storage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  const game = {
    state: GAME_STATES.MENU,
    score: 0,
    highScore: parseInt(storage.getItem(STORAGE_KEYS.HIGH_SCORE) || '0', 10),
    unlockedLevel: parseInt(storage.getItem(STORAGE_KEYS.UNLOCKED_LEVEL) || '1', 10),
    starsByLevel: loadJSON(STORAGE_KEYS.STARS, {}),
    coins: parseInt(storage.getItem(STORAGE_KEYS.COINS) || '100', 10),
    gems: parseInt(storage.getItem(STORAGE_KEYS.GEMS) || '5', 10),
    upgrades: { ...DEFAULT_UPGRADES, ...loadJSON(STORAGE_KEYS.UPGRADES, {}) },
    difficulty: DIFFICULTIES[storage.getItem(STORAGE_KEYS.DIFFICULTY)] ? storage.getItem(STORAGE_KEYS.DIFFICULTY) : 'NORMAL',
    ownedHeroes: ['WBC', ...loadJSON(STORAGE_KEYS.HEROES_OWNED, []).filter((id) => id !== 'WBC')],
    heroId: storage.getItem(STORAGE_KEYS.HERO) || 'WBC',
    bonusByLevel: loadJSON(STORAGE_KEYS.BONUS, {}),
    mission: { type: 'WAVES', target: 0, progress: 0, bonus: [] },
    infection: 0,
    run: { livesLost: 0, powerups: 0, maxCombo: 1, escaped: 0, maxInfection: 0, time: 0 },
    levelIndex: 0,
    levelScoreStart: 0,
    levelCoinsEarned: 0,
    levelKills: 0,
    totalKills: 0,
    lifetimeKills: parseInt(storage.getItem(STORAGE_KEYS.LIFETIME_KILLS) || '0', 10),
    totalTime: 0,
    levelTime: 0,
    combo: 1,
    comboTimer: 0,
    wave: 1,
    waveProgress: 0,
    waveTarget: 12,
    spawnTimer: 0,
    bossSpawned: false,
    bossDefeatedPending: false,
    bossClearTimer: 0,
    boss: null,
    screenShake: 0,
    freezeTimer: 0,
    seenHints: {},
    lightningArcs: [],
    floatingTexts: [],
    enemies: [],
    powerups: [],
    phagocytes: [],
    antibodies: [],
    touchPref: storage.getItem(STORAGE_KEYS.TOUCH_PREF) || 'AUTO',
    touchDetected: ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches),
    autoFire: false,
    cameraMode: storage.getItem(STORAGE_KEYS.CAMERA) === 'SAMPING' ? 'SAMPING' : 'KEJAR',
    quality: storage.getItem(STORAGE_KEYS.QUALITY) || 'AUTO'
  };

  // Siswa yang sudah menamatkan versi 5 level langsung bisa membuka Level 6
  if ((game.starsByLevel[5] || 0) > 0 && game.unlockedLevel < 6) game.unlockedLevel = 6;
  if (!game.ownedHeroes.includes(game.heroId)) game.heroId = 'WBC';

  const currentHero = () => HEROES.find((h) => h.id === game.heroId) || HEROES[0];
  const diff = () => DIFFICULTIES[game.difficulty];
  const BASE_SPEED = 380;

  const player = {
    x: 170, y: LOGIC_H / 2, vx: 0, vy: 0, radius: 30, speed: 380,
    hp: 100, maxHp: 100, lives: 3, fireCooldown: 0, invulnTimer: 0,
    hitAnimTimer: 0, shootAnimTimer: 0, weapon: 'BASIC', weaponTimer: 0,
    shieldTimer: 0, rapidTimer: 0, turboTimer: 0, animPhase: 0
  };

  let view3d;
  try {
    view3d = createRenderer3D(canvas, document.getElementById('overlayCanvas'), {
      projectilePool, particlePool,
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
    });
  } catch (err) {
    // Perangkat tanpa WebGL2: alihkan ke versi 2D klasik (progres simpanan sama)
    console.error('WebGL tidak tersedia, membuka versi 2D.', err);
    window.location.replace('/assets/aistudio/bio_blaster_the_immune_defense_5f0b642a.html');
    return;
  }
  view3d.setCameraMode(game.cameraMode);
  view3d.setQuality(game.quality, game.touchDetected);

  function toggleCamera() {
    game.cameraMode = game.cameraMode === 'KEJAR' ? 'SAMPING' : 'KEJAR';
    storage.setItem(STORAGE_KEYS.CAMERA, game.cameraMode);
    view3d.setCameraMode(game.cameraMode);
    syncViewButtons();
  }

  function syncViewButtons() {
    document.getElementById('btn-settings-camera').textContent = `🎥 KAMERA: ${game.cameraMode}`;
    document.getElementById('btn-settings-quality').textContent = `✨ GRAFIS 3D: ${game.quality}`;
  }

  /** Gerakkan WBC-01 di arena. Pada kamera kejar, batasi maju agar patogen tetap terlihat di depan. */
  function movePlayer(dx, dy) {
    const maxX = game.cameraMode === 'KEJAR' ? 760 : LOGIC_W - player.radius - 18;
    player.x = Math.max(player.radius + 18, Math.min(Math.max(maxX, player.x), player.x + dx));
    player.y = Math.max(ARENA_TOP + player.radius + 8, Math.min(ARENA_BOTTOM - player.radius - 8, player.y + dy));
  }

  function saveCurrencies() {
    storage.setItem(STORAGE_KEYS.COINS, String(game.coins));
    storage.setItem(STORAGE_KEYS.GEMS, String(game.gems));
    storage.setItem(STORAGE_KEYS.UPGRADES, JSON.stringify(game.upgrades));
  }


  /* --------------------------------------------------------------------------
     UI SYNC & SCREEN TRANSITIONS
     -------------------------------------------------------------------------- */
  function hideAllScreens() {
    Object.values(screens).forEach((el) => el.classList.remove('active'));
  }

  function closeAllModals() {
    screens.LEVELS.classList.remove('active');
    screens.UPGRADE.classList.remove('active');
    screens.HOWTO.classList.remove('active');
    screens.SCIENCE.classList.remove('active');
    screens.ACHIEVEMENTS.classList.remove('active');
    screens.SETTINGS.classList.remove('active');
  }

  function isAnyModalOpen() {
    return ['LEVELS', 'UPGRADE', 'HOWTO', 'SCIENCE', 'ACHIEVEMENTS', 'SETTINGS'].some((k) => screens[k].classList.contains('active'));
  }

  function syncMenuMeta() {
    const hsTxt = game.highScore.toLocaleString('id-ID');
    const coinTxt = game.coins.toLocaleString('id-ID');
    const gemTxt = game.gems.toLocaleString('id-ID');
    const coinsEl = document.getElementById('menu-coins');
    const gemsEl = document.getElementById('menu-gems');
    if (coinsEl) coinsEl.textContent = coinTxt;
    if (gemsEl) gemsEl.textContent = gemTxt;

    const coinsPort = document.getElementById('menu-coins-portrait');
    const gemsPort = document.getElementById('menu-gems-portrait');
    const hsPort = document.getElementById('menu-highscore-portrait');
    if (coinsPort) coinsPort.textContent = coinTxt;
    if (gemsPort) gemsPort.textContent = gemTxt;
    if (hsPort) hsPort.textContent = hsTxt;

    buildPetaLevel();
  }

  function syncSoundButtons() {
    const icon = sound.enabled ? '🔊' : '🔇';
    const mutedBadge = document.getElementById('menu-sound-muted-badge');
    if (mutedBadge) mutedBadge.classList.toggle('muted', !sound.enabled);
    const portSound = document.getElementById('btn-menu-sound-portrait');
    if (portSound) portSound.textContent = icon;
    document.getElementById('btn-pause-sound').innerHTML = `${icon} SUARA: ${sound.enabled ? 'ON' : 'OFF'}`;
    document.getElementById('btn-settings-sound').innerHTML = `${icon} EFEK SUARA: ${sound.enabled ? 'ON' : 'OFF'}`;
    document.getElementById('hud-sound-btn').textContent = icon;
  }

  function isTouchUIVisible() {
    if (game.touchPref === 'ON') return true;
    if (game.touchPref === 'OFF') return false;
    return game.touchDetected;
  }

  function syncTouchAndHudLayout() {
    const showTouch = isTouchUIVisible();
    const isPortraitOrNarrow = window.innerHeight >= window.innerWidth || window.innerWidth < 580;

    if (game.state === GAME_STATES.PLAYING && showTouch) {
      touchControls.classList.add('active');
    } else {
      touchControls.classList.remove('active');
    }

    // Portrait / layar sempit: taruh Info Imun di atas Joystick/Tembak.
    // Landscape (HP, Tablet, PID): taruh Info Imun rapi di tengah bawah di antara kontrol kiri & kanan.
    if (showTouch && isPortraitOrNarrow) {
      hudLayer.classList.add('above-controls');
      hudLayer.classList.remove('touch-landscape');
    } else if (showTouch) {
      hudLayer.classList.remove('above-controls');
      hudLayer.classList.add('touch-landscape');
    } else {
      hudLayer.classList.remove('above-controls');
      hudLayer.classList.remove('touch-landscape');
    }

    const touchBtn = document.getElementById('btn-settings-touch');
    if (touchBtn) {
      touchBtn.textContent = `📱 KONTROL SENTUH (HP/TAB/PID): ${game.touchPref}`;
    }
    const autoBtn = document.getElementById('autofire-btn');
    const autoLbl = document.getElementById('autofire-label');
    if (autoBtn && autoLbl) {
      autoBtn.classList.toggle('on', game.autoFire);
      autoLbl.textContent = game.autoFire ? 'AUTO ON' : 'AUTO OFF';
    }
  }

  // Deteksi otomatis sentuhan atau stylus pada PID / Tablet / HP saat pertama disentuh
  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' || e.pointerType === 'pen') {
      if (!game.touchDetected) {
        game.touchDetected = true;
        syncTouchAndHudLayout();
      }
    }
  }, { passive: true });

  function setGameState(newState) {
    game.state = newState;
    hideAllScreens();
    resetJoystick();
    input.touchShooting = false;
    input.shootPointerId = null;
    input.canvasDragId = null;
    shootBtn.classList.remove('pressed');

    if (newState === GAME_STATES.MENU) {
      hudLayer.classList.remove('active');
      syncMenuMeta();
      screens.MENU.classList.add('active');
    } else if (newState === GAME_STATES.PLAYING) {
      hudLayer.classList.add('active');
    } else if (newState === GAME_STATES.PAUSED) {
      hudLayer.classList.add('active');
      screens.PAUSED.classList.add('active');
      const lvl = LEVELS_DATA[game.levelIndex];
      document.getElementById('pause-missions').innerHTML = missionListHTML(lvl, game.mission);
      document.getElementById('pause-info').textContent = `Level ${lvl.id} • ${currentHero().name} • Kesulitan ${diff().label}`;
    } else if (newState === GAME_STATES.LEVEL_COMPLETE) {
      hudLayer.classList.remove('active');
      populateLevelCompleteScreen();
      screens.LEVEL_COMPLETE.classList.add('active');
    } else if (newState === GAME_STATES.GAME_OVER) {
      hudLayer.classList.remove('active');
      document.getElementById('go-score').textContent = game.score.toLocaleString('id-ID');
      document.getElementById('go-highscore').textContent = game.highScore.toLocaleString('id-ID');
      screens.GAME_OVER.classList.add('active');
    } else if (newState === GAME_STATES.VICTORY) {
      hudLayer.classList.remove('active');
      document.getElementById('vic-score').textContent = game.score.toLocaleString('id-ID');
      document.getElementById('vic-kills').textContent = game.totalKills;
      document.getElementById('vic-time').textContent = formatTime(game.totalTime);
      screens.VICTORY.classList.add('active');
    }
    syncTouchAndHudLayout();
  }

  function addScore(points, popupX = null, popupY = null, color = '#FFD166') {
    const gained = Math.round(points * game.combo);
    game.score += gained;
    if (game.score > game.highScore) {
      game.highScore = game.score;
      storage.setItem(STORAGE_KEYS.HIGH_SCORE, String(game.highScore));
    }
    if (popupX !== null && popupY !== null) {
      game.floatingTexts.push({ x: popupX, y: popupY, text: `+${gained}`, color, life: 0, maxLife: 0.75 });
    }
  }

  function incrementCombo() {
    game.combo = Math.min(5, +(game.combo + 0.5).toFixed(1));
    game.run.maxCombo = Math.max(game.run.maxCombo, game.combo);
    game.comboTimer = 3.5;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  /* --------------------------------------------------------------------------
     SETUP LEVEL & GAMEPLAY RESET
     -------------------------------------------------------------------------- */
  function clearPools() {
    for (let i = 0; i < MAX_PROJECTILES; i++) projectilePool[i].active = false;
    for (let i = 0; i < MAX_PARTICLES; i++) particlePool[i].active = false;
    game.enemies = [];
    game.powerups = [];
    game.phagocytes = [];
    game.antibodies = [];
    game.floatingTexts = [];
    game.lightningArcs = [];
  }

  function startGame(levelNumber = 1, keepRunStats = false) {
    sound.unlock();
    if (!keepRunStats) {
      game.score = 0;
      game.totalKills = 0;
      game.totalTime = 0;
      player.lives = 3;
      player.weapon = 'BASIC';
      player.weaponTimer = 0;
      player.shieldTimer = 0;
      player.rapidTimer = 0;
      player.turboTimer = 0;
    }

    game.levelIndex = Math.max(0, Math.min(LEVELS_DATA.length - 1, levelNumber - 1));
    const lvl = LEVELS_DATA[game.levelIndex];

    game.levelScoreStart = game.score;
    game.levelCoinsEarned = 0;
    game.levelKills = 0;
    game.levelTime = 0;
    game.combo = 1;
    game.comboTimer = 0;
    game.wave = 1;
    game.waveProgress = 0;
    game.waveTarget = 8 + Math.min(5, lvl.id) * 3;
    game.mission = { ...MISSIONS[lvl.id], progress: 0 };
    game.infection = 0;
    game.run = { livesLost: 0, powerups: 0, maxCombo: 1, escaped: 0, maxInfection: 0, time: 0 };
    game.spawnTimer = 0.6;
    game.bossSpawned = false;
    game.bossDefeatedPending = false;
    game.bossClearTimer = 0;
    game.boss = null;
    game.screenShake = 0;
    game.freezeTimer = 0;
    game.seenHints = {};

    const hero = currentHero();
    player.maxHp = Math.round(upgradeValue(game.upgrades, 'hp') * hero.hp);
    player.speed = BASE_SPEED * hero.speed;
    view3d.setHero(hero, game.upgrades);
    player.x = 170;
    player.y = LOGIC_H / 2;
    player.hp = player.maxHp;
    player.invulnTimer = 1.2;
    player.hitAnimTimer = 0;
    player.fireCooldown = 0;

    const startShield = upgradeValue(game.upgrades, 'shield') + (lvl.id === 4 ? 8 : 0);
    player.shieldTimer = Math.max(player.shieldTimer, startShield);

    clearPools();
    document.getElementById('boss-hud').classList.remove('active');
    view3d.startLevel();
    setGameState(GAME_STATES.PLAYING);
    pushLiveImmuneInfo(`ZONA ${lvl.id}: ${lvl.zoneTitle.toUpperCase()}`, lvl.startTip, lvl.icon, true);
    game.floatingTexts.push({ x: LOGIC_W / 2, y: LOGIC_H / 2 - 60, text: `MISI: ${missionTitle(game.mission, lvl.waves)}`, color: '#FDE047', life: 0, maxLife: 2.6 });
  }

  /** Daftar misi untuk layar jeda dan hasil. done = null berarti level masih berjalan. */
  function missionListHTML(lvl, m, done = null) {
    const row = (ok, text, tag) => `<li class="${ok ? 'done' : ''}"><span>${done ? (ok ? '✅' : '⬜') : '🎯'}</span><span>${text}</span><em>${tag}</em></li>`;
    return row(true, missionTitle(m, lvl.waves), 'Utama')
      + m.bonus.map((b, i) => row(done && done[i], bonusTitle(b), 'Bonus')).join('');
  }

  function populateLevelCompleteScreen() {
    const lvl = LEVELS_DATA[game.levelIndex];
    const hpRatio = player.hp / player.maxHp;
    const starCount = hpRatio >= 0.72 ? 3 : hpRatio >= 0.38 ? 2 : 1;
    const starsStr = '⭐'.repeat(starCount) + '☆'.repeat(3 - starCount);

    const healthBonus = Math.round(player.hp * 5);
    game.run.time = game.levelTime;
    const done = game.mission.bonus.map((b) => bonusDone(b, game.run));
    const prevBonus = game.bonusByLevel[lvl.id] || [];
    const newBonus = done.filter((d, i) => d && !prevBonus[i]).length;
    game.bonusByLevel[lvl.id] = done.map((d, i) => d || !!prevBonus[i]);
    storage.setItem(STORAGE_KEYS.BONUS, JSON.stringify(game.bonusByLevel));
    const doneCount = done.filter(Boolean).length;
    const bonusCoins = Math.round((120 + lvl.id * 45 + starCount * 30 + doneCount * 75) * diff().reward);
    const bonusGems = (starCount === 3 ? 5 : 2) + newBonus * 2; // gem misi bonus hanya sekali per level
    document.getElementById('lc-missions').innerHTML = missionListHTML(lvl, game.mission, done);

    game.score += healthBonus;
    game.coins += bonusCoins;
    game.gems += bonusGems;
    if (game.score > game.highScore) {
      game.highScore = game.score;
      storage.setItem(STORAGE_KEYS.HIGH_SCORE, String(game.highScore));
    }

    const prevStars = game.starsByLevel[lvl.id] || 0;
    if (starCount > prevStars) {
      game.starsByLevel[lvl.id] = starCount;
      storage.setItem(STORAGE_KEYS.STARS, JSON.stringify(game.starsByLevel));
    }

    const nextLvlNum = Math.min(LEVELS_DATA.length, lvl.id + 1);
    if (nextLvlNum > game.unlockedLevel) {
      game.unlockedLevel = nextLvlNum;
      storage.setItem(STORAGE_KEYS.UNLOCKED_LEVEL, String(game.unlockedLevel));
    }
    saveCurrencies();

    showLcStage('summary');

    document.getElementById('lc-stars').textContent = starsStr;
    document.getElementById('lc-score').textContent = game.score.toLocaleString('id-ID');
    document.getElementById('lc-coins').textContent = `+${bonusCoins + game.levelCoinsEarned}`;
    document.getElementById('lc-gems').textContent = `+${bonusGems}`;
    document.getElementById('lc-kills').textContent = `${game.levelKills}`;

    document.getElementById('bio-badge').textContent = `(Level ${lvl.id})`;
    document.getElementById('bio-title').textContent = lvl.bioKnowledge.title;
    document.getElementById('bio-fact').textContent = lvl.bioKnowledge.fact;
    document.getElementById('bio-relation').innerHTML = `<b>${lvl.bioKnowledge.relation.split(':')[0]}:</b>${lvl.bioKnowledge.relation.split(':').slice(1).join(':')}`;
    document.getElementById('bio-illustration').innerHTML = lvl.bioKnowledge.svg;

  }

  /* --------------------------------------------------------------------------
     KUIS SINGKAT: ringkasan -> materi -> kuis -> level berikutnya
     -------------------------------------------------------------------------- */
  const QUIZ_COINS = 40; // hadiah per jawaban benar (+1 DNA Gem)
  const quiz = { items: [], index: 0, correct: 0, answered: false };
  let lcStage = 'summary';

  function showLcStage(stage) {
    lcStage = stage;
    ['summary', 'knowledge', 'quiz'].forEach((s) => {
      document.getElementById(`lc-stage-${s}`).style.display = s === stage ? 'block' : 'none';
    });
  }

  function startQuiz() {
    quiz.items = pickQuestions(LEVELS_DATA[game.levelIndex].id);
    quiz.index = 0;
    quiz.correct = 0;
    showLcStage('quiz');
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const item = quiz.items[quiz.index];
    quiz.answered = false;
    document.getElementById('quiz-progress').textContent = `${quiz.index + 1} / ${quiz.items.length}`;
    document.getElementById('quiz-question').textContent = item.q;
    document.getElementById('quiz-feedback').textContent = '';
    const wrap = document.getElementById('quiz-options');
    wrap.innerHTML = '';
    item.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option';
      const letter = document.createElement('b');
      letter.textContent = 'ABCD'[i];
      const label = document.createElement('span');
      label.textContent = opt.text;
      btn.append(letter, label);
      btn.addEventListener('click', () => answerQuiz(i));
      wrap.appendChild(btn);
    });
    const next = document.getElementById('btn-quiz-next');
    next.disabled = true;
    next.textContent = 'Pilih jawaban dulu';
  }

  function answerQuiz(i) {
    const item = quiz.items[quiz.index];
    if (lcStage !== 'quiz' || quiz.answered || !item.options[i]) return;
    quiz.answered = true;
    const right = item.options[i].correct;
    [...document.getElementById('quiz-options').children].forEach((btn, k) => {
      btn.disabled = true;
      if (item.options[k].correct) btn.classList.add('correct');
      else if (k === i) btn.classList.add('wrong');
    });
    if (right) {
      quiz.correct++;
      game.coins += QUIZ_COINS;
      game.gems += 1;
      saveCurrencies();
      sound.powerup();
    } else sound.enemyHit();

    const last = quiz.index === quiz.items.length - 1;
    const verdict = right ? `✅ Benar! +${QUIZ_COINS} 🪙 +1 💎` : '❌ Belum tepat.';
    const total = last ? ` (Hasil kuis: ${quiz.correct} dari ${quiz.items.length} benar)` : '';
    document.getElementById('quiz-feedback').textContent = `${verdict} ${item.why}${total}`;
    const next = document.getElementById('btn-quiz-next');
    next.disabled = false;
    next.textContent = !last ? 'Soal Berikutnya »' : game.levelIndex < LEVELS_DATA.length - 1 ? 'Level Berikutnya »' : '🏆 VICTORY!';
  }

  function nextQuizStep() {
    if (!quiz.answered) return;
    if (quiz.index < quiz.items.length - 1) {
      quiz.index++;
      renderQuizQuestion();
    } else advanceAfterLevelComplete();
  }

  function advanceAfterLevelComplete() {
    if (game.levelIndex < LEVELS_DATA.length - 1) {
      startGame(game.levelIndex + 2, true);
    } else {
      sound.victory();
      setGameState(GAME_STATES.VICTORY);
    }
  }

  /* --------------------------------------------------------------------------
     ENEMY, BOSS, POWER-UP & MEKANISME IMUN
     -------------------------------------------------------------------------- */
  function spawnEnemy(forcedType = null, customX = null, customY = null) {
    const lvl = LEVELS_DATA[game.levelIndex];
    const pool = lvl.enemyPool;
    const type = forcedType || pool[Math.floor(Math.random() * pool.length)];

    const late = Math.max(0, lvl.id - 5);
    const speedMult = (1 + (Math.min(5, lvl.id) - 1) * 0.1 + late * 0.04) * diff().speed;
    const hpMult = (1 + late * 0.08) * diff().hp;
    let x = customX !== null ? customX : FAR_X;
    let y = customY !== null ? customY : ARENA_TOP + 45 + Math.random() * (ARENA_BOTTOM - ARENA_TOP - 90);

    let vyBias = 0;
    if (lvl.id >= 2 && type === 'VIRUS' && customX === null && Math.random() < 0.32) {
      x = LOGIC_W * (0.68 + Math.random() * 0.28);
      const fromTop = Math.random() < 0.5;
      y = fromTop ? ARENA_TOP + 20 : ARENA_BOTTOM - 20;
      vyBias = fromTop ? 95 : -95;
    }

    const configs = {
      VIRUS: { hp: 30, maxHp: 30, speed: 225 * speedMult, radius: 22, damage: 16, score: 100, coin: 8, color: '#F05252' },
      BACTERIA: { hp: 55, maxHp: 55, speed: 170 * speedMult, radius: 25, damage: 20, score: 150, coin: 12, color: '#34D399' },
      PARASITE: { hp: 85, maxHp: 85, speed: 145 * speedMult, radius: 28, damage: 24, score: 200, coin: 18, color: '#9B72CF' },
      MUTANT_VIRUS: { hp: 135, maxHp: 135, speed: 125 * speedMult, radius: 34, damage: 28, score: 500, coin: 35, color: '#E11D48' }
    };

    const cfg = configs[type];
    game.enemies.push({
      type, x, y, baseY: y, vyBias, hp: Math.round(cfg.hp * hpMult), maxHp: Math.round(cfg.maxHp * hpMult), speed: cfg.speed,
      radius: cfg.radius, damage: cfg.damage, score: cfg.score, coin: cfg.coin, color: cfg.color,
      phase: Math.random() * Math.PI * 2, shootTimer: 1.5 + Math.random() * 1.4,
      hitFlash: 0, antibodyBound: false, entering: x > ENTRY_X
    });

    // Munculkan info edukasi kontekstual saat jenis patogen tertentu muncul pertama kali di level
    if (!game.seenHints[type]) {
      game.seenHints[type] = true;
      if (type === 'PARASITE') {
        pushLiveImmuneInfo('PATOGEN: PARASIT', 'Parasit mengambil nutrisi dari inangnya. Tubuh mengaktifkan eosinofil & IgE untuk melawannya!', '👾', true);
      } else if (type === 'MUTANT_VIRUS') {
        pushLiveImmuneInfo('MUTASI VIRUS', 'Virus dapat bermutasi mengubah antigen permukaannya sehingga antibodi perlu beradaptasi.', '⚠️', true);
      }
    }
  }

  function spawnBoss() {
    const lvl = LEVELS_DATA[game.levelIndex];
    game.bossSpawned = true;
    sound.bossArrival();
    const bossHp = Math.round(lvl.bossHp * diff().boss);
    game.screenShake = 0.45;

    game.boss = {
      type: lvl.bossType, name: lvl.bossName, x: FAR_X, targetX: LOGIC_W - 210,
      y: LOGIC_H / 2, radius: 76, hp: bossHp, maxHp: bossHp, triPhase: !!lvl.triPhase, pattern: lvl.bossPattern || 'FAN',
      entering: true, phase: 1, moveTimer: 0, attackTimer: 1.4, spiralAngle: 0, hitFlash: 0
    };

    const bossHud = document.getElementById('boss-hud');
    document.getElementById('boss-name-text').textContent = `BOSS: ${lvl.bossName}`;
    document.getElementById('boss-phase-text').textContent = 'FASE 1';
    document.getElementById('boss-hp-bar').style.width = '100%';
    bossHud.classList.add('active');

    pushLiveImmuneInfo('PERINGATAN INFEKSI BERAT!', `${lvl.bossName} muncul! Sistem imun meningkatkan produksi leukosit untuk menumpasnya.`, '🚨', true);
  }

  function maybeDropPowerup(x, y, force = false) {
    if (!force && Math.random() > 0.30) return;
    const weightedPool = [
      'ANTIBODY_Y', 'ANTIBODY_Y', 'ENERGY_CELL', 'ENERGY_CELL',
      'DOUBLE', 'DOUBLE', 'SHIELD', 'SHIELD', 'TURBO', 'TURBO',
      'HEAL', 'HEAL', 'ROCKET', 'ROCKET', 'CRYO', 'CRYO',
      'PLASMA_NOVA', 'EXTRA_LIFE'
    ];
    const type = weightedPool[Math.floor(Math.random() * weightedPool.length)];
    game.powerups.push({ type, x, y, vx: -95, radius: 24, bobPhase: Math.random() * Math.PI * 2 });
  }

  function applyPowerup(p) {
    sound.powerup();
    if (p.type === 'ANTIGEN') {
      addScore(80, p.x, p.y - 18, '#F0ABFC');
      spawnParticles(p.x, p.y, '#F0ABFC', 14, 170);
      advanceMission();
      return;
    }
    game.run.powerups++;
    if (game.mission.type === 'DEFEND' && p.type === 'HEAL') game.infection = Math.max(0, game.infection - 12);
    addScore(50, p.x, p.y - 18, '#53F0E5');
    spawnParticles(p.x, p.y, '#FFD166', 16, 185);

    let label = '+50';
    if (p.type === 'ANTIBODY_Y') {
      for (let k = 0; k < 6; k++) {
        const spreadY = ((k - 2.5) / 2.5) * 210;
        game.antibodies.push({ x: player.x + 20, y: player.y + (k - 2.5) * 18, vx: 360, vy: spreadY, radius: 20, rot: 0, homing: true });
      }
      label = 'ANTIBODY Y SWARM!';
      pushLiveImmuneInfo('ANTIBODI (IgG / IgM)', 'Antibodi berbentuk Y mengikat antigen patogen sehingga gerakannya terhenti dan mudah dihancurkan!', '🔱', true);
    } else if (p.type === 'ENERGY_CELL') {
      player.rapidTimer = 10;
      player.hp = Math.min(player.maxHp, player.hp + 15);
      label = 'ENERGY CELL +15 HP!';
    } else if (p.type === 'DOUBLE') {
      player.weapon = 'DOUBLE'; player.weaponTimer = 12; label = 'DUAL BLASTER!';
    } else if (p.type === 'SHIELD') {
      player.shieldTimer = 9; label = 'HEX-SHIELD AKTIF!';
      pushLiveImmuneInfo('PERISAI IMUN', 'Membran pelindung mencegah patogen menempel langsung ke sel tubuh yang sehat.', '🛡️', true);
    } else if (p.type === 'TURBO') {
      player.turboTimer = 10; player.rapidTimer = Math.max(player.rapidTimer, 10); label = 'TURBO OVERDRIVE!';
    } else if (p.type === 'HEAL') {
      player.hp = Math.min(player.maxHp, player.hp + 35);
      spawnParticles(player.x, player.y, '#34D399', 16, 160);
      label = 'MEDKIT +35 HP!';
    } else if (p.type === 'EXTRA_LIFE') {
      if (player.lives < 3) { player.lives += 1; label = 'EXTRA LIFE +1 ❤️!'; }
      else { player.hp = player.maxHp; addScore(250, player.x, player.y - 60, '#FFD166'); label = 'FULL HP +250!'; }
    } else if (p.type === 'ROCKET') {
      player.weapon = 'ROCKET'; player.weaponTimer = 12; label = 'BIO-ROCKET SPREAD!';
    } else if (p.type === 'CRYO') {
      game.freezeTimer = 4.5;
      spawnParticles(LOGIC_W * 0.55, LOGIC_H * 0.5, '#7DD3FC', 26, 260);
      label = 'CRYO-FREEZE (4.5s)!';
    } else if (p.type === 'PLASMA_NOVA') {
      game.screenShake = 0.4;
      let prevX = player.x + 25; let prevY = player.y;
      for (let j = game.enemies.length - 1; j >= 0; j--) {
        const e = game.enemies[j];
        if (e.entering) continue;
        game.lightningArcs.push({ x1: prevX, y1: prevY, x2: e.x, y2: e.y, life: 0.38 });
        prevX = e.x; prevY = e.y;
        e.hp -= 75; e.hitFlash = 0.2;
        spawnParticles(e.x, e.y, '#C084FC', 10, 170);
        if (e.hp <= 0) handleEnemyKilled(j);
      }
      if (game.boss) {
        const b = game.boss;
        game.lightningArcs.push({ x1: prevX, y1: prevY, x2: b.x, y2: b.y, life: 0.42 });
        b.hp -= 120; b.hitFlash = 0.18;
        updateBossState();
      }
      label = 'PLASMA NOVA STRIKE!';
    }

    game.floatingTexts.push({ x: player.x, y: player.y - 44, text: label, color: '#53F0E5', life: 0, maxLife: 1.1 });
  }

  function spawnPhagocyteHelper() {
    game.phagocytes.push({
      x: -50, y: ARENA_TOP + 80 + Math.random() * (ARENA_BOTTOM - ARENA_TOP - 160),
      vx: 145, radius: 42, engulfAnim: 0, digestedCount: 0
    });
    if (!game.seenHints.PHAGOCYTE) {
      game.seenHints.PHAGOCYTE = true;
      pushLiveImmuneInfo('FAGOSITOSIS AKTIF', 'Sel Makrofag menelan patogen dengan pseudopodia lalu mencernanya di dalam lisosom!', '🫧', true);
    }
  }

  function spawnAntibodyHelper() {
    game.antibodies.push({
      x: 60, y: ARENA_TOP + 50 + Math.random() * (ARENA_BOTTOM - ARENA_TOP - 100),
      vx: 270, vy: (Math.random() - 0.5) * 90, radius: 18, rot: 0
    });
  }

  function damagePlayer(amount) {
    if (game.bossDefeatedPending || player.invulnTimer > 0) return;
    if (player.shieldTimer > 0) {
      spawnParticles(player.x, player.y, '#53F0E5', 14, 190);
      sound.enemyHit();
      player.invulnTimer = 0.35;
      return;
    }

    const hurt = Math.max(1, Math.round(amount * diff().damage * upgradeValue(game.upgrades, 'armor')));
    player.hp = Math.max(0, player.hp - hurt);
    player.invulnTimer = 1.05;
    player.hitAnimTimer = 0.45;
    game.combo = 1;
    game.screenShake = 0.32;
    sound.playerDamaged();
    spawnParticles(player.x, player.y, '#F05252', 18, 220);

    if (player.hp <= 0) {
      player.lives -= 1;
      game.run.livesLost++;
      if (player.lives > 0) {
        player.hp = player.maxHp;
        player.invulnTimer = 2.0;
        player.shieldTimer = 3.0;
        game.floatingTexts.push({ x: player.x, y: player.y - 45, text: 'NYAWA CADANGAN AKTIF!', color: '#FFD166', life: 0, maxLife: 1.2 });
      } else {
        endGame('Nyawa habis. Coba tingkatkan armor atau pilih tokoh lain!');
      }
    }
  }

  /* --------------------------------------------------------------------------
     UPDATE LOGIC (DELTA-TIME CONSISTENT)
     -------------------------------------------------------------------------- */
  function update(dt) {
    if (game.state !== GAME_STATES.PLAYING) return;

    game.totalTime += dt;
    game.levelTime += dt;
    if (game.screenShake > 0) game.screenShake = Math.max(0, game.screenShake - dt);

    // Putar info edukasi sistem kekebalan tubuh setiap 8 detik saat game berjalan
    liveInfoTimer += dt;
    if (liveInfoTimer >= 8.0) {
      liveInfoTimer = 0;
      liveInfoIndex = (liveInfoIndex + 1) % IMMUNE_FACTS.length;
      const item = IMMUNE_FACTS[liveInfoIndex];
      pushLiveImmuneInfo(item.tag, item.text, item.icon, false);
    }

    // Tangani transisi aman setelah boss dikalahkan (bebas race condition)
    if (game.bossDefeatedPending) {
      game.bossClearTimer -= dt;
      for (let i = 0; i < MAX_PARTICLES; i++) {
        const pt = particlePool[i];
        if (!pt.active) continue;
        pt.life += dt;
        if (pt.life >= pt.maxLife) { pt.active = false; continue; }
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.h += pt.vh * dt;
        pt.alpha = 1 - pt.life / pt.maxLife;
      }
      if (game.bossClearTimer <= 0) {
        game.bossDefeatedPending = false;
        setGameState(GAME_STATES.LEVEL_COMPLETE);
      }
      return;
    }

    if (game.combo > 1) {
      game.comboTimer -= dt;
      if (game.comboTimer <= 0) game.combo = 1;
    }

    // Movement
    let moveX = input.joyX;
    let moveY = input.joyY;
    if (input.keys['KeyA'] || input.keys['ArrowLeft']) moveX -= 1;
    if (input.keys['KeyD'] || input.keys['ArrowRight']) moveX += 1;
    if (input.keys['KeyW'] || input.keys['ArrowUp']) moveY -= 1;
    if (input.keys['KeyS'] || input.keys['ArrowDown']) moveY += 1;

    const mag = Math.hypot(moveX, moveY);
    if (mag > 1) { moveX /= mag; moveY /= mag; }
    // Kamera kejar melihat dari belakang: atas = maju, kanan = geser ke kanan
    if (game.cameraMode === 'KEJAR') [moveX, moveY] = [-moveY, moveX];

    const speedBoost = player.turboTimer > 0 ? 1.42 : 1.0;
    player.vx = moveX * player.speed * speedBoost;
    player.vy = moveY * player.speed * speedBoost;
    movePlayer(player.vx * dt, player.vy * dt);

    player.animPhase += dt * (mag > 0.1 ? 11 : 5);
    if (player.invulnTimer > 0) player.invulnTimer -= dt;
    if (player.hitAnimTimer > 0) player.hitAnimTimer -= dt;
    if (player.shootAnimTimer > 0) player.shootAnimTimer -= dt;

    if (player.weaponTimer > 0) {
      player.weaponTimer -= dt;
      if (player.weaponTimer <= 0) player.weapon = 'BASIC';
    }
    if (player.shieldTimer > 0) player.shieldTimer = Math.max(0, player.shieldTimer - dt);
    if (player.rapidTimer > 0) player.rapidTimer = Math.max(0, player.rapidTimer - dt);
    if (player.turboTimer > 0) {
      player.turboTimer = Math.max(0, player.turboTimer - dt);
      if (Math.random() < 0.45) spawnParticles(player.x - 24, player.y + (Math.random() - 0.5) * 20, '#FFD166', 1, 70);
    }
    if (game.freezeTimer > 0) game.freezeTimer = Math.max(0, game.freezeTimer - dt);
    for (let i = game.lightningArcs.length - 1; i >= 0; i--) {
      game.lightningArcs[i].life -= dt;
      if (game.lightningArcs[i].life <= 0) game.lightningArcs.splice(i, 1);
    }

    // Shooting (Manual Space/Tombol Tembak atau Mode Auto-Tembak)
    if (player.fireCooldown > 0) player.fireCooldown -= dt;
    if ((input.keys['Space'] || input.touchShooting || game.autoFire) && player.fireCooldown <= 0) {
      firePlayerWeapon();
    }

    // Wave & Spawning
    const lvl = LEVELS_DATA[game.levelIndex];
    if (!game.bossSpawned) {
      if (game.mission.type === 'SURVIVE') advanceMission(dt);
      game.spawnTimer -= dt;
      if (game.spawnTimer <= 0) {
        spawnEnemy();
        if (lvl.id >= 3 && Math.random() < 0.35) spawnEnemy();
        game.spawnTimer = lvl.spawnInterval * diff().spawn * (0.8 + Math.random() * 0.4);
      }
      if (lvl.hasPhagocytes && game.phagocytes.length < 1 && Math.random() < dt * 0.18) spawnPhagocyteHelper();
      if ((lvl.hasAntibodies || currentHero().antibody) && game.antibodies.length < 3 && Math.random() < dt * 0.45) spawnAntibodyHelper();
    }

    // Projectiles (Fix splash damage index shifting bug!)
    for (let i = 0; i < MAX_PROJECTILES; i++) {
      const p = projectilePool[i];
      if (!p.active) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.x < -50 || p.x > LOGIC_W + 60 || p.y < ARENA_TOP - 30 || p.y > ARENA_BOTTOM + 30) {
        p.active = false;
        continue;
      }

      if (p.owner === 'PLAYER') {
        let hitIndex = -1;
        for (let j = game.enemies.length - 1; j >= 0; j--) {
          const e = game.enemies[j];
          if (!e.entering && Math.hypot(p.x - e.x, p.y - e.y) < p.radius + e.radius) {
            hitIndex = j;
            break;
          }
        }

        if (hitIndex !== -1) {
          const target = game.enemies[hitIndex];
          target.hp -= shotDamage(p, target.type);
          if (!target.antibodyBound && Math.random() < (currentHero().antibody || 0)) target.antibodyBound = true;
          target.hitFlash = 0.1;
          p.active = false;
          spawnParticles(p.x, p.y, p.style === 'ROCKET' ? '#FFD166' : '#53F0E5', p.style === 'ROCKET' ? 14 : 5, 140);

          if (p.style === 'ROCKET') {
            for (let k = game.enemies.length - 1; k >= 0; k--) {
              if (k === hitIndex) continue;
              const nearE = game.enemies[k];
              if (nearE.entering) continue;
              if (Math.hypot(p.x - nearE.x, p.y - nearE.y) < 95) {
                nearE.hp -= 24;
                nearE.hitFlash = 0.1;
              }
            }
          }

          // Hapus semua musuh yang HP <= 0 dalam satu loop mundur yang aman!
          let anyKilled = false;
          for (let k = game.enemies.length - 1; k >= 0; k--) {
            if (game.enemies[k].hp <= 0) {
              handleEnemyKilled(k);
              anyKilled = true;
            }
          }
          if (!anyKilled) sound.enemyHit();
        } else if (game.boss) {
          const b = game.boss;
          if (Math.hypot(p.x - b.x, p.y - b.y) < p.radius + b.radius * 0.88) {
            b.hp -= shotDamage(p, b.type);
            b.hitFlash = 0.08;
            p.active = false;
            spawnParticles(p.x, p.y, '#FFD166', p.style === 'ROCKET' ? 14 : 6, 150);
            sound.enemyHit();
            updateBossState();
          }
        }
      } else {
        if (Math.hypot(p.x - player.x, p.y - player.y) < p.radius + player.radius * 0.8) {
          p.active = false;
          damagePlayer(p.damage);
        }
      }
    }

    // Enemies
    const cryoMult = game.freezeTimer > 0 ? 0.18 : 1.0;
    for (let i = game.enemies.length - 1; i >= 0; i--) {
      const e = game.enemies[i];
      e.phase += dt * 4.5 * cryoMult;
      if (e.hitFlash > 0) e.hitFlash -= dt;

      if (e.entering) {
        e.x -= 620 * cryoMult * dt;
        if (e.x > ENTRY_X) continue;
        e.entering = false;
      }

      const slowFactor = (e.antibodyBound ? 0.52 : 1.0) * cryoMult;

      if (e.type === 'VIRUS') {
        e.x -= e.speed * slowFactor * dt;
        e.y += (Math.sin(e.phase * 1.4) * 55 + e.vyBias) * slowFactor * dt;
      } else if (e.type === 'BACTERIA') {
        e.x -= e.speed * slowFactor * dt;
        e.y += Math.sin(e.phase * 1.6) * 165 * slowFactor * dt;
      } else if (e.type === 'PARASITE') {
        e.x -= (e.speed + Math.cos(e.phase) * 55) * slowFactor * dt;
        e.y += Math.sin(e.phase * 1.9) * 130 * slowFactor * dt;
      } else if (e.type === 'MUTANT_VIRUS') {
        e.x -= e.speed * slowFactor * dt;
        e.y += Math.sin(e.phase * 0.9) * 70 * slowFactor * dt;
        if (game.freezeTimer <= 0) {
          e.shootTimer -= dt;
          if (e.shootTimer <= 0 && e.x < LOGIC_W - 60 && e.x > player.x + 80) {
            e.shootTimer = 2.1;
            const ang = Math.atan2(player.y - e.y, player.x - e.x);
            spawnProjectile('ENEMY', e.x - e.radius, e.y, Math.cos(ang) * 320, Math.sin(ang) * 320, 8, 16, '#FB7185', 'ENEMY');
          }
        }
      }

      e.y = Math.max(ARENA_TOP + e.radius, Math.min(ARENA_BOTTOM - e.radius, e.y));

      if (Math.hypot(e.x - player.x, e.y - player.y) < e.radius + player.radius * 0.85) {
        if (player.shieldTimer > 0) {
          handleEnemyKilled(i);
          continue;
        } else if (currentHero().eats && (e.type === 'VIRUS' || e.hp <= e.maxHp * 0.5)) {
          sound.phagocytosis();
          player.hp = Math.min(player.maxHp, player.hp + 5);
          game.floatingTexts.push({ x: player.x, y: player.y - 50, text: 'FAGOSITOSIS! +5 HP', color: '#53F0E5', life: 0, maxLife: 0.85 });
          handleEnemyKilled(i);
          continue;
        } else {
          damagePlayer(e.damage);
          game.enemies.splice(i, 1);
          continue;
        }
      }

      if (e.x < -70) {
        game.enemies.splice(i, 1);
        registerEscape(e);
        if (game.state !== GAME_STATES.PLAYING) return;
      }
    }

    // Phagocytes (Level 3 & 5)
    for (let i = game.phagocytes.length - 1; i >= 0; i--) {
      const ph = game.phagocytes[i];
      ph.x += ph.vx * dt;
      if (ph.engulfAnim > 0) ph.engulfAnim -= dt;

      for (let j = game.enemies.length - 1; j >= 0; j--) {
        const e = game.enemies[j];
        if (Math.hypot(ph.x - e.x, ph.y - e.y) < ph.radius + e.radius + 14) {
          ph.engulfAnim = 0.45;
          ph.digestedCount++;
          sound.phagocytosis();
          addScore(e.score, ph.x, ph.y - 36, '#53F0E5');
          game.coins += e.coin;
          game.levelCoinsEarned += e.coin;
          spawnParticles(e.x, e.y, '#53F0E5', 14, 170);
          game.floatingTexts.push({ x: ph.x, y: ph.y - 54, text: 'FAGOSITOSIS!', color: '#53F0E5', life: 0, maxLife: 0.85 });
          game.enemies.splice(j, 1);
          game.levelKills++;
          game.totalKills++;
          game.lifetimeKills++;
          storage.setItem(STORAGE_KEYS.LIFETIME_KILLS, String(game.lifetimeKills));
          registerWaveKill(e);
        }
      }
      if (ph.x > LOGIC_W + 70) game.phagocytes.splice(i, 1);
    }

    // Antibodies (Level 4 & 5 + Boost)
    for (let i = game.antibodies.length - 1; i >= 0; i--) {
      const ab = game.antibodies[i];
      // Kejar hanya patogen yang antigennya BELUM terikat (dulu antibodi bisa berputar tanpa henti)
      let nearest = null;
      if (ab.homing) {
        let bestDist = Infinity;
        for (const e of game.enemies) {
          if (e.antibodyBound || e.entering) continue;
          const d = Math.hypot(e.x - ab.x, e.y - ab.y);
          if (d < bestDist) { bestDist = d; nearest = e; }
        }
      }
      if (nearest) {
        const ang = Math.atan2(nearest.y - ab.y, nearest.x - ab.x);
        ab.vx += Math.cos(ang) * 680 * dt;
        ab.vy += Math.sin(ang) * 680 * dt;
        const spd = Math.hypot(ab.vx, ab.vy);
        if (spd > 420) { ab.vx = (ab.vx / spd) * 420; ab.vy = (ab.vy / spd) * 420; }
      }
      ab.x += ab.vx * dt;
      ab.y += ab.vy * dt;
      ab.rot += dt * 3;

      let bound = false;
      for (let j = game.enemies.length - 1; j >= 0; j--) {
        const e = game.enemies[j];
        if (!e.antibodyBound && Math.hypot(ab.x - e.x, ab.y - e.y) < ab.radius + e.radius) {
          e.antibodyBound = true;
          e.hp -= ab.homing ? 45 : 20;
          bound = true;
          spawnParticles(e.x, e.y, '#FFD166', 8, 120);
          game.floatingTexts.push({ x: e.x, y: e.y - 28, text: 'ANTIGEN BOUND!', color: '#FFD166', life: 0, maxLife: 0.75 });
          if (e.hp <= 0) handleEnemyKilled(j);
          break;
        }
      }
      if (bound || ab.x > LOGIC_W + 40 || ab.x < -60 || ab.y < ARENA_TOP || ab.y > ARENA_BOTTOM) game.antibodies.splice(i, 1);
    }

    // Powerups
    for (let i = game.powerups.length - 1; i >= 0; i--) {
      const pw = game.powerups[i];
      pw.bobPhase += dt * 5;
      pw.x += pw.vx * dt;
      pw.y += Math.sin(pw.bobPhase) * 35 * dt;
      if (Math.hypot(pw.x - player.x, pw.y - player.y) < pw.radius + player.radius + 6) {
        applyPowerup(pw);
        game.powerups.splice(i, 1);
        continue;
      }
      if (pw.x < -40) game.powerups.splice(i, 1);
    }

    if (game.boss) updateBoss(dt);

    // Particles & Floating Texts
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const pt = particlePool[i];
      if (!pt.active) continue;
      pt.life += dt;
      if (pt.life >= pt.maxLife) { pt.active = false; continue; }
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.h += pt.vh * dt; pt.vh -= 260 * dt;
      pt.alpha = 1 - pt.life / pt.maxLife;
    }

    for (let i = game.floatingTexts.length - 1; i >= 0; i--) {
      const ft = game.floatingTexts[i];
      ft.life += dt; ft.y -= 42 * dt;
      if (ft.life >= ft.maxLife) game.floatingTexts.splice(i, 1);
    }

    updateHUD();
  }

  /** Kerusakan akhir satu tembakan: peluang kritis (x2) dan keunggulan tokoh. */
  function shotDamage(p, targetType) {
    const hero = currentHero();
    let dmg = p.damage;
    if (hero.antiParasite && targetType.startsWith('PARASITE')) dmg *= hero.antiParasite;
    if (Math.random() < hero.crit + upgradeValue(game.upgrades, 'crit')) {
      dmg *= 2;
      game.floatingTexts.push({ x: p.x, y: p.y - 26, text: 'KRITIS!', color: '#FDE047', life: 0, maxLife: 0.5 });
    }
    return Math.round(dmg);
  }

  function firePlayerWeapon() {
    const hero = currentHero();
    const rateMult = upgradeValue(game.upgrades, 'rate') / hero.rate;
    const baseCooldown = (player.rapidTimer > 0 ? 0.12 : 0.22) * rateMult;
    player.fireCooldown = Math.max(0.08, baseCooldown);
    player.shootAnimTimer = 0.14;
    sound.shoot(player.weapon === 'ROCKET' ? 'SPREAD' : player.weapon);

    const dmgBonus = upgradeValue(game.upgrades, 'dmg') * hero.dmg;
    const muzzleX = player.x + player.radius + 10;
    const muzzleY = player.y + 4;
    const speed = 780;

    if (player.weapon === 'BASIC') {
      spawnProjectile('PLAYER', muzzleX, muzzleY, speed, 0, 7, Math.round(25 * dmgBonus), '#53F0E5', 'BASIC');
    } else if (player.weapon === 'DOUBLE') {
      spawnProjectile('PLAYER', muzzleX, muzzleY - 12, speed, 0, 7, Math.round(22 * dmgBonus), '#FFD166', 'DOUBLE');
      spawnProjectile('PLAYER', muzzleX, muzzleY + 12, speed, 0, 7, Math.round(22 * dmgBonus), '#FFD166', 'DOUBLE');
    } else if (player.weapon === 'ROCKET') {
      spawnProjectile('PLAYER', muzzleX, muzzleY, speed * 1.05, 0, 10, Math.round(38 * dmgBonus), '#F05252', 'ROCKET');
      [-0.23, 0.23].forEach((a) => {
        spawnProjectile('PLAYER', muzzleX, muzzleY, Math.cos(a) * speed, Math.sin(a) * speed, 7, Math.round(20 * dmgBonus), '#FFD166', 'SPREAD');
      });
    }
  }

  function handleEnemyKilled(index) {
    const e = game.enemies[index];
    if (!e) return;
    game.enemies.splice(index, 1);

    sound.enemyDestroyed();
    incrementCombo();
    addScore(e.score, e.x, e.y - 10, '#FFD166');
    game.coins += e.coin;
    game.levelCoinsEarned += e.coin;
    saveCurrencies();
    spawnParticles(e.x, e.y, e.color, 16, 200);
    maybeDropPowerup(e.x, e.y);

    game.levelKills++;
    game.totalKills++;
    game.lifetimeKills++;
    storage.setItem(STORAGE_KEYS.LIFETIME_KILLS, String(game.lifetimeKills));
    registerWaveKill(e);
  }

  function advanceMission(amount = 1) {
    const m = game.mission;
    if (game.bossSpawned || !m.target) return;
    m.progress = Math.min(m.target, m.progress + amount);
    if (m.progress >= m.target) {
      game.floatingTexts.push({ x: LOGIC_W / 2, y: LOGIC_H / 2 - 40, text: 'MISI UTAMA TUNTAS!', color: '#4ADE80', life: 0, maxLife: 1.6 });
      spawnBoss();
    }
  }

  /** Patogen lolos: dicatat untuk misi bonus, dan menaikkan infeksi pada misi DEFEND. */
  function registerEscape(e) {
    if (game.bossSpawned) return;
    game.run.escaped++;
    if (game.mission.type !== 'DEFEND') return;
    game.infection = Math.min(100, game.infection + ESCAPE_INFECTION[e.type] * diff().infection);
    game.run.maxInfection = Math.max(game.run.maxInfection, game.infection);
    game.floatingTexts.push({ x: 150, y: e.y, text: `LOLOS! INFEKSI ${Math.round(game.infection)}%`, color: '#FB7185', life: 0, maxLife: 1.1 });
    if (game.infection >= 100) endGame('Infeksi mencapai 100%. Jangan biarkan terlalu banyak patogen lolos!');
  }

  function endGame(reason) {
    document.getElementById('go-reason').textContent = reason;
    setGameState(GAME_STATES.GAME_OVER);
  }

  function registerWaveKill(e) {
    if (game.bossSpawned) return;
    const lvl = LEVELS_DATA[game.levelIndex];
    const m = game.mission;
    if (m.type === 'HUNT') {
      if (e.type === m.enemy) advanceMission();
      return;
    }
    if (m.type === 'COLLECT') {
      if (Math.random() < 0.75) game.powerups.push({ type: 'ANTIGEN', x: e.x, y: e.y, vx: -80, radius: 24, bobPhase: Math.random() * 6 });
      return;
    }
    if (m.type === 'SURVIVE') return;
    game.waveProgress++;
    if (game.waveProgress >= game.waveTarget) {
      if (game.wave < lvl.waves) {
        game.wave++;
        game.waveProgress = 0;
        game.waveTarget = 8 + Math.min(5, lvl.id) * 3 + game.wave * 2;
        game.infection = Math.max(0, game.infection - 15); // jeda antargelombang memulihkan sebagian
        game.floatingTexts.push({ x: LOGIC_W / 2, y: LOGIC_H / 2 - 40, text: `GELOMBANG ${game.wave} / ${lvl.waves}!`, color: '#53F0E5', life: 0, maxLife: 1.2 });
      } else {
        spawnBoss();
      }
    }
  }

  function updateBoss(dt) {
    const b = game.boss;
    if (!b) return;
    if (b.hitFlash > 0) b.hitFlash -= dt;

    if (b.entering) {
      b.x -= 460 * dt;
      if (b.x <= b.targetX) { b.x = b.targetX; b.entering = false; }
      return;
    }

    const cryoBossMult = game.freezeTimer > 0 ? 0.25 : 1.0;
    b.moveTimer += dt * cryoBossMult;
    const centerArenaY = (ARENA_TOP + ARENA_BOTTOM) / 2;
    const ampY = (ARENA_BOTTOM - ARENA_TOP) * 0.34;
    const moveFreq = b.phase === 3 ? 1.85 : b.phase === 2 ? 1.45 : 1.1;
    b.y = centerArenaY + Math.sin(b.moveTimer * moveFreq) * ampY;
    b.x = b.targetX + Math.cos(b.moveTimer * 0.8) * 42;

    if (Math.hypot(b.x - player.x, b.y - player.y) < b.radius + player.radius * 0.8) {
      damagePlayer(25);
    }

    if (game.freezeTimer > 0) return;

    b.attackTimer -= dt;
    if (b.attackTimer <= 0) {
      if (b.triPhase) {
        if (b.phase === 1) {
          const ang = Math.atan2(player.y - b.y, player.x - b.x);
          spawnProjectile('ENEMY', b.x - b.radius, b.y, Math.cos(ang) * 430, Math.sin(ang) * 430, 11, 20, '#F05252', 'BOSS');
          b.attackTimer = 0.72;
        } else if (b.phase === 2) {
          const baseAng = Math.atan2(player.y - b.y, player.x - b.x);
          for (let k = -2; k <= 2; k++) {
            const a = baseAng + k * 0.21;
            spawnProjectile('ENEMY', b.x - b.radius * 0.8, b.y, Math.cos(a) * 370, Math.sin(a) * 370, 10, 20, '#C084FC', 'BOSS');
          }
          if (game.enemies.length < 2 && Math.random() < 0.35) spawnEnemy('VIRUS', b.x - 40, b.y);
          b.attackTimer = 1.15;
        } else {
          const count = 10;
          b.spiralAngle += 0.32;
          for (let k = 0; k < count; k++) {
            const a = b.spiralAngle + (k * Math.PI * 2) / count;
            spawnProjectile('ENEMY', b.x, b.y, Math.cos(a) * 310, Math.sin(a) * 310, 9, 22, '#FFD166', 'BOSS');
          }
          b.attackTimer = 0.82;
        }
      } else {
        const baseAng = Math.atan2(player.y - b.y, player.x - b.x);
        if (b.phase === 1) {
          spawnProjectile('ENEMY', b.x - b.radius, b.y, Math.cos(baseAng) * 360, Math.sin(baseAng) * 360, 10, 18, '#FB7185', 'BOSS');
          b.attackTimer = Math.max(0.85, 1.35 - game.levelIndex * 0.1);
        } else if (b.pattern === 'RING') {
          b.spiralAngle += 0.4;
          for (let k = 0; k < 9; k++) {
            const a = b.spiralAngle + (k * Math.PI * 2) / 9;
            spawnProjectile('ENEMY', b.x, b.y, Math.cos(a) * 300, Math.sin(a) * 300, 9, 18, '#A3E635', 'BOSS');
          }
          b.attackTimer = 1.15;
        } else if (b.pattern === 'SUMMON') {
          spawnProjectile('ENEMY', b.x - b.radius, b.y, Math.cos(baseAng) * 380, Math.sin(baseAng) * 380, 11, 20, '#C084FC', 'BOSS');
          if (game.enemies.length < 4) spawnEnemy('PARASITE', b.x - 60, b.y);
          b.attackTimer = 1.1;
        } else if (b.pattern === 'BURST') {
          // Tiga tembakan beruntun yang makin cepat ke arah pemain
          [320, 400, 480].forEach((s) => spawnProjectile('ENEMY', b.x - b.radius, b.y, Math.cos(baseAng) * s, Math.sin(baseAng) * s, 9, 18, '#38BDF8', 'BOSS'));
          b.attackTimer = 1.0;
        } else {
          [-0.22, 0, 0.22].forEach((offset) => {
            const a = baseAng + offset;
            spawnProjectile('ENEMY', b.x - b.radius * 0.85, b.y, Math.cos(a) * 350, Math.sin(a) * 350, 10, 20, '#FFD166', 'BOSS');
          });
          if (game.enemies.length < 2 && Math.random() < 0.3) spawnEnemy();
          b.attackTimer = Math.max(0.95, 1.45 - game.levelIndex * 0.1);
        }
      }
    }
  }

  function updateBossState() {
    const b = game.boss;
    if (!b) return;
    const ratio = Math.max(0, b.hp / b.maxHp);
    document.getElementById('boss-hp-bar').style.width = `${ratio * 100}%`;

    if (b.triPhase) {
      const newPhase = ratio <= 0.33 ? 3 : ratio <= 0.66 ? 2 : 1;
      if (newPhase !== b.phase) {
        b.phase = newPhase;
        document.getElementById('boss-phase-text').textContent = `FASE ${b.phase} / 3`;
        spawnParticles(b.x, b.y, '#FFD166', 24, 240);
        game.screenShake = 0.35;
      }
    } else {
      const newPhase = ratio <= 0.5 ? 2 : 1;
      if (newPhase !== b.phase) {
        b.phase = newPhase;
        document.getElementById('boss-phase-text').textContent = 'FASE 2 (MARAH)';
        spawnParticles(b.x, b.y, '#FFD166', 20, 200);
      }
    }

    if (b.hp <= 0) {
      const isFinal = b.triPhase;
      addScore(isFinal ? 2000 : 500, b.x, b.y, '#FFD166');
      spawnParticles(b.x, b.y, '#FFD166', 45, 320);
      spawnParticles(b.x, b.y, '#F05252', 35, 280);
      game.screenShake = 0.65;
      game.levelKills++;
      game.totalKills++;
      game.lifetimeKills++;
      storage.setItem(STORAGE_KEYS.LIFETIME_KILLS, String(game.lifetimeKills));
      game.boss = null;
      game.enemies = [];
      document.getElementById('boss-hud').classList.remove('active');
      sound.levelComplete();

      for (let i = 0; i < MAX_PROJECTILES; i++) {
        if (projectilePool[i].owner === 'ENEMY') projectilePool[i].active = false;
      }

      game.bossDefeatedPending = true;
      game.bossClearTimer = 0.65;
    }
  }


  function updateHUD() {
    const lvl = LEVELS_DATA[game.levelIndex];
    document.getElementById('hud-level-badge').textContent = `Lv.${lvl.id}`;
    document.getElementById('hud-score').textContent = game.score.toLocaleString('id-ID');
    document.getElementById('hud-coins').textContent = game.coins.toLocaleString('id-ID');

    const comboBadge = document.getElementById('hud-combo-badge');
    if (game.combo > 1) {
      comboBadge.style.display = 'inline-block';
      comboBadge.textContent = `x${game.combo}`;
    } else {
      comboBadge.style.display = 'none';
    }

    const m = game.mission;
    const waveRatio = (game.wave - 1 + game.waveProgress / game.waveTarget) / lvl.waves;
    const pct = game.bossSpawned ? 100 : Math.min(100, Math.round((m.target ? m.progress / m.target : waveRatio) * 100));
    document.getElementById('hud-progress-bar').style.width = `${pct}%`;
    document.getElementById('hud-wave-text').textContent = game.bossSpawned ? 'BOSS' : m.target ? `${Math.floor(m.progress)}/${m.target}` : `${game.wave}/${lvl.waves}`;
    const chip = document.getElementById('hud-mission');
    chip.style.display = game.bossSpawned ? 'none' : '';
    chip.classList.toggle('danger', m.type === 'DEFEND' && game.infection >= 60);
    chip.textContent = `🎯 ${{
      COLLECT: `Antigen ${m.progress} / ${m.target}`,
      SURVIVE: `Bertahan ${Math.ceil(m.target - m.progress)} detik lagi`,
      HUNT: `Virus mutan ${m.progress} / ${m.target}`,
      DEFEND: `Infeksi ${Math.round(game.infection)}% • Gelombang ${game.wave} / ${lvl.waves}`,
      WAVES: `Gelombang ${game.wave} / ${lvl.waves}`
    }[m.type]}`;
    document.getElementById('hud-timer').textContent = formatTime(game.levelTime);

    const hpPct = Math.max(0, (player.hp / player.maxHp) * 100);
    const hpBar = document.getElementById('hud-hp-bar');
    hpBar.style.width = `${hpPct}%`;
    hpBar.style.background = hpPct > 50 ? 'linear-gradient(90deg, #4ADE80, #22C55E)' : hpPct > 25 ? 'linear-gradient(90deg, #FBBF24, #F59E0B)' : 'linear-gradient(90deg, #F05252, #DC2626)';

    let hearts = '';
    for (let i = 0; i < 3; i++) hearts += i < player.lives ? '❤️' : '🖤';
    document.getElementById('hud-lives').textContent = hearts;

    const weaponNames = { BASIC: 'BASIC', DOUBLE: `DUAL ${Math.ceil(player.weaponTimer)}s`, ROCKET: `ROCKET ${Math.ceil(player.weaponTimer)}s` };
    document.getElementById('hud-weapon').textContent = weaponNames[player.weapon];

    const buffs = [];
    if (player.shieldTimer > 0) buffs.push(`🛡️${Math.ceil(player.shieldTimer)}s`);
    if (player.rapidTimer > 0) buffs.push(`🔋${Math.ceil(player.rapidTimer)}s`);
    if (player.turboTimer > 0) buffs.push(`⏩${Math.ceil(player.turboTimer)}s`);
    if (game.freezeTimer > 0) buffs.push(`❄️${Math.ceil(game.freezeTimer)}s`);
    document.getElementById('hud-buffs').textContent = buffs.join(' ');
  }

  /* --------------------------------------------------------------------------
     PETA LEVEL, PILIH LEVEL & UPGRADE SENJATA
     -------------------------------------------------------------------------- */
  function buildPetaLevel() {
    const wrap = document.getElementById('peta-nodes-container');
    if (!wrap) return;
    wrap.innerHTML = '<div class="peta-wave-line"></div>';
    LEVELS_DATA.forEach((lvl) => {
      const unlocked = lvl.id <= game.unlockedLevel;
      const stars = game.starsByLevel[lvl.id] || 0;
      const starsTxt = unlocked ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '🔒';
      const node = document.createElement('div');
      node.className = 'peta-node' + (!unlocked ? ' locked' : lvl.id === game.unlockedLevel ? ' current' : '');
      node.title = unlocked ? `Main Level ${lvl.id}: ${lvl.zoneTitle}` : `Selesaikan Level ${lvl.id - 1} untuk membuka`;
      node.innerHTML = `
        <div class="peta-organ-icon">${lvl.icon}</div>
        <div class="peta-disc">${lvl.id}</div>
        <div class="peta-stars">${starsTxt}</div>
        <div style="font-size:10.5px;font-weight:700;color:#E0F2FE;text-align:center;">${lvl.zoneTitle}</div>
      `;
      if (unlocked) {
        node.addEventListener('click', () => startGame(lvl.id, false));
      }
      wrap.appendChild(node);
    });
  }

  function buildLevelSelectCards() {
    const grid = document.getElementById('level-select-grid');
    if (!grid) return;
    const cardThemes = [
      'linear-gradient(180deg, #991B1B 0%, #450A0A 100%)',
      'linear-gradient(180deg, #1D4ED8 0%, #172554 100%)',
      'linear-gradient(180deg, #0F766E 0%, #042F2E 100%)',
      'linear-gradient(180deg, #4338CA 0%, #1E1B4B 100%)',
      'linear-gradient(180deg, #9D174D 0%, #3B0764 100%)'
    ];
    grid.innerHTML = '';
    LEVELS_DATA.forEach((lvl, idx) => {
      const unlocked = lvl.id <= game.unlockedLevel;
      const stars = game.starsByLevel[lvl.id] || 0;
      const card = document.createElement('div');
      card.className = 'level-card' + (!unlocked ? ' locked' : lvl.id === game.unlockedLevel ? ' featured' : '');
      card.style.background = cardThemes[idx % cardThemes.length];
      const bonus = game.bonusByLevel[lvl.id] || [];
      card.innerHTML = `
        <div style="font-size:30px;">${unlocked ? lvl.icon : '🔒'}</div>
        <div class="level-card-num">${lvl.id}</div>
        <div style="font-family:var(--font-display);font-size:13.5px;color:#F8FAFC;">${lvl.zoneTitle}</div>
        <div style="font-size:14px;color:#FDE047;margin:2px 0;">${unlocked ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : 'Terkunci'}</div>
        <div style="font-size:11.5px;font-weight:700;color:#E0F2FE;line-height:1.3;">${missionTitle(MISSIONS[lvl.id], lvl.waves)}</div>
        <div style="font-size:11px;font-weight:800;color:#BAE6FD;margin-top:4px;">Bonus ${bonus.filter(Boolean).length} / 2</div>
      `;
      if (unlocked) {
        card.addEventListener('click', () => startGame(lvl.id, false));
      }
      grid.appendChild(card);
    });
  }

  function renderDifficulty() {
    const wrap = document.getElementById('difficulty-options');
    wrap.innerHTML = '';
    Object.entries(DIFFICULTIES).forEach(([id, d]) => {
      const btn = document.createElement('button');
      btn.className = 'seg-btn';
      btn.setAttribute('aria-pressed', String(id === game.difficulty));
      btn.textContent = `${d.icon} ${d.label}`;
      btn.addEventListener('click', () => {
        game.difficulty = id;
        storage.setItem(STORAGE_KEYS.DIFFICULTY, id);
        renderDifficulty();
      });
      wrap.appendChild(btn);
    });
    document.getElementById('difficulty-desc').textContent = diff().desc;
  }

  let gearTab = 'HERO';
  function showGearTab(tab) {
    gearTab = tab;
    document.querySelectorAll('[data-gear-tab]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.gearTab === tab)));
    document.getElementById('hero-grid').style.display = tab === 'HERO' ? '' : 'none';
    document.getElementById('upgrade-list').style.display = tab === 'HERO' ? 'none' : '';
  }

  function syncHeroFace() {
    document.getElementById('hud-face').innerHTML = heroFace(currentHero(), 26);
  }

  function chooseHero(hero) {
    if (!game.ownedHeroes.includes(hero.id)) {
      const { coins = 0, gems = 0 } = hero.price;
      if (game.coins < coins || game.gems < gems) return;
      game.coins -= coins;
      game.gems -= gems;
      game.ownedHeroes.push(hero.id);
      storage.setItem(STORAGE_KEYS.HEROES_OWNED, JSON.stringify(game.ownedHeroes));
      saveCurrencies();
    }
    game.heroId = hero.id;
    storage.setItem(STORAGE_KEYS.HERO, hero.id);
    sound.powerup();
    syncHeroFace();
    renderUpgradeModal();
    syncMenuMeta();
  }

  function renderHeroCards() {
    const grid = document.getElementById('hero-grid');
    grid.innerHTML = '';
    const bar = (label, v) => `<div class="hero-stat"><span>${label}</span><i><b style="width:${Math.min(100, Math.round(v * 62))}%"></b></i></div>`;
    HEROES.forEach((h) => {
      const owned = game.ownedHeroes.includes(h.id);
      const active = game.heroId === h.id;
      const { coins = 0, gems = 0 } = h.price || {};
      const card = document.createElement('div');
      card.className = 'hero-card' + (active ? ' active' : '');
      card.innerHTML = `
        <div class="hero-head">${heroFace(h, 62)}<div><strong>${h.name}</strong><span>${h.cell}</span><em>${h.role}</em></div></div>
        ${bar('HP', h.hp)}${bar('Gerak', h.speed)}${bar('Serang', h.dmg)}${bar('Laju', h.rate)}
        <p class="hero-skill">${h.skill}</p>
        <p class="hero-fact">🧬 ${h.fact}</p>`;
      const btn = document.createElement('button');
      btn.className = `arcade-btn btn-sm ${active ? 'btn-blue' : owned ? 'btn-green' : 'btn-orange'}`;
      btn.textContent = active ? '✓ DIPAKAI' : owned ? 'PAKAI' : `BUKA ${coins ? `🪙 ${coins}` : `💎 ${gems}`}`;
      btn.disabled = active || (!owned && (game.coins < coins || game.gems < gems));
      btn.addEventListener('click', () => chooseHero(h));
      card.appendChild(btn);
      grid.appendChild(card);
    });
  }

  function renderUpgradeModal() {
    document.getElementById('upg-coins-display').textContent = game.coins.toLocaleString('id-ID');
    document.getElementById('upg-gems-display').textContent = game.gems.toLocaleString('id-ID');
    renderHeroCards();
    ['SENJATA', 'ARMOR'].forEach((group) => {
      const col = document.getElementById(`upg-${group.toLowerCase()}`);
      col.innerHTML = '';
      UPGRADES.filter((u) => u.group === group).forEach((u) => {
        const lv = game.upgrades[u.key];
        const cost = upgradeCost(lv);
        const card = document.createElement('div');
        card.className = 'info-card upg-card';
        card.innerHTML = `
          <div class="upg-row"><strong>${u.icon} ${u.name} <small>Lv.${lv}</small></strong></div>
          <div class="stat-segments">${Array.from({ length: MAX_UPGRADE }, (_, i) => `<div class="stat-seg${i < lv ? ' filled' : ''}"></div>`).join('')}</div>
          <div class="upg-effect">${u.show(lv)}${lv < MAX_UPGRADE ? ` → <b>${u.show(lv + 1)}</b>` : ''}</div>`;
        const btn = document.createElement('button');
        btn.className = 'arcade-btn btn-green btn-sm';
        btn.textContent = lv >= MAX_UPGRADE ? 'MAX' : `🪙 ${cost}`;
        btn.setAttribute('aria-label', `Tingkatkan ${u.name}`);
        btn.disabled = lv >= MAX_UPGRADE || game.coins < cost;
        btn.addEventListener('click', () => buyUpgrade(u.key));
        card.querySelector('.upg-row').appendChild(btn);
        col.appendChild(card);
      });
    });
    showGearTab(gearTab);
  }

  function buyUpgrade(key) {
    const lv = game.upgrades[key] || 1;
    const cost = upgradeCost(lv);
    if (lv >= MAX_UPGRADE || game.coins < cost) return;
    game.coins -= cost;
    game.upgrades[key] = lv + 1;
    saveCurrencies();
    sound.powerup();
    renderUpgradeModal();
    syncMenuMeta();
  }

  function renderAchievementsModal() {
    const totalStars = Object.values(game.starsByLevel).reduce((acc, s) => acc + (Number(s) || 0), 0);
    document.getElementById('ach-highscore').textContent = game.highScore.toLocaleString('id-ID');
    document.getElementById('ach-stars').textContent = `${totalStars} / ${LEVELS_DATA.length * 3}`;
    document.getElementById('ach-kills').textContent = game.lifetimeKills.toLocaleString('id-ID');

    const avgLv = Math.floor((game.upgrades.dmg + game.upgrades.rate + game.upgrades.crit) / 3);
    const bonusTotal = Object.values(game.bonusByLevel).flat().filter(Boolean).length;
    const badges = [
      { icon: '🩸', title: 'Penjaga Pembuluh Darah', desc: 'Selesaikan Level 1 (Bacterial Giant)', done: (game.starsByLevel[1] || 0) > 0 },
      { icon: '🫁', title: 'Pemburu Virus', desc: 'Selesaikan Level 2 (Mutant Virus)', done: (game.starsByLevel[2] || 0) > 0 },
      { icon: '🫧', title: 'Sahabat Makrofag', desc: 'Selesaikan Level 3 (Parasite King)', done: (game.starsByLevel[3] || 0) > 0 },
      { icon: '🔱', title: 'Master Antibodi', desc: 'Selesaikan Level 4 (Virus Commander)', done: (game.starsByLevel[4] || 0) > 0 },
      { icon: '👑', title: 'Immune Defender!', desc: 'Taklukkan Virus Overlord di Level 5', done: (game.starsByLevel[5] || 0) > 0 },
      { icon: '⚡', title: 'Bio-Blaster Elite', desc: 'Upgrade senjata rata-rata minimal Lv.3 atau raih 10★', done: avgLv >= 3 || totalStars >= 10 },
      { icon: '🌍', title: 'Kekebalan Total', desc: 'Taklukkan Pandemic Overlord di Level 10', done: (game.starsByLevel[10] || 0) > 0 },
      { icon: '🎯', title: 'Ahli Misi', desc: `Tuntaskan 10 misi bonus (${Math.min(10, bonusTotal)} / 10)`, done: bonusTotal >= 10 },
      { icon: '🧬', title: 'Pasukan Imun', desc: `Buka semua tokoh (${game.ownedHeroes.length} / ${HEROES.length})`, done: game.ownedHeroes.length >= HEROES.length }
    ];

    const grid = document.getElementById('achievements-grid');
    grid.innerHTML = '';
    badges.forEach((b) => {
      const card = document.createElement('div');
      card.className = 'info-card';
      card.style.borderColor = b.done ? '#FDE047' : 'rgba(56, 189, 248, 0.3)';
      card.style.opacity = b.done ? '1' : '0.62';
      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;">
          <div style="width:44px;height:44px;flex-shrink:0;border-radius:50%;background:${b.done ? 'rgba(253,224,71,0.22)' : 'rgba(15,23,42,0.85)'};border:2px solid ${b.done ? '#FDE047' : '#475569'};display:flex;align-items:center;justify-content:center;font-size:22px;">
            ${b.icon}
          </div>
          <div style="text-align:left;">
            <div style="font-family:var(--font-display);font-size:15px;color:${b.done ? '#FDE047' : '#CBD5E1'};">
              ${b.title} ${b.done ? '✅' : '🔒'}
            </div>
            <div style="font-size:12px;color:#94A3B8;">${b.desc}</div>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  /* --------------------------------------------------------------------------
     EVENT HANDLERS
     -------------------------------------------------------------------------- */
  function openPlay() { startGame(game.unlockedLevel, false); }
  function openLevels() {
    sound.unlock();
    renderDifficulty();
    buildPetaLevel();
    buildLevelSelectCards();
    screens.LEVELS.classList.add('active');
  }
  function openUpgrade(tab) {
    sound.unlock();
    gearTab = tab;
    renderUpgradeModal();
    screens.UPGRADE.classList.add('active');
  }
  function openPanduan() { sound.unlock(); screens.HOWTO.classList.add('active'); }
  function openAchievements() {
    sound.unlock();
    renderAchievementsModal();
    screens.ACHIEVEMENTS.classList.add('active');
  }
  function openSettings() { sound.unlock(); screens.SETTINGS.classList.add('active'); }

  document.getElementById('btn-play').addEventListener('click', openPlay);
  document.getElementById('btn-play-portrait').addEventListener('click', openPlay);

  document.getElementById('btn-level-select').addEventListener('click', openLevels);
  document.getElementById('btn-level-select-portrait').addEventListener('click', openLevels);

  document.getElementById('btn-upgrade').addEventListener('click', () => openUpgrade('GEAR'));
  document.getElementById('btn-upgrade-portrait').addEventListener('click', () => openUpgrade('GEAR'));

  document.getElementById('btn-how-to-play').addEventListener('click', openPanduan);
  document.getElementById('btn-how-to-play-portrait').addEventListener('click', openPanduan);

  document.getElementById('btn-achievements').addEventListener('click', openAchievements);
  document.getElementById('btn-achievements-portrait').addEventListener('click', openAchievements);

  document.getElementById('btn-settings').addEventListener('click', openSettings);
  document.getElementById('btn-settings-portrait').addEventListener('click', openSettings);

  document.getElementById('btn-switch-to-science').addEventListener('click', () => {
    screens.HOWTO.classList.remove('active');
    screens.SCIENCE.classList.add('active');
  });
  document.getElementById('btn-switch-to-howto').addEventListener('click', () => {
    screens.SCIENCE.classList.remove('active');
    screens.HOWTO.classList.add('active');
  });

  document.querySelectorAll('[data-gear-tab]').forEach((b) => b.addEventListener('click', () => showGearTab(b.dataset.gearTab)));
  ['btn-hero', 'btn-hero-portrait'].forEach((id) => document.getElementById(id).addEventListener('click', () => openUpgrade('HERO')));

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  ['btn-menu-sound', 'btn-menu-sound-portrait', 'btn-pause-sound', 'hud-sound-btn', 'btn-settings-sound'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => { sound.toggle(); syncSoundButtons(); });
  });

  document.getElementById('btn-settings-touch').addEventListener('click', () => {
    const order = ['AUTO', 'ON', 'OFF'];
    const nextIdx = (order.indexOf(game.touchPref) + 1) % order.length;
    game.touchPref = order[nextIdx];
    storage.setItem(STORAGE_KEYS.TOUCH_PREF, game.touchPref);
    syncTouchAndHudLayout();
  });

  document.getElementById('autofire-btn').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sound.unlock();
    game.autoFire = !game.autoFire;
    syncTouchAndHudLayout();
  });

  function tryLockLandscape() {
    if (window.screen && window.screen.orientation && typeof window.screen.orientation.lock === 'function') {
      return window.screen.orientation.lock('landscape').catch(() => false);
    }
    return Promise.resolve(false);
  }

  function toggleFullscreenMode(preferLandscapeLock = false) {
    const docEl = document.documentElement;
    if (!document.fullscreenElement) {
      if (docEl.requestFullscreen) {
        return docEl.requestFullscreen()
          .then(() => {
            if (preferLandscapeLock || isTouchUIVisible()) return tryLockLandscape();
            return true;
          })
          .catch(() => false);
      }
      return Promise.resolve(false);
    } else {
      if (window.screen && window.screen.orientation && typeof window.screen.orientation.unlock === 'function') {
        try { window.screen.orientation.unlock(); } catch {}
      }
      if (document.exitFullscreen) return document.exitFullscreen().catch(() => false);
      return Promise.resolve(false);
    }
  }

  ['btn-menu-fullscreen', 'btn-menu-fullscreen-portrait', 'hud-fullscreen-btn'].forEach((id) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    if (!document.fullscreenEnabled) {
      btn.style.display = 'none';
    } else {
      btn.addEventListener('click', () => toggleFullscreenMode(true));
    }
  });

  const portraitLandBtn = document.getElementById('btn-portrait-landscape');
  const portraitNote = document.getElementById('portrait-rotate-note');
  if (portraitLandBtn) {
    portraitLandBtn.addEventListener('click', () => {
      sound.unlock();
      toggleFullscreenMode(true).then((locked) => {
        if (!locked && portraitNote) {
          portraitNote.classList.add('visible');
          setTimeout(() => portraitNote.classList.remove('visible'), 4000);
        }
      });
    });
  }

  document.getElementById('hud-camera-btn').addEventListener('click', toggleCamera);
  document.getElementById('btn-settings-camera').addEventListener('click', toggleCamera);
  document.getElementById('btn-settings-quality').addEventListener('click', () => {
    const order = ['AUTO', 'TINGGI', 'RINGAN'];
    game.quality = order[(order.indexOf(game.quality) + 1) % order.length];
    storage.setItem(STORAGE_KEYS.QUALITY, game.quality);
    view3d.setQuality(game.quality, game.touchDetected);
    syncViewButtons();
  });

  // Reset butuh dua ketukan supaya progres siswa tidak terhapus tak sengaja
  let resetArmed = 0;
  const resetBtn = document.getElementById('btn-reset-progress');
  const resetLabel = resetBtn.textContent;
  function disarmReset() { clearTimeout(resetArmed); resetArmed = 0; resetBtn.textContent = resetLabel; }
  resetBtn.addEventListener('click', () => {
    if (!resetArmed) {
      resetBtn.textContent = '⚠ KETUK LAGI UNTUK MENGHAPUS PROGRES';
      resetArmed = setTimeout(disarmReset, 4000);
      return;
    }
    disarmReset();
    game.unlockedLevel = 1;
    game.starsByLevel = {};
    game.coins = 100;
    game.gems = 5;
    game.lifetimeKills = 0;
    game.upgrades = { ...DEFAULT_UPGRADES };
    game.ownedHeroes = ['WBC'];
    game.heroId = 'WBC';
    game.bonusByLevel = {};
    storage.setItem(STORAGE_KEYS.HEROES_OWNED, '[]');
    storage.setItem(STORAGE_KEYS.HERO, 'WBC');
    storage.setItem(STORAGE_KEYS.BONUS, '{}');
    syncHeroFace();
    storage.setItem(STORAGE_KEYS.UNLOCKED_LEVEL, '1');
    storage.setItem(STORAGE_KEYS.STARS, '{}');
    storage.setItem(STORAGE_KEYS.LIFETIME_KILLS, '0');
    saveCurrencies();
    syncMenuMeta();
    buildLevelSelectCards();
    renderUpgradeModal();
    closeAllModals();
  });

  document.getElementById('hud-pause-btn').addEventListener('click', () => { if (game.state === GAME_STATES.PLAYING) setGameState(GAME_STATES.PAUSED); });
  document.getElementById('btn-resume').addEventListener('click', () => { if (game.state === GAME_STATES.PAUSED) setGameState(GAME_STATES.PLAYING); });
  document.getElementById('btn-restart-level').addEventListener('click', () => { game.score = game.levelScoreStart; startGame(game.levelIndex + 1, true); });
  document.getElementById('btn-pause-menu').addEventListener('click', () => setGameState(GAME_STATES.MENU));

  function showBioKnowledge() {
    showLcStage('knowledge');
  }
  document.getElementById('btn-open-bioknowledge').addEventListener('click', showBioKnowledge);
  document.getElementById('btn-next-level').addEventListener('click', startQuiz);
  document.getElementById('btn-quiz-next').addEventListener('click', nextQuizStep);

  document.getElementById('btn-retry').addEventListener('click', () => {
    game.score = game.levelScoreStart;
    player.lives = 3;
    startGame(game.levelIndex + 1, true);
  });
  document.getElementById('btn-go-menu').addEventListener('click', () => setGameState(GAME_STATES.MENU));
  document.getElementById('btn-play-again').addEventListener('click', () => startGame(1, false));
  document.getElementById('btn-vic-menu').addEventListener('click', () => setGameState(GAME_STATES.MENU));

  /* --------------------------------------------------------------------------
     MAIN GAME LOOP
     -------------------------------------------------------------------------- */
  let lastTimestamp = 0;
  function gameLoop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const rawDt = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;
    const dt = Math.min(0.05, Math.max(0, rawDt));
    update(dt);
    if (game.state !== GAME_STATES.MENU) { // menu tertutup gambar penuh: hemat baterai
      const playing = game.state === GAME_STATES.PLAYING;
      view3d.render({ game, player, playing, dead: game.state === GAME_STATES.GAME_OVER }, dt, rawDt);
    }
    requestAnimationFrame(gameLoop);
  }

  function bootGame() {
    resizeCanvas();
    syncMenuMeta();
    buildLevelSelectCards();
    syncHeroFace();
    syncSoundButtons();
    syncViewButtons();
    syncTouchAndHudLayout();
    setGameState(GAME_STATES.MENU);
    requestAnimationFrame(gameLoop);
  }

  if (import.meta.env.DEV) window.__bio = { game, player, view3d, LEVELS_DATA, startGame, spawnEnemy, spawnBoss, applyPowerup, updateBossState, spawnPhagocyteHelper, update, chooseHero, registerEscape, HEROES, setGameState, projectilePool };

  if (document.readyState === 'complete') bootGame();
  else window.addEventListener('load', bootGame);
})();
