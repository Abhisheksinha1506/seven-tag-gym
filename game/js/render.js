'use strict';
// Seven Tag Gym — canvas renderer.
// Top-down dodgeball: wooden gym floor, padded walls, detailed players,
// glowing ball, particles, styled HUD + title/end screens.
const RENDER = (() => {
  const VW = 960, VH = 620;
  const FX = (typeof window !== 'undefined' ? window.FX : require('./fx.js'));
  let T = 0;

  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, Math.min(255, ((n >> 16) & 255) * (1 + f)));
    const g = Math.max(0, Math.min(255, ((n >> 8) & 255) * (1 + f)));
    const b = Math.max(0, Math.min(255, (n & 255) * (1 + f)));
    return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
  }

  function hud(ctx, s) {
    // scoreboard bar
    FX.panel(ctx, 12, VH - 66, VW - 24, 54, { radius: 12, fill: 'rgba(8,12,20,0.85)', border: 'rgba(255,112,67,0.35)' });
    let lx = 26;
    for (const r of DATA.roster) {
      ctx.fillStyle = r.color; ctx.beginPath(); ctx.arc(lx + 10, VH - 39, 10, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 15px "Trebuchet MS",sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(`${r.name} ${s.score[r.name]}`, lx + 26, VH - 39);
      lx += 140;
    }
    // timer
    const t = Math.max(0, Math.ceil(s.time));
    const urgent = t <= 10;
    FX.text(ctx, `${t}s`, VW / 2, VH - 39, 24, urgent ? '#ff7043' : '#ffd54f', { bold: true });
    FX.text(ctx, 'FIRST TO ' + DATA.match.winScore, VW / 2, VH - 58, 10, '#7a8aa0');
    // controls hint right
    ctx.textAlign = 'right'; ctx.font = '11px "Trebuchet MS",sans-serif'; ctx.fillStyle = '#7a8aa0';
    ctx.fillText('WASD move · SPACE/J throw', VW - 26, VH - 58);
    if (s.msgT > 0 && s.phase === 'play' && s.msg) {
      FX.text(ctx, s.msg, VW / 2, 46, 26, '#ffd54f', { bold: true, stroke: true, strokeColor: 'rgba(0,0,0,0.85)', alpha: Math.min(1, s.msgT) });
    }
    ctx.textAlign = 'left';
  }

  function drawTitle(ctx, s) {
    const g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, '#1a1208'); g.addColorStop(0.6, '#2a1c0c'); g.addColorStop(1, '#0d0a06');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    // gym silhouette: court ellipse + hanging lamps
    ctx.fillStyle = '#3a2c1c';
    ctx.beginPath(); ctx.ellipse(VW / 2, VH * 0.72, VW * 0.34, VH * 0.2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c8a165'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(VW / 2, VH * 0.72, VW * 0.34, VH * 0.2, 0, 0, 7); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const x = VW * 0.2 + i * VW * 0.15;
      FX.glow(ctx, x, VH * 0.16, 40, '#ffca6a', 0.4);
      ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(x, VH * 0.16, 5, 0, 7); ctx.fill();
    }
    FX.text(ctx, 'SEVEN TAG GYM', VW / 2, VH * 0.3, 58, '#ff7043', { bold: true, stroke: true, strokeColor: 'rgba(0,0,0,0.8)', shadow: true });
    FX.text(ctx, 'Throw, dodge, first to seven', VW / 2, VH * 0.4, 20, '#7ec8e3', { bold: true });
    FX.text(ctx, 'One ball. Four players. First to 7 tags wins.', VW / 2, VH * 0.47, 15, '#c8d4e8');
    FX.text(ctx, 'Grab the ball, hurl it, dodge theirs. High score saved.', VW / 2, VH * 0.52, 13, '#8fa0bc');
    FX.text(ctx, 'WASD move · SPACE/J throw · ENTER play', VW / 2, VH * 0.72, 16, '#ffd54f', { bold: true });
    FX.vignette(ctx, VW, VH, 0.5);
  }

  function drawEnd(ctx, s) {
    ctx.fillStyle = 'rgba(5,7,12,0.85)'; ctx.fillRect(0, 0, VW, VH);
    FX.panel(ctx, VW / 2 - 320, VH / 2 - 130, 640, 260, { radius: 18, fill: 'rgba(14,18,30,0.95)', border: s.phase === 'win' ? '#66bb6a' : s.phase === 'lose' ? '#ef5350' : '#ffd54f' });
    FX.text(ctx, s.phase === 'win' ? 'YOU WIN!' : s.phase === 'lose' ? 'COURT LOST' : 'FULL TIME — DRAW',
      VW / 2, VH / 2 - 80, 42, s.phase === 'win' ? '#66bb6a' : s.phase === 'lose' ? '#ef5350' : '#ffd54f', { bold: true });
    const top = Object.entries(s.score).sort((a, b) => b[1] - a[1])[0];
    FX.text(ctx, `${top[0]} takes it ${top[1]} — ${Object.entries(s.score).map(([k, v]) => `${k} ${v}`).join(' · ')}`, VW / 2, VH / 2 - 34, 17, '#eef2fa');
    try {
      const hs = +(localStorage.getItem('seventag_hiscore') || 0);
      const my = s.score.YOU;
      if (my > hs) localStorage.setItem('seventag_hiscore', my);
      FX.text(ctx, `HISCORE ${Math.max(hs, my)}`, VW / 2, VH / 2 + 8, 14, '#8fa0bc');
    } catch (e) {}
    FX.text(ctx, 'ENTER — title', VW / 2, VH / 2 + 70, 16, '#ffd54f', { bold: true });
  }

  // drawEnd is invoked from draw via phase check — wrap
  const _draw = draw;
  function drawMain(ctx, s, dt) {
    T += dt || 1 / 60;
    if (s.phase === 'title') return drawTitle(ctx, s);
    // temporarily render end screens through same path
    if (['win', 'lose', 'draw'].includes(s.phase)) {
      // still draw arena behind? original drew arena then overlay — replicate: draw arena then overlay
      draw(ctx, s);
      return drawEnd(ctx, s);
    }
    draw(ctx, s);
  }
  // split original draw: arena part (everything except phase checks)
  function draw(ctx, s) {
    const C = DATA.court, sc = Math.min((VW - 40) / C.w, (VH - 90) / C.h);
    const ox = (VW - C.w * sc) / 2, oy = 50 + ((VH - 90) - C.h * sc) / 2;
    const X = v => ox + v * sc, Y = v => oy + v * sc;
    const bg = ctx.createLinearGradient(0, 0, 0, VH);
    bg.addColorStop(0, '#0d1420'); bg.addColorStop(1, '#070a10');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = '#3a2c1c'; ctx.fillRect(X(-30), Y(-30), C.w * sc + 60 * sc, C.h * sc + 60 * sc);
    ctx.fillStyle = '#c8a165'; ctx.fillRect(X(0), Y(0), C.w * sc, C.h * sc);
    ctx.save(); ctx.beginPath(); ctx.rect(X(0), Y(0), C.w * sc, C.h * sc); ctx.clip();
    for (let i = 0; i < C.h / 40; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(0,0,0,0.045)' : 'rgba(255,255,255,0.03)';
      ctx.fillRect(X(0), Y(i * 40), C.w * sc, 40 * sc);
    }
    ctx.strokeStyle = 'rgba(90,60,30,0.25)'; ctx.lineWidth = 1;
    for (let y = 0; y < C.h; y += 40) { ctx.beginPath(); ctx.moveTo(X(0), Y(y)); ctx.lineTo(X(C.w), Y(y)); ctx.stroke(); }
    ctx.restore();
    const wt = C.wall * sc;
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(X(0) - wt, Y(0) - wt, C.w * sc + wt * 2, wt);
    ctx.fillRect(X(0) - wt, Y(C.h), C.w * sc + wt * 2, wt);
    ctx.fillRect(X(0) - wt, Y(0), wt, C.h * sc);
    ctx.fillRect(X(C.w), Y(0), wt, C.h * sc);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = 0; x < C.w; x += 30) {
      ctx.fillRect(X(x), Y(-C.wall) - 2 * sc, 14 * sc, C.wall * sc + 4 * sc);
      ctx.fillRect(X(x), Y(C.h + C.wall) - C.wall * sc - 2 * sc, 14 * sc, C.wall * sc + 4 * sc);
    }
    for (let y = 0; y < C.h; y += 30) {
      ctx.fillRect(X(-C.wall) - 2 * sc, Y(y), C.wall * sc + 4 * sc, 14 * sc);
      ctx.fillRect(X(C.w + C.wall) - C.wall * sc - 2 * sc, Y(y), C.wall * sc + 4 * sc, 14 * sc);
    }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3 * sc; ctx.lineJoin = 'miter';
    ctx.strokeRect(X(C.wall), Y(C.wall), (C.w - 2 * C.wall) * sc, (C.h - 2 * C.wall) * sc);
    ctx.beginPath(); ctx.moveTo(X(C.w / 2), Y(C.wall)); ctx.lineTo(X(C.w / 2), Y(C.h - C.wall)); ctx.stroke();
    ctx.beginPath(); ctx.arc(X(C.w / 2), Y(C.h / 2), 70 * sc, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(X(C.w / 2), Y(C.h / 2), 6 * sc, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.beginPath(); ctx.arc(X(C.w / 2), Y(C.h / 2), 70 * sc, 0, 7); ctx.fill();
    const sorted = [...s.s.players].sort((a, b) => (a.y - b.y));
    for (const p of sorted) {
      if (p.respawn > 0) {
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.setLineDash([4 * sc, 4 * sc]);
        ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), DATA.player.r * sc * 1.4, 0, 7); ctx.stroke();
        ctx.setLineDash([]);
        continue;
      }
      const px = X(p.x), py = Y(p.y), r = DATA.player.r * sc;
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath(); ctx.ellipse(px, py + r * 0.75, r * 0.95, r * 0.4, 0, 0, 7); ctx.fill();
      const g2 = ctx.createRadialGradient(px - r * 0.3, py - r * 0.3, r * 0.2, px, py, r);
      g2.addColorStop(0, shade(p.color, 0.35)); g2.addColorStop(1, shade(p.color, -0.25));
      ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 2 * sc; ctx.stroke();
      ctx.fillStyle = '#f0c8a0'; ctx.beginPath(); ctx.arc(px, py - r * 0.15, r * 0.45, 0, 7); ctx.fill();
      ctx.fillStyle = '#3a2c1c'; ctx.beginPath(); ctx.arc(px, py - r * 0.3, r * 0.42, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3.5 * sc; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(p.face) * r * 1.5, py + Math.sin(p.face) * r * 1.5); ctx.stroke();
      if (p.isPlayer) {
        ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2.5 * sc;
        ctx.beginPath(); ctx.arc(px, py, r + 4 * sc, 0, 7); ctx.stroke();
        FX.text(ctx, 'YOU', px, py - r - 12 * sc, 10 * sc, '#ffd54f', { bold: true, stroke: true, strokeColor: 'rgba(0,0,0,0.8)' });
      }
      if (s.s.ball.carrier === p) {
        FX.glow(ctx, px, py - r - 8 * sc, 14 * sc, '#ffd54f', 0.6);
        ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(px, py - r - 8 * sc, 4 * sc, 0, 7); ctx.fill();
      }
      if (!p.isPlayer) FX.text(ctx, p.name, px, py + r + 10 * sc, 9 * sc, 'rgba(255,255,255,0.55)');
    }
    const b = s.s.ball;
    const bx = X(b.x), by = Y(b.y), br = DATA.ball.r * sc;
    if (b.state === 'fly') {
      for (let i = 1; i <= 4; i++) {
        ctx.fillStyle = `rgba(255,120,80,${0.25 * (1 - i / 5)})`;
        ctx.beginPath(); ctx.arc(bx - b.vx * 0.02 * i, by - b.vy * 0.02 * i, br * (1 - i * 0.12), 0, 7); ctx.fill();
      }
    }
    FX.glow(ctx, bx, by, br * (b.state === 'fly' ? 3.2 : 1.8), b.state === 'fly' ? '#ff7043' : '#ffd54f', b.state === 'fly' ? 0.5 : 0.3);
    const bg2 = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.3, br * 0.2, bx, by, br);
    bg2.addColorStop(0, '#ffffff'); bg2.addColorStop(1, b.state === 'fly' ? '#ff7043' : '#e8c860');
    ctx.fillStyle = bg2; ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5a4a20'; ctx.lineWidth = 1.5 * sc; ctx.stroke();
    ctx.strokeStyle = 'rgba(120,80,20,0.6)'; ctx.lineWidth = 1 * sc;
    ctx.beginPath(); ctx.arc(bx, by, br * 0.55, T * 6, T * 6 + 2.2); ctx.stroke();
    for (const pt of s.s.parts) {
      ctx.globalAlpha = Math.min(1, pt.t * 2.5);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(X(pt.x), Y(pt.y), 3.5 * sc, 0, 7); ctx.fill();
      ctx.globalAlpha = 1;
    }
    hud(ctx, s);
    FX.vignette(ctx, VW, VH, 0.35);
  }

  return { draw: drawMain, VW, VH };
})();
if (typeof module !== 'undefined') module.exports = RENDER;
