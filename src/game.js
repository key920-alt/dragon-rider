'use strict';
const W = 360; let H = 640, SC = 2;
const cv = document.getElementById('cv'), x = cv.getContext('2d');
const IMG = {}, WHT = {};
const TAU = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v;
const store = { get() { try { return JSON.parse(localStorage.getItem('dragonsky') || '{}'); } catch (e) { return {}; } }, set(o) { try { localStorage.setItem('dragonsky', JSON.stringify(o)); } catch (e) {} } };
const SAVE = Object.assign({ best: 0, stage: '', job: 'archer', hair: 0, cloth: 0, mute: false }, store.get());
const save = () => store.set(SAVE);

/* 빛나는 탄환은 미리 그려 두고 찍는다 (폰 성능) */
const GLOW = {};
function mk(w, h, f) { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); f(g, w, h); return { c, w, h }; }
function halo(g, w, h, col, a) { const r = g.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2); r.addColorStop(0, col); r.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = r; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
function dot(g, cx, cy, r, c) { g.fillStyle = c; for (let i = -r; i < r; i++) { const q = Math.round(Math.sqrt(r * r - (i + .5) * (i + .5))); g.fillRect(cx - q, cy + i, q * 2, 1); } }
function ball(c1, c2, r) { return mk(r * 6, r * 6, (g, w) => { halo(g, w, w, c1, .75); const m = w / 2; dot(g, m, m, r, c2); dot(g, m, m, r - 1, c1); dot(g, m, m, Math.max(1, r - 3), '#fff'); }); }
function arrow(aura, c1, c2) { return mk(28, 44, (g, w, h) => {
  if (aura) { g.save(); g.scale(1, h / w); halo(g, w, w, c1, .8); g.restore(); }
  const m = w / 2; g.fillStyle = c2; g.fillRect(m - 1, 14, 2, 17); g.fillStyle = c1; g.fillRect(m - 3, 25, 2, 7); g.fillRect(m + 1, 25, 2, 7);
  g.fillStyle = '#fff'; g.fillRect(m - 1, 10, 2, 5); g.fillRect(m - 2, 12, 4, 3); g.fillRect(m - 3, 14, 6, 1);
  if (aura) { g.fillStyle = c1; g.globalAlpha = .8; g.fillRect(m - 6, 16, 1, 12); g.fillRect(m + 5, 16, 1, 12); g.fillRect(m - 5, 13, 1, 4); g.fillRect(m + 4, 13, 1, 4); }
}); }
function buildGlow() {
  GLOW.eb = ball('#ff3cc8', '#7a10a0', 5); GLOW.er = ball('#ff5a3c', '#8a1020', 5); GLOW.eg = ball('#7ae04a', '#1c6c38', 5); GLOW.ev = ball('#b07aff', '#4a20a0', 4); GLOW.eB = ball('#ffb03c', '#a03a10', 8);
  GLOW.a0 = arrow(0, '#7affb0', '#30b878'); GLOW.a1 = arrow(1, '#40ffa0', '#30d888'); GLOW.a2 = arrow(1, '#a0ffd0', '#ffe27a');
  GLOW.orb = mk(18, 18, (g, w) => { halo(g, w, w, '#40d8ff', .7); g.fillStyle = '#0c4a7a'; g.beginPath(); g.moveTo(9, 3); g.lineTo(13, 9); g.lineTo(9, 15); g.lineTo(5, 9); g.fill(); g.fillStyle = '#6cf0ff'; g.beginPath(); g.moveTo(9, 5); g.lineTo(11.5, 9); g.lineTo(9, 13); g.lineTo(6.5, 9); g.fill(); g.fillStyle = '#fff'; g.fillRect(8, 6, 1, 3); });
  GLOW.fire = ['#fff6b0', '#ffd23c', '#ff8a2a', '#e8482a'].map(c => mk(32, 32, (g, w) => { halo(g, w, w, c, .8); dot(g, 16, 16, 6, c); }));
  GLOW.hurt = mk(80, 80, (g, w) => halo(g, w, w, '#40ffa0', .5));
}
const spr = (n, X, Y, k = 1, white) => { const i = white ? WHT[n] : IMG[n]; x.drawImage(i, Math.round((X - i.width * k / 2) * SC) / SC, Math.round((Y - i.height * k / 2) * SC) / SC, i.width * k, i.height * k); };
const glow = (g, X, Y, k = 1, a = 0) => { if (a) { x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(g.c, -g.w * k / 2, -g.h * k / 2, g.w * k, g.h * k); x.restore(); } else x.drawImage(g.c, X - g.w * k / 2, Y - g.h * k / 2, g.w * k, g.h * k); };

/* 소리 */
let AC = null, lastS = {};
function sfx(n) {
  if (SAVE.mute || !AC || G.mode === 'title') return; const t = AC.currentTime; if (t - (lastS[n] || 0) < .05) return; lastS[n] = t;
  const S = { shot: ['square', 760, 420, .05, .012], hit: ['square', 220, 120, .05, .02], kill: ['sawtooth', 340, 60, .18, .05], orb: ['sine', 900, 1500, .07, .04], graze: ['triangle', 1800, 2200, .04, .03], lv: ['triangle', 520, 1560, .4, .09], hurt: ['sawtooth', 300, 50, .45, .12], ult: ['sawtooth', 90, 900, .8, .1], boom: ['sawtooth', 160, 30, .9, .12], warn: ['square', 440, 440, .18, .05] }[n];
  const o = AC.createOscillator(), g = AC.createGain(); o.type = S[0]; o.frequency.setValueAtTime(S[1], t); o.frequency.exponentialRampToValueAtTime(S[2], t + S[3]); g.gain.setValueAtTime(S[4], t); g.gain.exponentialRampToValueAtTime(.0001, t + S[3]); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + S[3]);
}
const buzz = m => { try { navigator.vibrate && navigator.vibrate(m); } catch (e) {} };

const SK = {
  atk:    { n: '날카로운 일격', d: () => `공격력 +${CFG.skill.atk * 100 | 0}%`, i: '⚔️', m: 5 },
  rate:   { n: '빠른 손놀림', d: () => `연사 속도 +${CFG.skill.rate * 100 | 0}%`, i: '💨', m: 5 },
  pierce: { n: '관통 화살', d: () => '화살이 적을 하나 더 뚫어요', i: '🏹', m: 3, job: 'archer' },
  homing: { n: '유도 화살', d: l => `적을 쫓아가는 화살 ${l + 1}발`, i: '🎯', m: 3, job: 'archer' },
  split:  { n: '분열 화살', d: () => '맞으면 양옆으로 갈라져요', i: '✨', m: 3, job: 'archer' },
  blade:  { n: '바람 칼날', d: () => '용 주위를 도는 칼날 +1', i: '🌀', m: 4, job: 'archer' },
  breath: { n: '화염 브레스', d: () => `브레스 피해 +${CFG.skill.breath * 100 | 0}%, 더 넓게`, i: '🔥', m: 3 },
  magnet: { n: '구슬 자석', d: () => '더 멀리서 구슬을 끌어와요', i: '🧲', m: 3 },
  shield: { n: '수호 보호막', d: () => '피해를 한 번 막아 줘요', i: '🛡️', m: 9 },
  heal:   { n: '요정의 이슬', d: () => '하트 1개 회복', i: '💗', m: 9 },
};
let G = window.G = { mode: 'title', t: 0 };
const D = window.DBG = { god: false, bot: null, stats: {} };
const sizeB = () => CFG.size.boss;

function fresh(mode) {
  return { mode, king: KING.on, job: SAVE.job, combo: 0, comboT: 0, t: 0, sub: 1, tl: {}, bs: [], inp: { n: 0, far: 0, fake: 0, key: 0, gap: 0, last: 0, sv: [] }, hz: [], gust: null, dark: 0, flames: [], zt: { wind: 4, ice: 2, lava: 2, flame: 4 }, run: 0, loop: 0, wt: 0, spawnT: 1.2, elite: false, score: 0, kills: 0, hits: 0, ults: 0, saves: 0, graze: 0,
    p: { x: W / 2, y: H * .78, tx: W / 2, ty: H * .78, hp: CFG.player.hearts, inv: 1, shield: 0, fire: 0, br: 1.5, brOn: 0, brT: 0, vx: 0, hom: 0 },
    lv: 1, xp: 0, sk: {}, ult: CFG.ult.start, g: 0, u: null, pend: 0,
    mobs: [], eb: [], pb: [], orbs: [], fx: [], txt: [], boss: null, shake: 0, flash: 0, bgy: 0, banner: null };
}
function start() {
  G = window.G = fresh('play');
  say('1-1 · ' + Z().n, Z().d);
}
const say = (a, b, t = 2.2) => G.banner = { a, b, t, T: t };
const stage = () => { let s = 0; CFG.weapon.levels.forEach((l, i) => { if (G.lv >= l) s = i; }); return s; };
/* 점수는 반드시 여기로만 더한다. 무엇으로 얻었는지 함께 적어 두어 서버가 다시 계산할 수 있다 */
const sc = (k, v) => { G.score += v; G.tl[k] = (G.tl[k] || 0) + 1; };
const need = () => CFG.xp.base + CFG.xp.grow * (G.lv - 1);
const loopK = () => 1 + CFG.loop.hp * G.loop, shotK = () => Math.min(CFG.loop.shotMax, 1 + CFG.loop.shot * G.loop);
const atk = () => JC().dmg * (1 + CFG.skill.atk * (G.sk.atk || 0));
/* 두 바퀴째(5-1)부터 공격이 촘촘해진다 */
const dense = () => Math.min(CFG.loop.denseMax, 1 + CFG.loop.dense * Math.max(0, G.loop - ZONES.length + 1));
function gauge(v) { if (G.u || G.ult >= CFG.ult.max) return; G.g += v; if (G.g >= CFG.ult.need) { G.g -= CFG.ult.need; G.ult++; if (G.ult >= CFG.ult.max) G.g = 0; sfx('lv'); pop(G.p.x, G.p.y - 40, '필살기 충전!', '#ffd23c'); } }
const pop = (X, Y, s, c = '#fff', z = 11) => { if (G.txt.length < 40) G.txt.push({ x: X, y: Y, s, c, z, t: .8 }); };
function burst(X, Y, n, cols, sp = 120) { for (let i = 0; i < n && G.fx.length < 320; i++) { const a = R(0, TAU), v = R(.3, 1) * sp; G.fx.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: R(.25, .6), T: .6, c: cols[i % cols.length], z: R(1.5, 4) }); } }
function ring(X, Y, r, c, t = .4) { G.fx.push({ ring: 1, x: X, y: Y, r, c, t, T: t }); }

/* ---- 적 ---- */
function mob(k, X, Y, o = {}) { const c = CFG.mob[k]; G.mobs.push(Object.assign({ k, x: X, y: Y, x0: X, hp: c.hp * loopK(), max: c.hp * loopK(), t: 0, f: R(.6, c.fire), r: k === 'elite' ? 30 : k === 'golem' ? 18 : 15, w: 0, burn: 0 }, o)); }
function spawn() {
  const p = waveP(), q = Math.random();
  if (p < .16 || q < .38) { const n = p < .16 ? 4 : 5, side = Math.random() < .5 ? 1 : -1, c = R(90, W - 90); for (let i = 0; i < n; i++) mob('bat', c, -20 - i * 30, { side, amp: 60 }); }
  else if (q < .7) { const n = p < .5 ? 2 : 3; for (let i = 0; i < n; i++) mob('slime', W * (i + 1) / (n + 1) + R(-14, 14), -24 - i * 16); }
  else { const n = p < .55 ? 1 : 2; for (let i = 0; i < n; i++) mob(Z().heavy, n === 1 ? R(70, W - 70) : 80 + i * 200, -28, { stopY: R(90, 170) }); if (p > .4) for (let i = 0; i < 3; i++) mob('bat', R(60, W - 60), -60 - i * 26, { side: i % 2 ? 1 : -1, amp: 40 }); }
}
const shot = (X, Y, a, v, g = 'eb', o = {}) => { if (G.eb.length < 420) G.eb.push(Object.assign({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g, r: g === 'eB' ? 7 : 4, t: 0 }, o)); };
const aim = (X, Y) => Math.atan2(G.p.y - Y, G.p.x - X);
function mobs(dt) {
  for (const m of G.mobs) {
    const c = CFG.mob[m.k]; m.t += dt; m.w -= dt;
    if (m.burn > 0) { m.burn -= dt; hurt(m, CFG.breath.burn * dt * 5, 1); }
    if (m.k === 'bat') { m.y += c.speed * dt; m.x = m.x0 + Math.sin((m.y + 40) / 62) * m.amp * m.side; }
    else if (m.k === 'slime') { m.y += c.speed * dt; m.x = m.x0 + Math.sin(m.t * 1.4) * 18; }
    else if (m.k === 'mush' || m.k === 'golem') { if (m.y < m.stopY || m.t > 11) m.y += c.speed * dt * (m.t > 11 ? 2 : 1.6); else m.x += Math.sin(m.t * 1.2) * 14 * dt; }
    else { if (m.y < 130) m.y += c.speed * dt; m.x = W / 2 + Math.sin(m.t * .7) * 90; }
    m.f -= dt;
    if (m.f <= 0 && m.y > 20 && m.y < H * .6 && !G.u) {
      m.f = c.fire * R(.9, 1.15) / dense(); const s = c.shot * shotK(), a = aim(m.x, m.y), q = Z().col;
      if (m.k === 'bat') shot(m.x, m.y, a, s, q.bat);
      else if (m.k === 'slime') { const n = 7, o = R(0, 1); for (let i = 0; i < n; i++) shot(m.x, m.y, o + i * TAU / n, s, q.slime); }
      else if (m.k === 'mush') for (let i = -1; i < 2; i++) shot(m.x, m.y, a + i * .26, s, q.fan);
      else if (m.k === 'golem') { m.n = (m.n || 0) + 1; if (m.n % 2) shot(m.x, m.y, a, s * .85, q.big, { r: 7, pop: 1.1, sp: s * .85, bits: 8 }); else for (let i = -2; i < 3; i++) shot(m.x, m.y, a + i * .24, s * 1.1, q.fan); }
      else { m.n = (m.n || 0) + 1; if (m.n % 2) for (let i = 0; i < 16; i++) shot(m.x, m.y, i * TAU / 16 + m.n * .2, s, q.slime); else for (let i = -2; i < 3; i++) shot(m.x, m.y, a + i * .2, s * 1.3, q.fan); }
    }
  }
  G.mobs = G.mobs.filter(m => m.hp > 0 && m.y < H + 40);
}
function hurt(m, d, quiet) {
  if (m.hp <= 0 || m.wait > 0) return; m.hp -= d; if (!quiet) { m.w = .06; sfx('hit'); }
  D.stats.dmg = (D.stats.dmg || 0) + d;
  if (m.boss) { if (m.hp <= 0) { if (BD(m).revive && !m.rev) revive(m); else bossDie(); } return; }
  if (m.hp <= 0) {
    const c = CFG.mob[m.k]; G.kills++; sc('k' + G.loop + m.k, Math.round(c.score * zoneMul())); gauge(m.k === 'elite' ? 40 : CFG.ult.kill); sfx('kill');
    burst(m.x, m.y, m.k === 'elite' ? 40 : 12, { bat: ['#b48ae8', '#fff', '#7e54c0'], slime: ['#b4f47a', '#fff', '#34a058'], mush: ['#ff7a5c', '#fff4d8', '#e03c4c'], elite: ['#ffd23c', '#fff', '#b4f47a'], golem: ['#c8d8f0', '#fff', '#7088b8'] }[m.k]); if (Z().gim === 'dark' && m.k === 'slime' && Math.random() < .6) flame(m.x, m.y); ring(m.x, m.y, m.k === 'elite' ? 90 : 34, '#fff', .3);
    for (let i = 0; i < c.orb; i++) G.orbs.push({ x: m.x + R(-14, 14), y: m.y + R(-10, 10), vy: R(-60, -20), t: 0 });
    if (m.k === 'elite') { G.shake = .4; G.eb.forEach(b => b.dead = 1); }
  }
}

/* ---- 보스: 요정 여왕 ---- */
function bossIn() { const id = Z().boss, B = BOSS[id], hp = CFG.boss.hp * loopK() * B.hpK; G.boss = { boss: 1, id, x: W / 2, y: -90, hp, max: hp, t: 0, w: 0, st: 'in', pt: 0, n: 0, pat: null, burn: 0, rage: false, wait: 1, last: -1, r: 40 * sizeB(), t0: G.t }; say(B.n, B.d, 2.4); sfx('warn'); }
const PAT = [
  { n: '나선', time: 4.2, every: .1, f: (b, i, s) => { const k = b.rage ? 3 : 2; for (let j = 0; j < k; j++) shot(b.x, b.y, i * .23 + j * TAU / k, s, 'eb'); if (b.rage && i % 2 === 0) shot(b.x, b.y, -i * .19, s * .85, 'ev'); } },
  { n: '부채', time: 3.4, every: .55, f: (b, i, s) => { const a = aim(b.x, b.y), n = b.rage ? 9 : 7; for (let j = 0; j < n; j++) shot(b.x, b.y, a + (j - (n - 1) / 2) * .17, s * 1.25, 'er'); if (b.rage) for (let j = 0; j < 2; j++) shot(b.x, b.y, a, s * (1.6 + j * .25), 'er'); } },
  { n: '꽃고리', time: 4, every: .7, f: (b, i, s) => { const n = b.rage ? 26 : 22, gap = R(0, TAU); for (let j = 0; j < n; j++) { const a = j * TAU / n + i * .1; if (Math.abs(((a - gap + TAU * 3) % TAU)) > .5) shot(b.x, b.y, a, s * .9, 'eb'); } } },
  { n: '나비', time: 3.6, every: .32, f: (b, i, s) => { const k = i % 2 ? 1 : -1, o = 34 * sizeB(); shot(b.x + k * o, b.y - 6, Math.PI / 2 + k * R(.5, 1.7), s * 1.1, 'ev', { turn: .75, sp: s * 1.35 }); if (b.rage) shot(b.x - k * o, b.y - 6, Math.PI / 2 - k * R(.5, 1.7), s * 1.1, 'ev', { turn: .95, sp: s * 1.35 }); } },
  { n: '대구슬', time: 3, every: .85, f: (b, i, s) => { shot(b.x, b.y + 10, aim(b.x, b.y), s * .8, 'eB', { pop: 1.1, sp: s }); } },
];
function boss(dt) {
  const b = G.boss; if (!b) return; const B = BD(b); b.t += dt; b.w -= dt;
  const s = CFG.boss.shot * shotK() * (b.rage ? CFG.boss.rageK : 1), by = 78 + 62 * sizeB();
  if (b.st === 'in') { b.y += (by - b.y) * Math.min(1, dt * 2.4); if (b.t > 2) { b.st = 'gap'; b.wait = 0; b.pt = .3; } return; }
  if (b.st === 'ash') { b.pt -= dt; b.hp = b.max * B.revive * cl(1 - b.pt / 2.2, 0, 1); if (b.pt <= 0) { b.wait = 0; b.rage = true; b.st = 'gap'; b.pt = 1; ring(b.x, b.y, 260, '#6ad8ff', .8); G.shake = .5; say(B.rg[0], B.rg[1], 1.8); sfx('ult'); } return; }
  if (b.burn > 0) { b.burn -= dt; hurt(b, CFG.breath.burn * dt * 5, 1); if (!G.boss || b.wait) return; }
  if (diving(b, dt, by)) return;
  b.x += (W / 2 + Math.sin(b.t * .55) * (B.sway || 80) - b.x) * Math.min(1, dt * 4); b.y += (by + Math.sin(b.t * 1.1) * 9 - b.y) * Math.min(1, dt * 6);
  if (!b.rage && !B.revive && b.hp < b.max * CFG.boss.rage) { b.rage = true; b.st = 'gap'; b.pt = 1.6; G.eb.forEach(e => e.dead = 1); G.shake = .6; ring(b.x, b.y, 260, '#ff5a4a', .8); say(B.rg[0], B.rg[1], 1.8); sfx('boom'); return; }
  if (G.u) return;
  b.pt -= dt;
  if (b.st === 'gap' && b.pt <= CFG.boss.warn && !b.pat) { let i; do i = Math.random() * B.pat.length | 0; while (i === b.last); b.last = i; b.pat = B.pat[i]; }
  if (b.st === 'gap' && b.pt <= 0) { b.st = 'fire'; b.pt = b.pat.time; b.n = 0; b.ft = 0; }
  else if (b.st === 'fire') { b.ft -= dt; if (b.ft <= 0) { b.ft += (typeof b.pat.every === 'function' ? b.pat.every(b) : b.pat.every) / (b.pat.slow ? 1 : Math.sqrt(dense())); b.pat.f(b, b.n++, s); } if (b.pt <= 0) { b.st = 'gap'; b.pat = null; b.pt = CFG.boss.gap / dense() + CFG.boss.warn; } }
}
function bossDie() {
  const b = G.boss; D.stats.bossT = G.t - b.t0; G.boss = null; G.hz.length = 0; G.gust = null; G.score += Math.round(CFG.boss.score * zoneMul());
  const fast = Math.round(Math.max(0, CFG.score.par - (G.t - b.t0)) * CFG.score.fast * zoneMul()), clean = G.hits === (G.hit0 || 0) ? Math.round(CFG.score.clean * zoneMul()) : 0; G.score += fast + clean; G.bs.push([G.t - b.t0, clean ? 1 : 0]); G.hit0 = G.hits;
  say(clean ? '완벽한 승리!' : '승리!', `빠른 처치 +${fast.toLocaleString()}${clean ? ` · 무피해 +${clean.toLocaleString()}` : ''}`, 1.8); G.eb.forEach(e => e.dead = 1); G.mobs.forEach(m => m.hp = 0); G.shake = .9; G.flash = .5; sfx('boom'); buzz(80);
  for (let i = 0; i < 6; i++) { burst(b.x + R(-50, 50), b.y + R(-40, 40), 22, BD(b).cols, 220); ring(b.x + R(-30, 30), b.y + R(-30, 30), 80 + i * 26, i % 2 ? '#ffb6ec' : '#fff', .4 + i * .12); }
  G.clear = 1.8; G.p.inv = 5; G.orbs.forEach(o => o.go = 1); G.pend = 0;
}

/* ---- 초필살기: 천궁 폭우 ---- */
function useUlt() {
  if (G.mode !== 'play' || G.trap || G.u || G.ult < 1 || G.clear > 0) return false;
  if (G.pend > 0) { G.inp.sv.push(Math.round(performance.now() - G.pendAt)); G.pend = 0; G.saves++; pop(G.p.x, G.p.y - 44, '위기 탈출!', '#7affb0', 16); }
  G.ult--; G.ults++; G.u = { t: 0, tick: 0 }; G.eb.forEach(e => e.dead = 1); sfx('ult'); buzz([30, 30, 60]); return true;
}
function ult(dt) {
  const u = G.u; if (!u) return; u.t += dt; G.eb.length = 0; G.p.inv = Math.max(G.p.inv, CFG.ult.after);
  const c = CFG.ult; if (u.t < c.cutin) return;
  u.tick -= dt;
  if (u.tick <= 0) { u.tick += .1; const n = (c.time - c.cutin) / .1; G.shake = Math.max(G.shake, .12);
    G.mobs.slice().forEach(m => { if (m.y > -10) hurt(m, c.mobDmg * loopK() / n); }); if (G.boss) hurt(G.boss, G.boss.max * c.bossPct / n); }
  if (u.t >= c.time) { G.u = null; G.flash = .35; G.shake = .5; ring(W / 2, H / 2, 380, '#a0ffd0', .5); sfx('boom'); }
}

/* ---- 플레이어 ---- */
function player(dt) {
  const p = G.p, C = CFG.weapon, st = stage(), ox = p.x;
  p.x += (p.tx - p.x) * Math.min(1, dt * 26); p.y += (p.ty - p.y) * Math.min(1, dt * 26); p.vx += ((p.x - ox) / Math.max(dt, .001) - p.vx) * .15; p.inv -= dt;
  if (G.clear > 0) return;
  p.fire -= dt; const rate = JC().rate * (1 + CFG.skill.rate * (G.sk.rate || 0));
  if (p.fire <= 0 && !G.u) {
    p.fire = 1 / rate; sfx('shot'); FIRE[jid()](p, st, C.shots[st], atk() * C.dmgK[st]);
  }
  jobTick(dt);
  const B = CFG.breath, bl = G.sk.breath || 0; p.br -= dt;
  if (p.br <= 0 && !G.u) { p.br = B.every; p.brOn = B.time; }
  if (p.brOn > 0) {
    p.brOn -= dt; p.brT -= dt; const w = B.width * (1 + .25 * bl), rg = B.range * (1 + .15 * bl);
    for (let i = 0; i < 2; i++) if (G.fx.length < 320) { const a = R(-1, 1); G.fx.push({ fire: 1, x: p.x + a * 2, y: p.y - 36, vx: a * w * 1.6 + p.vx * .2, vy: -rg / .45, t: .45, T: .45, z: R(.7, 1.1) * (1 + .2 * bl) }); }
    if (p.brT <= 0) { p.brT = B.tick; const d = B.dmg * (1 + CFG.skill.breath * bl) * (1 + CFG.skill.atk * (G.sk.atk || 0)); for (const m of targets()) { const dy = p.y - 30 - m.y; if (dy > -m.r && dy < rg + m.r && Math.abs(m.x - p.x) < w * (.4 + .6 * cl(dy / rg, 0, 1)) + m.r) { hurt(m, d, 1); m.w = .05; m.burn = B.burnT; } } }
  }
  const orb = (G.sk.blade || 0) + (G.sk.orbit || 0); if (orb) { const n = orb; for (let i = 0; i < n; i++) { const a = G.t * 3.4 + i * TAU / n, X = p.x + Math.cos(a) * 48, Y = p.y + Math.sin(a) * 48; for (const m of targets()) if (Math.hypot(m.x - X, m.y - Y) < m.r + 9 && !(m.bc > G.t)) { m.bc = G.t + .25; hurt(m, atk() * CFG.skill.blade * 4); } } }
}
const targets = () => G.boss && !G.boss.wait ? [...G.mobs, G.boss] : G.mobs;
function pbul(dt) {
  const T = targets(), add = [], p = G.p, c = J().c2;
  for (const b of G.pb) {
    if (b.home) { b.t -= dt; const q = near(b.x, b.y), v = 420; if (q) { const a = Math.atan2(q.y - b.y, q.x - b.x); b.vx += (Math.cos(a) * v - b.vx) * dt * 7; b.vy += (Math.sin(a) * v - b.vy) * dt * 7; } if (b.t <= 0) b.dead = 1; }
    if (b.sw) {
      if (!b.back && (b.y < b.y0 - JC().reach || b.y < 14 || b.x < 6 || b.x > W - 6)) { b.back = 1; b.hit = []; b.d *= 1 + CFG.skill.back * (G.sk.back || 0); }
      if (b.back) { const dx = p.x - b.x, dy = p.y - 10 - b.y, q = Math.hypot(dx, dy) || 1, v = JC().backSpeed; b.vx += (dx / q * v - b.vx) * Math.min(1, dt * 9); b.vy += (dy / q * v - b.vy) * Math.min(1, dt * 9); b.t = (b.t || 0) + dt; if (q < 24 || b.t > 2.5) { b.dead = 1; continue; } }
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.fall && b.y > b.fall) { boomAt(b, {}, T); b.dead = 1; continue; }
    if (!b.sw && ((b.y < -30 && !b.fall) || b.x < -20 || b.x > W + 20 || b.y > H + 20)) { b.dead = 1; continue; }
    for (const m of T) if (m.hp > 0 && !b.hit.includes(m) && Math.abs(m.x - b.x) < m.r + b.r * .6 && Math.abs(m.y - b.y) < m.r + 8) {
      b.hit.push(m); hurt(m, b.d); if (G.fx.length < 250) burst(b.x, b.y - 6, 2, [c, '#fff'], 80); onHit(b, m, T, add);
      if (b.dead) break; if (b.p-- <= 0) { b.dead = 1; break; }
    }
  }
  G.pb = G.pb.filter(b => !b.dead).concat(add);
}
function ebul(dt) {
  const p = G.p, C = CFG.player, add = [];
  for (const b of G.eb) {
    if (b.dead) { if (G.fx.length < 260) G.fx.push({ x: b.x, y: b.y, vx: 0, vy: -30, t: .35, T: .35, c: '#ffe9fb', z: 3 }); continue; }
    b.t += dt;
    if (b.turn && b.t > b.turn) { const a = aim(b.x, b.y); b.vx = Math.cos(a) * b.sp; b.vy = Math.sin(a) * b.sp; b.turn = 0; } else if (b.turn) { b.vx *= 1 - dt * 1.2; b.vy *= 1 - dt * 1.2; }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.pop && b.t > b.pop) { b.dead = 2; const o = R(0, 1); const n = b.bits || 12; for (let i = 0; i < n; i++) add.push([b.x, b.y, o + i * TAU / n, b.sp, b.g === 'es' ? 'ei' : 'eb']); }
    if (b.x < -12 || b.x > W + 12 || b.y < -30 || b.y > H + 12) { b.dead = 3; continue; }
    const d = Math.hypot(b.x - p.x, b.y - p.y);
    if (d < C.hitR * CFG.size.player + b.r) { if (hitP()) b.dead = 1; }
    else if (d < C.grazeR && !b.gz && p.inv <= 0) { b.gz = 1; G.graze++; sc('gz', 20); gauge(CFG.ult.graze); sfx('graze'); burst(p.x + (b.x - p.x) * .7, p.y + (b.y - p.y) * .7, 2, ['#fff', '#ffd23c'], 60); }
  }
  G.eb = G.eb.filter(b => !b.dead); add.forEach(a => shot(a[0], a[1], a[2], a[3], a[4]));
  if (p.inv <= 0) for (const m of G.mobs) if (Math.hypot(m.x - p.x, m.y - p.y) < m.r * .8 + C.hitR) { hitP(); break; }
}
function hitP() {
  const p = G.p; if (p.inv > 0 || G.u || G.pend > 0 || G.clear > 0) return false; if (D.god) { p.inv = .5; G.hits++; return true; }
  if (G.trap) { wound(); return true; }
  if (p.shield > 0) { p.shield--; p.inv = 1; ring(p.x, p.y, 60, '#7ae0ff', .4); sfx('graze'); return true; }
  if (G.ult >= 1) { G.pend = CFG.ult.saveT; G.pendAt = performance.now(); sfx('warn'); buzz(20); } else wound(); return true;
}
function record() { if (G.trap) return; if (G.score > SAVE.best) SAVE.best = G.score; if (stageNo() > (SAVE.top || 0)) { SAVE.top = stageNo(); SAVE.stage = stageName(); } save(); TOUCH.end(); }
function wound() {
  const p = G.p; G.pend = 0; G.combo = 0; p.hp--; G.hits++; p.inv = CFG.player.inv; G.shake = .5; G.flash = .15; sfx('hurt'); buzz(120); burst(p.x, p.y, 24, ['#ff4a5e', '#ffcf7a', '#fff'], 180); ring(p.x, p.y, 70, '#ff4a5e', .4);
  G.eb.forEach(b => { if (Math.hypot(b.x - p.x, b.y - p.y) < 90) b.dead = 1; });
  if (p.hp <= 0) { record(); G.mode = 'dead'; const g = G; setTimeout(() => { if (g === G) UI.end(); }, 900); }
}
function orbs(dt) {
  const p = G.p, mg = CFG.xp.magnet * (1 + CFG.skill.magnet * (G.sk.magnet || 0));
  for (const o of G.orbs) {
    o.t += dt; const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < mg) o.go = 1;
    if (o.go) { const v = 260 + o.t * 120; o.x += (p.x - o.x) / d * v * dt; o.y += (p.y - o.y) / d * v * dt; } else { o.vy += (62 - o.vy) * dt * 2; o.y += o.vy * dt; }
    if (d < 14) { o.dead = 1; sc('ob', 10); sfx('orb'); G.xp += CFG.xp.orb; }
  }
  G.orbs = G.orbs.filter(o => !o.dead && o.y < H + 10);
  if (G.xp >= need() && !G.trap && !(G.boss && G.boss.dive) && !G.u && !(G.pend > 0) && !(G.clear > 0)) levelUp();
}
function levelUp() {
  G.xp -= need(); const a = stage(); G.lv++; const b = stage(); sfx('lv'); ring(G.p.x, G.p.y, 130, '#ffd23c', .6); burst(G.p.x, G.p.y, 26, ['#ffd23c', '#fff', '#7affb0'], 200); G.p.inv = Math.max(G.p.inv, .8);
  if (b > a) { say(J().st[b], J().sd[b], 1.6); return; }
  const pool = Object.keys(SK).filter(k => (!SK[k].job || SK[k].job === G.job) && (G.sk[k] || 0) < SK[k].m && !(k === 'heal' && G.p.hp >= CFG.player.hearts) && !(k === 'shield' && G.p.shield > 0)), pick = [];
  while (pick.length < 3 && pool.length) pick.push(pool.splice(Math.random() * pool.length | 0, 1)[0]);
  if (!pick.length) { sc('mx', 3000); pop(G.p.x, G.p.y - 44, '+3,000', '#ffd23c', 15); return; }
  G.mode = 'pick'; UI.pick(pick);
}
function choose(k) { if (G.mode !== 'pick') return; if (k === 'heal') G.p.hp++; else if (k === 'shield') G.p.shield++; else G.sk[k] = (G.sk[k] || 0) + 1; G.mode = 'play'; G.p.inv = Math.max(G.p.inv, .8); UI.hide(); }
/* 1-1 → 1-2(강적) → 1-3(보스) → 2-1 … 4-3 을 깨면 엔딩, 이어서 다음 회차 1-1 */
const roundNo = () => Math.floor(G.loop / ZONES.length) + 1, stageName = () => (roundNo() > 1 ? roundNo() + '회차 ' : '') + (G.loop % ZONES.length + 1) + '-' + G.sub, stageNo = () => G.loop * 3 + G.sub, waveP = () => Math.min(1, ((G.sub - 1) * CFG.wave.time + Math.min(G.wt, CFG.wave.time)) / (CFG.wave.time * 2));
function nextStage() {
  if (GMQ.due()) { GMQ.open(); return; }
  G.wt = 0; G.elite = false; G.spawnT = 1.6;
  if (G.sub < 3) { G.sub++; G.score += Math.round(CFG.score.stage * zoneMul()); sfx('lv'); say(G.sub === 3 ? `${stageName()} · 보스` : `${stageName()} · ${Z().n}`, G.sub === 3 ? '보스가 다가와요' : '강적이 나타나요', 1.8); return; }
  if (G.loop % ZONES.length === ZONES.length - 1 && !G.won) { G.won = roundNo(); G.mode = 'ending'; sfx('lv'); UI.ending(); return; }
  G.won = 0; G.loop++; G.sub = 1; G.eb.length = 0; G.hz.length = 0; G.flames.length = 0; G.dark = 0; G.flash = .45; G.p.inv = 2.5; G.zt = { wind: 4, ice: 2, lava: 2, flame: 3 };
  if (G.p.hp < CFG.player.hearts) { G.p.hp = Math.min(CFG.player.hearts, G.p.hp + CFG.loop.heal); pop(G.p.x, G.p.y - 44, '하트 회복!', '#ff8a9a', 15); }
  say(`${stageName()} · ${Z().n}`, G.loop >= ZONES.length ? '적이 더 강해졌어요' : Z().d, 2.6);
}

function step(dt) {
  G.bgy += dt * (G.boss ? 26 : 44); G.shake = Math.max(0, G.shake - dt); G.flash = Math.max(0, G.flash - dt); if (G.banner && (G.banner.t -= dt) <= 0) G.banner = null;
  for (const f of G.fx) { f.t -= dt; if (!f.ring) { f.x += f.vx * dt; f.y += f.vy * dt; if (!f.fire) { f.vx *= .96; f.vy *= .96; } } } G.fx = G.fx.filter(f => f.t > 0);
  for (const t of G.txt) { t.t -= dt; t.y -= 26 * dt; } G.txt = G.txt.filter(t => t.t > 0);
  if (G.mode !== 'play') return;
  if (G.pend > 0) { G.pend -= dt; if (G.pend <= 0) { wound(); if (G.mode !== 'play') return; } dt *= CFG.ult.slow; }
  G.t += dt; if (D.bot) D.bot(dt); GUARD.watch(dt); GUARD.run(dt); if (G.mode !== 'play') return;
  if (G.u && G.u.t < CFG.ult.cutin) { ult(dt); return; }
  ult(dt); player(dt); gimmick(dt); mobs(dt); boss(dt); pbul(dt); ebul(dt); if (G.mode !== 'play') return; orbs(dt); if (G.mode !== 'play') return;
  if (G.clear > 0) { G.clear -= dt; if (G.clear <= 0) { G.clear = 0; nextStage(); } return; }
  if (!G.boss) {
    G.wt += dt; G.spawnT -= dt; const p = waveP(), T = CFG.wave.time, el = G.mobs.some(m => m.k === 'elite');
    if (G.sub === 3) { if (G.wt > 2.4 && (!G.mobs.length || G.wt > 6)) bossIn(); }
    else if (G.wt < T) { if (G.spawnT <= 0) { G.spawnT = CFG.wave.gap + (CFG.wave.gapMin - CFG.wave.gap) * p; if (!el || Math.random() < .5) spawn(); } if (G.sub === 2 && !G.elite && G.wt > CFG.wave.eliteAt) { G.elite = true; mob('elite', W / 2, -40, { f: 2 }); say(Z().elite, '강적이 나타났어요', 1.6); sfx('warn'); } }
    else if (!G.mobs.length || G.wt > T + (el ? CFG.wave.wait : 5)) nextStage();
  }
}
