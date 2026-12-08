// Pitch rendering: mow stripes, markings, goals, players and the ball.
DD.drawPitch = function (ctx) {
  var P = DD.PITCH;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 26;
  ctx.fillStyle = '#1d7a43'; ctx.fillRect(P.x - 16, P.y - 16, P.w + 32, P.h + 32);
  ctx.restore();
  for (var i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 ? '#239653' : '#1e8a4c';
    ctx.fillRect(P.x + i * P.w / 14, P.y, P.w / 14 + 1, P.h);
  }
  var glow = ctx.createRadialGradient(DD.W / 2, DD.H / 2, 120, DD.W / 2, DD.H / 2, 720);
  glow.addColorStop(0, 'rgba(255,214,150,0.16)'); glow.addColorStop(1, 'rgba(20,10,50,0.20)');
  ctx.fillStyle = glow; ctx.fillRect(P.x, P.y, P.w, P.h);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 3;
  ctx.strokeRect(P.x, P.y, P.w, P.h);
  ctx.beginPath(); ctx.moveTo(DD.W / 2, P.y); ctx.lineTo(DD.W / 2, P.y + P.h); ctx.stroke();
  ctx.beginPath(); ctx.arc(DD.W / 2, DD.H / 2, 82, 0, 6.29); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(DD.W / 2, DD.H / 2, 5, 0, 6.29); ctx.fill();
  DD.drawBox(ctx, P.x, 1); DD.drawBox(ctx, P.x + P.w, -1);
  var corners = [[P.x, P.y], [P.x + P.w, P.y], [P.x, P.y + P.h], [P.x + P.w, P.y + P.h]];
  for (var c = 0; c < 4; c++) { ctx.beginPath(); ctx.arc(corners[c][0], corners[c][1], 16, 0, 6.29); ctx.stroke(); }
  DD.drawGoal(ctx, P.x, -1); DD.drawGoal(ctx, P.x + P.w, 1);
};
DD.drawBox = function (ctx, edgeX, dir) {
  var P = DD.PITCH, midY = P.y + P.h / 2;
  ctx.strokeRect(dir > 0 ? edgeX : edgeX - 150, midY - 150, 150, 300);
  ctx.strokeRect(dir > 0 ? edgeX : edgeX - 62, midY - 78, 62, 156);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(edgeX + dir * 104, midY, 4, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(edgeX + dir * 150, midY, 62, dir > 0 ? -0.93 : 2.21, dir > 0 ? 0.93 : 4.07); ctx.stroke();
};
DD.drawGoal = function (ctx, edgeX, dir) {
  var midY = DD.H / 2, gx = dir > 0 ? edgeX : edgeX - DD.GOAL_DEPTH;
  ctx.fillStyle = 'rgba(240,248,255,0.30)';
  ctx.fillRect(gx, midY - DD.GOAL_H / 2, DD.GOAL_DEPTH, DD.GOAL_H);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1;
  for (var i = 0; i <= 4; i++) {
    ctx.beginPath(); ctx.moveTo(gx + i * DD.GOAL_DEPTH / 4, midY - DD.GOAL_H / 2);
    ctx.lineTo(gx + i * DD.GOAL_DEPTH / 4, midY + DD.GOAL_H / 2); ctx.stroke();
  }
  for (var j = 0; j <= 8; j++) {
    ctx.beginPath(); ctx.moveTo(gx, midY - DD.GOAL_H / 2 + j * DD.GOAL_H / 8);
    ctx.lineTo(gx + DD.GOAL_DEPTH, midY - DD.GOAL_H / 2 + j * DD.GOAL_H / 8); ctx.stroke();
  }
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
  ctx.strokeRect(gx, midY - DD.GOAL_H / 2, DD.GOAL_DEPTH, DD.GOAL_H);
};
DD.drawPlayers = function (ctx) {
  var sorted = DD.players.slice().sort(function (a, b) { return a.y - b.y; });
  for (var i = 0; i < sorted.length; i++) DD.drawPlayer(ctx, sorted[i]);
};
DD.drawPlayer = function (ctx, p) {
  var t = DD.TEAMS[p.team], bob = Math.sin(p.runPhase) * 1.6;
  var diveX = p.dive > 0 ? DD.TEAMS[p.team].dir * 12 : 0;
  var diveY = p.dive > 0 ? p.diveDir * 22 : 0;
  var x = p.x + diveX, y = p.y + bob + diveY;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 15, 15, 6, 0, 0, 6.29); ctx.fill();
  if (!DD.demo && p === DD.controlled) {
    ctx.strokeStyle = '#ffe66d'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 15, 22, 9, 0, 0, 6.29); ctx.stroke();
  }
  if (DD.ball.owner === p) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x - 7, y - 45); ctx.lineTo(x + 7, y - 45); ctx.closePath(); ctx.fill();
  }
  // Kit body with trim sash, head toward facing.
  ctx.fillStyle = p.role === 'GK' ? '#ffd166' : t.kit;
  ctx.strokeStyle = t.dark; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, 15, 0, 6.29); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = t.trim; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y, 10.5, p.face + 2.4, p.face + 3.9); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(x + Math.cos(p.face) * 7, y + Math.sin(p.face) * 7 - 3, 6.4, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#2d1a12';
  ctx.beginPath(); ctx.arc(x + Math.cos(p.face) * 5, y + Math.sin(p.face) * 5 - 6, 5.2, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(p.num), x, y + 7);
  // Stamina bar under every player.
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(p.x - 15, p.y + 22, 30, 4.5);
  ctx.fillStyle = p.stamina > 0.35 ? '#7CFC9A' : '#ffb703';
  ctx.fillRect(p.x - 15, p.y + 22, 30 * p.stamina, 4.5);
};
DD.drawBall = function (ctx) {
  var b = DD.ball;
  for (var i = 0; i < b.trail.length; i++) {
    var tr = b.trail[i], a = i / b.trail.length;
    ctx.fillStyle = tr.roar ? 'rgba(255,110,20,' + (a * 0.75) + ')' : 'rgba(255,255,255,' + (a * 0.30) + ')';
    ctx.beginPath(); ctx.arc(tr.x, tr.y, 3 + a * (tr.roar ? 9 : 5), 0, 6.29); ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.40)';
  ctx.beginPath(); ctx.ellipse(b.x + b.z * 0.35, b.y + 9, 10 - Math.min(4, b.z * 0.03), 4.5, 0, 0, 6.29); ctx.fill();
  var by = b.y - b.z * 0.55, r = 10 + Math.min(5, b.z * 0.045);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#22223b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(b.x, by, r, 0, 6.29); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#22223b';
  ctx.beginPath(); ctx.arc(b.x, by, r * 0.36, 0, 6.29); ctx.fill();
  for (var k = 0; k < 5; k++) {
    var a2 = k / 5 * 6.28 + b.x * 0.02;
    ctx.beginPath(); ctx.arc(b.x + Math.cos(a2) * r * 0.72, by + Math.sin(a2) * r * 0.72, r * 0.20, 0, 6.29); ctx.fill();
  }
};
