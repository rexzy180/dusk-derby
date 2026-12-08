// Players: creation, movement, sprint stamina and human actions.
DD.players = []; DD.controlled = null; DD.pressCall = 0;
DD.makePlayers = function () {
  DD.players = [];
  for (var team = 0; team < 2; team++) {
    for (var i = 0; i < DD.FORMATION.length; i++) {
      var f = DD.FORMATION[i];
      var fx = team === 0 ? f.fx : 1 - f.fx;
      DD.players.push({ team: team, role: f.role, num: f.num, homeFx: fx, homeFy: f.fy,
        x: DD.pitchX(fx), y: DD.pitchY(f.fy), vx: 0, vy: 0, face: team === 0 ? 0 : Math.PI,
        stamina: 1, decide: DD.rand(0, 0.4), dive: 0, diveDir: 1, celebrate: 0, runPhase: DD.rand(0, 6) });
    }
  }
  DD.controlled = DD.players[3];
};
DD.resetKickoff = function (teamWithBall) {
  for (var i = 0; i < DD.players.length; i++) {
    var p = DD.players[i];
    p.x = DD.pitchX(p.homeFx); p.y = DD.pitchY(p.homeFy); p.vx = 0; p.vy = 0; p.celebrate = 0;
  }
  DD.ball = DD.newBall();
  var taker = DD.players[teamWithBall * 6 + 3];
  taker.x = DD.W / 2 - DD.TEAMS[teamWithBall].dir * 24; taker.y = DD.H / 2;
  DD.ball.owner = taker; DD.ball.x = DD.W / 2; DD.ball.y = DD.H / 2;
  if (teamWithBall === 0 && !DD.demo) DD.controlled = taker;
};
DD.movePlayer = function (p, tx, ty, speed, dt) {
  var dx = tx - p.x, dy = ty - p.y, d = Math.sqrt(dx * dx + dy * dy);
  if (d < 4) { p.vx *= 0.8; p.vy *= 0.8; return; }
  var sp = Math.min(speed, d / Math.max(dt, 0.001));
  p.vx = dx / d * sp; p.vy = dy / d * sp;
  p.x += p.vx * dt; p.y += p.vy * dt;
  p.face = Math.atan2(dy, dx); p.runPhase += dt * sp * 0.055;
  p.x = DD.clamp(p.x, DD.PITCH.x + 14, DD.PITCH.x + DD.PITCH.w - 14);
  p.y = DD.clamp(p.y, DD.PITCH.y + 14, DD.PITCH.y + DD.PITCH.h - 14);
};
DD.updateHuman = function (dt) {
  var p = DD.controlled; if (!p || DD.demo) return;
  var mv = DD.moveVector();
  var sprinting = mv.sprint && mv.active && p.stamina > 0.03;
  var speed = (DD.ball.owner === p ? 205 : 232) * (sprinting ? 1.42 : 1) * (0.72 + 0.28 * p.stamina);
  if (mv.active) DD.movePlayer(p, p.x + mv.x * 90, p.y + mv.y * 90, speed, dt);
  else { p.vx *= 0.75; p.vy *= 0.75; }
  p.face = Math.atan2(DD.input.mouseY - p.y, DD.input.mouseX - p.x);
  p.stamina = DD.clamp(p.stamina + (sprinting ? -dt * 0.30 : dt * 0.10), 0, 1);
  DD.tryTackle(p, dt);
};
DD.tryTackle = function (p, dt) {
  var o = DD.ball.owner;
  if (!o || o.team === p.team) return;
  if (DD.dist(p.x, p.y, o.x, o.y) < 27 && Math.random() < dt * 2.6) {
    DD.gainPossession(p); DD.spawnParticles(o.x, o.y, '#ffe9a8', 8, 90);
  }
};
DD.switchControlled = function () {
  if (DD.demo) return;
  var best = null, bd = 1e9;
  for (var i = 0; i < DD.players.length; i++) {
    var p = DD.players[i];
    if (p.team !== 0 || p.role === 'GK') continue;
    var d = DD.dist(p.x, p.y, DD.ball.x, DD.ball.y);
    if (d < bd) { bd = d; best = p; }
  }
  if (best) DD.controlled = best;
};
DD.callPress = function () { DD.pressCall = 2.2; };
DD.bestPassTarget = function (p, aimX, aimY) {
  var best = null, bs = -1e9, aimA = Math.atan2(aimY - p.y, aimX - p.x);
  for (var i = 0; i < DD.players.length; i++) {
    var t = DD.players[i];
    if (t.team !== p.team || t === p) continue;
    var d = DD.dist(p.x, p.y, t.x, t.y);
    var a = Math.atan2(t.y - p.y, t.x - p.x);
    var diff = Math.abs(Math.atan2(Math.sin(a - aimA), Math.cos(a - aimA)));
    var score = -diff * 420 - Math.abs(d - 230) * 0.35 + (t.x - p.x) * DD.TEAMS[p.team].dir * 0.25;
    if (score > bs) { bs = score; best = t; }
  }
  return best;
};
DD.doPass = function (p, target, power) {
  if (!target || DD.ball.owner !== p) return;
  var d = DD.dist(p.x, p.y, target.x, target.y);
  var lead = 0.32;
  DD.ball.passFrom = p; DD.ball.passTo = target; DD.ball.shotBy = -1;
  DD.kickBall(p, target.x + target.vx * lead, target.y + target.vy * lead,
    DD.clamp(240 + d * 1.15, 300, 640) * (0.75 + power * 0.55), 0);
  DD.state.stats[p.team].passes++;
  DD.passFx = { x1: p.x, y1: p.y, x2: target.x, y2: target.y, t: 0.55, target: target };
};
DD.doShoot = function (p, aimX, aimY, power) {
  if (DD.ball.owner !== p) return;
  var roar = p.team === 0 && DD.state.roar >= 100;
  DD.ball.shotBy = p.team; DD.ball.roar = roar; DD.ball.passFrom = null; DD.ball.passTo = null;
  DD.kickBall(p, aimX, aimY, (520 + power * 380) * (roar ? 1.28 : 1), 90 + power * 190);
  DD.state.stats[p.team].shots++;
  if (roar) { DD.state.roar = 0; DD.roarFx = 0.9; }
  DD.crowdExcite(0.35);
};
DD.humanPass = function (charge) {
  var p = DD.controlled;
  if (DD.state.phase === 'play' && DD.ball.owner === p)
    DD.doPass(p, DD.bestPassTarget(p, DD.input.mouseX, DD.input.mouseY), charge);
};
DD.humanShoot = function (charge) {
  var p = DD.controlled;
  if (DD.state.phase === 'play' && DD.ball.owner === p)
    DD.doShoot(p, DD.input.mouseX, DD.input.mouseY, charge);
};
