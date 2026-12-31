'use strict';
/* 매크로로 걸리면: dragonlog 에 닉네임을 남기고, 같은 폰·같은 닉네임의 랭킹 점수를 0점으로 바꾼다. 못 보냈으면 폰에 적어 두고 다음에 다시 보낸다 */
/* 시간 초과는 자리를 비운 사람일 수 있어 기록만 남긴다 (guard.wipeTime 을 켜면 똑같이 0점) */
const WHY = { auto: '자동화 브라우저', fake: '가짜 터치', ai: 'AI 조종 표시', ua: 'AI 브라우저', bait: 'AI 전용 버튼 누름', 'gm-paste': 'GM: 붙여넣기', 'gm-fake': 'GM: 자동 입력', 'gm-time': 'GM: 시간 초과', 'gm-ok': 'GM: 통과' };
const CAUGHT = {
  wipes: w => CFG.guard.wipe && w !== 'gm-ok' && w !== 'touch' && (w !== 'gm-time' || CFG.guard.wipeTime),
  browser() { const u = navigator.userAgent, m = u.match(/(KAKAOTALK|SamsungBrowser|Whale|NAVER|Instagram|EdgA?|OPR|Firefox|Claude-Agent|Claude-User|HeadlessChrome|ChatGPT-\w+|Perplexity-User|CriOS|Chrome)\/?[ ]?(\d*)/g) || []; const b = m.find(k => !/^Chrome/.test(k)) || m[0] || (/Safari/.test(u) ? 'Safari' : '?'); return ((/Android/.test(u) ? '안드로이드 ' : /iPhone|iPad/.test(u) ? '아이폰 ' : 'PC ') + b).slice(0, 40); },
  add(why, text, info) {
    const at = Date.now(), d = new Date(at + 9 * 36e5).toISOString().replace(/[-:]/g, ''), wipe = this.wipes(why);
    const l = SAVE.cu = (SAVE.cu || []).slice(-4); l.push({ id: d.slice(0, 8) + '-' + d.slice(9, 15) + '-' + RANK.pid(), at, n: SAVE.name || '', wipe, log: { name: SAVE.name || '', why: text || WHY[why] || why, score: Math.round(G.score), best: SAVE.best, job: G.job, stage: stageName(), sec: Math.round(G.t), browser: info || this.browser() } });
    if (wipe) { SAVE.best = 0; SAVE.top = 0; SAVE.stage = ''; } save(); this.send();
  },
  /* 최고 점수가 이만큼 되는 사람은 GM을 통과한 것도 남긴다 */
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
