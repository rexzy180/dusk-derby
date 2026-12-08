// Dusk Derby entry point: 6v6 soccer with a Roar Meter; game loop, demo autoplay and screenshot scenes.
DD.boot = function () {
  var canvas = document.getElementById('game');
  canvas.width = DD.W; canvas.height = DD.H;
  var ctx = canvas.getContext('2d');
  DD.initInput(canvas);
  DD.buildCrowd();
  DD.newMatch();
  var params = new URLSearchParams(window.location.search);
  DD.demo = params.get('demo') === '1';
  var scene = params.get('scene');
  if (scene) { DD.demo = true; DD.setupScene(scene); }
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.033, (now - last) / 1000); last = now;
    DD.step(dt);
    DD.render(ctx, now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
};
DD.step = function (dt) {
  if (DD.frozen) return;
  DD.updateInput(dt);
  if (DD.state.phase === 'play') {
    DD.updateHuman(dt);
    DD.updateAI(dt);
    DD.updateBall(dt);
  }
  DD.updateMatch(dt);
  DD.updateFx(dt);
};
DD.render = function (ctx, time) {
  ctx.save();
  if (DD.state.shake > 0) ctx.translate(DD.rand(-DD.state.shake, DD.state.shake), DD.rand(-DD.state.shake, DD.state.shake));
  DD.drawStadiumBackdrop(ctx);
  DD.drawCrowd(ctx, time);
  DD.drawPitch(ctx);
  DD.drawPassFx(ctx);
  DD.drawPlayers(ctx);
  DD.drawBall(ctx);
  DD.drawFx(ctx);
  ctx.restore();
  DD.drawHud(ctx);
};
// Real gameplay moments staged through the game's own mechanics, for screenshots.
DD.setupScene = function (scene) {
  var s = DD.state;
  function place(team, idx, x, y) { var p = DD.players[team * 6 + idx]; p.x = x; p.y = y; return p; }
  if (scene === 'goal') {
    s.score = [1, 1]; s.time = 134; s.roar = 64; s.chain = 4;
    s.stats = [{ passes: 41, shots: 7, poss: 74 }, { passes: 33, shots: 5, poss: 60 }];
    var scorer = place(0, 5, 1035, 405); scorer.face = 0.2;
    place(0, 4, 955, 300); place(0, 3, 880, 470); place(0, 1, 560, 250); place(0, 2, 560, 500);
    place(1, 0, 1115, 330); place(1, 1, 1010, 270); place(1, 2, 990, 505);
    place(1, 3, 760, 360); place(1, 4, 690, 205); place(1, 5, 640, 520);
    DD.ball.owner = scorer; DD.ball.x = 1062; DD.ball.y = 398;
    DD.doShoot(scorer, DD.PITCH.x + DD.PITCH.w + 18, 392, 0.85);
  } else if (scene === 'pass') {
    s.score = [1, 0]; s.time = 76; s.roar = 82; s.chain = 4;
    s.stats = [{ passes: 28, shots: 4, poss: 44 }, { passes: 21, shots: 3, poss: 32 }];
    var passer = place(0, 3, 520, 430); passer.stamina = 0.62;
    var receiver = place(0, 4, 800, 262); receiver.stamina = 0.88;
    place(0, 5, 905, 505); place(0, 1, 350, 235); place(0, 2, 345, 540); place(0, 0, 150, 360);
    place(1, 3, 598, 338); place(1, 4, 668, 498); place(1, 1, 940, 300);
    place(1, 2, 950, 500); place(1, 5, 700, 590); place(1, 0, 1132, 360);
    DD.players[9].stamina = 0.48; DD.players[10].stamina = 0.55;
    DD.ball.owner = passer; DD.ball.x = 545; DD.ball.y = 422;
    DD.doPass(passer, receiver, 0.55);
  } else if (scene === 'roar') {
    s.score = [2, 1]; s.time = 152; s.roar = 100; s.chain = 6;
    s.stats = [{ passes: 52, shots: 9, poss: 86 }, { passes: 40, shots: 6, poss: 66 }];
    var shooter = place(0, 5, 845, 452); shooter.face = -0.25;
    place(0, 4, 760, 275); place(0, 3, 640, 480); place(0, 1, 430, 250); place(0, 2, 430, 510); place(0, 0, 150, 360);
    var gk = place(1, 0, 1128, 318); gk.dive = 0.55; gk.diveDir = -1;
    place(1, 1, 1015, 270); place(1, 2, 1005, 515); place(1, 3, 720, 350);
    place(1, 4, 620, 200); place(1, 5, 560, 560);
    DD.ball.owner = shooter; DD.ball.x = 872; DD.ball.y = 442;
    DD.doShoot(shooter, DD.PITCH.x + DD.PITCH.w + 18, 322, 0.95);
  } else if (scene === 'fulltime') {
    s.score = [3, 2]; s.time = DD.MATCH_SECONDS; s.phase = 'fulltime'; s.roar = 38;
    s.stats = [{ passes: 68, shots: 12, poss: 102 }, { passes: 54, shots: 9, poss: 78 }];
    DD.crowdExcite(1);
  }
  // Advance the real simulation to the moment, then hold it for the camera.
  var steps = { goal: 34, pass: 17, roar: 11, fulltime: 2 }[scene] || 0;
  for (var i = 0; i < steps; i++) DD.step(1 / 60);
  DD.frozen = true;
};
window.addEventListener('load', DD.boot);
