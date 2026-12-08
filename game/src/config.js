// Dusk Derby configuration: pitch geometry, teams, speeds and colours.
window.DD = window.DD || {};
DD.W = 1280; DD.H = 720;
DD.PITCH = { x: 112, y: 98, w: 1056, h: 524 };
DD.GOAL_H = 132; DD.GOAL_DEPTH = 30;
DD.MATCH_SECONDS = 180; // 3 real minutes shown as 90 match minutes
DD.TEAMS = [
  { code: 'DSK', name: 'Duskside', kit: '#12b5a5', dark: '#0a6e66', trim: '#eafffb', dir: 1 },
  { code: 'RVR', name: 'Riverbend', kit: '#ff6b57', dark: '#b83a2c', trim: '#fff3ec', dir: -1 }
];
// Formation spots as pitch fractions for the team attacking right (mirrored for RVR).
DD.FORMATION = [
  { role: 'GK', fx: 0.045, fy: 0.50, num: 1 },
  { role: 'DF', fx: 0.24, fy: 0.24, num: 4 },
  { role: 'DF', fx: 0.24, fy: 0.76, num: 5 },
  { role: 'MF', fx: 0.42, fy: 0.50, num: 8 },
  { role: 'MF', fx: 0.46, fy: 0.18, num: 10 },
  { role: 'FW', fx: 0.47, fy: 0.72, num: 9 }
];
DD.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
DD.dist = function (ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); };
DD.lerp = function (a, b, t) { return a + (b - a) * t; };
DD.rand = function (a, b) { return a + Math.random() * (b - a); };
DD.pitchX = function (fx) { return DD.PITCH.x + fx * DD.PITCH.w; };
DD.pitchY = function (fy) { return DD.PITCH.y + fy * DD.PITCH.h; };
DD.goalX = function (team) { return team === 0 ? DD.PITCH.x + DD.PITCH.w : DD.PITCH.x; };
DD.ownGoalX = function (team) { return team === 0 ? DD.PITCH.x : DD.PITCH.x + DD.PITCH.w; };
