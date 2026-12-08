// Ball physics: ground friction, shot height (z) with gravity, posts and goals.
DD.ball = null;
DD.newBall = function () {
  return { x: DD.W / 2, y: DD.H / 2, vx: 0, vy: 0, z: 0, vz: 0, owner: null,
    lastTouch: 0, passFrom: null, passTo: null, shotBy: -1, roar: false, trail: [] };
};
DD.kickBall = function (p, tx, ty, speed, lift) {
  var dx = tx - DD.ball.x, dy = ty - DD.ball.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
  DD.ball.vx = dx / d * speed; DD.ball.vy = dy / d * speed;
  DD.ball.vz = lift || 0; DD.ball.owner = null; DD.ball.lastTouch = p.team;
};
DD.updateBall = function (dt) {
  var b = DD.ball, P = DD.PITCH;
  if (b.owner) {
    var o = b.owner, ahead = 20;
    b.x = DD.lerp(b.x, o.x + Math.cos(o.face) * ahead, 0.55);
    b.y = DD.lerp(b.y, o.y + Math.sin(o.face) * ahead, 0.55);
    b.z = 0; b.vx = 0; b.vy = 0;
  } else {
    b.x += b.vx * dt; b.y += b.vy * dt;
    var fr = b.z > 1 ? 0.12 : 0.85; // airborne balls keep their pace
    b.vx -= b.vx * fr * dt; b.vy -= b.vy * fr * dt;
    if (b.z > 0 || b.vz > 0) { b.z += b.vz * dt; b.vz -= 620 * dt; if (b.z < 0) { b.z = 0; b.vz = 0; } }
    DD.checkGoalLine();
    if (DD.state.phase !== 'play') return;
    // Sidelines and end walls bounce so play keeps flowing.
    if (b.y < P.y + 8) { b.y = P.y + 8; b.vy = Math.abs(b.vy) * 0.72; }
    if (b.y > P.y + P.h - 8) { b.y = P.y + P.h - 8; b.vy = -Math.abs(b.vy) * 0.72; }
    if (b.x < P.x + 8) { b.x = P.x + 8; b.vx = Math.abs(b.vx) * 0.72; }
    if (b.x > P.x + P.w - 8) { b.x = P.x + P.w - 8; b.vx = -Math.abs(b.vx) * 0.72; }
    DD.tryCollectBall();
  }
  b.trail.push({ x: b.x, y: b.y - b.z * 0.55, roar: b.roar });
  if (b.trail.length > 22) b.trail.shift();
};
DD.checkGoalLine = function () {
  var b = DD.ball, P = DD.PITCH, midY = P.y + P.h / 2;
  var inMouth = Math.abs(b.y - midY) < DD.GOAL_H / 2 && b.z < 64;
  if (inMouth && b.x > P.x + P.w - 4 && b.vx > 0) DD.scoreGoal(0);
  else if (inMouth && b.x < P.x + 4 && b.vx < 0) DD.scoreGoal(1);
};
DD.tryCollectBall = function () {
  var b = DD.ball, speed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
  for (var i = 0; i < DD.players.length; i++) {
    var p = DD.players[i];
    var d = DD.dist(p.x, p.y, b.x, b.y);
    var reach = p.role === 'GK' ? 30 : 21;
    if (d < reach && b.z < 46) {
      if (b.shotBy >= 0 && b.shotBy !== p.team && speed > 260) {
        DD.goalkeeperSave(p); return;
      }
      DD.gainPossession(p); return;
    }
  }
};
DD.gainPossession = function (p) {
  var b = DD.ball, wasPass = b.passTo === p && b.passFrom && b.passFrom.team === p.team;
  b.owner = p; b.shotBy = -1; b.roar = false; b.passTo = null;
  if (wasPass) DD.completePass(p.team); else if (b.passFrom && b.passFrom.team !== p.team) DD.breakChain();
  b.passFrom = null;
  if (p.team === 0 && !DD.demo) DD.controlled = p;
};
DD.goalkeeperSave = function (gk) {
  var b = DD.ball;
  b.vx = -b.vx * 0.35 + DD.rand(-60, 60);
  b.vy = (b.y < DD.H / 2 ? -1 : 1) * DD.rand(150, 240);
  b.vz = 120; b.shotBy = -1; b.roar = false;
  gk.dive = 0.55; gk.diveDir = b.y < gk.y ? -1 : 1;
  DD.spawnParticles(b.x, b.y, '#ffffff', 14, 130);
  DD.crowdExcite(0.5);
};
