// Cuộn len: kéo, ném, nảy trên mặt bàn. Lăn tới gần thì mèo vồ, đánh ngẫu nhiên 1-5 lần rồi hất bay đi.
{
  const RADIUS = 28;
  const FLOOR = 766 - RADIUS;
  const RIGHT = 1400;
  const yarn = $('#yarn');
  const ballArt = $('#ball');
  const ball = { x: 950, y: FLOOR, vx: 0, vy: 0, spin: 0 };
  const rope = Array.from({ length: 18 }, (_, i) => {
    const x = ball.x - 18 - i * 7;
    return { x, y: FLOOR + RADIUS - 2, px: x, py: FLOOR + RADIUS - 2 };
  });
  let held = false;
  let dragged = 0;
  let grab = null;
  let running = false;
  let still = 0;
  let bats = 0; // số lần mèo còn đánh trước khi hất bóng bay đi
  const rollBats = () => 1 + Math.floor(Math.random() * 5);
  let nextBat = 0;

  function draw() {
    ballArt.setAttribute('transform', `translate(${ball.x} ${ball.y}) rotate(${ball.spin})`);
    let path = `M${ball.x} ${ball.y + RADIUS - 6}`;
    for (let i = 0; i < rope.length - 1; i++) {
      const a = rope[i];
      const b = rope[i + 1];
      path += `Q${a.x.toFixed(1)} ${a.y.toFixed(1)} ${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2).toFixed(1)}`;
    }
    $('#thread').setAttribute('d', path);
  }

  function moveBall() {
    ball.vy += 0.6;
    ball.x += ball.vx;
    ball.y += ball.vy;
    ball.vx *= 0.995;
    if (ball.y >= FLOOR) {
      ball.y = FLOOR;
      ball.vy = ball.vy > 2 ? -ball.vy * 0.6 : 0;
      ball.vx *= 0.97;
    }
    if (ball.y < 30) {
      ball.y = 30;
      ball.vy = Math.abs(ball.vy) * 0.5;
    }
    if (ball.x < sceneLeft + 40 || ball.x > RIGHT) {
      ball.x = Math.max(sceneLeft + 40, Math.min(RIGHT, ball.x));
      ball.vx *= ball.x === RIGHT ? -0.3 : -0.65; // vách bên mèo nảy nhẹ để bóng ở lại cho mèo vồ
    }
    ball.spin += (ball.vx / RADIUS) * 57.3;
  }

  function moveRope() {
    for (const p of rope) {
      const vx = (p.x - p.px) * 0.9;
      const vy = (p.y - p.py) * 0.96;
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y = Math.min(FLOOR + RADIUS - 2, p.y + vy + 0.6);
    }
    for (let pass = 0; pass < 6; pass++) {
      let previous = { x: ball.x, y: ball.y + RADIUS - 6 };
      rope.forEach((p, i) => {
        const dx = p.x - previous.x;
        const dy = p.y - previous.y;
        const length = Math.hypot(dx, dy) || 1;
        const excess = Math.max(0, length - 9) / length;
        const share = i === 0 ? 1 : 0.5;
        p.x -= dx * excess * share;
        p.y -= dy * excess * share;
        if (i > 0) {
          previous.x += dx * excess * 0.5;
          previous.y += dy * excess * 0.5;
        }
        previous = p;
      });
    }
  }

  function pounce() {
    cat.classList.remove('pounce');
    cat.getBoundingClientRect();
    cat.classList.add('pounce');
  }

  function play(now) {
    const close = ball.x > 1090 && ball.y > 540;
    if (!close || now < nextBat) return;
    if (held) {
      nextBat = now + 900;
      return pounce();
    }
    if (bats === 0) return;
    nextBat = now + 750;
    bats--;
    pounce();
    setTimeout(() => {
      if (held) return;
      // Còn lượt thì tung hứng tại chỗ, lần cuối hất trả ra giữa bàn
      ball.vx = bats > 0 ? (1130 - ball.x) / 40 : -(8 + Math.random() * 4);
      ball.vy = -(9 + Math.random() * 4);
      if (bats === 0) {
        setTimeout(() => {
          beHappy(CAT_HEAD.x, CAT_HEAD.y - 60);
          say(L('Khoai thắng kiện rồi!', 'Khoai wins the case!'));
        }, 500);
      }
    }, 190);
  }

  let last = 0;
  let owed = 0;
  function frame(now) {
    owed = Math.min(owed + now - last, 60);
    last = now;
    while (owed >= 1000 / 60) {
      if (!held) moveBall();
      moveRope();
      owed -= 1000 / 60;
    }
    play(now);
    draw();
    distraction = ball;
    wake();
    watch(ball);

    const moving = held || Math.abs(ball.vx) > 0.15 || Math.abs(ball.vy) > 0.7 || ball.y < FLOOR - 1;
    still = moving ? 0 : still + 1;
    // Nằm yên trong tầm với mà mèo còn sức thì chờ mèo vồ
    if (still > 50 && !(bats > 0 && ball.x > 1090)) {
      running = false;
      distraction = null;
      return;
    }
    requestAnimationFrame(frame);
  }

  function start() {
    still = 0;
    if (running) return;
    running = true;
    last = performance.now();
    owed = 0;
    requestAnimationFrame(frame);
  }

  function toss() {
    bats = rollBats();
    const gap = 1150 - ball.x;
    ball.vy = -13;
    ball.vx = Math.max(-16, Math.min(16, gap / 45));
    start();
  }

  yarn.addEventListener('pointerdown', (event) => {
    yarn.setPointerCapture(event.pointerId);
    const point = toScene(event);
    held = true;
    dragged = 0;
    grab = { dx: ball.x - point.x, dy: ball.y - point.y, time: event.timeStamp };
    ball.vx = ball.vy = 0;
    start();
  });
  yarn.addEventListener('pointermove', (event) => {
    if (!held) return;
    const point = toScene(event);
    const x = Math.max(sceneLeft + 40, Math.min(RIGHT, point.x + grab.dx));
    const y = Math.max(30, Math.min(FLOOR, point.y + grab.dy));
    const frames = Math.max(0.5, (event.timeStamp - grab.time) / (1000 / 60));
    const keep = 0.6 ** frames; // vận tốc cũ phai dần theo thời gian
    ball.vx = ball.vx * keep + ((x - ball.x) / frames) * (1 - keep);
    ball.vy = ball.vy * keep + ((y - ball.y) / frames) * (1 - keep);
    dragged += Math.hypot(x - ball.x, y - ball.y);
    ball.spin += (x - ball.x) * 1.2;
    ball.x = x;
    ball.y = y;
    grab.time = event.timeStamp;
  });
  for (const type of ['pointerup', 'pointercancel']) {
    yarn.addEventListener(type, (event) => {
      if (!held) return;
      held = false;
      if (dragged < 8) return toss(); // chạm nhẹ: tung về phía mèo
      if (event.timeStamp - grab.time > 90) ball.vx = ball.vy = 0; // dừng tay rồi mới thả
      bats = rollBats();
      ball.vx = Math.max(-24, Math.min(24, ball.vx));
      ball.vy = Math.max(-24, Math.min(24, ball.vy));
    });
  }
  yarn.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    toss();
  });

  draw();
}
