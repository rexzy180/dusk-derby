// Team AI: formation shift, pressing, and pass / shoot / dribble decisions.
DD.updateAI = function (dt) {
  var owner = DD.ball.owner;
  for (var i = 0; i < DD.players.length; i++) {
    var p = DD.players[i];
    if (!DD.demo && p === DD.controlled) continue;
    if (p.dive > 0) p.dive -= dt;
    p.stamina = DD.clamp(p.stamina + dt * 0.06, 0, 1);
    if (owner === p) DD.aiWithBall(p, dt);
    else DD.aiOffBall(p, dt);
    DD.tryTackle(p, dt);
  }
};
DD.formationSpot = function (p) {
  var shift = (DD.ball.x - DD.W / 2) / DD.PITCH.w * 0.34;
  var fx = DD.clamp(p.homeFx + shift, 0.03, 0.97);
  var fy = DD.clamp(p.homeFy + (DD.ball.y / DD.H - 0.5) * 0.22, 0.06, 0.94);
  return { x: DD.pitchX(fx), y: DD.pitchY(fy) };
};
DD.aiOffBall = function (p, dt) {
  var owner = DD.ball.owner, spot = DD.formationSpot(p);
  if (p.role === 'GK') {
    var gx = DD.ownGoalX(p.team) + DD.TEAMS[p.team].dir * 34;
    var gy = DD.clamp(DD.ball.y, DD.H / 2 - DD.GOAL_H / 2 + 16, DD.H / 2 + DD.GOAL_H / 2 - 16);
    DD.movePlayer(p, gx, DD.lerp(DD.H / 2, gy, 0.82), 265, dt);
    p.face = Math.atan2(DD.ball.y - p.y, DD.ball.x - p.x);
    return;
  }
  var defending = owner && owner.team !== p.team;
  var pressers = DD.nearestOutfield(p.team, DD.ball.x, DD.ball.y, (p.team === 0 && DD.pressCall > 0) ? 2 : 2);
  if (defending && pressers.indexOf(p) >= 0) {
    var urgency = pressers[0] === p ? 252 : 228;
    DD.movePlayer(p, owner.x, owner.y, urgency * (0.8 + 0.2 * p.stamina), dt);
    p.stamina = DD.clamp(p.stamina - dt * 0.10, 0.15, 1);
    return;
  }
  if (!owner && DD.nearestOutfield(p.team, DD.ball.x, DD.ball.y, 1)[0] === p) {
    DD.movePlayer(p, DD.ball.x, DD.ball.y, 248, dt); return;
  }
  if (owner && owner.team === p.team) { // offer a passing lane ahead of the ball
    spot.x += DD.TEAMS[p.team].dir * 46;
    spot.y += (p.homeFy < 0.5 ? -26 : 26);
  }
  DD.movePlayer(p, spot.x, spot.y, 196, dt);
};
DD.nearestOutfield = function (team, x, y, n) {
  return DD.players.filter(function (p) { return p.team === team && p.role !== 'GK'; })
    .sort(function (a, b) { return DD.dist(a.x, a.y, x, y) - DD.dist(b.x, b.y, x, y); }).slice(0, n);
};
DD.aiWithBall = function (p, dt) {
  var dir = DD.TEAMS[p.team].dir, goalX = DD.goalX(p.team);
  var distGoal = Math.abs(goalX - p.x);
  var pressure = 1e9;
  for (var i = 0; i < DD.players.length; i++) {
    var o = DD.players[i];
    if (o.team !== p.team) pressure = Math.min(pressure, DD.dist(p.x, p.y, o.x, o.y));
  }
  p.decide -= dt;
  if (p.decide <= 0) {
    p.decide = DD.rand(0.35, 0.8);
    var angleOk = Math.abs(p.y - DD.H / 2) < 235;
    if (distGoal < 330 && angleOk && Math.random() < 0.78) {
      var aimY = DD.H / 2 + DD.rand(-DD.GOAL_H / 2 + 14, DD.GOAL_H / 2 - 14);
      DD.doShoot(p, goalX + dir * 24, aimY, DD.rand(0.45, 0.95)); return;
    }
    if (pressure < 118 || Math.random() < 0.30) {
      var target = DD.bestPassTarget(p, goalX, DD.H / 2 + DD.rand(-190, 190));
      if (target) { DD.doPass(p, target, DD.rand(0.3, 0.8)); return; }
    }
  }
  var weave = Math.sin(DD.state.time * 2.1 + p.num) * 64;
  DD.movePlayer(p, goalX, DD.clamp(DD.H / 2 + weave * 0.4 + (p.y - DD.H / 2) * 0.55, 150, 570),
    (pressure < 90 ? 238 : 212) * (0.8 + 0.2 * p.stamina), dt);
};
