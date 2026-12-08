// Particles and transient effects: goal confetti, save spray, roar fire.
DD.particles = [];
DD.spawnParticles = function (x, y, colour, count, speed) {
  for (var i = 0; i < count; i++) {
    var a = DD.rand(0, 6.28), sp = DD.rand(speed * 0.25, speed);
    DD.particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      life: DD.rand(0.5, 1.4), t: 0, c: colour, s: DD.rand(2, 5) });
  }
};
DD.updateFx = function (dt) {
  for (var i = DD.particles.length - 1; i >= 0; i--) {
    var p = DD.particles[i]; p.t += dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.vx *= 0.985;
    if (p.t > p.life) DD.particles.splice(i, 1);
  }
  var b = DD.ball;
  if (b && b.roar && !b.owner) {
    DD.particles.push({ x: b.x + DD.rand(-6, 6), y: b.y - b.z * 0.55 + DD.rand(-6, 6),
      vx: -b.vx * 0.12, vy: DD.rand(-30, 10), life: 0.42, t: 0,
      c: Math.random() < 0.5 ? '#ff9f1c' : '#ff5714', s: DD.rand(4, 8) });
  }
};
DD.drawFx = function (ctx) {
  for (var i = 0; i < DD.particles.length; i++) {
    var p = DD.particles[i];
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.c;
    ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s * 0.62);
  }
  ctx.globalAlpha = 1;
};
DD.drawPassFx = function (ctx) {
  if (!DD.passFx) return;
  var f = DD.passFx;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 7]);
  ctx.beginPath(); ctx.moveTo(f.x1, f.y1); ctx.lineTo(f.x2, f.y2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#ffe66d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(f.target.x, f.target.y, 25 + Math.sin(DD.state.time * 10) * 3, 0, 6.29); ctx.stroke();
};
