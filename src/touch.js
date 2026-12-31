'use strict';
/* 손가락 확인: 세기와 면적이 변하는지 본다. 지금은 로그만 남기고 아무도 막지 않는다 */
/* 버튼을 누를 때는 값이 변하는데 플레이만 touchSec 초 넘게 똑같으면 매크로 의심. 둘 다 똑같으면 폰이 값을 안 주는 것일 수 있어 판단하지 않는다 */
const TOUCH = {
  taps: new Set(), n: 0, g: null,
  sig: e => Math.round(e.pressure * 1000) + '|' + Math.round(e.width * 10) + '|' + Math.round(e.height * 10),
  reset() { this.g = G; this.pr = new Set(); this.ar = new Set(); this.last = ''; this.at = 0; this.same = 0; this.max = 0; this.mv = 0; this.w = []; this.str = 0; this.win = 0; this.cv = []; this.other = 0; },
  tap(e) { if (!e.isTrusted || e.pointerType !== 'touch') return; this.n++; if (this.taps.size < 99) this.taps.add(this.sig(e)); },
  move(e) {
    if (this.g !== G) this.reset(); if (e.pointerType !== 'touch') { this.other++; return; }
    const t = performance.now(), l = this.w[this.w.length - 1]; if (l && Math.hypot(e.clientX - l[0], e.clientY - l[1]) < .5) return;
    const dt = l ? Math.min(100, t - this.at) / 1000 : 0, s = this.sig(e); this.at = t; this.mv += dt;
    if (this.pr.size < 99) this.pr.add(Math.round(e.pressure * 1000)); if (this.ar.size < 99) this.ar.add(Math.round(e.width * 10) + '|' + Math.round(e.height * 10));
    this.same = s === this.last ? this.same + dt : 0; this.last = s; this.max = Math.max(this.max, this.same);
    if (l && t - l[2] > 120) this.w = []; this.w.push([e.clientX, e.clientY, t]); if (t - this.w[0][2] >= 400) this.cut();
  },
  up() { this.w = []; },
  /* 0.4초씩 잘라 곧은 정도와 속도 변화를 잰다 */
  cut() {
    const w = this.w; this.w = [w[w.length - 1]]; if (w.length < 6) return; const a = w[0], b = w[w.length - 1], c = Math.hypot(b[0] - a[0], b[1] - a[1]); if (c < 25) return;
    let d = 0; const v = []; for (let i = 1; i < w.length; i++) { d = Math.max(d, Math.abs((w[i][0] - a[0]) * (b[1] - a[1]) - (w[i][1] - a[1]) * (b[0] - a[0])) / c); v.push(Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]) / Math.max(1, w[i][2] - w[i - 1][2])); }
    this.win++; if (d / c < .015) this.str++; const m = v.reduce((x, y) => x + y, 0) / v.length; if (this.cv.length < 3000) this.cv.push(Math.sqrt(v.reduce((x, y) => x + (y - m) ** 2, 0) / v.length) / m);
  },
  verdict() {
    if (this.mv < CFG.guard.touchSec) return this.other > 200 ? '마우스' : '자료 부족'; if (this.max < CFG.guard.touchSec) return '사람';
    return this.n >= 5 && this.taps.size >= 3 ? '매크로 의심' : '판단 불가';
  },
  end() {
    if (this.g !== G || G.trap || G.tlog || !CFG.guard.touch || G.score < CFG.guard.touch) return; G.tlog = 1; const s = [...this.cv].sort((a, b) => a - b);
    const o = /Samsung/.test(navigator.userAgent) ? '삼성' : /KAKAO/.test(navigator.userAgent) ? '카톡' : /iPhone|iPad/.test(navigator.userAgent) ? '아이폰' : /Android/.test(navigator.userAgent) ? '안드' : 'PC';
    CAUGHT.add('touch', '터치: ' + this.verdict(), `${o} 버튼${this.taps.size}/${Math.min(99, this.n)} 세기${this.pr.size} 면적${this.ar.size} 같음${Math.round(this.max)}초 직선${this.win ? Math.round(this.str / this.win * 100) : 0}% 속도${s.length ? s[s.length >> 1].toFixed(1) : 0}`.slice(0, 40));
  }
};
document.addEventListener('pointerdown', e => { if (G.mode !== 'play') TOUCH.tap(e); }, true);
