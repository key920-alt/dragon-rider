'use strict';
/* 직업별 평타 / 전용 스킬 / 초필살기 */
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
/* 머리·옷 색을 표시용 색에서 실제 색으로 바꾼 그림을 만든다 */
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
/* 맞았을 때 추가 효과 */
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
/* 초필살기 그림 */
const UDRAW = {
  archer(T) { for (let i = 0; i < 46; i++) { const s = 900 + (i * 53 % 400), Y = ((i * 131 + T * s) % (H + 160)) - 80, X = (i * 83.7) % W; glow(GLOW.a2, X, Y, 1.5, Math.PI); x.fillStyle = 'rgba(120,255,190,.35)'; x.fillRect(X - 1, Y - 90, 2, 80); } },
  mage(T, q) { for (let i = 0; i < 16; i++) { const s = 620 + (i * 71 % 300), Y = ((i * 151 + T * s) % (H + 200)) - 100, X = (i * 97.3 + 40 - Y * .15 + W) % W; glow(GLOW.met, X, Y, .9, Math.PI + .15); }
    const e = Math.min(1, q / .72), Y = -120 + (H * .36 + 120) * e * e, z = 4.6; if (q < .72) glow(GLOW.met, W / 2, Y, z, Math.PI); else { const k = (q - .72) / .28; x.globalAlpha = 1 - k * .6; for (const [r, c] of [[300, '#e8482a'], [220, '#ff8a2a'], [140, '#ffd23c'], [70, '#fff6d0']]) { x.fillStyle = c; x.beginPath(); x.arc(W / 2, H * .36, r * (.3 + k * .9), 0, TAU); x.fill(); } x.globalAlpha = 1; } },
  sword(T, q) { for (let i = 0; i < 40; i++) { const s = 1000 + (i * 59 % 500), Y = ((i * 137 + T * s) % (H + 200)) - 100, X = (i * 137.5) % W; glow(GLOW.s1, X, Y, 1.25, Math.PI); x.fillStyle = 'rgba(120,190,255,.35)'; x.fillRect(X - 1, Y - 100, 2, 80); }
    if (q > .74) { const k = (q - .74) / .26, w = 26 * Math.sin(Math.PI * Math.min(1, k * 1.1)); x.save(); x.translate(W / 2, H * .38); x.rotate(-.62); x.fillStyle = '#5ab4ff'; x.fillRect(-500, -w, 1000 * Math.min(1, k * 4), w * 2); x.fillStyle = '#fff'; x.fillRect(-500, -w * .45, 1000 * Math.min(1, k * 4), w * .9); x.restore(); } },
  fighter(T, q) { if (q < .72) for (let i = 0; i < 30; i++) { const s = 900 + (i * 67 % 500), Y = H - ((i * 149 + T * s) % (H + 160)) + 60, X = cl(G.p.x + ((i * 89.3) % 300 - 150) * (1.1 - Y / H * .7), 10, W - 10); glow(GLOW.fist, X, Y, 1 + (i % 3) * .3); } else { const k = (q - .72) / .28; glow(GLOW.palm, W / 2 + (G.p.x - W / 2) * (1 - k), G.p.y - k * H * .8, 4 + k * 4.5); } },
};
