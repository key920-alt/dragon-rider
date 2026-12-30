'use strict';
/* GM 질문: 1구역 보스를 잡으면 게임이 멈추고 묻는다. '유저'를 직접 쳐야 통과. 붙여넣기·자동 입력·시간 초과면 유도탄으로 끝난다. */
/* 2회차부터는 회차마다 한 번, 1~3구역 중 아무 데서나 나온다 */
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
  /* 다른 앱을 보는 동안은 시간이 가지 않는다 */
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
/* AI만 걸리는 버튼: 눈에는 안 보이고 화면을 글자로 읽는 AI에게만 보인다. 정확히 한가운데를 찍거나 스크립트로 누를 때만 걸리고, 사람 손가락이 스치면 보통 터치로 넘긴다 */
const AUTO = { hit: false };
{
  const b = $('#au');
  b.addEventListener('pointerdown', e => { const r = b.getBoundingClientRect(); if (e.isTrusted && Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < 1) AUTO.hit = true; else if (G.mode === 'play') down(e); });
  b.addEventListener('click', e => { if (!e.isTrusted || !e.detail) AUTO.hit = true; });
}
