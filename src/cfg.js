'use strict';
/* 기본값. config.json 이 같은 키·같은 타입만 덮어쓴다 */
const VER = '2026-12-31a';
window.CFG = {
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
/* 새 버전이 나오면: 첫 화면에서는 바로, 플레이 중이면 '다시 하기'나 '처음 화면'을 누를 때 새로고침 */
let NEWV = false;
function renew() { try { sessionStorage.setItem('dr_new', '1'); } catch (e) {} location.reload(); }
async function cfgLoad() {
  if (window.OFFLINE) return;
  try { cfgMerge(CFG, await (await fetch('config.json?t=' + Date.now(), { cache: 'no-store' })).json(), ''); } catch (e) {}
  try { const v = await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store' })).json(); if (v.v && v.v !== VER) { if (['play', 'pick', 'pause', 'ending', 'dead', 'gm'].includes(G.mode)) NEWV = true; else renew(); } } catch (e) {}
}
