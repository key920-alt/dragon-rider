'use strict';
const $ = s => document.querySelector(s), ov = $('#ov');
const UI = {
  show(h) { ov.innerHTML = h; ov.hidden = false; }, hide() { ov.hidden = true; ov.innerHTML = ''; },
  title() {
    G = window.G = Object.assign(fresh('title'), { bgy: G.bgy || 0 }); UI.demo = 0; if (document.documentElement.dataset.ready) KING.check();
    const i = JK.indexOf(SAVE.job), sw = (l, n, k) => `<div class="sw"><span>${k === 'hair' ? '머리' : '옷'}</span>${l.map((c, j) => `<button data-${k}="${j}" aria-label="${n[j]}" class="${SAVE[k] === j ? 'on' : ''}" style="--c:${c}"></button>`).join('')}</div>`;
    UI.show(`<div class="top"><h1><img src="${ART.logo}" alt="InnerPeace"></h1><strong>드래곤라이더</strong></div>
      <button class="arr l" data-m="-1" aria-label="이전 직업">‹</button><button class="arr r" data-m="1" aria-label="다음 직업">›</button>
      <div class="bot" id="panel"><div class="tabs">${JK.map((k, j) => `<button data-job="${k}" class="${i === j ? 'on' : ''}" style="--c:${JOBS[k].c}">${JOBS[k].n}</button>`).join('')}</div>
      <p>${J().d}<br>초필살기 <b>${J().ult}</b></p>${sw(HAIRS, HAIRN, 'hair')}${sw(CLOTHS, CLOTHN, 'cloth')}
      <button class="go" data-a="start">출발하기</button>
      <div class="rec"><span>최고 점수 <b>${SAVE.best.toLocaleString()}</b></span>${SAVE.stage ? `<span>최고 <b>${SAVE.stage}</b></span>` : ''}<button data-a="rank">🏆 랭킹</button></div></div>`);
    UI.place();
  },
  /* 고른 직업의 평타를 실제로 쏴서 보여 준다 */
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
/* 스크립트가 만든 가짜 입력은 무시하고 횟수만 적는다 */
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
  requestAnimationFrame(loop); const dt = Math.min(.034, (t - last) / 1000 || 0); last = t; if (window.HOLD) return;
  if (G.p && G.mode === 'play') { const v = 250 * dt, p = G.p; if (keys.ArrowLeft) p.tx -= v; if (keys.ArrowRight) p.tx += v; if (keys.ArrowUp) p.ty -= v; if (keys.ArrowDown) p.ty += v; p.tx = cl(p.tx, 14, W - 14); p.ty = cl(p.ty, 60, H - 30); }
  if (G.mode === 'title') { if (G.mobs.length) UI.preview(dt); } else if (G.mode === 'gm') GMQ.tick(); else if (!['pause', 'pick', 'ending'].includes(G.mode)) step(dt);
  draw(); if (G.p && G.mode === 'play') { x.fillStyle = '#fff'; x.globalAlpha = .85; x.fillRect(W - 28, 13, 4, 15); x.fillRect(W - 20, 13, 4, 15); x.globalAlpha = 1; }
}
(async () => {
  await cfgLoad(); setInterval(cfgLoad, 60000);
  await Promise.all(Object.keys(ART).map(k => new Promise(r => { const i = new Image(); i.onload = () => { IMG[k] = i; if (k.slice(0, 2) !== 'bg' && k !== 'logo') { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); WHT[k] = c; } r(); }; i.src = ART[k]; })));
  KING.paint(); buildGlow(); jobGlow(); zoneGlow(); if (!JOBS[SAVE.job]) SAVE.job = 'archer'; fit(); UI.title(); try { if (sessionStorage.getItem('dr_new')) { sessionStorage.removeItem('dr_new'); const d = document.createElement('div'); d.className = 'newv'; d.textContent = '새 버전으로 업데이트됐어요'; $('#game').append(d); setTimeout(() => d.remove(), 3000); } } catch (e) {} window.READY = true; requestAnimationFrame(loop); CAUGHT.send(); KING.check(); setInterval(() => { if (G.mode === 'title') KING.check(); }, 60000);
})();
