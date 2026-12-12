'use strict';
// One ball: carrier picks it up, throws to tag opponents. Getting tagged
// scores for the thrower. First to winScore or most points at full time.
const SIM = (() => {
  const C = DATA.court;
  function create() { return { phase: 'title', score: {}, time: DATA.match.time, carrier: null, ball: null, msg: '', msgT: 0, s: null }; }
  function start(s) {
    s.s = {
      players: DATA.roster.map((r, i) => ({ ...r, x: C.w * (0.2 + i * 0.2), y: C.h / 2 + (i % 2 ? 60 : -60),
        vx: 0, vy: 0, face: i < 2 ? 0 : Math.PI, throwCd: 0, hitT: 0, respawn: 0, aiT: 0, aiDir: { x: 0, y: 0 } })),
      ball: { x: C.w / 2, y: C.h / 2, r: DATA.ball.r, state: 'loose', vx: 0, vy: 0, carrier: null, owner: null },
      parts: [],
    };
    s.score = {}; for (const r of DATA.roster) s.score[r.name] = 0;
    s.time = DATA.match.time; s.phase = 'play'; s.msg = 'GAME BALL!'; s.msgT = 1.5;
  }
  function toast(s, m) { s.msg = m; s.msgT = 1.6; }
  function burst(s, x, y, color, n) {
    for (let i = 0; i < n; i++) s.s.parts.push({ x, y, vx: (Math.random() - 0.5) * 220, vy: (Math.random() - 0.5) * 220, t: 0.4, color });
  }
  function throwBall(s, p, tx, ty) {
    const b = s.s.ball;
    const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
    b.state = 'fly'; b.carrier = null; b.x = p.x + dx / d * 20; b.y = p.y + dy / d * 20;
    b.vx = dx / d * DATA.ball.throwSpeed; b.vy = dy / d * DATA.ball.throwSpeed;
    b.owner = p.name; p.throwCd = 0.8;
    burst(s, b.x, b.y, '#fff', 5);
  }
  function tag(s, victim, thrower) {
    s.score[thrower.name]++;
    burst(s, victim.x, victim.y, victim.color, 14);
    toast(s, `${thrower.name} TAGS ${victim.name}!`);
    victim.respawn = 1.2; victim.x = -100; victim.y = -100;
    // ball becomes loose at victim spot
    s.s.ball.state = 'loose'; s.s.ball.carrier = null;
    s.s.ball.x = Math.max(30, Math.min(C.w - 30, victim.x)); s.s.ball.y = Math.max(30, Math.min(C.h - 30, victim.y));
    s.s.ball.vx = 0; s.s.ball.vy = 0;
    checkEnd(s);
  }
  function checkEnd(s) {
    const top = Object.entries(s.score).sort((a, b) => b[1] - a[1]);
    if (top[0][1] >= DATA.match.winScore) endMatch(s, top[0][0]);
  }
  function endMatch(s, winner) {
    s.phase = winner === 'YOU' ? 'win' : 'lose';
    toast(s, winner === 'YOU' ? 'YOU WIN THE COURT!' : `${winner} WINS`);
    s.msgT = 999;
  }
  function step(s, inp, dt) {
    s.time -= dt;
    if (s.msgT > 0 && s.msgT < 900) s.msgT -= dt;
    for (const pt of s.s.parts) { pt.t -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; }
    s.s.parts = s.s.parts.filter(p => p.t > 0);
    if (s.phase === 'play') {
      if (s.time <= 0) {
        const top = Object.entries(s.score).sort((a, b) => b[1] - a[1]);
        if (top[0][1] > top[1][1]) endMatch(s, top[0][0]); else { s.phase = 'draw'; toast(s, 'FULL TIME — DRAW'); s.msgT = 999; }
        return;
      }
      const ps = s.s.players;
      // player input
      const me = ps[0];
      me.vx = ((inp.r ? 1 : 0) - (inp.l ? 1 : 0)) * DATA.player.speed;
      me.vy = ((inp.d ? 1 : 0) - (inp.u ? 1 : 0)) * DATA.player.speed;
      if (me.vx || me.vy) { const l = Math.hypot(me.vx, me.vy); me.face = Math.atan2(me.vy / l, me.vx / l); me.vx /= l; me.vy /= l; me.vx *= DATA.player.speed; me.vy *= DATA.player.speed; }
      if (me.throwCd > 0) me.throwCd -= dt;
      if (inp.throw && me.throwCd <= 0) {
        const b = s.s.ball;
        if (b.carrier === me) throwBall(s, me, me.x + Math.cos(me.face) * 200, me.y + Math.sin(me.face) * 200);
        else if (Math.hypot(b.x - me.x, b.y - me.y) < DATA.ball.pickupR + DATA.player.r) pickup(s, me);
      }
      // AI
      for (const p of ps.slice(1)) updateAI(s, p, dt);
      // integrate + walls
      for (const p of ps) {
        if (p.respawn > 0) { p.respawn -= dt; if (p.respawn <= 0) { p.x = C.w * (0.3 + Math.random() * 0.4); p.y = C.h * (0.3 + Math.random() * 0.4); } continue; }
        if (p !== me) { /* AI set vx/vy */ }
        p.x += p.vx * dt; p.y += p.vy * dt;
        const r = DATA.player.r;
        p.x = Math.max(C.wall + r, Math.min(C.w - C.wall - r, p.x));
        p.y = Math.max(C.wall + r, Math.min(C.h - C.wall - r, p.y));
        if (p.throwCd > 0) p.throwCd -= dt;
        if (p.hitT > 0) p.hitT -= dt;
      }
      // ball
      const b = s.s.ball;
      if (b.carrier) { b.x = b.carrier.x; b.y = b.carrier.y; }
      else if (b.state === 'fly') {
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < C.wall + b.r || b.x > C.w - C.wall - b.r) { b.vx *= -0.6; b.x = Math.max(C.wall + b.r, Math.min(C.w - C.wall - b.r, b.x)); }
        if (b.y < C.wall + b.r || b.y > C.h - C.wall - b.r) { b.vy *= -0.6; b.y = Math.max(C.wall + b.r, Math.min(C.h - C.wall - b.r, b.y)); }
        // hit players
        for (const p of ps) {
          if (p.respawn > 0 || p === undefined) continue;
          if (p.name === b.owner) continue; // can't tag thrower immediately
          if (Math.hypot(b.x - p.x, b.y - p.y) < b.r + DATA.player.r - 2) {
            const thrower = ps.find(q => q.name === b.owner);
            if (thrower) tag(s, p, thrower);
            b.state = 'loose'; b.vx = 0; b.vy = 0;
            break;
          }
        }
        if (b.state === 'fly' && s.phase === 'play') {
          // floor friction after wall bounces keeps it moving; stop when slow
          const sp = Math.hypot(b.vx, b.vy);
          if (sp < 60) { b.state = 'loose'; b.vx = 0; b.vy = 0; }
          else { b.vx *= Math.pow(0.995, dt * 60); b.vy *= Math.pow(0.995, dt * 60); }
        }
      } else {
        // loose: drift to stop, players pick up by walking over (auto)
        b.x += b.vx * dt; b.y += b.vy * dt;
        b.vx *= Math.pow(0.9, dt * 60); b.vy *= Math.pow(0.9, dt * 60);
        if (Math.hypot(b.vx, b.vy) < 10) { b.vx = 0; b.vy = 0; }
        b.x = Math.max(C.wall + b.r, Math.min(C.w - C.wall - b.r, b.x));
        b.y = Math.max(C.wall + b.r, Math.min(C.h - C.wall - b.r, b.y));
      }
      // auto-pickup for AI and player walking over loose ball
      for (const p of ps) {
        if (p.respawn > 0) continue;
        if (!b.carrier && b.state === 'loose' && Math.hypot(b.x - p.x, b.y - p.y) < DATA.ball.pickupR + DATA.player.r * 0.5) pickup(s, p);
      }
      // player separation (soft)
      for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
        const a = ps[i], c = ps[j];
        if (a.respawn > 0 || c.respawn > 0) continue;
        const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy), min = DATA.player.r * 2;
        if (d > 0.01 && d < min) { const push = (min - d) / 2; a.x -= dx / d * push; a.y -= dy / d * push; c.x += dx / d * push; c.y += dy / d * push; }
      }
    } else if (['win','lose','draw'].includes(s.phase)) {
      // ball idle
    }
  }
  function pickup(s, p) {
    const b = s.s.ball;
    b.state = 'carry'; b.carrier = p; b.owner = p.name;
    if (p.isPlayer) toast(s, 'YOU HAVE THE BALL — THROW!');
  }
  function updateAI(s, p, dt) {
    const b = s.s.ball, ps = s.s.players;
    p.aiT -= dt;
    if (p.aiT <= 0) {
      p.aiT = 0.15 + Math.random() * 0.2;
      // choose target: if carrying, nearest visible opponent; else ball; else wander
      let tx, ty;
      if (b.carrier === p) {
        let best = null, bd = 1e9;
        for (const q of ps) { if (q === p || q.respawn > 0) continue; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = q; } }
        tx = best ? best.x : C.w / 2; ty = best ? best.y : C.h / 2;
      } else if (!b.carrier || b.carrier !== p) { tx = b.x; ty = b.y; }
      else { tx = C.w / 2; ty = C.h / 2; }
      // add dodge jitter when ball incoming
      if (b.state === 'fly') {
        const d = Math.hypot(b.x - p.x, b.y - p.y);
        if (d < 160) { tx += (p.x - b.x) * 1.5; ty += (p.y - b.y) * 1.5; }
      }
      p.aiDir = { x: tx - p.x, y: ty - p.y };
      const l = Math.hypot(p.aiDir.x, p.aiDir.y) || 1;
      p.aiDir.x /= l; p.aiDir.y /= l;
      // throw when close to target and has ball
      if (b.carrier === p && p.throwCd <= 0) {
        let best = null, bd = 1e9;
        for (const q of ps) { if (q === p || q.respawn > 0) continue; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = q; } }
        if (best && Math.hypot(best.x - p.x, best.y - p.y) < 320) {
          // lead the target slightly
          throwBall(s, p, best.x + (Math.random() - 0.5) * 60, best.y + (Math.random() - 0.5) * 60);
        }
      }
    }
    const sp = DATA.player.speed * (p.name === 'TANK' ? 0.85 : 1);
    p.vx = p.aiDir.x * sp; p.vy = p.aiDir.y * sp;
    if (p.vx || p.vy) p.face = Math.atan2(p.vy, p.vx);
  }
  return { create, start, step, pickup, throwBall };
})();
if (typeof module !== 'undefined') module.exports = SIM;
