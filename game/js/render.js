'use strict';
/* Seven Tag Gym renderer: a school gym seen from above, with a parquet
   court, padded walls, players in team jerseys, a rubber ball with a
   motion trail, and a scoreboard. Reads the simulation state and draws
   it; the only thing it writes is the saved high score, as before. */
const RENDER = (() => {
  const VW = 960, VH = 620;            // canvas size game.js starts with
  const C = DATA.court;
  const MX = 30, MY = 104;             // court origin on the stage
  const SW = C.w + MX * 2, SH = C.h + MY + 34;
  const TAU = Math.PI * 2;
  const rnd = n => FX.rnd(n);
  const INK = '#10141c';
  const FONT = "'Trebuchet MS',Verdana,sans-serif";
  const look = { score: null, carrier: null, state: '', trail: [] };

  // ---------- court ----------
  function paintCourt(c) {
    // padded walls
    c.fillStyle = FX.fade(c, 0, MY, 0, MY + C.h, ['#1e5aa8', '#163f78']);
    FX.box(c, MX, MY, C.w, C.h, 10); c.fill();
    for (let x = MX + 30; x < MX + C.w; x += 60) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x, MY, 2, C.wall); c.fillRect(x, MY + C.h - C.wall, 2, C.wall); }
    for (let y = MY + 30; y < MY + C.h; y += 60) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(MX, y, C.wall, 2); c.fillRect(MX + C.w - C.wall, y, C.wall, 2); }
    // parquet floor
    const fx = MX + C.wall, fy = MY + C.wall, fw = C.w - C.wall * 2, fh = C.h - C.wall * 2;
    c.save(); c.beginPath(); c.rect(fx, fy, fw, fh); c.clip();
    const PL = 18;
    for (let y = fy, row = 0; y < fy + fh; y += PL, row++) {
      const off = (row % 3) * 37;
      for (let x = fx - off, k = 0; x < fx + fw; x += 110, k++) {
        const n = row * 97 + k * 13, sh = rnd(n) * 0.12;
        c.fillStyle = `rgb(${Math.round(214 - sh * 200)},${Math.round(164 - sh * 180)},${Math.round(104 - sh * 140)})`;
        c.fillRect(x, y, 110, PL);
        c.fillStyle = 'rgba(120,70,30,.25)'; c.fillRect(x, y + PL - 1, 110, 1); c.fillRect(x + 109, y, 1, PL);
        c.fillStyle = 'rgba(120,70,30,.12)'; for (let g = 0; g < 3; g++) c.fillRect(x + 8 + rnd(n + g) * 90, y + 3 + g * 4, 20 + rnd(n + g + 4) * 30, 1);
      }
    }
    // varnish sheen from the ceiling lights
    for (const lx of [0.25, 0.5, 0.75]) { const g = c.createRadialGradient(fx + fw * lx, fy + fh / 2, 10, fx + fw * lx, fy + fh / 2, fh * 0.6); g.addColorStop(0, 'rgba(255,250,230,.22)'); g.addColorStop(1, 'rgba(255,250,230,0)'); c.fillStyle = g; c.fillRect(fx, fy, fw, fh); }
    // painted lines
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4;
    c.strokeRect(fx + 14, fy + 14, fw - 28, fh - 28);
    c.beginPath(); c.moveTo(MX + C.w / 2, fy + 14); c.lineTo(MX + C.w / 2, fy + fh - 14); c.stroke();
    c.beginPath(); c.arc(MX + C.w / 2, MY + C.h / 2, 70, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(244,81,30,.85)'; FX.disc(c, MX + C.w / 2, MY + C.h / 2, 30); c.fill();
    FX.text(c, '7', MX + C.w / 2, MY + C.h / 2 + 2, { size: 34, weight: 900, font: FONT, color: '#fff' });
    c.strokeStyle = 'rgba(244,81,30,.8)'; c.lineWidth = 4;
    for (const sd of [-1, 1]) { c.beginPath(); c.arc(MX + C.w / 2 + sd * (fw / 2 - 14), MY + C.h / 2, 120, sd < 0 ? -Math.PI / 2 : Math.PI / 2, sd < 0 ? Math.PI / 2 : Math.PI * 1.5); c.stroke(); }
    c.restore();
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(fx, fy, fw, 6); c.fillRect(fx, fy, 6, fh);
    c.strokeStyle = INK; c.lineWidth = 2; FX.box(c, MX, MY, C.w, C.h, 10); c.stroke();
  }
  function paintGym(c, v) {
    c.fillStyle = FX.fade(c, 0, v.y, 0, v.y + v.h, ['#2a2f3a', '#1b1f28']); c.fillRect(v.x, v.y, v.w, v.h);
    // bleachers along the far side, filling any extra window space
    for (let y = MY - 14, row = 0; y > v.y - 30; y -= 16, row++) {
      c.fillStyle = row % 2 ? '#5d4a3a' : '#6d5745'; c.fillRect(v.x, y, v.w, 14);
      for (let x = v.x + (row % 2) * 12; x < v.x + v.w; x += 24) {
        const n = row * 131 + Math.floor(x);
        if (rnd(n) < 0.45) { c.fillStyle = ['#ef5350', '#42a5f5', '#ffca28', '#66bb6a', '#ab47bc', '#eceff1'][Math.floor(rnd(n + 1) * 6)]; FX.disc(c, x + 10, y + 2, 6); c.fill(); c.fillStyle = '#e0b48c'; FX.disc(c, x + 10, y - 6, 4); c.fill(); }
      }
    }
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(v.x, MY - 16, v.w, 6);
    c.save(); paintCourt(c); c.restore();
  }

  // ---------- players and ball ----------
  function kid(ctx, p, i, t, hasBall, big) {
    const k = big || 1, x = p.sx, y = p.sy, r = DATA.player.r * k;
    const moving = Math.hypot(p.vx || 0, p.vy || 0) > 1, step = moving ? Math.sin(t * 16 + i) * r * 0.35 : 0;
    FX.shadow(ctx, x + 3, y + r * 0.7, r * 1.15, r * 0.45, 0.35);
    if (p.isPlayer) { ctx.strokeStyle = 'rgba(255,213,79,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + r * 0.5, r * 1.5, r * 0.65, 0, 0, TAU); ctx.stroke(); }
    ctx.save(); ctx.translate(x, y); ctx.rotate(p.face);
    // legs (seen as shoes from above)
    for (const sd of [-1, 1]) { FX.box(ctx, -r * 0.35 + step * sd, sd * r * 0.45 - r * 0.2, r * 0.7, r * 0.4, r * 0.18); FX.ink(ctx, '#eceff1', 1.2, INK); }
    // arms, one forward with the ball
    for (const sd of [-1, 1]) {
      const ax = hasBall && sd > 0 ? r * 0.9 : -step * sd * 0.6, ay = sd * r * 0.95;
      FX.disc(ctx, ax, ay, r * 0.28); FX.ink(ctx, '#e0b48c', 1.2, INK);
    }
    // jersey
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.75, r * 1.0, 0, 0, TAU); FX.ink(ctx, p.hitT > 0 ? '#fff' : FX.fade(ctx, -r, -r, r, r, [shade(p.color, 40), p.color, shade(p.color, -50)]), 1.8, INK);
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(-r * 0.15, -r * 0.9, r * 0.3, r * 1.8);
    // head with hair
    FX.disc(ctx, r * 0.05, 0, r * 0.55); FX.ink(ctx, '#e0b48c', 1.5, INK);
    ctx.beginPath(); ctx.arc(r * 0.05, 0, r * 0.55, Math.PI * 0.55, Math.PI * 1.45); ctx.lineTo(r * 0.05, 0); ctx.fillStyle = ['#3e2723', '#212121', '#ffb74d', '#6d4c41'][i % 4]; ctx.fill();
    ctx.restore();
    FX.text(ctx, p.name, x, y - r - 12, { size: 11 * Math.min(k, 1.3), weight: 700, font: FONT, color: '#fff', line: INK, width: 3 });
  }
  function shade(hex, d) {
    const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, v + d));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }
  function ball(ctx, x, y, r, spin, flying) {
    if (flying) FX.glow(ctx, x, y, r * 3, '#ff7043', 0.5);
    FX.shadow(ctx, x + 4, y + r + 3, r, r * 0.4, 0.35);
    FX.disc(ctx, x, y, r); FX.ink(ctx, FX.fade(ctx, x - r, y - r, x + r, y + r, ['#ff8a65', '#e53935', '#8e1b1b']), 1.6, INK);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
    ctx.strokeStyle = 'rgba(80,0,0,.45)'; ctx.lineWidth = 1.2;
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x - r, y + k * r * 0.45 + Math.sin(spin) * 2); ctx.lineTo(x + r, y + k * r * 0.45 - Math.sin(spin) * 2); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; FX.disc(ctx, x - r * 0.35, y - r * 0.35, r * 0.3); ctx.fill();
  }

  // ---------- HUD ----------
  function hud(ctx, s, v) {
    const top = Math.max(v.y + 8, 6), w = SW - MX * 2;
    FX.box(ctx, MX, top, w, 80, 12); FX.ink(ctx, 'rgba(10,12,18,.92)', 1.5, 'rgba(255,112,67,.5)');
    // clock in the middle like a gym scoreboard
    const cx = SW / 2, secs = Math.max(0, Math.ceil(s.time));
    FX.box(ctx, cx - 56, top + 10, 112, 60, 8); FX.ink(ctx, '#050608', 2, '#37474f');
    FX.text(ctx, `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, cx, top + 38, { size: 32, weight: 900, font: 'Courier New,monospace', color: secs <= 10 ? '#ff5252' : '#ffca28' });
    FX.text(ctx, 'TIME', cx, top + 62, { size: 10, weight: 700, color: '#90a4ae' });
    const slots = [MX + 14, MX + 14 + (w / 2 - 80) / 2, cx + 70, cx + 70 + (w / 2 - 80) / 2];
    DATA.roster.forEach((r, i) => {
      const x = slots[i], sc = s.score[r.name] || 0;
      FX.disc(ctx, x + 12, top + 26, 10); FX.ink(ctx, r.color, 1.6, INK);
      FX.text(ctx, r.name, x + 30, top + 27, { size: 15, weight: 800, align: 'left', font: FONT, color: r.isPlayer ? '#ffe082' : '#eceff1' });
      for (let k = 0; k < DATA.match.winScore; k++) { FX.disc(ctx, x + 10 + k * 17, top + 56, 6); FX.ink(ctx, k < sc ? r.color : 'rgba(255,255,255,.08)', 1.2, k < sc ? INK : 'rgba(255,255,255,.2)'); }
    });
    FX.text(ctx, 'WASD move · Space/J throw · walk over the ball to grab it', SW / 2, MY + C.h + 20, { size: 12, color: 'rgba(230,230,240,.6)' });
    if (s.msgT > 0 && s.phase === 'play') {
      ctx.globalAlpha = Math.min(1, s.msgT * 2);
      FX.text(ctx, s.msg, SW / 2, MY + 60, { size: 26, weight: 900, font: FONT, color: '#ffeb3b', line: INK, width: 6, fit: C.w - 60 });
      ctx.globalAlpha = 1;
    }
  }

  // ---------- title / end ----------
  function drawTitle(ctx) {
    const v = FX.begin(ctx, SW, SH), t = v.t;
    const c = FX.layer('gym', v.w, v.h, g => { g.translate(-v.x, -v.y); paintGym(g, v); });
    ctx.drawImage(c, v.x, v.y, v.w, v.h);
    // demo rally: four kids chase a ball around the centre circle
    const cx = MX + C.w / 2, cy = MY + C.h / 2 + 40, ph = v.calm ? 0 : t;
    const bx = cx + Math.cos(ph * 1.3) * 240, by = cy + Math.sin(ph * 2.6) * 90;
    DATA.roster.forEach((r, i) => {
      const a = i / 4 * TAU + ph * 0.6, px = cx + Math.cos(a) * 300, py = cy + Math.sin(a) * 120;
      kid(ctx, { ...r, sx: px, sy: py, vx: 1, vy: 1, face: Math.atan2(by - py, bx - px), hitT: 0 }, i, t, false, 1.6);
    });
    ball(ctx, bx, by, 16, t * 8, true);
    if (!v.calm && Math.random() < 0.5) FX.emit({ x: bx, y: by, life: 0.4, size: 6, color: 'rgba(255,138,101,.5)', kind: 'dot' });
    FX.particles(ctx);
    FX.vignette(ctx, 0.5);
    FX.text(ctx, 'SEVEN TAG', SW / 2, MY + 70, { size: 96, weight: 900, font: FONT, color: FX.fade(ctx, 0, MY + 20, 0, MY + 110, ['#ffcc80', '#ff7043', '#d84315']), line: INK, width: 10 });
    FX.text(ctx, 'GYM', SW / 2, MY + 150, { size: 64, weight: 900, font: FONT, color: '#fff', line: INK, width: 8 });
    FX.text(ctx, 'Throw, dodge, first to seven', SW / 2, MY + 200, { size: 24, weight: 700, font: FONT, color: '#ffeb3b', line: INK, width: 5 });
    FX.box(ctx, SW / 2 - 290, MY + C.h - 140, 580, 92, 14); FX.ink(ctx, 'rgba(10,12,18,.88)', 1.5, 'rgba(255,112,67,.6)');
    FX.text(ctx, 'One ball. Four players. First to 7 tags wins.', SW / 2, MY + C.h - 112, { size: 17, font: FONT, color: '#fff' });
    FX.text(ctx, 'Grab the ball, hurl it, dodge theirs. High score saved.', SW / 2, MY + C.h - 88, { size: 15, font: FONT, color: '#cfd8dc' });
    FX.text(ctx, 'WASD move · Space/J throw', SW / 2, MY + C.h - 62, { size: 15, weight: 700, color: '#ffe082' });
    ctx.globalAlpha = v.calm ? 1 : 0.7 + Math.sin(t * 4) * 0.3;
    FX.text(ctx, 'Press Enter to play', SW / 2, MY + C.h - 12, { size: 28, weight: 900, font: FONT, color: '#ffeb3b', line: INK, width: 6 });
    ctx.globalAlpha = 1;
  }
  function drawEnd(ctx, s, v) {
    ctx.fillStyle = 'rgba(6,8,14,.72)'; ctx.fillRect(v.x, v.y, v.w, v.h);
    const cx = SW / 2, cy = MY + C.h / 2, col = s.phase === 'win' ? '#66bb6a' : s.phase === 'lose' ? '#ef5350' : '#ffd54f';
    FX.box(ctx, cx - 320, cy - 140, 640, 280, 18); FX.ink(ctx, 'rgba(10,12,18,.95)', 2, col);
    FX.text(ctx, s.phase === 'win' ? 'YOU WIN!' : s.phase === 'lose' ? 'COURT LOST' : 'FULL TIME — DRAW', cx, cy - 92, { size: 48, weight: 900, font: FONT, color: col, line: INK, width: 6 });
    const rows = Object.entries(s.score).sort((a, b) => b[1] - a[1]);
    rows.forEach(([name, sc], i) => {
      const r = DATA.roster.find(q => q.name === name), y = cy - 40 + i * 30;
      FX.disc(ctx, cx - 120, y, 9); FX.ink(ctx, r.color, 1.4, INK);
      FX.text(ctx, name, cx - 100, y + 1, { size: 18, weight: 700, align: 'left', font: FONT, color: r.isPlayer ? '#ffe082' : '#eceff1' });
      FX.text(ctx, String(sc), cx + 120, y + 1, { size: 20, weight: 900, align: 'right', color: '#fff' });
    });
    // high score (same storage key and rule as before)
    try {
      const hs = +(localStorage.getItem('seventag_hiscore') || 0);
      const my = s.score.YOU;
      if (my > hs) localStorage.setItem('seventag_hiscore', my);
      FX.text(ctx, `High score ${Math.max(hs, my)}`, cx, cy + 92, { size: 15, color: '#b0bec5' });
    } catch (e) {}
    FX.text(ctx, 'Enter — title screen', cx, cy + 120, { size: 17, weight: 700, color: '#ffe082' });
  }

  // ---------- frame ----------
  function watch(s) {
    const g = s.s, b = g.ball;
    if (!look.score || s.time > DATA.match.time - 0.1) { look.score = { ...s.score }; look.trail = []; FX.clear(); }
    for (const r of DATA.roster) if ((s.score[r.name] || 0) > (look.score[r.name] || 0)) {
      const thrower = g.players.find(p => p.name === r.name);
      FX.burst(22, 260, { x: MX + b.x, y: MY + b.y, life: 0.7, size: 4, color: r.color, kind: 'spark' });
      FX.emit({ x: MX + b.x, y: MY + b.y, life: 0.5, size: 10, grow: 70, color: '#fff', kind: 'ring', width: 4 });
      FX.emit({ x: MX + b.x, y: MY + b.y - 20, vy: -50, life: 1.1, size: 22, color: thrower ? thrower.color : '#fff', kind: 'text', str: 'TAG!' });
    }
    look.score = { ...s.score };
    if (b.state === 'fly' && look.state !== 'fly') FX.emit({ x: MX + b.x, y: MY + b.y, life: 0.3, size: 6, grow: 30, color: '#fff', kind: 'ring', width: 2 });
    look.state = b.state;
    if (b.state === 'fly') { look.trail.push([b.x, b.y]); if (look.trail.length > 10) look.trail.shift(); } else look.trail = [];
  }
  function draw(ctx, s) {
    if (s.phase === 'title' || !s.s) { look.score = null; drawTitle(ctx); return; }
    const v = FX.begin(ctx, SW, SH), t = v.t, g = s.s, b = g.ball;
    watch(s);
    const c = FX.layer('gym', v.w, v.h, gg => { gg.translate(-v.x, -v.y); paintGym(gg, v); });
    ctx.drawImage(c, v.x, v.y, v.w, v.h);
    // trail
    look.trail.forEach(([x, y], i) => { ctx.globalAlpha = (i + 1) / look.trail.length * 0.45; ctx.fillStyle = '#ff8a65'; FX.disc(ctx, MX + x, MY + y, b.r * (0.4 + i / look.trail.length * 0.6)); ctx.fill(); });
    ctx.globalAlpha = 1;
    if (!b.carrier) ball(ctx, MX + b.x, MY + b.y, b.r, t * (b.state === 'fly' ? 20 : 0), b.state === 'fly');
    const order = g.players.map((p, i) => [p, i]).filter(([p]) => p.respawn <= 0).sort((a, q) => a[0].y - q[0].y);
    for (const [p, i] of order) {
      const hasBall = b.carrier === p;
      kid(ctx, { ...p, sx: MX + p.x, sy: MY + p.y }, i, t, hasBall, 1.25);
      if (hasBall) { const r = DATA.player.r; ball(ctx, MX + p.x + Math.cos(p.face) * r * 1.1, MY + p.y + Math.sin(p.face) * r * 1.1, b.r * 0.9, 0, false); }
    }
    for (const pt of g.parts) { ctx.globalAlpha = Math.min(1, pt.t * 2); ctx.fillStyle = pt.color; FX.disc(ctx, MX + pt.x, MY + pt.y, 3); ctx.fill(); }
    ctx.globalAlpha = 1;
    FX.particles(ctx);
    FX.vignette(ctx, 0.45);
    hud(ctx, s, v);
    if (['win', 'lose', 'draw'].includes(s.phase)) drawEnd(ctx, s, v);
  }
  return { draw, VW, VH };
})();
