// HUD: stadium scoreboard, clock, Roar Meter, minimap, banners, full time.
DD.roundRect = function (ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
};
DD.drawHud = function (ctx) {
  var s = DD.state;
  // Scoreboard pill, top centre.
  ctx.fillStyle = 'rgba(16,12,34,0.88)';
  DD.roundRect(ctx, DD.W / 2 - 215, 12, 430, 58, 16); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = DD.TEAMS[0].kit; ctx.font = 'bold 27px Arial';
  ctx.fillText(DD.TEAMS[0].code, DD.W / 2 - 142, 42);
  ctx.fillStyle = DD.TEAMS[1].kit;
  ctx.fillText(DD.TEAMS[1].code, DD.W / 2 + 142, 42);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 36px Arial';
  ctx.fillText(s.score[0] + ' – ' + s.score[1], DD.W / 2, 42);
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 24px Arial';
  ctx.fillText(DD.clockMinute() + "'", DD.W / 2 + 82, 42);
  DD.drawRoarMeter(ctx);
  DD.drawMinimap(ctx);
  ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.font = '14px Arial'; ctx.textAlign = 'left';
  ctx.fillText('WASD move · Shift sprint · Click pass · Right-click shoot · Q switch · E press', 26, 700);
  var charge = Math.max(DD.input.passCharge, DD.input.shotCharge);
  if (charge > 0 && DD.ball.owner === DD.controlled) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(DD.controlled.x - 30, DD.controlled.y - 58, 60, 8);
    ctx.fillStyle = DD.input.shotCharge > 0 ? '#ff5714' : '#ffe66d';
    ctx.fillRect(DD.controlled.x - 30, DD.controlled.y - 58, 60 * charge, 8);
  }
  if (s.phase === 'goal') DD.drawGoalBanner(ctx);
  if (s.phase === 'fulltime') DD.drawFullTime(ctx);
};
DD.drawRoarMeter = function (ctx) {
  var s = DD.state, x = DD.W / 2 - 180, y = 652, w = 360;
  ctx.fillStyle = 'rgba(16,12,34,0.85)';
  DD.roundRect(ctx, x - 14, y - 24, w + 28, 52, 14); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 15px Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  var roaring = DD.roarFx > 0;
  ctx.fillText(roaring ? 'ROAR SHOT!' : s.roar >= 100 ? 'ROAR SHOT READY!' :
    'ROAR METER  ·  pass chain x' + s.chain, x, y - 10);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x, y + 2, w, 13);
  var g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#ffb703'); g.addColorStop(1, '#ff5714');
  ctx.fillStyle = g; ctx.fillRect(x, y + 2, w * (roaring ? 1 : s.roar / 100), 13);
};
DD.drawMinimap = function (ctx) {
  var x = 1072, y = 612, w = 182, h = 92, P = DD.PITCH;
  ctx.fillStyle = 'rgba(14,60,34,0.88)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h);
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  for (var i = 0; i < DD.players.length; i++) {
    var p = DD.players[i];
    ctx.fillStyle = DD.TEAMS[p.team].kit;
    ctx.beginPath();
    ctx.arc(x + (p.x - P.x) / P.w * w, y + (p.y - P.y) / P.h * h, 3.4, 0, 6.29); ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + (DD.ball.x - P.x) / P.w * w, y + (DD.ball.y - P.y) / P.h * h, 3, 0, 6.29); ctx.fill();
};
DD.drawGoalBanner = function (ctx) {
  var s = DD.state, scale = 1 + Math.sin(Math.min(1, (2.6 - s.bannerT) * 3) * Math.PI) * 0.10;
  ctx.fillStyle = 'rgba(20,8,40,0.45)'; ctx.fillRect(0, 238, DD.W, 190);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save(); ctx.translate(DD.W / 2, 312); ctx.scale(scale, scale);
  ctx.font = 'bold 104px Arial';
  ctx.lineWidth = 12; ctx.strokeStyle = '#7a1e12'; ctx.strokeText(s.banner, 0, 0);
  ctx.fillStyle = '#ffd166'; ctx.fillText(s.banner, 0, 0);
  ctx.restore();
  ctx.font = 'bold 30px Arial'; ctx.fillStyle = '#ffffff';
  ctx.fillText(s.bannerSub, DD.W / 2, 392);
};
DD.drawFullTime = function (ctx) {
  var s = DD.state;
  ctx.fillStyle = 'rgba(14,10,32,0.72)'; ctx.fillRect(0, 0, DD.W, DD.H);
  ctx.fillStyle = 'rgba(24,18,52,0.96)';
  DD.roundRect(ctx, DD.W / 2 - 330, 128, 660, 464, 26); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 64px Arial';
  ctx.fillText('FULL TIME', DD.W / 2, 196);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 54px Arial';
  ctx.fillText(DD.TEAMS[0].code + '  ' + s.score[0] + ' – ' + s.score[1] + '  ' + DD.TEAMS[1].code, DD.W / 2, 272);
  ctx.font = '24px Arial'; ctx.fillStyle = 'rgba(255,255,255,0.92)';
  var rows = [
    ['Possession', DD.possessionPct(0) + '%', DD.possessionPct(1) + '%'],
    ['Shots', s.stats[0].shots, s.stats[1].shots],
    ['Passes', s.stats[0].passes, s.stats[1].passes]
  ];
  for (var i = 0; i < rows.length; i++) {
    var y = 356 + i * 58;
    ctx.textAlign = 'right'; ctx.fillText(String(rows[i][1]), DD.W / 2 - 150, y);
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffd166'; ctx.fillText(rows[i][0], DD.W / 2, y);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.textAlign = 'left'; ctx.fillText(String(rows[i][2]), DD.W / 2 + 150, y);
  }
  ctx.textAlign = 'center'; ctx.font = 'bold 22px Arial'; ctx.fillStyle = '#ffffff';
  var winner = s.score[0] === s.score[1] ? 'Honours even under the floodlights' :
    DD.TEAMS[s.score[0] > s.score[1] ? 0 : 1].name + ' take the derby!';
  ctx.fillText(winner, DD.W / 2, 548);
};
