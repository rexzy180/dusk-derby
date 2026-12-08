// Dusk stadium crowd: dotted stands that bounce, wave and flash on goals.
DD.crowdDots = []; DD.crowdEnergy = 0.18;
DD.buildCrowd = function () {
  DD.crowdDots = [];
  var palette = ['#ffd9a0', '#f4a261', '#e76f51', '#a8dadc', '#f1fa8c', '#e9c46a', '#ffffff', '#90e0c8'];
  function stand(x, y, w, h, rows) {
    for (var r = 0; r < rows; r++) {
      var n = Math.floor(w / 13);
      for (var i = 0; i < n; i++) {
        DD.crowdDots.push({ x: x + i * 13 + DD.rand(-3, 3), y: y + r * (h / rows) + DD.rand(-2, 2),
          c: palette[Math.floor(Math.random() * palette.length)], ph: DD.rand(0, 6.28), s: DD.rand(2.4, 3.8) });
      }
    }
  }
  stand(70, 14, 1140, 58, 5);          // top stand
  stand(70, 648, 1140, 58, 5);         // bottom stand
  stand(8, 110, 72, 500, 34);          // left stand
  stand(1200, 110, 72, 500, 34);       // right stand
};
DD.crowdExcite = function (amount) { DD.crowdEnergy = Math.min(1.4, DD.crowdEnergy + amount); };
DD.drawCrowd = function (ctx, time) {
  DD.crowdEnergy = Math.max(0.16, DD.crowdEnergy - 0.0035);
  var bounce = 1.2 + DD.crowdEnergy * 4.6;
  for (var i = 0; i < DD.crowdDots.length; i++) {
    var d = DD.crowdDots[i];
    var flash = DD.crowdEnergy > 0.75 && Math.sin(time * 17 + d.ph * 7) > 0.93;
    ctx.fillStyle = flash ? '#ffffff' : d.c;
    ctx.beginPath();
    ctx.arc(d.x, d.y + Math.abs(Math.sin(time * (2.4 + DD.crowdEnergy * 3) + d.ph)) * -bounce, flash ? 3.4 : d.s, 0, 6.29);
    ctx.fill();
  }
};
DD.drawStadiumBackdrop = function (ctx) {
  var g = ctx.createLinearGradient(0, 0, 0, DD.H);
  g.addColorStop(0, '#2b1b4d'); g.addColorStop(0.16, '#7a2e5e');
  g.addColorStop(0.30, '#c94f4f'); g.addColorStop(0.42, '#3d2b57');
  g.addColorStop(0.62, '#241a3d'); g.addColorStop(1, '#191127');
  ctx.fillStyle = g; ctx.fillRect(0, 0, DD.W, DD.H);
  // Floodlight glow in the four corners.
  var corners = [[64, 64], [1216, 64], [64, 656], [1216, 656]];
  for (var i = 0; i < corners.length; i++) {
    var rg = ctx.createRadialGradient(corners[i][0], corners[i][1], 4, corners[i][0], corners[i][1], 190);
    rg.addColorStop(0, 'rgba(255,244,200,0.85)'); rg.addColorStop(1, 'rgba(255,244,200,0)');
    ctx.fillStyle = rg; ctx.fillRect(corners[i][0] - 190, corners[i][1] - 190, 380, 380);
    ctx.fillStyle = '#fff7d6';
    ctx.beginPath(); ctx.arc(corners[i][0], corners[i][1], 7, 0, 6.29); ctx.fill();
  }
};
