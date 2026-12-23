/**
 * Renderer 3D Bio Blaster (Three.js).
 * Logika game tetap berjalan pada bidang 1280x720; di sini bidang itu direbahkan
 * menjadi arena 3D:  x logika -> X (maju),  y logika -> Z (kanan),  tinggi -> Y.
 * Karena itu keseimbangan & tabrakan sama persis pada kedua sudut kamera.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { HEROES } from './progression.js';
import {
  antibodyGeometry, createBossModel, createEnemyModel, createHero, createMacrophage, createPowerup, createRocket
} from './models.js';
import { createEnvironment } from './environment.js';

const S = 0.01;
const wx = (x) => (x - 640) * S;
const wz = (y) => (y - 370) * S;
const MAX_SHADOWS = 60;
const WHITE = new THREE.Color('#FFFFFF');

export function createRenderer3D(canvas, overlay, { projectilePool, particlePool, reducedMotion }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  const octx = overlay.getContext('2d');

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#3A0716');
  scene.fog = new THREE.Fog('#3A0716', 8, 24);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.05, 60);
  const hemi = new THREE.HemisphereLight('#FFFFFF', '#442244', 0.95);
  const key = new THREE.DirectionalLight('#FFF4E5', 1.65);
  key.position.set(-5, 8, 3);
  const heroLight = new THREE.PointLight('#5CD8FF', 2.2, 5, 1.6);
  scene.add(hemi, key, heroLight);

  const env = createEnvironment(scene);

  /* ---------- Kualitas grafis ---------- */
  let composer = null, bloom = null;
  let level = 2;              // 2 tinggi (bloom), 1 sedang, 0 ringan
  let auto = true, slowTime = 0, sampleTime = 0, sampleFrames = 0;
  let width = 1, height = 1;

  /** GPU terintegrasi / ponsel mulai dari kualitas sedang (tanpa bloom). */
  const strongGpu = (() => {
    const gl = renderer.getContext();
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '');
    return /NVIDIA|GeForce|RTX|GTX|Radeon (RX|Pro)|Apple M|Arc/i.test(name);
  })();

  function buildComposer() {
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.45, 1.2); // hanya benda yang memang bercahaya (warna > 1)
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  function applyQuality() {
    const pr = Math.min(window.devicePixelRatio || 1, [0.8, 1.25, 1.5][level]);
    renderer.setPixelRatio(pr);
    renderer.setSize(width, height, false);
    if (level === 2) {
      if (!composer) buildComposer();
      composer.setPixelRatio(pr);
      composer.setSize(width, height);
    }
  }

  function setQuality(pref, isTouch) {
    auto = pref === 'AUTO';
    level = pref === 'TINGGI' ? 2 : pref === 'RINGAN' ? 0 : isTouch || !strongGpu ? 1 : 2;
    slowTime = 0;
    applyQuality();
    if (env.zoneIndex >= 0) applyZone(env.zoneIndex);
  }

  /** Mode AUTO: turunkan kualitas bila < 42 fps selama 3 detik (atau langsung bila < 24 fps). */
  function watchFps(rawDt) {
    if (!auto || level === 0 || rawDt > 0.9) return;
    sampleTime += rawDt; sampleFrames++;
    if (sampleTime < 1) return;
    const fps = sampleFrames / sampleTime;
    slowTime = fps < 24 ? slowTime + 2 : fps < 42 ? slowTime + 1 : 0;
    sampleTime = 0; sampleFrames = 0;
    if (slowTime >= 3) { slowTime = 0; level--; applyQuality(); }
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    width = w; height = h;
    camera.aspect = w / h;
    applyQuality();
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    overlay.width = Math.round(w * pr);
    overlay.height = Math.round(h * pr);
    octx.setTransform(pr, 0, 0, pr, 0, 0);
  }

  function applyZone(i) {
    const z = env.setZone(i, level === 0);
    scene.background.set(z.fog);
    scene.fog.color.set(z.fog);
    hemi.color.set(z.sky);
    hemi.groundColor.set(z.ground);
  }

  /* ---------- Objek instanced ---------- */
  function instanced(geo, mat, count) {
    const m = new THREE.InstancedMesh(geo, mat, count);
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < count; i++) { m.setColorAt(i, WHITE); }
    scene.add(m);
    return m;
  }
  const shotGeo = new THREE.SphereGeometry(1, 14, 10);
  const shotCore = instanced(shotGeo, new THREE.MeshBasicMaterial({ toneMapped: false, fog: false }), projectilePool.length);
  const shotGlow = instanced(shotGeo, new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }), projectilePool.length);
  const bits = instanced(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false, fog: false }), particlePool.length);

  const shadowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, '#fff'); g.addColorStop(1, '#000');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const shadows = instanced(
    new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: '#12030C', alphaMap: shadowTex, transparent: true, opacity: 0.55, depthWrite: false }), MAX_SHADOWS
  );
  let shadowCount = 0;
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  function shadow(x, z, r) {
    if (shadowCount >= MAX_SHADOWS) return;
    dummy.position.set(x, -0.98, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(r, 1, r);
    dummy.updateMatrix();
    shadows.setMatrixAt(shadowCount++, dummy.matrix);
  }

  // Garis bidik di depan WBC-01
  const aimMat = new THREE.MeshBasicMaterial({ color: '#6FE9FF', transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide, alphaMap: (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 1;
    const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 64, 1);
    return new THREE.CanvasTexture(c);
  })() });
  const aim = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 0.07).rotateX(-Math.PI / 2).translate(3.75, 0, 0), aimMat);
  scene.add(aim);

  /* ---------- Karakter: objek logika -> model, didaur ulang per jenis ---------- */
  let hero = null, heroKey = '', heroSize = 1;
  function setHero(data, gear) {
    const key = `${data.id}-${gear.armor}-${gear.dmg}`;
    if (key === heroKey) return;
    if (hero) {
      scene.remove(hero.root);
      hero.root.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    }
    heroKey = key;
    heroSize = data.look.size || 1;
    hero = createHero(data.look, gear);
    hero.root.rotation.order = 'YXZ';
    scene.add(hero.root);
  }
  setHero(HEROES[0], { armor: 1, dmg: 1 });

  const views = new Map();
  const spare = new Map();
  let stamp = 0;

  function view(obj, kind, make) {
    let v = views.get(obj);
    if (!v) {
      const pool = spare.get(kind) || [];
      v = pool.pop() || make();
      v.kind = kind;
      v.root.rotation.order = 'YXZ';
      v.root.visible = true;
      if (!v.root.parent) scene.add(v.root);
      views.set(obj, v);
    }
    v.stamp = stamp;
    return v;
  }
  function sweep() {
    views.forEach((v, obj) => {
      if (v.stamp === stamp) return;
      v.root.visible = false;
      views.delete(obj);
      if (!spare.has(v.kind)) spare.set(v.kind, []);
      spare.get(v.kind).push(v);
    });
  }

  const goldMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, emissive: '#B45309', emissiveIntensity: 0.55 });
  function addBoundAntibodies(v) {
    // Antibodi Y menempel pada antigen di permukaan patogen (lengan Y ke arah patogen)
    v.bound = new THREE.Group();
    [[0.9, 0.7, 0.2], [-0.9, 0.7, 0.2], [0.75, -0.7, 0.5], [-0.75, -0.7, 0.5], [0, 1.1, -0.2]].forEach((p) => {
      const y = new THREE.Mesh(antibodyGeometry(), goldMat);
      const dir = new THREE.Vector3(...p).normalize();
      y.position.copy(dir).multiplyScalar(1.5);
      y.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.negate());
      y.scale.setScalar(0.32);
      v.bound.add(y);
    });
    v.root.add(v.bound);
  }

  function tint(mat, flash, frozen) {
    if (flash > 0) { mat.emissive.set('#FFFFFF'); mat.emissiveIntensity = 0.75; }
    else if (frozen) { mat.emissive.set('#3BA9F5'); mat.emissiveIntensity = 0.55; }
    else mat.emissiveIntensity = 0;
  }

  /* ---------- Kamera ---------- */
  let mode = 'KEJAR';
  let sideMix = 0;            // 0 = kejar (belakang), 1 = samping (atas)
  let intro = 0;
  let time = 0;
  const camPos = new THREE.Vector3(-8, 2, 0);
  const camLook = new THREE.Vector3();
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3(), vD = new THREE.Vector3();
  let snap = true;

  function updateCamera(dt, player, shake, playing) {
    const aspect = camera.aspect;
    const px = wx(player.x), pz = wz(player.y);
    const portrait = THREE.MathUtils.clamp((1.35 - aspect) / 0.8, 0, 1);

    // Kamera kejar: di belakang & atas WBC-01
    const follow = THREE.MathUtils.lerp(0.72, 0.95, portrait);
    vA.set(px - 3.0 - portrait * 0.9, 2.0 + portrait * 0.75, pz * follow);
    vB.set(px + 2.7, -0.6 + portrait * 0.15, pz * THREE.MathUtils.lerp(0.82, 0.97, portrait));

    // Kamera samping: seluruh arena terlihat seperti versi 2D
    const vfov = THREE.MathUtils.degToRad(46);
    const dist = Math.max(4.9 / Math.tan(vfov / 2) * 0.78, 6.75 / (Math.tan(vfov / 2) * aspect));
    vC.set(0, dist * 0.84, dist * 0.54);
    vD.set(0, 0, 0.12);

    sideMix = THREE.MathUtils.damp(sideMix, mode === 'SAMPING' ? 1 : 0, 6, dt);
    if (snap) sideMix = mode === 'SAMPING' ? 1 : 0;
    vA.lerp(vC, sideMix); vB.lerp(vD, sideMix);

    if (intro > 0 && playing) {
      // Pembuka level: kamera mengitari WBC-01 dari depan
      intro = Math.max(0, intro - dt);
      const k = THREE.MathUtils.smootherstep(1 - intro / 1.5, 0, 1);
      const ang = Math.PI * k;
      vC.set(px + Math.cos(ang) * 1.9, 0.55 + k * 1.1, pz + Math.sin(ang) * 1.9);
      vD.set(px, 0.05, pz);
      vA.lerp(vC, 1 - k * k); vB.lerp(vD, 1 - k * k);
      camPos.copy(vA); camLook.copy(vB);
    } else {
      const f = snap ? 1 : 1 - Math.exp(-9 * dt);
      camPos.lerp(vA, f); camLook.lerp(vB, f);
    }
    snap = false;
    camera.fov = THREE.MathUtils.lerp(58 + portrait * 14, 46, sideMix);
    camera.position.copy(camPos);
    if (shake > 0 && !reducedMotion) {
      const a = Math.min(shake, 0.5) * 0.22;
      camera.position.x += (Math.random() - 0.5) * a;
      camera.position.y += (Math.random() - 0.5) * a;
      camera.position.z += (Math.random() - 0.5) * a;
    }
    camera.lookAt(camLook);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const d = THREE.MathUtils.lerp(0, dist, sideMix);
    scene.fog.near = 6 + d * 1.1;
    scene.fog.far = 21 + d * 1.3;
  }

  /** Proyeksi titik arena -> piksel layar. */
  const pv = new THREE.Vector3();
  function project(x, y, h = 0) {
    pv.set(wx(x), h, wz(y)).applyMatrix4(camera.matrixWorldInverse);
    const behind = pv.z > -0.1;
    pv.applyMatrix4(camera.projectionMatrix);
    return { x: (pv.x * 0.5 + 0.5) * width, y: (0.5 - pv.y * 0.5) * height, behind };
  }

  /* ---------- Lapisan teks & bar HP ---------- */
  let topSafe = 100;
  function drawOverlay(game) {
    octx.clearRect(0, 0, width, height);
    octx.textAlign = 'center';
    octx.lineJoin = 'round';

    game.enemies.forEach((e) => {
      if (e.hp >= e.maxHp || e.entering) return;
      const p = project(e.x, e.y, e.radius * S * 1.9);
      if (p.behind) return;
      const w = 44;
      octx.fillStyle = 'rgba(15,23,42,0.85)'; octx.beginPath(); octx.roundRect(p.x - w / 2 - 1.5, p.y - 1.5, w + 3, 8, 4); octx.fill();
      octx.fillStyle = '#4ADE80'; octx.beginPath(); octx.roundRect(p.x - w / 2, p.y, Math.max(2, w * Math.max(0, e.hp / e.maxHp)), 5, 2.5); octx.fill();
    });

    const label = (text, x, y, size, fill) => {
      octx.font = `700 ${size}px "Bricolage Grotesque Variable", sans-serif`;
      octx.lineWidth = size * 0.26; octx.strokeStyle = '#091022';
      octx.strokeText(text, x, y); octx.fillStyle = fill; octx.fillText(text, x, y);
    };
    game.phagocytes.forEach((ph) => {
      const p = project(ph.x, ph.y, 0.75);
      if (!p.behind) label('MAKROFAG', p.x, p.y, 13, '#BFDBFE');
    });

    game.lightningArcs.forEach((arc) => {
      const a = project(arc.x1, arc.y1), b = project(arc.x2, arc.y2);
      if (a.behind || b.behind) return;
      octx.globalAlpha = Math.min(1, arc.life * 3);
      octx.beginPath(); octx.moveTo(a.x, a.y);
      for (let i = 1; i < 5; i++) octx.lineTo(a.x + ((b.x - a.x) * i) / 5 + (Math.random() - 0.5) * 26, a.y + ((b.y - a.y) * i) / 5 + (Math.random() - 0.5) * 26);
      octx.lineTo(b.x, b.y);
      octx.strokeStyle = '#C084FC'; octx.lineWidth = 8; octx.stroke();
      octx.strokeStyle = '#FEF9C3'; octx.lineWidth = 2.5; octx.stroke();
      octx.globalAlpha = 1;
    });

    const size = Math.max(14, Math.min(22, width / 48));
    game.floatingTexts.forEach((ft) => {
      const p = project(ft.x, ft.y, 0.35 + ft.life * 0.6);
      if (p.behind) return;
      octx.globalAlpha = Math.max(0, 1 - (ft.life / ft.maxLife) ** 2);
      octx.font = `700 ${size}px "Bricolage Grotesque Variable", sans-serif`;
      const full = octx.measureText(ft.text).width + 24;
      const fit = Math.min(1, width / full), half = (full * fit) / 2;
      label(ft.text, Math.max(half, Math.min(width - half, p.x)), Math.max(topSafe, Math.min(height - 40, p.y)), size * fit, ft.color);
    });
    octx.globalAlpha = 1;
  }

  /* ---------- Sinkronisasi per frame ---------- */
  const faceEnemy = () => -Math.PI / 2 + sideMix * 0.75;
  const pitch = () => THREE.MathUtils.lerp(-0.3, -0.75, sideMix);

  function syncHero(player, dead) {
    const h = hero.root;
    const blink = player.invulnTimer > 0 && player.shieldTimer <= 0 && player.hitAnimTimer <= 0 && intro <= 0 && Math.floor(player.invulnTimer * 14) % 2 === 0;
    h.visible = !dead && !blink;
    const x = wx(player.x), z = wz(player.y);
    const bob = Math.sin(player.animPhase * 0.6) * 0.035;
    h.position.set(x, bob, z);
    const r = 0.31 * heroSize;
    const squash = Math.sin(player.animPhase) * 0.025;
    h.scale.set(r * (1 + squash), r * (1 - squash), r);
    const vx = player.vx / player.speed, vy = player.vy / player.speed;
    h.rotation.y = Math.PI / 2 - sideMix * 0.75 - vy * 0.22 * (1 - sideMix);
    h.rotation.x = THREE.MathUtils.lerp(0, -0.45, sideMix) + vx * 0.18;
    h.rotation.z = THREE.MathUtils.damp(h.rotation.z, vy * 0.42 + (player.hitAnimTimer > 0 ? Math.sin(player.hitAnimTimer * 40) * 0.25 : 0), 0.5, 1);
    hero.gun.position.z = 0.95 - (player.shootAnimTimer > 0 ? 0.2 : 0);
    hero.muzzleMat.color.set(player.weapon === 'ROCKET' ? '#FF6B5E' : player.weapon === 'DOUBLE' ? '#FFD166' : '#53F0E5');
    hero.shield.visible = player.shieldTimer > 0 && (player.shieldTimer > 2 || Math.floor(player.shieldTimer * 8) % 2 === 0);
    hero.shield.rotation.y = time * 0.7;
    const power = 0.75 + Math.max(0, vx) * 0.6 + (player.turboTimer > 0 ? 0.9 : 0) + Math.random() * 0.25;
    hero.flames.forEach((f) => f.scale.set(1, power, 1));
    hero.flameMat.color.set(player.turboTimer > 0 ? '#FFB340' : '#3FC6FF').multiplyScalar(1.6);
    hero.mat.emissive.set(player.hitAnimTimer > 0 ? '#F05252' : player.rapidTimer > 0 ? '#22C55E' : '#000000');
    hero.mat.emissiveIntensity = player.hitAnimTimer > 0 ? 0.7 : 0.22;
    heroLight.position.set(x + 1.3, 0.7, z);
    if (!dead) shadow(x, z, 0.46);
    aim.visible = !dead && intro <= 0;
    aim.position.set(x + 0.5, 0, z + 0.04);
  }

  function syncShots() {
    // Hanya instance aktif yang dikirim ke GPU
    let core = 0, glow = 0, bit = 0;
    projectilePool.forEach((p) => {
      if (!p.active) return;
      const mine = p.owner === 'PLAYER';
      const r = p.radius * S;
      dummy.position.set(wx(p.x), 0, wz(p.y));
      dummy.rotation.set(0, -Math.atan2(p.vy, p.vx), 0);
      if (p.style === 'ROCKET') {
        const v = view(p, 'rocket', () => ({ root: createRocket() }));
        v.root.position.copy(dummy.position);
        v.root.rotation.set(0, Math.PI / 2 - Math.atan2(p.vy, p.vx), time * 6);
        v.root.scale.setScalar(0.14);
      } else {
        dummy.scale.set(mine ? r * 2.6 : r * 0.75, r * (mine ? 0.55 : 0.75), r * (mine ? 0.55 : 0.75));
        dummy.updateMatrix();
        shotCore.setMatrixAt(core, dummy.matrix);
        shotCore.setColorAt(core++, color.set(p.color).lerp(WHITE, 0.55).multiplyScalar(2.2));
      }
      dummy.scale.set(mine ? r * 4 : r * 1.45, r * 1.45, r * 1.45);
      dummy.updateMatrix();
      shotGlow.setMatrixAt(glow, dummy.matrix);
      shotGlow.setColorAt(glow++, color.set(p.color).multiplyScalar(1.4));
      if (!mine) shadow(wx(p.x), wz(p.y), 0.16);
    });
    dummy.rotation.set(0, 0, 0);
    particlePool.forEach((p) => {
      if (!p.active) return;
      dummy.position.set(wx(p.x), p.h * S, wz(p.y));
      dummy.scale.setScalar(p.size * S * p.alpha);
      dummy.updateMatrix();
      bits.setMatrixAt(bit, dummy.matrix);
      bits.setColorAt(bit++, color.set(p.color));
    });
    shotCore.count = core; shotGlow.count = glow; bits.count = bit;
    [shotCore, shotGlow, bits].forEach((m) => { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; });
  }

  function render({ game, player, playing, dead }, dt, rawDt) {
    if (playing) { time += dt; watchFps(rawDt); }
    stamp++; shadowCount = 0;
    if (camera.view) camera.clearViewOffset();
    if (env.zoneIndex !== game.levelIndex) applyZone(game.levelIndex);
    updateCamera(dt || 0.0001, player, playing ? game.screenShake : 0, playing);
    env.update(playing ? dt : 0, time, (player.turboTimer > 0 ? 4.2 : 2.4) * (sideMix > 0.5 ? 0.5 : 1), sideMix > 0.5);

    const frozen = game.freezeTimer > 0;
    game.enemies.forEach((e) => {
      const v = view(e, `enemy-${e.type}`, () => { const a = createEnemyModel(e.type); addBoundAntibodies(a); return a; });
      const x = wx(e.x), z = wz(e.y);
      v.root.position.set(x, Math.sin(e.phase * 0.8) * 0.05, z);
      v.root.rotation.set(pitch(), faceEnemy(), Math.sin(e.phase) * 0.1);
      v.root.scale.setScalar(e.radius * S * 1.12);
      v.animate(e.phase / 4.5);
      v.bound.visible = e.antibodyBound;
      tint(v.mat, e.hitFlash, frozen);
      shadow(x, z, e.radius * S * 1.4);
    });

    if (game.boss) {
      const b = game.boss;
      const v = view(b, `boss-${b.type}`, () => createBossModel(b.type));
      const x = wx(b.x), z = wz(b.y);
      const rage = b.phase >= 2 ? 1 + Math.sin(time * 9) * 0.025 * b.phase : 1;
      v.root.position.set(x, 0.12 + Math.sin(time * 1.6) * 0.06, z);
      v.root.rotation.set(pitch(), faceEnemy(), Math.sin(time * 1.4) * 0.07);
      v.root.scale.setScalar(b.radius * S * rage);
      v.animate(time * (frozen ? 0.25 : 1));
      tint(v.mat, b.hitFlash, frozen);
      if (b.phase >= 2 && b.hitFlash <= 0 && !frozen) { v.mat.emissive.set('#FF3B1F'); v.mat.emissiveIntensity = 0.12 + 0.12 * Math.sin(time * 9); }
      shadow(x, z, b.radius * S * 1.4);
    }

    game.phagocytes.forEach((ph) => {
      const v = view(ph, 'macrophage', createMacrophage);
      v.root.position.set(wx(ph.x), 0, wz(ph.y));
      v.root.rotation.set(0, Math.PI / 2, 0);
      v.root.scale.setScalar(ph.radius * S * (ph.engulfAnim > 0 ? 1 + Math.sin(ph.engulfAnim * 20) * 0.12 : 1));
      v.animate(time, Math.max(0, ph.engulfAnim));
      shadow(wx(ph.x), wz(ph.y), 0.6);
    });
    game.antibodies.forEach((ab) => {
      const v = view(ab, 'antibody', () => ({ root: new THREE.Mesh(antibodyGeometry(), goldMat) }));
      v.root.position.set(wx(ab.x), 0, wz(ab.y));
      // Kedua lengan Y mengarah ke depan sambil berputar pada sumbunya
      v.root.rotation.order = 'ZYX';
      v.root.rotation.set(0, ab.rot, -Math.PI / 2 + 0.25);
      v.root.scale.setScalar(0.17);
    });
    game.powerups.forEach((pw) => {
      const v = view(pw, `power-${pw.type}`, () => createPowerup(pw.type));
      v.root.position.set(wx(pw.x), 0.06 + Math.sin(pw.bobPhase) * 0.06, wz(pw.y));
      v.root.scale.setScalar(0.23);
      v.animate(time);
      shadow(wx(pw.x), wz(pw.y), 0.32);
    });

    syncHero(player, dead);
    syncShots();
    sweep();
    shadows.count = shadowCount;
    shadows.instanceMatrix.needsUpdate = true;

    if (level === 2 && composer) composer.render();
    else renderer.render(scene, camera);
    drawOverlay(game);
  }

  /** Geseran jari (piksel) -> perpindahan pada arena, sesuai kamera aktif. */
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const ndc = new THREE.Vector2();
  function dragDelta(x0, y0, x1, y1) {
    const hit = (x, y, out) => {
      ndc.set((x / width) * 2 - 1, 1 - (y / height) * 2);
      ray.setFromCamera(ndc, camera);
      return ray.ray.intersectPlane(plane, out);
    };
    const a = hit(x0, y0, vC), b = hit(x1, y1, vD);
    if (!a || !b) return { dx: 0, dy: 0 };
    const cap = (v) => Math.max(-90, Math.min(90, v / S));
    return { dx: cap(b.x - a.x), dy: cap(b.z - a.z) };
  }

  /* ---------- Adegan menu: tokoh terpilih di dalam zona berikutnya ---------- */
  const menuFoes = [
    { type: 'MUTANT_VIRUS', x: -4.6, y: 0.75, z: -1.75, s: 0.52 },
    { type: 'BACTERIA', x: -3.1, y: -0.35, z: 1.15, s: 0.33 },
    { type: 'VIRUS', x: -6.2, y: 0.2, z: 0.5, s: 0.42 },
    { type: 'PARASITE', x: -8.4, y: 0.9, z: 1.9, s: 0.55 }
  ];
  const turn = { x: 0, y: 0 };
  function renderMenu({ zone, pointer }, dt) {
    time += dt; stamp++; shadowCount = 0;
    if (env.zoneIndex !== zone) applyZone(zone);
    env.update(dt, time, 0.55, false);
    const portrait = camera.aspect < 1;
    const k = 1 - Math.exp(-4 * dt);
    turn.x += (pointer.x - turn.x) * k; turn.y += (pointer.y - turn.y) * k;

    const h = hero.root, s = 0.4 * heroSize;
    h.visible = true;
    h.position.set(0, Math.sin(time * 1.3) * 0.05, 0);
    h.scale.setScalar(s);
    h.rotation.set(turn.y * 0.16, Math.PI / 2 + 0.5 - turn.x * 0.35, Math.sin(time * 0.9) * 0.05);
    hero.shield.visible = false;
    hero.gun.position.z = 0.95;
    hero.muzzleMat.color.set('#53F0E5');
    hero.mat.emissive.set('#000000');
    hero.flames.forEach((f) => f.scale.set(1, 0.7 + Math.random() * 0.2, 1));
    hero.flameMat.color.set('#3FC6FF').multiplyScalar(1.6);
    heroLight.position.set(1.4, 0.9, 0.8);
    shadow(0, 0, 0.6);
    aim.visible = false;

    menuFoes.forEach((f, i) => {
      const v = view(f, `menu-${f.type}`, () => createEnemyModel(f.type));
      v.root.position.set(f.x, f.y + Math.sin(time * 0.8 + i * 2) * 0.12, f.z);
      v.root.rotation.set(0, Math.PI / 2, Math.sin(time * 0.6 + i) * 0.12);
      v.root.scale.setScalar(f.s);
      v.animate(time * 0.7 + i);
    });
    shotCore.count = shotGlow.count = bits.count = 0;
    sweep();
    shadows.count = shadowCount;
    shadows.instanceMatrix.needsUpdate = true;

    camera.fov = portrait ? 50 : 40;
    const short = portrait && camera.aspect > 0.5; // HP pendek: tokoh lebih kecil & lebih tinggi agar tidak tertutup tombol
    camera.position.set(short ? 3.8 : portrait ? 3.6 : 2.9, 0.42, 0.25);
    camera.lookAt(0, 0.04, 0);
    // Geser adegan ke kanan (mendatar) atau ke atas (tegak) agar tidak tertutup teks
    camera.setViewOffset(width, height, portrait ? 0 : -width * 0.22, short ? height * 0.1 : portrait ? height * 0.03 : 0, width, height);
    camera.updateMatrixWorld();
    scene.fog.near = 5; scene.fog.far = 17;
    if (level === 2 && composer) composer.render();
    else renderer.render(scene, camera);
    octx.clearRect(0, 0, width, height);
  }

  return {
    render, renderMenu, resize,
    setTopSafe(px) { topSafe = px; }, setQuality, setHero, dragDelta, project,
    setCameraMode(m) { mode = m; },
    startLevel() { intro = reducedMotion ? 0 : 1.5; snap = true; },
    get stats() { return { level, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }; }
  };
}
