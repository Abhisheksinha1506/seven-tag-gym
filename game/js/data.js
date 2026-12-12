'use strict';
// SEVEN TAG GYM.EXE + HISCORE.DAT survive. Genre: Action. Dodgeball theme.
const DATA = {
  court: { w: 900, h: 560, wall: 24 },
  player: { r: 14, speed: 230 },
  ball: { r: 10, throwSpeed: 520, pickupR: 20 },
  match: { winScore: 7, time: 90 },
  roster: [
    { name: 'YOU',      color: '#42a5f5', isPlayer: true },
    { name: 'BRUISER',  color: '#ef5350' },
    { name: 'ZIP',      color: '#ab47bc' },
    { name: 'TANK',     color: '#ff7043' },
  ],
};
if (typeof module !== 'undefined') module.exports = DATA;
