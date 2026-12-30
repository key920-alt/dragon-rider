'use strict';
/* 이번 주 랭킹 1위: 랭킹에 왕관이 붙고, 다음 판부터 황금용을 탄다. 1위를 내주면 다음 판부터 원래 용 */
const KING = {
  on: false, img: '',
  /* wait 에 적힌 사람이 예전 기록으로 1위인 동안은 아무에게도 주지 않는다. GM을 통과한 새 기록(l 끝자리 1)으로 1위가 되거나, 다른 사람이 1위가 되면 준다 */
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
