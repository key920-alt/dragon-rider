'use strict';
const $ = s => document.querySelector(s), ov = $('#ov');
const UI = {
  show(h) { ov.innerHTML = h; ov.hidden = false; }, hide() { ov.hidden = true; ov.innerHTML = ''; },
  title() {
    G = window.G = Object.assign(fresh('title'), { bgy: G.bgy || 0 }); UI.demo = 0;
    const i = JK.indexOf(SAVE.job), own = UI.own(), sw = (l, n, k) => `<div class="sw"><span>${k === 'hair' ? '머리' : '옷'}</span>${l.map((c, j) => `<button data-${k}="${j}" aria-label="${n[j]}" class="${SAVE[k] === j ? 'on' : ''}" style="--c:${c}"></button>`).join('')}</div>`;
    UI.show(`<div class="top"><h1><img src="${ART.logo}" alt="InnerPeace"></h1><strong>드래곤라이더</strong></div>
      <button class="arr l" data-m="-1" aria-label="이전 직업">‹</button><button class="arr r" data-m="1" aria-label="다음 직업">›</button>
      <div class="bot" id="panel"><div class="tabs">${JK.map((k, j) => `<button data-job="${k}" class="${i === j ? 'on' : ''}" style="--c:${JOBS[k].c}">${JOBS[k].n}</button>`).join('')}</div>
      <p>${J().d}<br>초필살기 <b>${J().ult}</b></p>${sw(HAIRS, HAIRN, 'hair')}${sw(CLOTHS, CLOTHN, 'cloth')}
      ${own ? '<button class="go" data-a="start">출발하기</button>' : `<button class="go" data-a="buy">알 ${CFG.unlock.cost[i]}개로 열기</button>`}
      <div class="rec"><span>최고 점수 <b>${SAVE.best.toLocaleString()}</b></span><span>모은 알 <b>${SAVE.eggs}</b></span>${SAVE.open ? `<button data-a="hard" class="${SAVE.hard ? 'hd' : ''}">${SAVE.hard ? '어려움' : '보통'}</button>` : ''}<button data-a="rank">🏆 랭킹</button></div></div>`);
    UI.place();
  },
  own() { return CFG.unlock.all || SAVE.job === 'archer' || !!SAVE.own[SAVE.job]; },
  /* 고른 직업의 평타를 실제로 쏴서 보여 준다 */
  place() { const g = cv.getBoundingClientRect(), a = $('#panel'); if (!a) return; const k = H / g.height, y1 = (a.getBoundingClientRect().top - g.top) * k, y0 = ($('.top').getBoundingClientRect().bottom - g.top) * k, p = G.p; p.x = p.tx = W / 2; p.y = p.ty = y1 - 46; p.br = 1e9; p.inv = -1; UI.y0 = y0; UI.dummy(); },
  dummy() { G.mobs = [{ k: 'slime', x: W / 2, x0: W / 2, y: G.p.y - UI.y0 < 120 ? -200 : UI.y0 + 26, hp: 1e9, max: 1e9, t: 0, r: 15, w: 0, burn: 0, f: 1e9 }]; },
  preview(dt) {
    UI.demo += dt; G.t += dt; G.bgy += dt * 40; const q = UI.demo % 7.5; G.lv = q < 2.5 ? 1 : q < 5 ? 3 : 8; const m = G.mobs[0]; m.t += dt; m.w -= dt; m.x = W / 2 + Math.sin(G.t * 1.3) * 26; m.hp = m.max;
    for (const f of G.fx) { f.t -= dt; if (!f.ring) { f.x += f.vx * dt; f.y += f.vy * dt; } } G.fx = G.fx.filter(f => f.t > 0); player(dt); pbul(dt); G.pb = G.pb.filter(b => b.y > UI.y0 - 20 || b.sw);
  },
  pick(l) { UI.show(`<div class="mid"><h2>레벨 ${G.lv}</h2><p>스킬을 하나 고르세요</p>${l.map(k => { const s = SK[k], n = G.sk[k] || 0; return `<button class="card" data-k="${k}"><i>${s.i}</i><span><b>${s.n}</b><em>${s.d(n)}</em></span><u>${s.m < 9 ? (n ? 'Lv.' + (n + 1) : '새로움') : ''}</u></button>`; }).join('')}</div>`); UI.at = performance.now(); },
  choice() { const n = (G.hard ? CFG.hard.eggs : 1) * CFG.reward.eggs * CFG.reward.mult[Math.min(G.loop + 1, CFG.reward.mult.length - 1)], k = Math.floor(G.eggs * (1 - CFG.reward.breakRate)), z = ZONES[G.loop + 1]; UI.show(`<div class="mid"><h2>${BOSS[G.last].win}</h2><p>지금 점수 <b class="sc">${G.score.toLocaleString()}</b></p><div class="egg"><img src="${ART.egg}" alt="">×${G.eggs}</div><button class="card hot" data-a="on"><i>🐉</i><span><b>${G.loop + 2}구역 · ${z.n}</b><em>점수는 계속 쌓여요. 이기면 알 ${n}개, 쓰러지면 ${k}개</em></span></button><button class="card" data-a="home"><i>🏠</i><span><b>귀환하기</b><em>알 ${G.eggs}개를 가지고 돌아가요</em></span></button></div>`); UI.at = performance.now(); },
  end(ok, n) { UI.show(`<div class="mid"><h2>${G.all ? '네 구역을 모두 이겨냈어요!' : ok ? '무사히 돌아왔어요' : `${G.loop + 1}구역에서 쓰러졌어요`}</h2><div class="egg"><img src="${ART.egg}" alt="">×${n}</div><div class="res"><span>점수<b>${G.score.toLocaleString()}</b></span><span>최고 점수<b>${SAVE.best.toLocaleString()}</b></span><span>레벨<b>${G.lv}</b></span><span>처치<b>${G.kills}</b></span><span>스친 탄환<b>${G.graze}</b></span><span>위기 탈출<b>${G.saves}</b></span></div>${G.all && !G.hard ? '<p><b class="sc">어려움 난이도</b>가 열렸어요</p>' : ''}<div id="nmbox">${G.score > 0 ? `<p id="rh">이름을 넣고 랭킹에 올려 보세요</p><div class="nm"><input id="nm" maxlength="8" placeholder="이름 (8자까지)" aria-label="랭킹에 올릴 이름" autocomplete="off" enterkeyhint="done" value="${esc(SAVE.name || '')}"><button id="send" data-a="send">랭킹에 올리기</button></div>` : ''}</div><button class="go" data-a="start">다시 하기</button><button class="sub" data-a="title">처음 화면</button></div>`); UI.at = performance.now(); UI.last = [ok, n]; if (G.score > 0) RANK.hint(); },
  pause() { UI.show(`<div class="mid"><h2>잠깐 멈췄어요</h2><button class="go" data-a="resume">계속하기</button><button class="sub" data-a="mute">${SAVE.mute ? '소리 켜기' : '소리 끄기'}</button><button class="sub" data-a="title">그만하기</button></div>`); }
};
ov.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; if (performance.now() - (UI.at || 0) < 350) return; audio();
  if (b.dataset.k) return choose(b.dataset.k);
  const d = b.dataset; if (d.rt !== undefined || d.rj !== undefined) { if (d.rt) RANK.tab = d.rt; if (d.rj !== undefined) RANK.job = d.rj; RANK.open(); return; }
  if (d.a === 'send') return RANK.submit(); if (d.a === 'rank') { RANK.open(); return; } if (d.a === 'back') { RANK.tick++; if (G.mode === 'title') UI.title(); else { UI.end(...UI.last); if (G.sent) $('#nmbox').innerHTML = '<p>랭킹에 올렸어요</p><button class="go gold" data-a="rank">랭킹 보기</button>'; } return; }
  if (d.job || d.m || d.hair || d.cloth) { if (d.job) SAVE.job = d.job; if (d.m) SAVE.job = JK[(JK.indexOf(SAVE.job) + +d.m + 4) % 4]; if (d.hair) SAVE.hair = +d.hair; if (d.cloth) SAVE.cloth = +d.cloth; save(); UI.title(); return; }
  const a = b.dataset.a; if (a === 'buy') { const c = CFG.unlock.cost[JK.indexOf(SAVE.job)]; if (SAVE.eggs >= c) { SAVE.eggs -= c; SAVE.own[SAVE.job] = 1; save(); UI.title(); } else b.textContent = `알이 ${c - SAVE.eggs}개 모자라요`; return; }
  if (a === 'start') { UI.hide(); start(); } else if (a === 'hard') { SAVE.hard = !SAVE.hard; save(); UI.title(); } else if (a === 'title') UI.title(); else if (a === 'home') goHome(); else if (a === 'on') goOn(); else if (a === 'resume') { G.mode = 'play'; G.p.inv = Math.max(G.p.inv, .8); UI.hide(); } else if (a === 'mute') { SAVE.mute = !SAVE.mute; save(); UI.pause(); }
});
let sx = null; ov.addEventListener('pointerdown', e => { sx = G.mode === 'title' ? e.clientX : null; }); ov.addEventListener('pointerup', e => { if (sx === null || G.mode !== 'title') return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 45) { SAVE.job = JK[(JK.indexOf(SAVE.job) + (d < 0 ? 1 : 3)) % 4]; save(); UI.title(); UI.at = performance.now(); } });
function audio() { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} if (AC && AC.state === 'suspended') AC.resume(); }
const pause = () => { if (G.mode === 'play') { G.mode = 'pause'; UI.pause(); } };
ov.addEventListener('keydown', e => { if (e.target.id === 'nm' && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); RANK.submit(); } });
let ptr = null; const keys = {};
const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
cv.addEventListener('pointerdown', e => { e.preventDefault(); audio(); if (G.mode !== 'play') return; const [X, Y] = pos(e), q = ULTP(); if (Math.hypot(X - q.x, Y - q.y) < q.r + 12) { useUlt(); return; } if (X > W - 42 && Y < 42) { pause(); return; } if (!ptr) { ptr = { id: e.pointerId, x: X, y: Y }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} } });
cv.addEventListener('pointermove', e => { if (!ptr || e.pointerId !== ptr.id) return; const [X, Y] = pos(e), p = G.p, k = CFG.player.drag; if (p && G.mode === 'play') { p.tx = cl(p.tx + (X - ptr.x) * k, 14, W - 14); p.ty = cl(p.ty + (Y - ptr.y) * k, 60, H - 30); } ptr.x = X; ptr.y = Y; });
for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, e => { if (ptr && e.pointerId === ptr.id) ptr = null; });
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('touchmove', e => { if (!e.target.closest('#ov')) e.preventDefault(); }, { passive: false });
addEventListener('keydown', e => { keys[e.key] = 1; if (e.key === ' ' && G.mode === 'play') { e.preventDefault(); useUlt(); } if (e.key === 'Escape') pause(); }); addEventListener('keyup', e => { keys[e.key] = 0; });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else cfgLoad(); });
function fit() { if (document.activeElement && document.activeElement.id === 'nm') return; const vw = innerWidth, vh = innerHeight, a = cl(vh / vw, 1.5, 2.2); H = Math.round(W * a); const w = Math.min(vw, vh / a); const z = $('#game'); z.style.width = w + 'px'; z.style.height = w * a + 'px'; SC = cl(Math.round(w * (devicePixelRatio || 1) / W), 2, 3); cv.width = W * SC; cv.height = H * SC; z.style.setProperty('--u', w / 360 + 'px'); }
ov.addEventListener('focusout', () => setTimeout(fit, 300));
addEventListener('resize', () => { fit(); if (G.mode === 'title') UI.place(); });
let last = 0;
function loop(t) {
  requestAnimationFrame(loop); const dt = Math.min(.034, (t - last) / 1000 || 0); last = t; if (window.HOLD) return;
  if (G.p && G.mode === 'play') { const v = 250 * dt, p = G.p; if (keys.ArrowLeft) p.tx -= v; if (keys.ArrowRight) p.tx += v; if (keys.ArrowUp) p.ty -= v; if (keys.ArrowDown) p.ty += v; p.tx = cl(p.tx, 14, W - 14); p.ty = cl(p.ty, 60, H - 30); }
  if (G.mode === 'title') { if (G.mobs.length) UI.preview(dt); } else if (!['pause', 'pick', 'choice'].includes(G.mode)) step(dt);
  draw(); if (G.p && G.mode === 'play') { x.fillStyle = '#fff'; x.globalAlpha = .85; x.fillRect(W - 28, 13, 4, 15); x.fillRect(W - 20, 13, 4, 15); x.globalAlpha = 1; }
}
(async () => {
  await cfgLoad(); setInterval(cfgLoad, 60000);
  await Promise.all(Object.keys(ART).map(k => new Promise(r => { const i = new Image(); i.onload = () => { IMG[k] = i; if (k.slice(0, 2) !== 'bg' && k !== 'logo') { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); WHT[k] = c; } r(); }; i.src = ART[k]; })));
  buildGlow(); jobGlow(); zoneGlow(); if (!JOBS[SAVE.job]) SAVE.job = 'archer'; SAVE.own = SAVE.own || {}; fit(); UI.title(); window.READY = true; requestAnimationFrame(loop);
})();
