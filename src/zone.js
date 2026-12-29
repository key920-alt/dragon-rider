'use strict';
/* 구역 4개: 그림, 몹, 기믹, 보스 */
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

/* 기믹: 바람·고드름 / 용암 기둥 / 어둠과 불꽃 */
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
  for (const f of G.flames) { f.t += dt; f.y += 46 * dt; f.x += Math.sin(f.t * 2 + f.o) * 14 * dt; const d = Math.hypot(f.x - p.x, f.y - p.y); if (d < 70) { f.x += (p.x - f.x) * dt * 5; f.y += (p.y - f.y) * dt * 5; } if (d < 24) { f.dead = 1; G.dark = Math.max(0, G.dark - C.flameHeal); G.score += 100; gauge(3); sfx('orb'); ring(p.x, p.y, 90, '#ffb04a', .4); pop(p.x, p.y - 40, '밝아졌어요', '#ffd89a'); } }
  G.flames = G.flames.filter(f => !f.dead && f.y < H + 20);
}
const flame = (X, Y) => { if (G.flames.length < 6) G.flames.push({ x: X, y: Y, t: 0, o: R(0, 6) }); };

/* 보스 */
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
/* 불사조 급강하: 예고선 → 내려꽂기 → 위에서 다시 등장. true 면 보통 움직임을 쉰다 */
function diving(b, dt, by) {
  const d = b.dive; if (!d) return false; d.t += dt; if (G.u) { b.dive = null; return false; }
  if (d.t < .85) { b.x += (d.x - b.x) * Math.min(1, dt * 7); b.y += (by - 14 - b.y) * Math.min(1, dt * 5); return true; }
  if (!d.up) { b.y += 760 * dt; d.e = (d.e || 0) - dt; if (d.e <= 0) { d.e = .075; for (const k of [0, Math.PI]) shot(b.x, b.y, k + R(-.25, .25), d.s * .75, b.rage ? 'ec' : 'ey'); } if (Math.abs(b.x - G.p.x) < 26 && Math.abs(b.y - G.p.y) < 40) hitP(); if (b.y > H + 90) { d.up = 1; b.y = -90; b.x = W / 2; } return true; }
  b.y += (by - b.y) * Math.min(1, dt * 4); if (by - b.y < 6) { if (--d.n > 0) { d.t = 0; d.up = 0; d.x = G.p.x; } else { b.dive = null; b.t = 0; } } return true;
}
function revive(b) { b.wait = 1; b.st = 'ash'; b.pt = 2.2; b.hp = 0; b.dive = null; b.pat = null; b.burn = 0; b.rev = 1; G.eb.forEach(e => e.dead = 1); G.hz.length = 0; G.shake = .6; sfx('boom'); burst(b.x, b.y, 40, ['#ffd23c', '#ff7a2a', '#fff'], 200); say('불사조가 재가 되었어요', '하지만 불씨가 남아 있어요', 1.9); }
