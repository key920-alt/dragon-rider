'use strict';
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
