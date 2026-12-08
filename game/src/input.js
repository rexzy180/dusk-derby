// Keyboard and mouse input: WASD move, Shift sprint, mouse aim,
// hold left click to charge a pass, hold right click to charge a shot.
DD.input = { keys: {}, mouseX: 900, mouseY: 360, passCharge: -1, shotCharge: -1 };
DD.initInput = function (canvas) {
  window.addEventListener('keydown', function (e) {
    DD.input.keys[e.key.toLowerCase()] = true;
    if (e.key.toLowerCase() === 'q') DD.switchControlled();
    if (e.key.toLowerCase() === 'e') DD.callPress();
    if (e.key.toLowerCase() === 'p') DD.saveScreenshot(canvas);
    if (['arrowup', 'arrowdown', ' '].indexOf(e.key.toLowerCase()) >= 0) e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { DD.input.keys[e.key.toLowerCase()] = false; });
  canvas.addEventListener('mousemove', function (e) {
    var r = canvas.getBoundingClientRect();
    DD.input.mouseX = (e.clientX - r.left) * DD.W / r.width;
    DD.input.mouseY = (e.clientY - r.top) * DD.H / r.height;
  });
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  canvas.addEventListener('mousedown', function (e) {
    if (e.button === 0) DD.input.passCharge = 0;
    if (e.button === 2) DD.input.shotCharge = 0;
  });
  window.addEventListener('mouseup', function (e) {
    if (e.button === 0 && DD.input.passCharge >= 0) { DD.humanPass(DD.input.passCharge); DD.input.passCharge = -1; }
    if (e.button === 2 && DD.input.shotCharge >= 0) { DD.humanShoot(DD.input.shotCharge); DD.input.shotCharge = -1; }
  });
};
DD.updateInput = function (dt) {
  if (DD.input.passCharge >= 0) DD.input.passCharge = Math.min(1, DD.input.passCharge + dt * 1.8);
  if (DD.input.shotCharge >= 0) DD.input.shotCharge = Math.min(1, DD.input.shotCharge + dt * 1.5);
};
DD.moveVector = function () {
  var k = DD.input.keys, x = 0, y = 0;
  if (k['a'] || k['arrowleft']) x -= 1;
  if (k['d'] || k['arrowright']) x += 1;
  if (k['w'] || k['arrowup']) y -= 1;
  if (k['s'] || k['arrowdown']) y += 1;
  var m = Math.sqrt(x * x + y * y) || 1;
  return { x: x / m, y: y / m, active: x !== 0 || y !== 0, sprint: !!k['shift'] };
};
DD.saveScreenshot = function (canvas) {
  var a = document.createElement('a');
  a.download = 'dusk-derby.png';
  a.href = canvas.toDataURL('image/png');
  a.click();
};
