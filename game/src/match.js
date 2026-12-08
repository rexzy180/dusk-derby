// Match flow: clock, score, Roar Meter pass chains, goals and full time.
DD.state = null; DD.demo = false; DD.passFx = null; DD.roarFx = 0;
DD.newMatch = function () {
  DD.state = { phase: 'play', time: 0, score: [0, 0], roar: 0, chain: 0,
    banner: '', bannerSub: '', bannerT: 0, shake: 0, lastScorer: -1,
    stats: [{ passes: 0, shots: 0, poss: 0 }, { passes: 0, shots: 0, poss: 0 }] };
  DD.makePlayers();
  DD.resetKickoff(0);
};
DD.clockMinute = function () { return Math.min(90, Math.floor(DD.state.time / DD.MATCH_SECONDS * 90)); };
DD.updateMatch = function (dt) {
  var s = DD.state;
  if (DD.pressCall > 0) DD.pressCall -= dt;
  if (DD.passFx) { DD.passFx.t -= dt; if (DD.passFx.t <= 0) DD.passFx = null; }
  if (DD.roarFx > 0) DD.roarFx -= dt;
  if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 26);
  if (s.phase === 'goal') {
    s.bannerT -= dt;
    for (var i = 0; i < DD.players.length; i++) {
      var p = DD.players[i];
      if (p.team === s.lastScorer) { p.celebrate += dt * 9; p.y += Math.sin(p.celebrate) * 34 * dt; }
    }
    if (s.bannerT <= 0) { s.phase = 'play'; DD.resetKickoff(1 - s.lastScorer); }
    return;
  }
  if (s.phase !== 'play') return;
  s.time += dt;
  if (DD.ball.owner) s.stats[DD.ball.owner.team].poss += dt;
  if (s.time >= DD.MATCH_SECONDS) { s.phase = 'fulltime'; DD.crowdExcite(1); }
};
DD.completePass = function (team) {
  var s = DD.state;
  if (team !== 0) { s.chain = 0; return; }
  s.chain++;
  if (s.chain >= 3) s.roar = Math.min(100, s.roar + 34);
  else s.roar = Math.min(100, s.roar + 7);
  if (s.roar >= 100) DD.crowdExcite(0.7);
};
DD.breakChain = function () { DD.state.chain = 0; };
DD.scoreGoal = function (team) {
  var s = DD.state;
  if (s.phase !== 'play') return;
  s.score[team]++; s.lastScorer = team; s.phase = 'goal'; s.bannerT = 2.6; s.shake = 9;
  s.banner = 'GOAL!';
  s.bannerSub = DD.TEAMS[team].name + ' score  ·  ' + DD.TEAMS[0].code + ' ' + s.score[0] +
    ' – ' + s.score[1] + ' ' + DD.TEAMS[1].code;
  DD.ball.owner = null; DD.ball.vx *= 0.18; DD.ball.vy *= 0.18; DD.ball.roar = false;
  DD.ball.x = DD.clamp(DD.ball.x, DD.PITCH.x - 20, DD.PITCH.x + DD.PITCH.w + 20);
  DD.spawnParticles(DD.ball.x, DD.ball.y, team === 0 ? '#19e3cf' : '#ff8a70', 70, 260);
  DD.spawnParticles(DD.W / 2, 70, '#ffd166', 46, 190);
  DD.crowdExcite(1);
};
DD.possessionPct = function (team) {
  var a = DD.state.stats[0].poss, b = DD.state.stats[1].poss, t = a + b;
  return t < 0.1 ? 50 : Math.round(DD.state.stats[team].poss / t * 100);
};
