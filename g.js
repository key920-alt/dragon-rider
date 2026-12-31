(() => {
'use strict';
const VER = '2026-12-31a';
const CFG = {
size: { player: 1, boss: 1, mob: 1 },
player: { hearts: 3, hitR: 3, grazeR: 20, inv: 1.6, drag: 1.15 },
weapon: {
levels: [1, 2, 3, 5, 8],
shots: [1, 2, 2, 3, 3],
dmgK: [1, 0.7, 0.9, 0.75, 1],
auraWave: 0.35
},
job: {
archer:  { dmg: 10,  rate: 7,   speed: 620 },
mage:    { dmg: 21,  rate: 3.1, speed: 430, blast: 38, splash: 0.6 },
sword:   { dmg: 11,  rate: 3.4, speed: 560, reach: 900, fan: 0.16, backSpeed: 640, trail: 0.12 },
fighter: { dmg: 7.2, rate: 8,   speed: 600, palmEvery: 9, palm: 4 }
},
breath: { every: 2.6, time: 0.9, dmg: 5, tick: 0.1, range: 150, width: 34, burn: 4, burnT: 2 },
ult: { max: 2, start: 1, need: 100, kill: 2.2, graze: 1.6, bossHit: 0.06, time: 2.5, cutin: 0.6, mobDmg: 600, bossPct: 0.15, saveT: 0.3, slow: 0.25, after: 0.8 },
xp: { base: 9, grow: 5, orb: 1, magnet: 46 },
skill: { atk: 0.2, rate: 0.15, magnet: 0.6, breath: 0.45, pierce: 1, homing: 0.6, split: 0.35, blade: 0.4, chain: 0.35, mini: 3, back: 0.4, wave: 2.2, combo: 0.18 },
wave: { time: 25, gap: 2.3, gapMin: 1.25, eliteAt: 4, wait: 14 },
mob: {
bat:   { hp: 32,  speed: 78, orb: 1, score: 100, fire: 2.6, shot: 118 },
slime: { hp: 70,  speed: 40, orb: 2, score: 180, fire: 3.0, shot: 92 },
mush:  { hp: 105, speed: 46, orb: 3, score: 260, fire: 2.5, shot: 112 },
golem: { hp: 135, speed: 40, orb: 3, score: 300, fire: 2.7, shot: 104 },
elite: { hp: 900, speed: 40, orb: 12, score: 2000, fire: 1.7, shot: 100 }
},
boss: { hp: 3300, rage: 0.5, shot: 105, rageK: 1.2, gap: 0.9, warn: 0.7, score: 10000 },
zone: { windEvery: 9, windTime: 2.4, windForce: 46, iceEvery: 3.3, iceWarn: 0.85, iceSpeed: 400, lavaEvery: 3.2, lavaWarn: 1.3, lavaTime: 0.25, lavaR: 30, darkRate: 0.045, darkMin: 88, darkMax: 380, flameHeal: 0.45, flameEvery: 6.5 },
guard: { on: true, kill: 3, wipe: true, wipeTime: false, passBest: 500000, touch: 100000, touchSec: 60, bait: true, gm: false, gmZone: 1, gmSec: 30 },
king: { crown: true, dragon: true, wait: '' },
loop: { hp: 0.7, shot: 0.2, shotMax: 2.2, mulMax: 5, heal: 1, dense: 0.3, denseMax: 3 },
score: { stage: 1000, par: 60, fast: 150, clean: 5000 }
};
function cfgMerge(d, s, p) {
for (const k in s) {
if (k[0] === '_') continue;
const a = d[k], b = s[k], ok = k in d && typeof a === typeof b && Array.isArray(a) === Array.isArray(b);
if (!ok) { console.warn('[config] 무시한 값', p + k); continue; }
if (a && typeof a === 'object' && !Array.isArray(a)) cfgMerge(a, b, p + k + '.'); else d[k] = b;
}
}
let NEWV = false;
function renew() { try { sessionStorage.setItem('dr_new', '1'); } catch (e) {} location.reload(); }
async function cfgLoad() {
if (window.OFFLINE) return;
try { cfgMerge(CFG, await (await fetch('config.json?t=' + Date.now(), { cache: 'no-store' })).json(), ''); } catch (e) {}
try { const v = await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store' })).json(); if (v.v && v.v !== VER) { if (['play', 'pick', 'pause', 'ending', 'dead', 'gm'].includes(G.mode)) NEWV = true; else renew(); } } catch (e) {}
}
const W = 360; let H = 640, SC = 2;
const cv = document.getElementById('cv'), x = cv.getContext('2d');
const IMG = {}, WHT = {};
const TAU = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v;
const store = { get() { try { return JSON.parse(localStorage.getItem('dragonsky') || '{}'); } catch (e) { return {}; } }, set(o) { try { localStorage.setItem('dragonsky', JSON.stringify(o)); } catch (e) {} } };
const SAVE = Object.assign({ best: 0, stage: '', job: 'archer', hair: 0, cloth: 0, mute: false }, store.get());
const save = () => store.set(SAVE);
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
let G = { mode: 'title', t: 0 };
const sizeB = () => CFG.size.boss;
function fresh(mode) {
return { mode, king: KING.on, job: SAVE.job, combo: 0, comboT: 0, t: 0, sub: 1, tl: {}, bs: [], inp: { n: 0, far: 0, fake: 0, key: 0, gap: 0, last: 0, sv: [] }, hz: [], gust: null, dark: 0, flames: [], zt: { wind: 4, ice: 2, lava: 2, flame: 4 }, run: 0, loop: 0, wt: 0, spawnT: 1.2, elite: false, score: 0, kills: 0, hits: 0, ults: 0, saves: 0, graze: 0,
p: { x: W / 2, y: H * .78, tx: W / 2, ty: H * .78, hp: CFG.player.hearts, inv: 1, shield: 0, fire: 0, br: 1.5, brOn: 0, brT: 0, vx: 0, hom: 0 },
lv: 1, xp: 0, sk: {}, ult: CFG.ult.start, g: 0, u: null, pend: 0,
mobs: [], eb: [], pb: [], orbs: [], fx: [], txt: [], boss: null, shake: 0, flash: 0, bgy: 0, banner: null };
}
function start() {
G = fresh('play');
say('1-1 · ' + Z().n, Z().d);
}
const say = (a, b, t = 2.2) => G.banner = { a, b, t, T: t };
const stage = () => { let s = 0; CFG.weapon.levels.forEach((l, i) => { if (G.lv >= l) s = i; }); return s; };
const sc = (k, v) => { G.score += v; G.tl[k] = (G.tl[k] || 0) + 1; };
const need = () => CFG.xp.base + CFG.xp.grow * (G.lv - 1);
const loopK = () => 1 + CFG.loop.hp * G.loop, shotK = () => Math.min(CFG.loop.shotMax, 1 + CFG.loop.shot * G.loop);
const atk = () => JC().dmg * (1 + CFG.skill.atk * (G.sk.atk || 0));
const dense = () => Math.min(CFG.loop.denseMax, 1 + CFG.loop.dense * Math.max(0, G.loop - ZONES.length + 1));
function gauge(v) { if (G.u || G.ult >= CFG.ult.max) return; G.g += v; if (G.g >= CFG.ult.need) { G.g -= CFG.ult.need; G.ult++; if (G.ult >= CFG.ult.max) G.g = 0; sfx('lv'); pop(G.p.x, G.p.y - 40, '필살기 충전!', '#ffd23c'); } }
const pop = (X, Y, s, c = '#fff', z = 11) => { if (G.txt.length < 40) G.txt.push({ x: X, y: Y, s, c, z, t: .8 }); };
function burst(X, Y, n, cols, sp = 120) { for (let i = 0; i < n && G.fx.length < 320; i++) { const a = R(0, TAU), v = R(.3, 1) * sp; G.fx.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: R(.25, .6), T: .6, c: cols[i % cols.length], z: R(1.5, 4) }); } }
function ring(X, Y, r, c, t = .4) { G.fx.push({ ring: 1, x: X, y: Y, r, c, t, T: t }); }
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
if (m.boss) { if (m.hp <= 0) { if (BD(m).revive && !m.rev) revive(m); else bossDie(); } return; }
if (m.hp <= 0) {
const c = CFG.mob[m.k]; G.kills++; sc('k' + G.loop + m.k, Math.round(c.score * zoneMul())); gauge(m.k === 'elite' ? 40 : CFG.ult.kill); sfx('kill');
burst(m.x, m.y, m.k === 'elite' ? 40 : 12, { bat: ['#b48ae8', '#fff', '#7e54c0'], slime: ['#b4f47a', '#fff', '#34a058'], mush: ['#ff7a5c', '#fff4d8', '#e03c4c'], elite: ['#ffd23c', '#fff', '#b4f47a'], golem: ['#c8d8f0', '#fff', '#7088b8'] }[m.k]); if (Z().gim === 'dark' && m.k === 'slime' && Math.random() < .6) flame(m.x, m.y); ring(m.x, m.y, m.k === 'elite' ? 90 : 34, '#fff', .3);
for (let i = 0; i < c.orb; i++) G.orbs.push({ x: m.x + R(-14, 14), y: m.y + R(-10, 10), vy: R(-60, -20), t: 0 });
if (m.k === 'elite') { G.shake = .4; G.eb.forEach(b => b.dead = 1); }
}
}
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
const b = G.boss; G.boss = null; G.hz.length = 0; G.gust = null; G.score += Math.round(CFG.boss.score * zoneMul());
const fast = Math.round(Math.max(0, CFG.score.par - (G.t - b.t0)) * CFG.score.fast * zoneMul()), clean = G.hits === (G.hit0 || 0) ? Math.round(CFG.score.clean * zoneMul()) : 0; G.score += fast + clean; G.bs.push([G.t - b.t0, clean ? 1 : 0]); G.hit0 = G.hits;
say(clean ? '완벽한 승리!' : '승리!', `빠른 처치 +${fast.toLocaleString()}${clean ? ` · 무피해 +${clean.toLocaleString()}` : ''}`, 1.8); G.eb.forEach(e => e.dead = 1); G.mobs.forEach(m => m.hp = 0); G.shake = .9; G.flash = .5; sfx('boom'); buzz(80);
for (let i = 0; i < 6; i++) { burst(b.x + R(-50, 50), b.y + R(-40, 40), 22, BD(b).cols, 220); ring(b.x + R(-30, 30), b.y + R(-30, 30), 80 + i * 26, i % 2 ? '#ffb6ec' : '#fff', .4 + i * .12); }
G.clear = 1.8; G.p.inv = 5; G.orbs.forEach(o => o.go = 1); G.pend = 0;
}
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
const p = G.p; if (p.inv > 0 || G.u || G.pend > 0 || G.clear > 0) return false;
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
G.t += dt; GUARD.watch(dt); GUARD.run(dt); if (G.mode !== 'play') return;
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
const HAIRS = ['#c8d6ec', '#2a2a3a', '#8c4632', '#f0cc6a', '#f0a0c0', '#7ec8f0'], HAIRN = ['은발', '검정', '갈색', '금발', '분홍', '하늘'];
const CLOTHS = ['#3d7fb3', '#b04040', '#3f8a4a', '#6a4a9a', '#2e3440', '#e3e8ef'], CLOTHN = ['파랑', '빨강', '초록', '보라', '검정', '흰색'];
const JOBS = {
archer:  { n: '궁수',   d: '화살이 곧고 빨라요. 다루기 가장 쉬운 직업',         c: '#40ffa0', c2: '#a0ffd0', st: ['', '더블샷!', '바람 오러!', '트리플샷!', '각성!'], sd: ['', '화살을 두 발씩 쏴요', '화살에 바람이 감겨요', '화살을 세 발씩 쏴요', '용과 궁수가 빛나요'], ult: '천궁 폭우', bg: ['#0c5a4a', '#30d888'] },
mage:    { n: '마법사', d: '화염구가 맞으면 터져 주변까지 태워요',              c: '#b46aff', c2: '#e0b8ff', st: ['', '더블 화염구!', '보랏빛 오러!', '트리플 화염구!', '각성!'], sd: ['', '화염구를 두 발씩 쏴요', '더 크게 터져요', '화염구를 세 발씩 쏴요', '용과 마법사가 빛나요'], ult: '메테오', bg: ['#4a1470', '#ff6a3c'] },
sword:   { n: '검사',   d: '비검이 적을 꿰뚫고 돌아오며 한 번 더 베어요',       c: '#5ab4ff', c2: '#c0e4ff', st: ['', '쌍검!', '검기 오러!', '삼검!', '각성!'], sd: ['', '칼을 두 자루씩 날려요', '칼 뒤로 잔상이 따라가요', '칼을 세 자루씩 날려요', '용과 검사가 빛나요'], ult: '천검난무', bg: ['#142a70', '#5ab4ff'] },
fighter: { n: '격투가', d: '기공탄을 연달아 쏘다가 큰 장풍을 날려요',           c: '#ff5a3c', c2: '#ffc890', st: ['', '쌍권!', '투기 오러!', '삼연권!', '각성!'], sd: ['', '두 주먹으로 함께 쏴요', '맞을 때 충격파가 터져요', '세 줄로 쏴요', '용과 격투가가 빛나요'], ult: '백열권', bg: ['#7a1420', '#ffa03c'] },
};
const JK = Object.keys(JOBS), jid = () => (G && G.job) || SAVE.job, J = () => JOBS[jid()], JC = () => CFG.job[jid()];
Object.assign(SK, {
blast:  { n: '대폭발', d: () => '폭발 범위와 피해가 커져요', i: '💥', m: 4, job: 'mage' },
chain:  { n: '연쇄 번개', d: l => `폭발에서 번개 ${l + 1}줄기가 튀어요`, i: '⚡', m: 3, job: 'mage' },
mini:   { n: '꼬마 유성', d: () => '가끔 하늘에서 유성이 떨어져요', i: '☄️', m: 4, job: 'mage' },
giant:  { n: '마력 집중', d: () => '다섯 번째 화염구가 거대해져요', i: '🔮', m: 3, job: 'mage' },
more:   { n: '비검 추가', d: () => '날리는 칼 +1자루', i: '🗡️', m: 3, job: 'sword' },
back:   { n: '귀환의 칼날', d: () => `돌아올 때 피해 +${CFG.skill.back * 100 | 0}%`, i: '🔁', m: 3, job: 'sword' },
orbit:  { n: '검진', d: () => '용 주위를 도는 칼 +1', i: '🌀', m: 4, job: 'sword' },
wave:   { n: '가르기', d: () => '넓은 검기가 화면을 가르고 지나가요', i: '🌙', m: 3, job: 'sword' },
palm:   { n: '큰 장풍', d: () => '장풍이 더 크고 강해져요', i: '🖐️', m: 4, job: 'fighter' },
palmq:  { n: '빠른 장풍', d: () => '장풍을 더 자주 날려요', i: '⏩', m: 3, job: 'fighter' },
combo:  { n: '연타', d: () => '연속으로 맞힐수록 피해가 커져요', i: '👊', m: 3, job: 'fighter' },
quake:  { n: '진각', d: () => '주기적으로 충격파가 가까운 탄을 지워요', i: '🌋', m: 3, job: 'fighter' },
});
const PALM = ['....OOOO....', '..OOYYYYOO..', '.OYYWWWWYYO.', 'OYWWWWWWWWYO', 'OYWWWWWWWWYO', 'OYYWWWWWWYYO', '.ORYYYYYYRO.', '.ORRYYYYRRO.', '..ORRRRRRO..', '..O.ORRO.O..', '...O.OO.O...'];
const FIST = ['..OOOOOOO...', '.ORORORORO..', '.OYOYOYOYOO.', 'OYYYYYYYYORO', 'OYWWWWWYYORO', 'OYYYYYYYYORO', '.OYYYYYYYRO.', '..OYYYYYRO..', '...ORRRRO...', '...ORRRRO...', '....OOOO....'];
function jobGlow() {
const pix = (rows, k, col) => mk(rows[0].length * k + 24, rows.length * k + 24, (g, w, h) => { g.save(); g.scale(1, h / w); halo(g, w, w, col, .85); g.restore(); rows.forEach((r, y) => [...r].forEach((c, i) => { const q = { O: '#7a1420', R: '#ff5a3c', Y: '#ffc84a', W: '#fff6d0' }[c]; if (q) { g.fillStyle = q; g.fillRect(12 + i * k, 12 + y * k, k, k); } })); });
const fb = (c1, c2, c3, r) => mk(r * 5, r * 6, (g, w, h) => { g.save(); g.scale(1, h / w); halo(g, w, w, c1, .8); g.restore(); const m = w / 2; for (let i = 5; i > 0; i--) dot(g, m, r * 2 + i * r * .42, Math.max(1, Math.round(r * (1 - i * .16))), i > 2 ? c3 : c1); dot(g, m, r * 2, r, c1); dot(g, m, r * 2 - 1, Math.round(r * .68), c2); dot(g, m, r * 2 - 1, Math.max(1, Math.round(r * .36)), '#fff'); });
GLOW.m0 = fb('#ff7a2a', '#ffd23c', '#c8302a', 6); GLOW.m1 = fb('#b46aff', '#ffb0f0', '#6a28c0', 7); GLOW.m2 = fb('#d06aff', '#ffe27a', '#ff5a3c', 8); GLOW.met = fb('#ff6a2a', '#ffd23c', '#8a1c1c', 14);
const sw = (a, c1) => mk(26, 50, (g, w, h) => { if (a) { g.save(); g.scale(1, h / w); halo(g, w, w, c1, .8); g.restore(); } g.fillStyle = '#16305c'; g.fillRect(9, 10, 8, 26); g.fillRect(10, 7, 6, 4); g.fillRect(11, 5, 4, 3); g.fillStyle = '#eaf4ff'; g.fillRect(10, 10, 3, 24); g.fillRect(12, 6, 2, 28); g.fillStyle = a ? c1 : '#8ab4e8'; g.fillRect(14, 10, 2, 24); g.fillStyle = '#5a3410'; g.fillRect(6, 33, 14, 5); g.fillStyle = '#ffd84a'; g.fillRect(7, 34, 12, 3); g.fillStyle = '#7a4a2a'; g.fillRect(11, 38, 4, 6); });
GLOW.s0 = sw(0, '#5ab4ff'); GLOW.s1 = sw(1, '#5ab4ff'); GLOW.s2 = sw(1, '#ffe27a');
const ki = (c1, c2, r) => mk(r * 5, r * 6, (g, w, h) => { g.save(); g.scale(1, h / w); halo(g, w, w, c1, .8); g.restore(); const m = w / 2; g.fillStyle = c1; g.fillRect(m - r + 2, r * 2, r * 2 - 4, r * 2); dot(g, m, r * 2, r, c1); dot(g, m, r * 2, r - 2, c2); dot(g, m, r * 2 - 1, Math.max(1, r - 4), '#fff'); });
GLOW.f0 = ki('#ffa03c', '#ffe27a', 5); GLOW.f1 = ki('#ff4a3c', '#ffc84a', 6); GLOW.f2 = ki('#ff3c5a', '#ffe27a', 7); GLOW.palm = pix(PALM, 2, '#ff7a3c'); GLOW.fist = pix(FIST, 2, '#ff5a3c');
GLOW.wave = mk(110, 46, (g, w) => { for (const [o, c, l] of [[0, '#2a5ac8', 9], [0, '#5ab4ff', 6], [1, '#eaf6ff', 2.5]]) { g.strokeStyle = c; g.lineWidth = l; g.lineCap = 'round'; g.beginPath(); g.arc(w / 2, 62 + o, 54, -Math.PI * .8, -Math.PI * .2); g.stroke(); } });
for (const k of JK) { const c = JOBS[k].c; GLOW['h_' + k] = mk(80, 80, (g, w) => halo(g, w, w, c, .5)); }
}
const RID = {};
function rider(job = jid(), hair = SAVE.hair, cloth = SAVE.cloth) {
const key = job + hair + cloth; if (RID[key]) return RID[key]; const i = IMG['r_' + job], c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
const rp = h => { const n = parseInt(h.slice(1), 16), b = [n >> 16, n >> 8 & 255, n & 255]; return [[1.05, 45], [1, 8], [.74, 0], [.5, 4]].map(q => b.map(v => cl(v * q[0] + q[1], 0, 255))); }, H1 = rp(HAIRS[hair]), C1 = rp(CLOTHS[cloth]);
for (let p = 0; p < a.length; p += 4) { let r = null; if (a[p] === 255 && a[p + 1] === 0 && a[p + 2] >= 240 && a[p + 2] < 244) r = H1[a[p + 2] - 240]; else if (a[p] === 0 && a[p + 1] === 255 && a[p + 2] >= 16 && a[p + 2] < 20) r = C1[a[p + 2] - 16]; if (r) { a[p] = r[0]; a[p + 1] = r[1]; a[p + 2] = r[2]; } }
g.putImageData(d, 0, 0); return (RID[key] = c);
}
const pbAdd = o => { if (G.pb.length < 160) G.pb.push(Object.assign({ hit: [], p: 0, vx: 0, r: 6, z: 1 }, o)); };
const near = (X, Y, no) => { let q = null, bd = 1e9; for (const m of targets()) { if (m === no || m.y < 0 || m.hp <= 0) continue; const d = (m.x - X) ** 2 + (m.y - Y) ** 2; if (d < bd) { bd = d; q = m; } } return q; };
const FIRE = {
archer(p, st, n, d) { const g = 'a' + (st >= 4 ? 2 : st >= 2 ? 1 : 0); for (let i = 0; i < n; i++) { const o = i - (n - 1) / 2; pbAdd({ x: p.x + o * 13, y: p.y - 34 + Math.abs(o) * 5, vx: o * (n > 2 ? 34 : 0), vy: -JC().speed, d, g, r: st >= 2 ? 9 : 6, p: G.sk.pierce || 0, main: 1 }); }
if (G.sk.homing && ++p.hom % 4 === 0) for (let i = 0; i < G.sk.homing; i++) { const k = i % 2 ? 1 : -1; pbAdd({ x: p.x + k * 18, y: p.y - 6, vx: k * 200, vy: -120, d: atk() * CFG.skill.homing * 2, g: 'a0', r: 7, home: 1, t: 2.5 }); } },
mage(p, st, n, d) { const big = G.sk.giant && ++p.hom % 5 === 0, g = 'm' + (st >= 4 ? 2 : st >= 2 ? 1 : 0); for (let i = 0; i < n; i++) { const o = i - (n - 1) / 2; pbAdd({ x: p.x + o * 18, y: p.y - 34 + Math.abs(o) * 5, vx: o * (n > 2 ? 40 : 10), vy: -JC().speed, d: d * (big ? 1.5 + .5 * G.sk.giant : 1), g, r: big ? 18 : 10, z: big ? 1.9 : 1, boom: big ? 1.6 : 1, main: 1 }); } },
sword(p, st, n, d) { n += G.sk.more || 0; const g = 's' + (st >= 4 ? 2 : st >= 2 ? 1 : 0), v = JC().speed; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * JC().fan; pbAdd({ x: p.x + Math.sin(a) * 20, y: p.y - 30, vx: Math.sin(a) * v, vy: -Math.cos(a) * v, d: d * (G.sk.more ? .88 : 1), g, r: 9, p: 999, sw: 1, y0: p.y, main: 1 }); } },
fighter(p, st, n, d) { const g = 'f' + (st >= 4 ? 2 : st >= 2 ? 1 : 0); p.hom++; const cb = 1 + CFG.skill.combo * (G.sk.combo || 0) * Math.min(1, (G.combo || 0) / 30); for (let i = 0; i < n; i++) { const o = n === 1 ? (p.hom % 2 ? 1 : -1) : (i - (n - 1) / 2) * 2; pbAdd({ x: p.x + o * 11, y: p.y - 26 - (o ? 0 : 8), vx: o * (n > 2 ? 9 : 0), vy: -JC().speed, d: d * cb, g, r: 8, main: 1, ki: 1 }); }
const ev = Math.max(3, JC().palmEvery - 2 * (G.sk.palmq || 0)); if (p.hom % ev === 0) { const l = G.sk.palm || 0; pbAdd({ x: p.x, y: p.y - 40, vy: -330, d: atk() * JC().palm * (1 + .35 * l) * cb, g: 'palm', r: 18 + 5 * l, z: 1.1 + .28 * l, p: 999, palm: 1 }); } },
};
function boomAt(b, m, T) {
const st = stage(), l = G.sk.blast || 0, r = JC().blast * (b.boom || 1) * (1 + .22 * l) * (st >= 2 ? 1.3 : 1); ring(b.x, b.y - 4, r, st >= 2 ? '#d08aff' : '#ffb04a', .28); burst(b.x, b.y - 4, 5, st >= 2 ? ['#d08aff', '#fff', '#ff7ae0'] : ['#ffd23c', '#ff7a2a', '#fff'], 150); if (G.fx.length < 260) G.fx.push({ fire: 1, x: b.x, y: b.y - 4, vx: 0, vy: 0, t: .2, T: .45, z: r / 15 });
for (const o of T) if (o !== m && o.hp > 0 && Math.hypot(o.x - b.x, o.y - b.y) < r + o.r) hurt(o, b.d * JC().splash * (1 + .2 * l), 1); if (l && m.hp > 0) hurt(m, b.d * .12 * l, 1);
let c = m, X = b.x, Y = b.y; for (let i = 0; i < (G.sk.chain || 0); i++) { let q = near(X, Y, c); if (!q || Math.hypot(q.x - X, q.y - Y) > 150) q = c.hp > 0 ? c : null; if (!q) break; const tx1 = q === c ? q.x + R(-20, 20) : q.x, ty1 = q === c ? q.y + R(-20, 20) : q.y; if (G.fx.length < 300) G.fx.push({ bolt: 1, x: X, y: Y, x2: tx1, y2: ty1, vx: 0, vy: 0, t: .16, T: .16 }); hurt(q, atk() * CFG.skill.chain, 1); X = tx1; Y = ty1; c = q; }
}
function onHit(b, m, T, add) {
const st = stage(), k = jid();
if (k === 'mage' && b.boom) { boomAt(b, m, T); b.dead = 1; return; }
if (!b.main) return;
if (k === 'archer') {
if (st >= 2) { ring(b.x, b.y, 20, '#40ffa0', .18); for (const o of T) if (o !== m && Math.hypot(o.x - b.x, o.y - b.y) < 34 + o.r) hurt(o, b.d * CFG.weapon.auraWave, 1); }
if (G.sk.split && Math.random() < .5) for (const q of [-1, 1]) add.push({ x: b.x, y: b.y - 4, vx: q * 300, vy: -300, d: b.d * CFG.skill.split * G.sk.split, g: 'a0', r: 5, p: 0, hit: [m], z: .8 });
} else if (k === 'sword' && st >= 2) hurt(m, b.d * JC().trail, 1);
else if (k === 'fighter') { G.combo = Math.min(30, (G.combo || 0) + 1); G.comboT = 1.2; if (st >= 2) { ring(b.x, b.y, 24, '#ff6a4a', .18); for (const o of T) if (o !== m && Math.hypot(o.x - b.x, o.y - b.y) < 38 + o.r) hurt(o, b.d * CFG.weapon.auraWave, 1); } }
}
function jobTick(dt) {
const p = G.p, tm = p.tm || (p.tm = { mini: 1, wave: 1, quake: 2 }), k = G.sk;
if (G.comboT > 0 && (G.comboT -= dt) <= 0) G.combo = 0; if (G.u) return;
if (k.mini && (tm.mini -= dt) <= 0) { tm.mini = 2.6 - .4 * k.mini; const q = near(p.x, p.y); if (q) for (let i = 0; i < (k.mini > 2 ? 2 : 1); i++) pbAdd({ x: q.x + R(-14, 14), y: -30 - i * 60, vy: 520, d: atk() * CFG.skill.mini, g: 'met', r: 16, z: .8, boom: 1.3, fall: q.y + 20 }); }
if (k.wave && (tm.wave -= dt) <= 0) { tm.wave = 3 - .4 * k.wave; pbAdd({ x: p.x, y: p.y - 44, vy: -430, d: atk() * CFG.skill.wave * (1 + .3 * (k.wave - 1)), g: 'wave', r: 62, z: 1, p: 999 }); }
if (k.quake && (tm.quake -= dt) <= 0 && (G.mobs.length || G.boss)) { tm.quake = 5 - .8 * k.quake; const r = 80 + 18 * k.quake; ring(p.x, p.y, r, '#ff7a4a', .45); ring(p.x, p.y, r * .7, '#ffd23c', .35); for (const b of G.eb) if (Math.hypot(b.x - p.x, b.y - p.y) < r) b.dead = 1; for (const m of targets()) if (Math.hypot(m.x - p.x, m.y - p.y) < r + m.r) hurt(m, atk() * 4); }
}
const UDRAW = {
archer(T) { for (let i = 0; i < 46; i++) { const s = 900 + (i * 53 % 400), Y = ((i * 131 + T * s) % (H + 160)) - 80, X = (i * 83.7) % W; glow(GLOW.a2, X, Y, 1.5, Math.PI); x.fillStyle = 'rgba(120,255,190,.35)'; x.fillRect(X - 1, Y - 90, 2, 80); } },
mage(T, q) { for (let i = 0; i < 16; i++) { const s = 620 + (i * 71 % 300), Y = ((i * 151 + T * s) % (H + 200)) - 100, X = (i * 97.3 + 40 - Y * .15 + W) % W; glow(GLOW.met, X, Y, .9, Math.PI + .15); }
const e = Math.min(1, q / .72), Y = -120 + (H * .36 + 120) * e * e, z = 4.6; if (q < .72) glow(GLOW.met, W / 2, Y, z, Math.PI); else { const k = (q - .72) / .28; x.globalAlpha = 1 - k * .6; for (const [r, c] of [[300, '#e8482a'], [220, '#ff8a2a'], [140, '#ffd23c'], [70, '#fff6d0']]) { x.fillStyle = c; x.beginPath(); x.arc(W / 2, H * .36, r * (.3 + k * .9), 0, TAU); x.fill(); } x.globalAlpha = 1; } },
sword(T, q) { for (let i = 0; i < 40; i++) { const s = 1000 + (i * 59 % 500), Y = ((i * 137 + T * s) % (H + 200)) - 100, X = (i * 137.5) % W; glow(GLOW.s1, X, Y, 1.25, Math.PI); x.fillStyle = 'rgba(120,190,255,.35)'; x.fillRect(X - 1, Y - 100, 2, 80); }
if (q > .74) { const k = (q - .74) / .26, w = 26 * Math.sin(Math.PI * Math.min(1, k * 1.1)); x.save(); x.translate(W / 2, H * .38); x.rotate(-.62); x.fillStyle = '#5ab4ff'; x.fillRect(-500, -w, 1000 * Math.min(1, k * 4), w * 2); x.fillStyle = '#fff'; x.fillRect(-500, -w * .45, 1000 * Math.min(1, k * 4), w * .9); x.restore(); } },
fighter(T, q) { if (q < .72) for (let i = 0; i < 30; i++) { const s = 900 + (i * 67 % 500), Y = H - ((i * 149 + T * s) % (H + 160)) + 60, X = cl(G.p.x + ((i * 89.3) % 300 - 150) * (1.1 - Y / H * .7), 10, W - 10); glow(GLOW.fist, X, Y, 1 + (i % 3) * .3); } else { const k = (q - .72) / .28; glow(GLOW.palm, W / 2 + (G.p.x - W / 2) * (1 - k), G.p.y - k * H * .8, 4 + k * 4.5); } },
};
const ZONES = [
{ n: '요정의 숲', d: '밤의 마법숲을 지나가요', bg: 'bg', fly: ['#5affc8', '#c8a0ff'], spr: { bat: 'bat', slime: 'slime', mush: 'mush', elite: 'slime' }, heavy: 'mush', elite: '거대 슬라임', col: { bat: 'ev', slime: 'eg', fan: 'er', big: 'eB' }, boss: 'queen' },
{ n: '거인의 설원', d: '눈보라와 고드름을 조심하세요', bg: 'bg1', fly: ['#ffffff', '#b8e8ff'], snow: 1, gim: 'snow', spr: { bat: 'batI', slime: 'slimeI', golem: 'golemI', elite: 'golemI' }, heavy: 'golem', elite: '거대 얼음 골렘', col: { bat: 'ev', slime: 'ei', fan: 'eb', big: 'es' }, boss: 'giant' },
{ n: '피닉스의 협곡', d: '바닥이 빛나면 용암이 솟아요', bg: 'bg2', fly: ['#ffb04a', '#ff6a3c'], ember: 1, gim: 'lava', spr: { bat: 'batF', slime: 'slimeL', golem: 'golemR', elite: 'golemR' }, heavy: 'golem', elite: '거대 바위 골렘', col: { bat: 'ey', slime: 'eb', fan: 'ey', big: 'eB' }, boss: 'phoenix' },
{ n: '드래곤의 첨탑', d: '어두워지면 불꽃을 먹으세요', bg: 'bg3', fly: ['#e08aff', '#8a7aff'], gim: 'dark', spr: { bat: 'batD', slime: 'wisp', golem: 'golemS', elite: 'golemS' }, heavy: 'golem', elite: '거대 수호석', col: { bat: 'eb', slime: 'ev', fan: 'er', big: 'eB' }, boss: 'elder' },
];
const Z = () => ZONES[(G.loop || 0) % ZONES.length];
const zoneMul = () => Math.min(CFG.loop.mulMax, G.loop + 1);
function zoneGlow() { GLOW.ei = ball('#ffa8ec', '#4a1478', 5); GLOW.ec = ball('#6af0ff', '#0a3a80', 5); GLOW.ey = ball('#ffe45a', '#8a1010', 5); GLOW.es = ball('#c8e8ff', '#2a5ab0', 8); GLOW.lamp = mk(48, 48, (g, w) => halo(g, w, w, '#ffb04a', .8)); }
const hz = o => { if (G.hz.length < 26) G.hz.push(Object.assign({ t: 0 }, o)); };
const icicle = X => hz({ k: 'ice', x: cl(X, 12, W - 12), warn: CFG.zone.iceWarn });
const pillar = (X, Y, o = {}) => hz(Object.assign({ k: 'pillar', x: cl(X, 20, W - 20), y: cl(Y, 120, H - 30), r: CFG.zone.lavaR, warn: CFG.zone.lavaWarn }, o));
const gust = (d, t) => { G.gust = { d, t, w: .7 }; };
function wall(y, s, g, gapX, gapW, step = 24) { for (let X = 10; X < W; X += step) if (Math.abs(X - gapX) > gapW / 2) shot(X, y, Math.PI / 2, s, g); }
const ringOf = (b, n, o, s, g, ex) => { for (let j = 0; j < n; j++) shot(b.x, b.y, o + j * TAU / n, s, g, Object.assign({}, ex)); };
function gimmick(dt) {
const z = Z(), C = CFG.zone, p = G.p, quiet = G.clear > 0 || !!G.u, half = G.boss ? 1.9 : 1, tm = G.zt;
if (G.u) { G.hz.length = 0; G.gust = null; }
if (!quiet && (G.wt > 3 || G.sub > 1) && !(G.boss && G.boss.wait)) {
if (z.gim === 'snow') { if ((tm.wind -= dt) <= 0) { tm.wind = C.windEvery * half * R(.85, 1.2); gust(Math.random() < .5 ? -1 : 1, C.windTime); } if ((tm.ice -= dt) <= 0) { tm.ice = C.iceEvery * half * R(.8, 1.2); icicle(Math.random() < .5 ? p.x : R(20, W - 20)); } }
if (z.gim === 'lava' && (tm.lava -= dt) <= 0) { tm.lava = C.lavaEvery * half * R(.8, 1.2); pillar(p.x + R(-20, 20), p.y + R(-20, 20)); if (Math.random() < .5) pillar(R(30, W - 30), R(H * .5, H - 40)); }
}
if (z.gim === 'dark') {
if (!quiet) { G.dark = Math.min(1, G.dark + C.darkRate * dt * (G.boss && G.boss.rage ? 1.35 : 1)); if ((tm.flame -= dt) <= 0) { tm.flame = C.flameEvery; flame(R(40, W - 40), -10); } } else if (G.clear > 0) G.dark = Math.max(0, G.dark - dt);
} else G.dark = 0;
if (G.gust) { const g = G.gust; if (g.w > 0) g.w -= dt; else { g.t -= dt; p.tx = cl(p.tx + g.d * C.windForce * dt, 14, W - 14); for (const b of G.eb) b.x += g.d * C.windForce * .35 * dt; if (g.t <= 0) G.gust = null; } }
for (const h of G.hz) {
h.t += dt;
if (h.k === 'ice' && h.t >= h.warn) { shot(h.x, -10, Math.PI / 2, C.iceSpeed * shotK(), 'es', { r: 6, ice: 1 }); h.dead = 1; }
if (h.k === 'pillar' && !h.beep && h.t >= h.warn - .35) { h.beep = 1; sfx('warn'); }
if (h.k === 'pillar' && h.t >= h.warn) { if (!h.on) { h.on = 1; sfx('boom'); G.shake = Math.max(G.shake, .12); burst(h.x, h.y, 10, h.cols || ['#ffd23c', '#ff7a2a', '#fff'], 160); if (h.burst) for (let i = 0; i < h.burst; i++) shot(h.x, h.y, i * TAU / h.burst, CFG.boss.shot * .8, 'eb'); } if (Math.hypot(h.x - p.x, h.y - p.y) < h.r - 5) hitP(); if (h.t > h.warn + C.lavaTime) h.dead = 1; }
}
G.hz = G.hz.filter(h => !h.dead);
for (const f of G.flames) { f.t += dt; f.y += 46 * dt; f.x += Math.sin(f.t * 2 + f.o) * 14 * dt; const d = Math.hypot(f.x - p.x, f.y - p.y); if (d < 70) { f.x += (p.x - f.x) * dt * 5; f.y += (p.y - f.y) * dt * 5; } if (d < 24) { f.dead = 1; G.dark = Math.max(0, G.dark - C.flameHeal); sc('fl', 100); gauge(3); sfx('orb'); ring(p.x, p.y, 90, '#ffb04a', .4); pop(p.x, p.y - 40, '밝아졌어요', '#ffd89a'); } }
G.flames = G.flames.filter(f => !f.dead && f.y < H + 20);
}
const flame = (X, Y) => { if (G.flames.length < 6) G.flames.push({ x: X, y: Y, t: 0, o: R(0, 6) }); };
const BOSS = {
queen: { n: '요정 여왕', d: '숲의 주인이 깨어났어요', rg: ['여왕의 분노', '탄막이 거세져요'], hand: [33, -20], c: '#ff6ad8', hpK: 1, cols: ['#ffb6ec', '#fff', '#ffd23c', '#8af0ea'], pat: PAT },
giant: { n: '서리 거인', d: '설원이 흔들려요', rg: ['거인의 포효', '눈보라가 몰아쳐요'], hand: [47, 30], c: '#7ac8ff', hpK: 1.12, sway: 55, cols: ['#c8f4ff', '#fff', '#4ab0e8'], pat: [
{ n: '눈덩이', slow: 1, time: 3.6, every: 1, f: (b, i, s) => { const a = aim(b.x, b.y); shot(b.x, b.y + 10, a, s * .95, 'es', { r: 7, pop: 1, sp: s, bits: 9 }); if (b.rage || i % 2) for (const k of [-1, 1]) shot(b.x + k * 44, b.y + 30, a + k * .35, s * .8, 'es', { r: 7, pop: 1.2, sp: s * .85, bits: 7 }); } },
{ n: '고드름비', slow: 1, time: 3.8, every: .42, f: (b, i, s) => { icicle(i % 3 ? R(16, W - 16) : G.p.x); if (b.rage && i % 2) icicle(R(16, W - 16)); if (i % 4 === 0) shot(b.x, b.y, aim(b.x, b.y), s, 'ei'); } },
{ n: '발구르기', time: 4, every: 1, f: (b, i, s) => { G.shake = Math.max(G.shake, .2); const n = b.rage ? 30 : 25, g1 = Math.PI / 2 + R(-.8, .8); for (let j = 0; j < n; j++) { const a = j * TAU / n; if (Math.abs(Math.atan2(Math.sin(a - g1), Math.cos(a - g1))) > .3) { shot(b.x, b.y + 40, a, s * .85, 'ei'); if (b.rage) shot(b.x, b.y + 40, a, s * .62, 'ei'); } } } },
{ n: '얼음 파편', time: 3.4, every: .5, f: (b, i, s) => { const n = b.rage ? 10 : 8, a = Math.PI / 2 + (i % 2 ? .09 : -.09); for (let j = 0; j < n; j++) shot(b.x, b.y, a + (j - (n - 1) / 2) * .24, s * 1.25, i % 2 ? 'ei' : 'eb'); } },
{ n: '눈보라', time: 4, every: .17, f: (b, i, s) => { if (!i) gust(b.x > G.p.x ? 1 : -1, 3.2); const k = G.gust ? G.gust.d : 1; shot(k > 0 ? -8 : W + 8, R(H * .2, H * .95), k > 0 ? R(.05, .4) : Math.PI - R(.05, .4), s * R(.9, 1.2), 'ei'); if (b.rage && i % 5 === 0) shot(b.x, b.y, aim(b.x, b.y), s * 1.3, 'eb'); } },
] },
phoenix: { n: '불사조', d: '협곡의 불꽃이 타올라요', rg: ['불사조 부활!', '푸른 불꽃으로 되살아났어요'], hand: [36, -14], c: '#ff9a3c', hpK: .8, revive: .45, sway: 95, cols: ['#ffe45a', '#fff', '#f4682a'], pat: [
{ n: '불꽃 날개', time: 4, every: .12, f: (b, i, s) => { const w = Math.sin(i * .17) * 1.05; for (const k of [-1, 1]) shot(b.x + k * 34, b.y - 6, Math.PI / 2 + k * w, s * 1.05, b.rage ? 'ec' : 'ey'); if (b.rage && i % 4 === 0) shot(b.x, b.y, aim(b.x, b.y), s * 1.2, 'eb'); } },
{ n: '급강하', slow: 1, time: 2.9, every: 2.9, f: (b, i, s) => { b.dive = { t: 0, x: G.p.x, s, n: b.rage ? 2 : 1 }; } },
{ n: '깃털', time: 3.6, every: .6, f: (b, i, s) => { const n = b.rage ? 8 : 6; for (let j = 0; j < n; j++) shot(b.x, b.y - 10, -Math.PI / 2 + (j - (n - 1) / 2) * .42, s * 1.5, 'eb', { turn: .7 + j * .05, sp: s * 1.35 }); } },
{ n: '용암 기둥', time: 3.8, every: .62, f: (b, i, s) => { pillar(G.p.x, G.p.y); if (b.rage) pillar(R(30, W - 30), G.p.y + R(-70, 70)); if (i % 2) for (const k of [-.3, 0, .3]) shot(b.x, b.y, aim(b.x, b.y) + k, s, b.rage ? 'ec' : 'ey'); } },
{ n: '태양 고리', time: 4, every: .62, f: (b, i, s) => { const n = b.rage ? 22 : 18; ringOf(b, n, (i % 2) * Math.PI / n, s * (i % 2 ? .8 : 1.05), i % 2 ? 'eb' : b.rage ? 'ec' : 'ey'); } },
] },
elder: { n: '고룡', d: '첨탑의 주인이 눈을 떴어요', rg: ['고룡의 진노', '어둠이 빨라져요'], hand: [30, 24], c: '#b08aff', hpK: 1.1, sway: 60, cols: ['#a070d8', '#fff', '#ff8ad0', '#ffd23c'], pat: [
{ n: '브레스', time: 4, every: .075, f: (b, i, s) => { if (!i) b.ph = R(0, 6); const a = Math.PI / 2 + Math.sin(i * .06 + b.ph) * .95; for (const k of b.rage ? [-.1, 0, .1] : [-.05, .05]) shot(b.x, b.y - 10, a + k + R(-.03, .03), s * 1.6, b.rage ? 'ey' : 'er'); } },
{ n: '날개바람', slow: 1, time: 4.2, every: b => 1.05, f: (b, i, s) => { G.gx = cl((G.gx || W / 2) + R(-85, 85), 60, W - 60); wall(b.y + 20, s * 1.1, 'eb', G.gx, b.rage ? 104 : 116); } },
{ n: '운석', time: 3.8, every: .55, f: (b, i, s) => { pillar(i % 2 ? G.p.x : R(30, W - 30), i % 2 ? G.p.y : R(H * .5, H - 50), { r: 36, burst: b.rage ? 8 : 6, cols: ['#e08aff', '#fff', '#8a3ce0'] }); } },
{ n: '암흑구', slow: 1, time: 3.6, every: .85, f: (b, i, s) => { for (const k of b.rage ? [-.45, 0, .45] : [i % 2 ? -.3 : .3]) shot(b.x, b.y, aim(b.x, b.y) + k, s * .85, 'eB', { pop: 1.05, sp: s, bits: 9 }); } },
{ n: '용의 나선', time: 4.2, every: .11, f: (b, i, s) => { for (let j = 0; j < 2; j++) shot(b.x, b.y, i * .21 + j * Math.PI, s, 'ev'); if (i % 2) shot(b.x, b.y, -i * .17, s * .85, 'eb'); if (b.rage && i % 9 === 0) for (const k of [-.18, 0, .18]) shot(b.x, b.y, aim(b.x, b.y) + k, s * 1.35, 'er'); } },
] },
};
const BD = b => BOSS[(b || G.boss).id];
function diving(b, dt, by) {
const d = b.dive; if (!d) return false; d.t += dt; if (G.u) { b.dive = null; return false; }
if (d.t < .85) { b.x += (d.x - b.x) * Math.min(1, dt * 7); b.y += (by - 14 - b.y) * Math.min(1, dt * 5); return true; }
if (!d.up) { b.y += 760 * dt; d.e = (d.e || 0) - dt; if (d.e <= 0) { d.e = .075; for (const k of [0, Math.PI]) shot(b.x, b.y, k + R(-.25, .25), d.s * .75, b.rage ? 'ec' : 'ey'); } if (Math.abs(b.x - G.p.x) < 26 && Math.abs(b.y - G.p.y) < 40) hitP(); if (b.y > H + 90) { d.up = 1; b.y = -90; b.x = W / 2; } return true; }
b.y += (by - b.y) * Math.min(1, dt * 4); if (by - b.y < 6) { if (--d.n > 0) { d.t = 0; d.up = 0; d.x = G.p.x; } else { b.dive = null; b.t = 0; } } return true;
}
function revive(b) { b.wait = 1; b.st = 'ash'; b.pt = 2.2; b.hp = 0; b.dive = null; b.pat = null; b.burn = 0; b.rev = 1; G.eb.forEach(e => e.dead = 1); G.hz.length = 0; G.shake = .6; sfx('boom'); burst(b.x, b.y, 40, ['#ffd23c', '#ff7a2a', '#fff'], 200); say('불사조가 재가 되었어요', '하지만 불씨가 남아 있어요', 1.9); }
const GUARD = {
shown(e) { if (!e) return false; const c = getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > .02; },
sign() {
if (navigator.webdriver === true) return 'auto'; if (AUTO.hit && CFG.guard.bait) return 'bait'; if (/Claude-(Agent|User)|HeadlessChrome|ChatGPT-(Agent|User)|Perplexity-User/i.test(navigator.userAgent)) return 'ua'; if (G.inp.fake >= 5) return 'fake';
for (const q of ['claude-agent-glow-border', 'claude-agent-stop-container', 'claude-agent-stop-button']) if (this.shown(document.getElementById(q))) return 'ai'; return '';
},
watch(dt) { if (!CFG.guard.on || G.trap) return; G.gw = (G.gw || 0) - dt; if (G.gw > 0) return; G.gw = .4; const s = this.sign(); G.gs = s ? (G.gs || 0) + 1 : 0; if (G.gs >= 2) { G.trap = { t: 0, n: 0, why: s }; G.u = null; G.clear = 0; G.pend = 0; G.p.shield = 0; sfx('warn'); CAUGHT.add(s); } },
run(dt) {
const k = G.trap, p = G.p; if (!k) return; k.t += dt; p.inv = Math.min(p.inv, .15); p.shield = 0; G.pend = 0; k.n -= dt;
if (k.n <= 0) { k.n = .35; for (let i = 0; i < 14; i++) { const a = Math.PI + (i + Math.random()) * Math.PI / 14; shot(cl(p.x + Math.cos(a) * 260, 4, W - 4), cl(p.y + Math.sin(a) * 340, 4, H - 4), a, 60, 'er', { hm: 1 }); } }
const v = 170 + k.t * 170; for (const b of G.eb) { b.turn = 0; b.pop = 0; const a = Math.atan2(p.y - b.y, p.x - b.x), q = Math.min(1, dt * 9); b.vx += (Math.cos(a) * v - b.vx) * q; b.vy += (Math.sin(a) * v - b.vy) * q; }
if (k.t >= CFG.guard.kill) { p.hp = 1; wound(); }
}
};
const RDB = 'https://innerpeace-67c02-default-rtdb.asia-southeast1.firebasedatabase.app/dragon/';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const RANK = {
cache: {}, tab: 'w', job: '',
week(t = Date.now()) { const d = new Date(t + 9 * 36e5); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return 'w' + d.toISOString().slice(0, 10).replace(/-/g, ''); },
board(tab) { return tab === 'w' ? this.week() : 'all'; },
clean(s) { return [...String(s).replace(/[<>&"'`\\\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim()].slice(0, 8).join('').slice(0, 8); },
pid() { if (!SAVE.pid) { SAVE.pid = Array.from({ length: 10 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.random() * 32 | 0]).join(''); save(); } return SAVE.pid; },
key(n, j) { let h = 5381; for (const c of n) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return this.pid() + '-' + h.toString(36) + '-' + j[0]; },
async req(p, o) { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { return await fetch(RDB + p, Object.assign({ signal: c.signal, cache: 'no-store' }, o)); } finally { clearTimeout(t); } },
async load(tab, force) {
const b = this.board(tab), q = this.cache[b]; if (q && !force && Date.now() - q.at < 30000) return q.l;
const r = await this.req(b + '.json?orderBy=%22s%22&limitToLast=400'); if (!r.ok) throw new Error(r.status);
const v = await r.json() || {}, l = Object.keys(v).filter(k => v[k] && v[k].n && JOBS[v[k].j] && v[k].s >= 0).map(k => Object.assign({ k }, v[k])).sort((a, z) => z.s - a.s || a.t - z.t); this.cache[b] = { at: Date.now(), l }; return l;
},
view(l, job) { if (job) return l.filter(r => r.j === job); const s = {}; return l.filter(r => { const u = r.k.slice(0, r.k.lastIndexOf('-')); return s[u] ? false : (s[u] = 1); }); },
async put(b, k, row) { const r = await this.req(b + '/' + k + '.json', { method: 'PUT', body: JSON.stringify(row) }); if (r.ok) return 'new'; if (row.l > 4) return this.put(b, k, Object.assign({}, row, { l: 4 })); const o = await this.req(b + '/' + k + '.json'); const v = o.ok ? await o.json() : null; if (v && v.s >= row.s) return 'old'; throw new Error(r.status); },
async send(name) {
const row = { n: name, s: Math.round(G.score), j: G.job, h: SAVE.hair, c: SAVE.cloth, l: Math.round((G.loop + 1 + G.sub / 10 + (G.gmok ? .001 : 0)) * 1000) / 1000, d: Math.round(G.t), t: { '.sv': 'timestamp' } }, k = this.key(name, G.job);
const w = await this.put(this.week(), k, row), a = await this.put('all', k, row); this.cache = {}; return { k, w, a };
},
stg(l) { const a = Math.floor(l + .001), b = Math.round((l - a) * 10); if (!b) return a + '구역'; const r = Math.floor((a - 1) / 4) + 1; return (r > 1 ? r + '회차 ' : '') + ((a - 1) % 4 + 1) + '-' + b; },
face(r) { const id = r.j + (HAIRS[r.h] ? r.h : 0) + (CLOTHS[r.c] ? r.c : 0); this.fc = this.fc || {}; return this.fc[id] || (this.fc[id] = rider(r.j, HAIRS[r.h] ? r.h : 0, CLOTHS[r.c] ? r.c : 0).toDataURL()); },
row(r, i, me) { return `<li class="${me ? 'me' : ''} ${i < 3 ? 'r' + (i + 1) : ''}"><b>${i + 1}</b><img src="${this.face(r)}" alt="${JOBS[r.j].n}"><span>${!i && !this.job && CFG.king.crown && KING.ok(r) ? KING.crown() : ''}${esc(r.n)}<em>${JOBS[r.j].n} · ${this.stg(r.l)}</em></span><strong>${Number(r.s).toLocaleString()}</strong></li>`; },
mine(r) { return !!SAVE.pid && r.k.startsWith(SAVE.pid + '-'); },
async open() {
const seg = (a, f, cur) => a.map(([k, n]) => `<button data-${f}="${k}" class="${cur === k ? 'on' : ''}" style="--c:${f === 'rj' && k ? JOBS[k].c : '#ffd23c'}">${n}</button>`).join('');
UI.show(`<div class="mid rank"><h2>점수 랭킹</h2><div class="tabs t2">${seg([['w', '이번 주'], ['a', '전체 기간']], 'rt', this.tab)}</div><div class="tabs t5">${seg([['', '모두'], ...JK.map(k => [k, JOBS[k].n])], 'rj', this.job)}</div><ol id="rl"><p>불러오는 중이에요</p></ol><ol id="rm"></ol><button class="sub" data-a="back">닫기</button></div>`);
const tab = this.tab, job = this.job, id = this.tick = (this.tick || 0) + 1; let l; const box = () => id === this.tick && $('#rl');
try { l = this.view(await this.load(tab), job); } catch (e) { if (box()) box().innerHTML = `<p>랭킹을 불러오지 못했어요.<br>잠시 뒤 다시 열어 주세요.</p>`; return; }
if (!box()) return; box().innerHTML = l.length ? l.slice(0, 50).map((r, i) => this.row(r, i, this.mine(r))).join('') : '<p>아직 기록이 없어요.<br>첫 번째 주인공이 되어 보세요!</p>';
const m = l.findIndex(r => this.mine(r)); if (m >= 0) $('#rm').innerHTML = this.row(l[m], m, true);
},
async hint() { const g = G, e = $('#rh'); if (!e) return; try { const l = this.view(await this.load('w', true), ''), i = l.filter(r => r.s > g.score).length; if (g === G && $('#rh') && !g.sent) $('#rh').innerHTML = `지금 올리면 이번 주 <b>${i + 1}위</b>${i ? `, ${i}위와 ${(l[i - 1].s - g.score).toLocaleString()}점 차이` : ''}`; } catch (_) {} },
async submit() {
if (G.sent || G.sending || G.trap) return; const i = $('#nm'), n = this.clean(i.value), m = $('#rh'), b = $('#send'); if (!n) { m.textContent = '이름을 입력해 주세요'; i.focus(); return; }
const g = G; g.sending = true; b.disabled = true; b.textContent = '올리는 중'; SAVE.name = n; save(); i.blur();
try {
const r = await this.send(n); g.sent = true; if (g !== G) return; const l = this.view(await this.load('w', true), ''), u = r.k.slice(0, r.k.lastIndexOf('-')), p = l.findIndex(q => q.k.startsWith(u + '-'));
if (g !== G || !$('#nmbox')) return; $('#nmbox').innerHTML = `<p id="rh">${r.w === 'old' ? '예전 기록이 더 높아서 그대로 두었어요.<br>' : ''}<b>${esc(n)}</b> 님은 이번 주 <b>${p + 1}위</b>${p > 0 ? `<br>${p}위와 ${(l[p - 1].s - l[p].s).toLocaleString()}점 차이` : '예요!'}</p><button class="go gold" data-a="rank">랭킹 보기</button>`; sfx('lv'); KING.check();
} catch (e) { if (g === G && $('#rh')) { $('#rh').textContent = '올리지 못했어요. 다시 눌러 주세요.'; b.disabled = false; b.textContent = '다시 올리기'; } } finally { g.sending = false; }
}
};
const FT = z => `800 ${z}px "Pretendard","Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif`;
function tx(s, X, Y, z, c = '#fff', al = 'left', sw = 3) { x.font = FT(z); x.textAlign = al; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = sw; x.strokeStyle = '#0a1226'; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); }
const FLY = Array.from({ length: 26 }, () => ({ x: Math.random() * W, y: Math.random(), s: R(.6, 1.6), p: R(0, 6), c: Math.random() < .6 ? '#5affc8' : '#c8a0ff' }));
const ULTP = () => ({ x: W - 46, y: H - 56, r: 34 });
function bgDraw() {
const z = Z(), im = IMG[z.bg], h = im.height * 2, o = (G.bgy || 0) % h; for (let y = o - h; y < H; y += h) x.drawImage(im, 0, Math.round(y * SC) / SC, W, h);
if (G.loop >= ZONES.length) { x.fillStyle = 'rgba(90,0,30,.2)'; x.fillRect(0, 0, W, H); }
const t = performance.now() / 1000; for (const f of FLY) { const a = .35 + .35 * Math.sin(t * 2 + f.p), q = (f.y * H + (G.bgy || 0) * f.s * (z.snow ? 2.2 : z.ember ? -.7 : .9)) % (H + 10), Y = (q + H + 10) % (H + 10) - 5; x.globalAlpha = z.snow ? .75 : a; x.fillStyle = z.fly[f.c === '#5affc8' ? 0 : 1]; x.fillRect(f.x + Math.sin(t + f.p) * 8, Y, 2, 2); } x.globalAlpha = 1;
}
function drawPlayer(X, Y, k = 1, still) {
const t = performance.now() / 1000, p = G.p, st = p ? stage() : 0, f = (G.king && CFG.king.dragon ? 'kdragon' : 'dragon') + [0, 1, 2, 3][(t * 7 | 0) % 4], s = k * CFG.size.player;
if (st >= 4) { x.globalCompositeOperation = 'lighter'; glow(GLOW['h_' + jid()], X, Y, 1.7 + Math.sin(t * 8) * .15); x.globalCompositeOperation = 'source-over'; }
if (!still && p.inv > 0 && !G.u && !(G.clear > 0) && (t * 16 | 0) % 2) x.globalAlpha = .45;
spr(f, X, Y, s); { const r = rider(), w = r.width * .82 * s, h = r.height * .82 * s; x.drawImage(r, Math.round((X - .6 * s - w / 2) * SC) / SC, Math.round((Y - 2.2 * s - h / 2) * SC) / SC, w, h); } x.globalAlpha = 1;
}
function draw() {
x.setTransform(SC, 0, 0, SC, 0, 0); x.imageSmoothingEnabled = false; const T = performance.now() / 1000;
const sh = G.shake > 0 && G.mode !== 'pick' ? G.shake * 12 : 0; if (sh) x.translate(R(-sh, sh), R(-sh, sh));
bgDraw();
const p = G.p, u = G.u; drawHz(T);
for (const o of G.orbs) glow(GLOW.orb, o.x, o.y);
for (const m of G.mobs) { const el = m.k === 'elite', n = Z().spr[m.k] + ((m.t * (m.k === 'golem' ? 4 : 7) | 0) % 2), k = (el ? 2 : 1) * CFG.size.mob, Y = m.y + Math.sin(m.t * 5) * 2; if (m.burn > 0) glow(GLOW.fire[2], m.x, Y, 1.5 * k); spr(n, m.x, Y, k); if (m.w > 0) { x.globalAlpha = .5; spr(n, m.x, Y, k, 1); x.globalAlpha = 1; } if (el || m.hp < m.max) { const w = el ? 60 : 24; x.fillStyle = '#0a1226'; x.fillRect(m.x - w / 2 - 1, Y - 24 * k - 1, w + 2, 4); x.fillStyle = '#ff5a8a'; x.fillRect(m.x - w / 2, Y - 24 * k, w * Math.max(0, m.hp / m.max), 2); } }
const b = G.boss;
if (G.combo > 4 && G.sk.combo) tx(G.combo + ' 연타', G.p.x, G.p.y + 52, 12, '#ffc84a', 'center');
if (b) {
const k = sizeB(), r = 66 * k, B = BD(b), c = b.rage ? (B.revive ? '#6ad8ff' : '#ff5a4a') : B.c; if (b.dive && b.dive.t < .85) { x.fillStyle = `rgba(255,120,60,${.18 + .14 * Math.sin(T * 24)})`; x.fillRect(b.dive.x - 28, 0, 56, H); x.fillStyle = '#ffd23c'; for (let i = 0; i < 6; i++) { const Y = (T * 500 + i * 110) % H; x.beginPath(); x.moveTo(b.dive.x - 12, Y); x.lineTo(b.dive.x + 12, Y); x.lineTo(b.dive.x, Y + 14); x.fill(); } } x.save(); x.translate(b.x, b.y); x.rotate(T * .5); x.strokeStyle = c; x.globalAlpha = .55; x.lineWidth = 1.5; for (const q of [1, .92]) { x.beginPath(); x.arc(0, 0, r * q, 0, TAU); x.stroke(); } for (const o of [0, Math.PI / 3]) { x.beginPath(); for (let i = 0; i < 3; i++) x.lineTo(Math.cos(o + i * TAU / 3) * r * .92, Math.sin(o + i * TAU / 3) * r * .92); x.closePath(); x.stroke(); } x.restore();
if (b.st === 'ash') { const q = 1 - b.pt / 2.2; glow(GLOW.fire[2], b.x, b.y, 1.5 + q * 5); glow(GLOW.fire[0], b.x, b.y, .8 + q * 3); } else spr(b.id + (b.rage ? 'R' : '') + [0, 1, 2, 1][(T * (b.rage ? 9 : 6) | 0) % 4], b.x, b.y, k); if (b.st !== 'ash' && b.w > 0 && (T * 20 | 0) % 2) { x.globalAlpha = .28; spr(b.id + (b.rage ? 'R' : '') + [0, 1, 2, 1][(T * (b.rage ? 9 : 6) | 0) % 4], b.x, b.y, k, 1); x.globalAlpha = 1; }
if (b.pat && b.st === 'gap') { const q = 1 - b.pt / CFG.boss.warn; x.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) glow(b.rage ? GLOW.er : GLOW.eb, b.x + s * B.hand[0] * k, b.y + B.hand[1] * k, k * (.8 + q * 2)); x.globalCompositeOperation = 'source-over'; }
}
for (const q of G.pb) {
const g = GLOW[q.g], a = q.vx || q.vy > 0 ? Math.atan2(q.vy, q.vx) + Math.PI / 2 : 0, z = (q.z || 1) * (q.g === 'a2' ? 1.25 : 1), aa = q.sw && q.back ? T * 22 : a;
if (q.sw && q.g !== 's0') { x.globalAlpha = .22; glow(g, q.x - q.vx * .045, q.y - q.vy * .045, z, aa); x.globalAlpha = .45; glow(g, q.x - q.vx * .022, q.y - q.vy * .022, z, aa); x.globalAlpha = 1; }
glow(g, q.x, q.y, z, aa);
}
for (const f of G.fx) {
const q = f.t / f.T;
if (f.ring) { x.globalAlpha = q; x.strokeStyle = f.c; x.lineWidth = 1 + q * 3; x.beginPath(); x.arc(f.x, f.y, f.r * (1 - q * q), 0, TAU); x.stroke(); }
else if (f.bolt) { x.globalAlpha = q; for (const [c, l] of [['#b46aff', 4], ['#fff', 1.5]]) { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); x.moveTo(f.x, f.y); for (let i = 1; i < 5; i++) x.lineTo(f.x + (f.x2 - f.x) * i / 5 + R(-7, 7), f.y + (f.y2 - f.y) * i / 5 + R(-7, 7)); x.lineTo(f.x2, f.y2); x.stroke(); } }
else if (f.fire) { x.globalAlpha = Math.min(1, q * 2); glow(GLOW.fire[Math.min(3, (1 - q) * 4 | 0)], f.x, f.y, f.z * (.35 + (1 - q) * 1.1)); }
else { x.globalAlpha = Math.min(1, q * 1.6); x.fillStyle = f.c; x.fillRect(f.x - f.z / 2, f.y - f.z / 2, f.z, f.z); }
} x.globalAlpha = 1;
if (G.mode !== 'dead') {
drawPlayer(p.x, p.y);
const orb = (G.sk.blade || 0) + (G.sk.orbit || 0); for (let i = 0; i < orb; i++) { const a = G.t * 3.4 + i * TAU / orb, X = p.x + Math.cos(a) * 48, Y = p.y + Math.sin(a) * 48; if (G.sk.orbit) { glow(GLOW.s1, X, Y, .8, a + Math.PI); continue; } x.save(); x.translate(X, Y); x.rotate(a + G.t * 9); x.fillStyle = '#a0ffd0'; x.beginPath(); x.moveTo(-9, 0); x.quadraticCurveTo(0, -9, 9, 0); x.quadraticCurveTo(0, -3, -9, 0); x.fill(); x.restore(); }
if (p.shield) { x.strokeStyle = '#7ae0ff'; x.globalAlpha = .6 + .3 * Math.sin(T * 6); x.lineWidth = 2; x.beginPath(); x.arc(p.x, p.y, 44, 0, TAU); x.stroke(); x.globalAlpha = 1; }
}
if (G.dark > .02) { const C = CFG.zone, r = C.darkMax + (C.darkMin - C.darkMax) * G.dark, a = Math.min(.93, G.dark * 1.5), g = x.createRadialGradient(p.x, p.y, r * .45, p.x, p.y, r); g.addColorStop(0, 'rgba(6,2,16,0)'); g.addColorStop(1, `rgba(6,2,16,${a})`); x.fillStyle = g; x.fillRect(-20, -20, W + 40, H + 40); for (const e of G.eb) { x.globalAlpha = Math.hypot(e.x - p.x, e.y - p.y) < r ? 1 : 1 - G.dark * .55; glow(GLOW[e.g], e.x, e.y); } x.globalAlpha = 1; }
else for (const e of G.eb) glow(GLOW[e.g], e.x, e.y, 1);
for (const f of G.flames) { glow(GLOW.lamp, f.x, f.y, 1.3 + .2 * Math.sin(T * 9 + f.o)); glow(GLOW.fire[1], f.x, f.y, 1); glow(GLOW.fire[0], f.x, f.y - 2, .6); }
if (G.mode !== 'dead') { x.fillStyle = '#0a1226'; x.beginPath(); x.arc(p.x, p.y, 4.5, 0, TAU); x.fill(); x.fillStyle = G.pend > 0 ? '#ff4a5e' : '#fff'; x.beginPath(); x.arc(p.x, p.y, 3, 0, TAU); x.fill(); }
for (const t of G.txt) { x.globalAlpha = Math.min(1, t.t * 2.5); tx(t.s, t.x, t.y, t.z, t.c, 'center'); } x.globalAlpha = 1;
if (u) drawUlt(u, T);
if (G.pend > 0) { x.fillStyle = 'rgba(120,0,20,.38)'; x.fillRect(-20, -20, W + 40, H + 40); tx('지금 필살기!', W / 2, H * .42, 26, '#ffd23c', 'center', 6); }
if (G.flash > 0) { x.globalAlpha = Math.min(.8, G.flash * 2); x.fillStyle = '#fff'; x.fillRect(-20, -20, W + 40, H + 40); x.globalAlpha = 1; }
x.setTransform(SC, 0, 0, SC, 0, 0); if (G.mode !== 'title') hud(T);
}
function drawHz(T) {
if (G.gust && G.gust.w <= 0) { x.fillStyle = 'rgba(220,244,255,.35)'; for (let i = 0; i < 34; i++) { const s = 500 + i * 37 % 300, X = ((i * 97 + T * s) % (W + 120)) - 60; x.fillRect(G.gust.d > 0 ? X : W - X, (i * 61.7) % H, 34 + i % 4 * 10, 2); } }
for (const h of G.hz) {
if (h.k === 'ice') { x.fillStyle = `rgba(150,210,255,${.12 + .12 * Math.sin(T * 26)})`; x.fillRect(h.x - 9, 0, 18, H); tx('!', h.x, 88, 20, '#c8f4ff', 'center'); }
else if (!h.on) { /* 예고: 흰 테두리 + 빨간 깜빡임. 안쪽 원이 다 차면 터진다 */
const q = Math.min(1, h.t / h.warn), hot = h.warn - h.t < .35, bl = Math.sin(h.t * (hot ? 46 : 20)) > 0;
x.fillStyle = `rgba(20,0,8,.55)`; x.beginPath(); x.arc(h.x, h.y, h.r, 0, TAU); x.fill();
x.fillStyle = hot && bl ? 'rgba(255,240,240,.85)' : `rgba(255,30,60,${bl ? .75 : .5})`; x.beginPath(); x.arc(h.x, h.y, h.r * q, 0, TAU); x.fill();
x.strokeStyle = '#300010'; x.lineWidth = 5; x.beginPath(); x.arc(h.x, h.y, h.r, 0, TAU); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 2.5; x.stroke();
} else { /* 폭발: 맞는 범위(원) 안에서만 그린다 */
const k = Math.max(0, 1 - (h.t - h.warn) / CFG.zone.lavaTime), C = h.cols ? ['#6a28c0', '#b46aff', '#f0d8ff', '#fff'] : ['#c8202a', '#ff7a2a', '#ffd23c', '#fff'];
x.globalAlpha = .35 + .65 * k; C.forEach((q, i) => { x.fillStyle = q; x.beginPath(); x.arc(h.x, h.y, h.r * (1 - i * .24) * (.8 + .2 * k), 0, TAU); x.fill(); }); x.globalAlpha = 1; x.strokeStyle = '#fff'; x.lineWidth = 2.5; x.beginPath(); x.arc(h.x, h.y, h.r, 0, TAU); x.stroke();
}
}
}
function drawUlt(u, T) {
const c = CFG.ult;
if (u.t < c.cutin) {
const q = u.t / c.cutin, e = 1 - (1 - Math.min(1, q * 3)) ** 3, y = H * .4; x.fillStyle = `rgba(4,8,24,${.7 * e})`; x.fillRect(-20, -20, W + 40, H + 40);
x.save(); x.beginPath(); x.moveTo(-20, y - 80 * e + 24); x.lineTo(W + 20, y - 80 * e - 24); x.lineTo(W + 20, y + 80 * e - 24); x.lineTo(-20, y + 80 * e + 24); x.clip();
const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, J().bg[0]); g.addColorStop(1, J().bg[1]); x.fillStyle = g; x.fillRect(-20, 0, W + 40, H);
x.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 16; i++) x.fillRect(((i * 97 - T * 1400) % 460 + 460) % 460 - 60, y - 90 + i * 12, 70, 2);
drawPlayer(W * .3 + q * 26, y + 8, 3, true); x.restore(); tx(J().ult, W - 16 - q * 10, y + 44, 38, '#fff', 'right', 8); return;
}
const q = (u.t - c.cutin) / (c.time - c.cutin); x.fillStyle = 'rgba(4,20,24,.35)'; x.fillRect(-20, -20, W + 40, H + 40); x.globalCompositeOperation = 'lighter';
UDRAW[jid()](T, q);
x.globalAlpha = .25 + .15 * Math.sin(T * 40); x.fillStyle = J().c; const w = 60 + q * 200; x.fillRect(G.p.x - w / 2, 0, w, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; drawPlayer(G.p.x, G.p.y, 1, true);
}
const HEART = ['.OO.OO.', 'ORROLRO', 'ORRRRRO', '.ORRRO.', '..ORO..', '...O...'];
function hud(T) {
const p = G.p;
for (let i = 0; i < CFG.player.hearts; i++) HEART.forEach((r, y) => [...r].forEach((c, j) => { if (c === '.') return; x.fillStyle = c === 'O' ? '#0a1226' : i < p.hp ? (c === 'L' ? '#fff' : '#ff4a5e') : '#4a4658'; x.fillRect(12 + i * 26 + j * 3, 12 + y * 3, 3, 3); }));
tx(G.score.toLocaleString(), W - 48, 21, 18, '#fff', 'right');
tx(stageName(), 13, 45, 15, '#ffd23c');
const b = G.boss; if (b) { tx(BD(b).n, W / 2, 46, 13, '#fff', 'center'); x.fillStyle = '#0a1226'; x.fillRect(54, 56, 252, 8); x.fillStyle = b.rage ? '#ff5a3c' : '#ff5a9a'; x.fillRect(56, 58, 248 * Math.max(0, b.hp / b.max), 4); if (!BD(b).revive) { x.fillStyle = '#fff'; x.fillRect(56 + 248 * CFG.boss.rage, 56, 1, 8); } }
else if (G.sub < 3) { x.fillStyle = '#0a1226'; x.fillRect(110, 18, 116, 6); x.fillStyle = '#c88aff'; x.fillRect(111, 19, 114 * Math.min(1, G.wt / CFG.wave.time), 4); }
if (G.dark > .55) tx('불꽃을 찾으세요', W / 2, H - 60, 14, '#ffb04a', 'center');
if (G.gust) { const g = G.gust, s = g.d > 0 ? '눈보라 ▶▶' : '◀◀ 눈보라'; if (g.w <= 0 || (T * 8 | 0) % 2) tx(s, W / 2, H - 60, 15, '#c8f4ff', 'center'); }
tx('Lv.' + G.lv, 12, H - 32, 14); x.fillStyle = '#0a1226'; x.fillRect(12, H - 21, 244, 8); x.fillStyle = '#6cf0ff'; x.fillRect(14, H - 19, 240 * Math.min(1, G.xp / need()), 4);
const q = ULTP(), on = G.ult >= 1, pd = G.pend > 0, r = q.r * (pd ? 1.18 + .06 * Math.sin(T * 40) : 1); x.globalAlpha = p.x > W - 110 && p.y > H - 130 && !pd ? .45 : 1;
x.fillStyle = '#0a1226'; x.beginPath(); x.arc(q.x, q.y, r, 0, TAU); x.fill(); x.strokeStyle = '#ffd23c'; x.lineWidth = 5; x.beginPath(); x.arc(q.x, q.y, r - 5, -Math.PI / 2, -Math.PI / 2 + TAU * (G.ult >= CFG.ult.max ? 1 : G.g / CFG.ult.need)); x.stroke();
x.fillStyle = on ? (pd ? '#ffb020' : '#e8482a') : '#3a3f55'; x.beginPath(); x.arc(q.x, q.y, r - 10, 0, TAU); x.fill(); tx('필살', q.x, q.y, 15, on ? '#fff' : '#8a90a8', 'center'); x.fillStyle = on ? '#ffd23c' : '#5a6078'; x.beginPath(); x.arc(q.x + 24, q.y - 26, 11, 0, TAU); x.fill(); x.font = FT(14); x.fillStyle = '#0a1226'; x.textAlign = 'center'; x.fillText(G.ult, q.x + 24, q.y - 25); x.globalAlpha = 1;
const n = G.banner; if (n && !G.u && !(G.pend > 0)) { const a = Math.min(1, n.t * 3, (n.T - n.t) * 5); x.globalAlpha = a; const y = H * .4; x.fillStyle = 'rgba(8,14,34,.72)'; x.fillRect(0, y - 32, W, 64); tx(n.a, W / 2, y - 9, 25, '#ffd23c', 'center', 5); tx(n.b, W / 2, y + 18, 13, '#dfe8ff', 'center'); x.globalAlpha = 1; }
}
const $ = s => document.querySelector(s), ov = $('#ov');
const UI = {
show(h) { ov.innerHTML = h; ov.hidden = false; }, hide() { ov.hidden = true; ov.innerHTML = ''; },
title() {
G = Object.assign(fresh('title'), { bgy: G.bgy || 0 }); UI.demo = 0; if (document.documentElement.dataset.ready) KING.check();
const i = JK.indexOf(SAVE.job), sw = (l, n, k) => `<div class="sw"><span>${k === 'hair' ? '머리' : '옷'}</span>${l.map((c, j) => `<button data-${k}="${j}" aria-label="${n[j]}" class="${SAVE[k] === j ? 'on' : ''}" style="--c:${c}"></button>`).join('')}</div>`;
UI.show(`<div class="top"><h1><img src="${ART.logo}" alt="InnerPeace"></h1><strong>드래곤라이더</strong></div>
<button class="arr l" data-m="-1" aria-label="이전 직업">‹</button><button class="arr r" data-m="1" aria-label="다음 직업">›</button>
<div class="bot" id="panel"><div class="tabs">${JK.map((k, j) => `<button data-job="${k}" class="${i === j ? 'on' : ''}" style="--c:${JOBS[k].c}">${JOBS[k].n}</button>`).join('')}</div>
<p>${J().d}<br>초필살기 <b>${J().ult}</b></p>${sw(HAIRS, HAIRN, 'hair')}${sw(CLOTHS, CLOTHN, 'cloth')}
<button class="go" data-a="start">출발하기</button>
<div class="rec"><span>최고 점수 <b>${SAVE.best.toLocaleString()}</b></span>${SAVE.stage ? `<span>최고 <b>${SAVE.stage}</b></span>` : ''}<button data-a="rank">🏆 랭킹</button></div></div>`);
UI.place();
},
place() { const g = cv.getBoundingClientRect(), a = $('#panel'); if (!a) return; const k = H / g.height, y1 = (a.getBoundingClientRect().top - g.top) * k, y0 = ($('.top').getBoundingClientRect().bottom - g.top) * k, p = G.p; p.x = p.tx = W / 2; p.y = p.ty = y1 - 46; p.br = 1e9; p.inv = -1; UI.y0 = y0; UI.dummy(); },
dummy() { G.mobs = [{ k: 'slime', x: W / 2, x0: W / 2, y: G.p.y - UI.y0 < 120 ? -200 : UI.y0 + 26, hp: 1e9, max: 1e9, t: 0, r: 15, w: 0, burn: 0, f: 1e9 }]; },
preview(dt) {
UI.demo += dt; G.t += dt; G.bgy += dt * 40; const q = UI.demo % 7.5; G.lv = q < 2.5 ? 1 : q < 5 ? 3 : 8; const m = G.mobs[0]; m.t += dt; m.w -= dt; m.x = W / 2 + Math.sin(G.t * 1.3) * 26; m.hp = m.max;
for (const f of G.fx) { f.t -= dt; if (!f.ring) { f.x += f.vx * dt; f.y += f.vy * dt; } } G.fx = G.fx.filter(f => f.t > 0); player(dt); pbul(dt); G.pb = G.pb.filter(b => b.y > UI.y0 - 20 || b.sw);
},
pick(l) { UI.show(`<div class="mid"><h2>레벨 ${G.lv}</h2><p>스킬을 하나 고르세요</p>${l.map(k => { const s = SK[k], n = G.sk[k] || 0; return `<button class="card" data-k="${k}"><i>${s.i}</i><span><b>${s.n}</b><em>${s.d(n)}</em></span><u>${s.m < 9 ? (n ? 'Lv.' + (n + 1) : '새로움') : ''}</u></button>`; }).join('')}</div>`); UI.at = performance.now(); },
ending() { UI.show(`<div class="mid"><h2 class="win">${G.won > 1 ? G.won + '회차 ' : ''}클리어!</h2><p>고룡을 물리치고 네 구역에 평화가 찾아왔어요</p><p class="big">${G.score.toLocaleString()}</p><button class="card hot" data-a="next"><i>🐉</i><span><b>${G.won + 1}회차 도전하기</b><em>점수는 이어서 쌓이고, 적이 더 강해져요</em></span></button><button class="card" data-a="stop"><i>🏆</i><span><b>여기서 마치기</b><em>지금 점수를 랭킹에 올려요</em></span></button></div>`); UI.at = performance.now(); },
end() { UI.show(`<div class="mid"><h2>${G.won ? (G.won > 1 ? G.won + '회차 ' : '') + '클리어!' : stageName() + '에서 쓰러졌어요'}</h2><p class="big">${G.score.toLocaleString()}</p><div class="res"><span>스테이지<b>${stageName()}</b></span><span>최고 점수<b>${SAVE.best.toLocaleString()}</b></span><span>레벨<b>${G.lv}</b></span><span>처치<b>${G.kills}</b></span><span>스친 탄환<b>${G.graze}</b></span><span>위기 탈출<b>${G.saves}</b></span></div><div id="nmbox">${G.trap ? `<p><b>${GMQ.why() || '자동 플레이가 감지됐어요 🤖'}</b><br>이 판은 랭킹에 반영되지 않아요.${CAUGHT.wipes(G.trap.why) ? '<br><b class="rd">랭킹에 있던 내 점수도 0점으로 초기화돼요.</b>' : ''}</p>` : G.score > 0 ? `<p id="rh">이름을 넣고 랭킹에 올려 보세요</p><div class="nm"><input id="nm" maxlength="8" placeholder="이름 (8자까지)" aria-label="랭킹에 올릴 이름" autocomplete="off" enterkeyhint="done" value="${esc(SAVE.name || '')}"><button id="send" data-a="send">랭킹에 올리기</button></div>` : ''}</div><button class="go" data-a="start">다시 하기</button><button class="sub" data-a="title">처음 화면</button></div>`); UI.at = performance.now(); if (G.score > 0 && !G.trap) RANK.hint(); },
pause() { UI.show(`<div class="mid"><h2>잠깐 멈췄어요</h2><button class="go" data-a="resume">계속하기</button><button class="sub" data-a="mute">${SAVE.mute ? '소리 켜기' : '소리 끄기'}</button><button class="sub" data-a="title">그만하기</button></div>`); }
};
ov.addEventListener('click', e => { if (!e.isTrusted) return;
const b = e.target.closest('button'); if (!b) return; if (performance.now() - (UI.at || 0) < 350) return; audio();
if (b.dataset.k) return choose(b.dataset.k);
const d = b.dataset; if (d.rt !== undefined || d.rj !== undefined) { if (d.rt) RANK.tab = d.rt; if (d.rj !== undefined) RANK.job = d.rj; RANK.open(); return; }
if (d.a === 'send') return RANK.submit(); if (d.a === 'rank') { RANK.open(); return; } if (d.a === 'back') { RANK.tick++; if (G.mode === 'title') UI.title(); else { UI.end(); if (G.sent) $('#nmbox').innerHTML = '<p>랭킹에 올렸어요</p><button class="go gold" data-a="rank">랭킹 보기</button>'; } return; }
if (d.job || d.m || d.hair || d.cloth) { if (d.job) SAVE.job = d.job; if (d.m) SAVE.job = JK[(JK.indexOf(SAVE.job) + +d.m + 4) % 4]; if (d.hair) SAVE.hair = +d.hair; if (d.cloth) SAVE.cloth = +d.cloth; save(); UI.title(); return; }
const a = b.dataset.a;
if (NEWV && (a === 'start' || a === 'title')) return renew(); if (a === 'gm') return GMQ.answer();
if (a === 'start') { UI.hide(); start(); } else if (a === 'next') { UI.hide(); G.mode = 'play'; nextStage(); } else if (a === 'stop') { record(); G.mode = 'dead'; UI.end(); } else if (a === 'title') UI.title(); else if (a === 'resume') { G.mode = 'play'; G.p.inv = Math.max(G.p.inv, .8); UI.hide(); } else if (a === 'mute') { SAVE.mute = !SAVE.mute; save(); UI.pause(); }
});
let sx = null; ov.addEventListener('pointerdown', e => { sx = G.mode === 'title' ? e.clientX : null; }); ov.addEventListener('pointerup', e => { if (sx === null || G.mode !== 'title') return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 45) { SAVE.job = JK[(JK.indexOf(SAVE.job) + (d < 0 ? 1 : 3)) % 4]; save(); UI.title(); UI.at = performance.now(); } });
function audio() { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} if (AC && AC.state === 'suspended') AC.resume(); }
const pause = () => { if (G.mode === 'play') { G.mode = 'pause'; UI.pause(); } };
ov.addEventListener('keydown', e => { if (e.target.id === 'nm' && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); RANK.submit(); } });
let ptr = null; const keys = {};
const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
const fake = e => { if (e.isTrusted) return false; if (G.inp) G.inp.fake++; return true; };
const down = e => { if (fake(e)) return; e.preventDefault(); audio(); if (G.mode !== 'play') return; const [X, Y] = pos(e), q = ULTP(); if (Math.hypot(X - q.x, Y - q.y) < q.r + 12) { TOUCH.tap(e); useUlt(); return; } if (X > W - 42 && Y < 42) { TOUCH.tap(e); pause(); return; } if (!ptr) { ptr = { id: e.pointerId, x: X, y: Y }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} } };
cv.addEventListener('pointerdown', down);
cv.addEventListener('pointermove', e => { if (fake(e)) return; if (!ptr || e.pointerId !== ptr.id) return; const [X, Y] = pos(e), p = G.p, k = CFG.player.drag; if (p && G.mode === 'play') { TOUCH.move(e); const q = G.inp; q.n++; if (Math.hypot(X - ptr.x, Y - ptr.y) > 90) q.far++; q.gap = Math.max(q.gap, G.t - q.last); q.last = G.t; p.tx = cl(p.tx + (X - ptr.x) * k, 14, W - 14); p.ty = cl(p.ty + (Y - ptr.y) * k, 60, H - 30); } ptr.x = X; ptr.y = Y; });
for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, e => { if (ptr && e.pointerId === ptr.id) { ptr = null; TOUCH.up(); } });
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('touchmove', e => { if (!e.target.closest('#ov')) e.preventDefault(); }, { passive: false });
addEventListener('keydown', e => { if (fake(e)) return; if (G.inp && G.mode === 'play' && !e.repeat) { G.inp.key++; G.inp.gap = Math.max(G.inp.gap, G.t - G.inp.last); G.inp.last = G.t; } keys[e.key] = 1; if (e.key === ' ' && G.mode === 'play') { e.preventDefault(); useUlt(); } if (e.key === 'Escape') pause(); }); addEventListener('keyup', e => { keys[e.key] = 0; });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else cfgLoad(); });
function fit() { if (document.activeElement && ['nm', 'gmq'].includes(document.activeElement.id)) return; const vw = innerWidth, vh = innerHeight, a = cl(vh / vw, 1.5, 2.2); H = Math.round(W * a); const w = Math.min(vw, vh / a); const z = $('#game'); z.style.width = w + 'px'; z.style.height = w * a + 'px'; SC = cl(Math.round(w * (devicePixelRatio || 1) / W), 2, 3); cv.width = W * SC; cv.height = H * SC; z.style.setProperty('--u', w / 360 + 'px'); }
ov.addEventListener('focusout', () => setTimeout(fit, 300));
addEventListener('resize', () => { fit(); if (G.mode === 'title') UI.place(); });
let last = 0;
function loop(t) {
requestAnimationFrame(loop); const dt = Math.min(.034, (t - last) / 1000 || 0); last = t;
if (G.p && G.mode === 'play') { const v = 250 * dt, p = G.p; if (keys.ArrowLeft) p.tx -= v; if (keys.ArrowRight) p.tx += v; if (keys.ArrowUp) p.ty -= v; if (keys.ArrowDown) p.ty += v; p.tx = cl(p.tx, 14, W - 14); p.ty = cl(p.ty, 60, H - 30); }
if (G.mode === 'title') { if (G.mobs.length) UI.preview(dt); } else if (G.mode === 'gm') GMQ.tick(); else if (!['pause', 'pick', 'ending'].includes(G.mode)) step(dt);
draw(); if (G.p && G.mode === 'play') { x.fillStyle = '#fff'; x.globalAlpha = .85; x.fillRect(W - 28, 13, 4, 15); x.fillRect(W - 20, 13, 4, 15); x.globalAlpha = 1; }
}
(async () => {
await cfgLoad(); setInterval(cfgLoad, 60000);
await Promise.all(Object.keys(ART).map(k => new Promise(r => { const i = new Image(); i.onload = () => { IMG[k] = i; if (k.slice(0, 2) !== 'bg' && k !== 'logo') { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); WHT[k] = c; } r(); }; i.src = ART[k]; })));
KING.paint(); buildGlow(); jobGlow(); zoneGlow(); if (!JOBS[SAVE.job]) SAVE.job = 'archer'; fit(); UI.title(); try { if (sessionStorage.getItem('dr_new')) { sessionStorage.removeItem('dr_new'); const d = document.createElement('div'); d.className = 'newv'; d.textContent = '새 버전으로 업데이트됐어요'; $('#game').append(d); setTimeout(() => d.remove(), 3000); } } catch (e) {} document.documentElement.dataset.ready = 1; requestAnimationFrame(loop); CAUGHT.send(); KING.check(); setInterval(() => { if (G.mode === 'title') KING.check(); }, 60000);
})();
const DESK = /Windows|Macintosh|X11|CrOS/.test(navigator.userAgent) && !(/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const GMQ = {
left: 0, at: 0, ty: null,
reset() { this.ty = { n: 0, paste: false, fake: false, comp: 0, keys: [] }; },
due() {
const c = CFG.guard, r = roundNo(); if (!c.on || !c.gm || G.trap || G.sub !== 3 || G.gmr === r) return false;
if (G.gmk !== r) { G.gmk = r; G.gmz = r === 1 ? c.gmZone : 1 + Math.floor(Math.random() * 3); }
return G.loop % ZONES.length + 1 === G.gmz;
},
open() {
G.gmr = roundNo(); G.mode = 'gm'; this.left = CFG.guard.gmSec; this.at = performance.now(); this.reset(); sfx('warn'); buzz(60);
UI.show(`<div class="mid gm"><img src="${rider('sword', 0, 0).toDataURL()}" alt=""><h2>[GM] 관리자</h2><p class="q">유저인가요, 매크로인가요?</p><div class="nm"><input id="gmq" maxlength="12" placeholder="대답하기" aria-label="GM에게 대답하기" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button data-a="gm">대답</button></div><p id="gmh"></p><p class="big" id="gmt">${Math.ceil(this.left)}</p></div>`);
if (DESK) $('#gmq').focus();
},
tick() { const n = performance.now(); this.left -= Math.min(1, (n - this.at) / 1000); this.at = n; const e = $('#gmt'), s = String(Math.max(0, Math.ceil(this.left))); if (e && e.textContent !== s) e.textContent = s; if (this.left <= 0) this.fail('time'); },
verdict(s) {
const t = this.ty; if (t.fake) return 'fake'; if (t.paste) return 'paste'; if (!t.n) return 'fake'; if (!DESK) return '';
if (/[가-힣]/.test(s) && !t.comp && /Chrome|Firefox/.test(navigator.userAgent)) return 'fake';
const d = t.keys.slice(1).map((k, i) => k - t.keys[i]); if (d.length < 5) return ''; const m = d.reduce((a, b) => a + b, 0) / d.length;
return m < 45 && Math.sqrt(d.reduce((a, b) => a + (b - m) ** 2, 0) / d.length) < 6 ? 'fake' : '';
},
answer() {
const i = $('#gmq'); if (!i || G.mode !== 'gm') return; const s = i.value.trim(); if (!s) return; const v = this.verdict(s); if (v) return this.fail(v);
if (!s.includes('유저')) { $('#gmh').textContent = '유저인지 매크로인지 대답해 주세요' + (/^[a-z]+$/i.test(s) ? ' (한/영 키 확인)' : ''); i.value = ''; this.reset(); i.focus(); return; }
i.blur(); UI.hide(); G.mode = 'play'; sfx('lv'); G.gmok = 1; CAUGHT.pass(); nextStage(); if (G.mode === 'play') say('확인됐어요', '즐거운 비행 되세요!', 1.8);
},
fail(why) { const i = $('#gmq'); if (i) i.blur(); UI.hide(); G.mode = 'play'; G.wt = -99; G.clear = 0; G.pend = 0; G.u = null; G.p.shield = 0; G.trap = { t: 0, n: 0, why: 'gm-' + why }; CAUGHT.add('gm-' + why); say('GM의 심판', why === 'time' ? '대답이 없었어요' : '매크로로 판정됐어요', 2.6); sfx('warn'); },
why() { return { 'gm-time': 'GM의 질문에 시간 안에 대답하지 않았어요', 'gm-paste': 'GM이 매크로로 판정했어요', 'gm-fake': 'GM이 매크로로 판정했어요' }[G.trap.why]; }
};
{
const me = e => e.target.id === 'gmq' && G.mode === 'gm';
ov.addEventListener('input', e => { if (!me(e)) return; const t = GMQ.ty; if (!e.isTrusted) { t.fake = true; return; } if (!e.target.value) { GMQ.reset(); return; } if (['insertFromPaste', 'insertFromDrop'].includes(e.inputType)) t.paste = true; t.n++; });
for (const n of ['paste', 'drop']) ov.addEventListener(n, e => { if (me(e)) GMQ.ty.paste = true; });
ov.addEventListener('compositionstart', e => { if (me(e) && e.isTrusted) GMQ.ty.comp++; });
ov.addEventListener('keydown', e => {
if (!me(e)) return; if (!e.isTrusted) GMQ.ty.fake = true; else if (e.key && (e.key.length === 1 || e.key === 'Process')) GMQ.ty.keys.push(performance.now());
if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); GMQ.answer(); }
});
}
const AUTO = { hit: false };
{
const b = $('#au');
b.addEventListener('pointerdown', e => { const r = b.getBoundingClientRect(); if (e.isTrusted && Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < 1) AUTO.hit = true; else if (G.mode === 'play') down(e); });
b.addEventListener('click', e => { if (!e.isTrusted || !e.detail) AUTO.hit = true; });
}
const WHY = { auto: '자동화 브라우저', fake: '가짜 터치', ai: 'AI 조종 표시', ua: 'AI 브라우저', bait: 'AI 전용 버튼 누름', 'gm-paste': 'GM: 붙여넣기', 'gm-fake': 'GM: 자동 입력', 'gm-time': 'GM: 시간 초과', 'gm-ok': 'GM: 통과' };
const CAUGHT = {
wipes: w => CFG.guard.wipe && w !== 'gm-ok' && w !== 'touch' && (w !== 'gm-time' || CFG.guard.wipeTime),
browser() { const u = navigator.userAgent, m = u.match(/(KAKAOTALK|SamsungBrowser|Whale|NAVER|Instagram|EdgA?|OPR|Firefox|Claude-Agent|Claude-User|HeadlessChrome|ChatGPT-\w+|Perplexity-User|CriOS|Chrome)\/?[ ]?(\d*)/g) || []; const b = m.find(k => !/^Chrome/.test(k)) || m[0] || (/Safari/.test(u) ? 'Safari' : '?'); return ((/Android/.test(u) ? '안드로이드 ' : /iPhone|iPad/.test(u) ? '아이폰 ' : 'PC ') + b).slice(0, 40); },
add(why, text, info) {
const at = Date.now(), d = new Date(at + 9 * 36e5).toISOString().replace(/[-:]/g, ''), wipe = this.wipes(why);
const l = SAVE.cu = (SAVE.cu || []).slice(-4); l.push({ id: d.slice(0, 8) + '-' + d.slice(9, 15) + '-' + RANK.pid(), at, n: SAVE.name || '', wipe, log: { name: SAVE.name || '', why: text || WHY[why] || why, score: Math.round(G.score), best: SAVE.best, job: G.job, stage: stageName(), sec: Math.round(G.t), browser: info || this.browser() } });
if (wipe) { SAVE.best = 0; SAVE.top = 0; SAVE.stage = ''; } save(); this.send();
},
pass() { if (CFG.guard.passBest && SAVE.best >= CFG.guard.passBest) this.add('gm-ok'); },
async zero(b, k, at) {
const p = b + '/' + k + '.json', r = await RANK.req(p); if (!r.ok) throw new Error(r.status); const v = await r.json(); if (!v || !(v.s > 0) || v.t > at) return;
const o = Object.assign({}, v, { s: 0, o: v.s, t: { '.sv': 'timestamp' } }), q = await RANK.req(p, { method: 'PUT', body: JSON.stringify(o), keepalive: true }); if (!q.ok) throw new Error(q.status);
},
async send() {
if (window.OFFLINE || this.busy || !SAVE.cu || !SAVE.cu.length) return; this.busy = true;
try {
for (const e of [...SAVE.cu]) {
let ok = true;
if (e.wipe && e.n) { const r = await Promise.allSettled(['all', RANK.week(e.at)].flatMap(b => JK.map(j => this.zero(b, RANK.key(e.n, j), e.at)))); if (r.some(q => q.status === 'rejected')) ok = false; RANK.cache = {}; }
if (e.log) { const r = await RANK.req('../dragonlog/' + e.id + '.json', { method: 'PUT', body: JSON.stringify(Object.assign({ t: { '.sv': 'timestamp' } }, e.log)), keepalive: true }); if (r.ok) { e.log = null; save(); } else ok = false; }
if (ok) { SAVE.cu = SAVE.cu.filter(q => q !== e); save(); }
}
} catch (_) {} finally { this.busy = false; }
}
};
const KING = {
on: false, img: '',
ok(r) { return !!r && r.s > 0 && (!CFG.king.wait || !r.k.startsWith(CFG.king.wait + '-') || Math.round(r.l * 1000) % 10 === 1); },
async check(force) { if (window.OFFLINE || !CFG.king.dragon) return; try { const l = RANK.view(await RANK.load('w', force), ''); this.on = this.ok(l[0]) && RANK.mine(l[0]); if (G.mode === 'title') G.king = this.on; } catch (e) {} },
crown() {
if (!this.img) { const P = { o: '#5a3208', a: '#ffd23c', b: '#fff3a0', c: '#e09a1c', r: '#ff4a5e', u: '#4ac8ff' }, r = ['o.....o.....o', 'oo...oao...oo', 'oao..oao..oao', 'obao.oao.oaco', 'obbaoabaoaaco', 'obaaabaaaaaco', 'obaaraauaraco', 'obaaaaaaaaaco', 'occcccccccc' + 'co', 'ooooooooooooo']; const c = document.createElement('canvas'); c.width = 13; c.height = 10; const g = c.getContext('2d'); r.forEach((s, y) => [...s].forEach((q, i) => { if (P[q]) { g.fillStyle = P[q]; g.fillRect(i, y, 1, 1); } })); this.img = c.toDataURL(); }
return `<img class="cr" src="${this.img}" alt="1위 왕관">`;
},
paint() {
const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), M = [['#8a2436', '#eeb02e'], ['#571628', '#ac6c1c'], ['#ff6a4a', '#fff6b8'], ['#6c1c34', '#a85c1a'], ['#c8402e', '#ffd65a'], ['#ffcf7a', '#fffbe6'], ['#ffff80', '#d8342c']].map(a => a.map(h));
for (let k = 0; k < 4; k++) { const i = IMG['dragon' + k], c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (let q = 0; q < a.length; q += 4) for (const [f, t] of M) if (a[q] === f[0] && a[q + 1] === f[1] && a[q + 2] === f[2]) { a[q] = t[0]; a[q + 1] = t[1]; a[q + 2] = t[2]; break; } g.putImageData(d, 0, 0); IMG['kdragon' + k] = c; }
}
};
const TOUCH = {
taps: new Set(), n: 0, g: null,
sig: e => Math.round(e.pressure * 1000) + '|' + Math.round(e.width * 10) + '|' + Math.round(e.height * 10),
reset() { this.g = G; this.pr = new Set(); this.ar = new Set(); this.last = ''; this.at = 0; this.same = 0; this.max = 0; this.mv = 0; this.w = []; this.str = 0; this.win = 0; this.cv = []; this.other = 0; },
tap(e) { if (!e.isTrusted || e.pointerType !== 'touch') return; this.n++; if (this.taps.size < 99) this.taps.add(this.sig(e)); },
move(e) {
if (this.g !== G) this.reset(); if (e.pointerType !== 'touch') { this.other++; return; }
const t = performance.now(), l = this.w[this.w.length - 1]; if (l && Math.hypot(e.clientX - l[0], e.clientY - l[1]) < .5) return;
const dt = l ? Math.min(100, t - this.at) / 1000 : 0, s = this.sig(e); this.at = t; this.mv += dt;
if (this.pr.size < 99) this.pr.add(Math.round(e.pressure * 1000)); if (this.ar.size < 99) this.ar.add(Math.round(e.width * 10) + '|' + Math.round(e.height * 10));
this.same = s === this.last ? this.same + dt : 0; this.last = s; this.max = Math.max(this.max, this.same);
if (l && t - l[2] > 120) this.w = []; this.w.push([e.clientX, e.clientY, t]); if (t - this.w[0][2] >= 400) this.cut();
},
up() { this.w = []; },
cut() {
const w = this.w; this.w = [w[w.length - 1]]; if (w.length < 6) return; const a = w[0], b = w[w.length - 1], c = Math.hypot(b[0] - a[0], b[1] - a[1]); if (c < 25) return;
let d = 0; const v = []; for (let i = 1; i < w.length; i++) { d = Math.max(d, Math.abs((w[i][0] - a[0]) * (b[1] - a[1]) - (w[i][1] - a[1]) * (b[0] - a[0])) / c); v.push(Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]) / Math.max(1, w[i][2] - w[i - 1][2])); }
this.win++; if (d / c < .015) this.str++; const m = v.reduce((x, y) => x + y, 0) / v.length; if (this.cv.length < 3000) this.cv.push(Math.sqrt(v.reduce((x, y) => x + (y - m) ** 2, 0) / v.length) / m);
},
verdict() {
if (this.mv < CFG.guard.touchSec) return this.other > 200 ? '마우스' : '자료 부족'; if (this.max < CFG.guard.touchSec) return '사람';
return this.n >= 5 && this.taps.size >= 3 ? '매크로 의심' : '판단 불가';
},
end() {
if (this.g !== G || G.trap || G.tlog || !CFG.guard.touch || G.score < CFG.guard.touch) return; G.tlog = 1; const s = [...this.cv].sort((a, b) => a - b);
const o = /Samsung/.test(navigator.userAgent) ? '삼성' : /KAKAO/.test(navigator.userAgent) ? '카톡' : /iPhone|iPad/.test(navigator.userAgent) ? '아이폰' : /Android/.test(navigator.userAgent) ? '안드' : 'PC';
CAUGHT.add('touch', '터치: ' + this.verdict(), `${o} 버튼${this.taps.size}/${Math.min(99, this.n)} 세기${this.pr.size} 면적${this.ar.size} 같음${Math.round(this.max)}초 직선${this.win ? Math.round(this.str / this.win * 100) : 0}% 속도${s.length ? s[s.length >> 1].toFixed(1) : 0}`.slice(0, 40));
}
};
document.addEventListener('pointerdown', e => { if (G.mode !== 'play') TOUCH.tap(e); }, true);
})();
