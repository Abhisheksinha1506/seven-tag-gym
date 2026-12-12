'use strict';
const RENDER = (() => {
  const VW = 960, VH = 620;
  function draw(ctx, s) {
    ctx.fillStyle = '#101820'; ctx.fillRect(0, 0, VW, VH);
    if (s.phase === 'title') return drawTitle(ctx, s);
    const C = DATA.court, sc = Math.min((VW - 40) / C.w, (VH - 90) / C.h);
    const ox = (VW - C.w * sc) / 2, oy = 50 + ((VH - 90) - C.h * sc) / 2;
    const X = v => ox + v * sc, Y = v => oy + v * sc;
    // court
    ctx.fillStyle = '#c8a165'; ctx.fillRect(X(0), Y(0), C.w * sc, C.h * sc);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(X(C.wall), Y(C.wall), (C.w - 2 * C.wall) * sc, (C.h - 2 * C.wall) * sc);
    ctx.beginPath(); ctx.moveTo(X(C.w / 2), Y(C.wall)); ctx.lineTo(X(C.w / 2), Y(C.h - C.wall)); ctx.stroke();
    ctx.beginPath(); ctx.arc(X(C.w / 2), Y(C.h / 2), 70 * sc, 0, 7); ctx.stroke();
    // walls
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(X(0), Y(0), C.wall * sc, C.h * sc); ctx.fillRect(X(C.w - C.wall), Y(0), C.wall * sc, C.h * sc);
    ctx.fillRect(X(0), Y(0), C.w * sc, C.wall * sc); ctx.fillRect(X(0), Y(C.h - C.wall), C.w * sc, C.wall * sc);
    // players
    for (const p of s.s.players) {
      if (p.respawn > 0) continue;
      const px = X(p.x), py = Y(p.y), r = DATA.player.r * sc;
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(px, py + r * 0.7, r, r * 0.35, 0, 0, 7); ctx.fill();
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2; ctx.stroke();
      // face indicator
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(p.face) * r * 1.4, py + Math.sin(p.face) * r * 1.4); ctx.stroke();
      if (p.isPlayer) { ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(px, py, r + 3, 0, 7); ctx.stroke(); }
      // carrier indicator
      if (s.s.ball.carrier === p) { ctx.fillStyle = '#fff'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center'; ctx.fillText('●', px, py - r - 6); ctx.textAlign = 'left'; }
    }
    // ball
    const b = s.s.ball;
    ctx.fillStyle = b.state === 'fly' ? '#ff5252' : '#fafafa';
    ctx.shadowColor = '#ffd54f'; ctx.shadowBlur = b.state === 'fly' ? 12 : 4;
    ctx.beginPath(); ctx.arc(X(b.x), Y(b.y), DATA.ball.r * sc, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5; ctx.stroke();
    // particles
    for (const pt of s.s.parts) { ctx.globalAlpha = Math.min(1, pt.t * 2); ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(X(pt.x), Y(pt.y), 3 * sc, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    // HUD
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(0, VH - 48, VW, 48);
    let lx = 14;
    for (const r of DATA.roster) {
      ctx.fillStyle = r.color; ctx.beginPath(); ctx.arc(lx + 8, VH - 24, 8, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px monospace'; ctx.fillText(`${r.name} ${s.score[r.name]}`, lx + 22, VH - 19); lx += 130;
    }
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 18px monospace';
    ctx.fillText(`${Math.max(0, Math.ceil(s.time))}s`, VW - 14, VH - 20);
    ctx.font = '11px monospace'; ctx.fillStyle = '#aaa';
    ctx.fillText('WASD move · SPACE/J throw', 14, VH - 34 > 0 ? VH - 60 : VH - 60);
    if (s.msgT > 0 && s.phase === 'play') { ctx.textAlign = 'center'; ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 22px monospace'; ctx.fillText(s.msg, VW / 2, 80); }
    if (['win','lose','draw'].includes(s.phase)) drawEnd(ctx, s);
  }
  function drawTitle(ctx, s) {
    ctx.fillStyle = '#101820'; ctx.fillRect(0, 0, VW, VH);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff7043'; ctx.font = 'bold 50px monospace';
    ctx.fillText('SEVEN TAG GYM', VW / 2, VH / 2 - 80);
    ctx.fillStyle = '#7ec8e3'; ctx.font = 'bold 18px monospace';
    ctx.fillText('Throw, dodge, first to seven', VW / 2, VH / 2 - 48);
    ctx.fillStyle = '#ccc'; ctx.font = '14px monospace';
    ctx.fillText('One ball. Four players. First to 7 tags wins.', VW / 2, VH / 2 - 10);
    ctx.fillText('Grab the ball, hurl it, dodge theirs. High score saved.', VW / 2, VH / 2 + 14);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 18px monospace';
    ctx.fillText('WASD move · SPACE/J throw · ENTER play', VW / 2, VH / 2 + 64);
  }
  function drawEnd(ctx, s) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(0, 0, VW, VH);
    ctx.textAlign = 'center';
    ctx.fillStyle = s.phase === 'win' ? '#66bb6a' : s.phase === 'lose' ? '#ef5350' : '#ffd54f';
    ctx.font = 'bold 40px monospace';
    ctx.fillText(s.phase === 'win' ? 'YOU WIN!' : s.phase === 'lose' ? 'COURT LOST' : 'FULL TIME — DRAW', VW / 2, VH / 2 - 30);
    ctx.fillStyle = '#fff'; ctx.font = '18px monospace';
    const top = Object.entries(s.score).sort((a, b) => b[1] - a[1])[0];
    ctx.fillText(`${top[0]} takes it ${top[1]} — ${Object.entries(s.score).map(([k, v]) => `${k} ${v}`).join(' · ')}`, VW / 2, VH / 2 + 12);
    // high score
    try {
      const hs = +(localStorage.getItem('seventag_hiscore') || 0);
      const my = s.score.YOU;
      if (my > hs) localStorage.setItem('seventag_hiscore', my);
      ctx.fillStyle = '#888'; ctx.font = '13px monospace';
      ctx.fillText(`HISCORE ${Math.max(hs, my)}`, VW / 2, VH / 2 + 44);
    } catch (e) {}
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 16px monospace';
    ctx.fillText('ENTER — title', VW / 2, VH / 2 + 80);
  }
  return { draw, VW, VH };
})();
