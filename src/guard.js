'use strict';
/* 자동 플레이 감지: AI가 탭을 조종하는 표시, 자동화 브라우저, 스크립트가 만든 입력. 감지되면 모든 탄이 유도탄이 되고 3초 안에 끝난다 */
const GUARD = {
  shown(e) { if (!e) return false; const c = getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > .02; },
  sign() {
    if (navigator.webdriver === true) return 'auto'; if (AUTO.hit && CFG.guard.bait) return 'bait'; if (/Claude-(Agent|User)|HeadlessChrome|ChatGPT-(Agent|User)|Perplexity-User/i.test(navigator.userAgent)) return 'ua'; if (G.inp.fake >= 5) return 'fake';
    for (const q of ['claude-agent-glow-border', 'claude-agent-stop-container', 'claude-agent-stop-button']) if (this.shown(document.getElementById(q))) return 'ai'; return '';
  },
  /* 잘못 켜지지 않게 0.4초 간격으로 두 번 연속 보여야 한다 */
  watch(dt) { if (!CFG.guard.on || G.trap) return; G.gw = (G.gw || 0) - dt; if (G.gw > 0) return; G.gw = .4; const s = this.sign(); G.gs = s ? (G.gs || 0) + 1 : 0; if (G.gs >= 2) { G.trap = { t: 0, n: 0, why: s }; G.u = null; G.clear = 0; G.pend = 0; G.p.shield = 0; sfx('warn'); CAUGHT.add(s); } },
  run(dt) {
    const k = G.trap, p = G.p; if (!k) return; k.t += dt; p.inv = Math.min(p.inv, .15); p.shield = 0; G.pend = 0; k.n -= dt;
    if (k.n <= 0) { k.n = .35; for (let i = 0; i < 14; i++) { const a = Math.PI + (i + Math.random()) * Math.PI / 14; shot(cl(p.x + Math.cos(a) * 260, 4, W - 4), cl(p.y + Math.sin(a) * 340, 4, H - 4), a, 60, 'er', { hm: 1 }); } }
    const v = 170 + k.t * 170; for (const b of G.eb) { b.turn = 0; b.pop = 0; const a = Math.atan2(p.y - b.y, p.x - b.x), q = Math.min(1, dt * 9); b.vx += (Math.cos(a) * v - b.vx) * q; b.vy += (Math.sin(a) * v - b.vy) * q; }
    if (k.t >= CFG.guard.kill) { p.hp = 1; wound(); }
  }
};
