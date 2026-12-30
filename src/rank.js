'use strict';
/* 점수 랭킹: 판이 끝나면 이름을 넣어 올린다. dragon/all, dragon/wYYYYMMDD(그 주 월요일) */
const RDB = 'https://innerpeace-67c02-default-rtdb.asia-southeast1.firebasedatabase.app/dragon/';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const RANK = {
  cache: {}, tab: 'w', job: '',
  week(t = Date.now()) { const d = new Date(t + 9 * 36e5); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return 'w' + d.toISOString().slice(0, 10).replace(/-/g, ''); },
  board(tab) { return tab === 'w' ? this.week() : 'all'; },
  clean(s) { return [...String(s).replace(/[<>&"'`\\\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim()].slice(0, 8).join('').slice(0, 8); },
  pid() { if (!SAVE.pid) { SAVE.pid = Array.from({ length: 10 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.random() * 32 | 0]).join(''); save(); } return SAVE.pid; },
  /* 같은 폰·같은 이름·같은 직업이면 한 줄만 두고 더 높은 점수로 바뀐다 */
  key(n, j) { let h = 5381; for (const c of n) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return this.pid() + '-' + h.toString(36) + '-' + j[0]; },
  async req(p, o) { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { return await fetch(RDB + p, Object.assign({ signal: c.signal, cache: 'no-store' }, o)); } finally { clearTimeout(t); } },
  async load(tab, force) {
    const b = this.board(tab), q = this.cache[b]; if (q && !force && Date.now() - q.at < 30000) return q.l;
    const r = await this.req(b + '.json?orderBy=%22s%22&limitToLast=400'); if (!r.ok) throw new Error(r.status);
    const v = await r.json() || {}, l = Object.keys(v).filter(k => v[k] && v[k].n && JOBS[v[k].j] && v[k].s >= 0).map(k => Object.assign({ k }, v[k])).sort((a, z) => z.s - a.s || a.t - z.t); this.cache[b] = { at: Date.now(), l }; return l;
  },
  /* 전체 직업에서는 한 사람(폰+이름)의 최고 기록 하나만 보인다 */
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
  /* 끝난 화면: 올리면 몇 위인지 먼저 보여 준다 */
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
