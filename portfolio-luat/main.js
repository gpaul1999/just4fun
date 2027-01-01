const $ = (selector) => document.querySelector(selector);
const scene = $('#scene');
const cat = $('#cat');
const cursor = $('#cursor');

// Toạ độ đầu mèo trong viewBox của #scene
const CAT_HEAD = { x: 1215, y: 632 };

// Điền link vào đây, ví dụ facebook: 'https://facebook.com/ten-cua-su'. Để trống thì mèo báo chưa có link.
const SOCIALS = {
  facebook: '',
  instagram: '',
  tiktok: '',
  linkedin: '',
};

const CAT_LINES = ['Meo!', 'Su ơi, đói!', 'Phản đối!', 'Xin toà cho ngủ thêm.', 'Grừ grừ...', 'Cho em xin miếng cá.'];
const HINT = 'Em giấu 5 dấu chân đó!';

/* ---------- Đồ vật lặp lại: cờ, sách, nhãn ---------- */

$('#flags').innerHTML = [
  [738, 62, '#e0467c'],
  [788, 84, '#fff6f8'],
  [838, 94, '#ffd98a'],
  [888, 90, '#e0467c'],
  [934, 76, '#fff6f8'],
]
  .map(([x, y, fill]) => `<path class="flag" d="M${x - 18} ${y - 2}h36l-18 36z" fill="${fill}"/>`)
  .join('');

$('#bk').innerHTML = [
  [118, 210, 54, '#8f1f48', '#fff6f8', 'Hiến pháp'],
  [174, 240, 58, '#c9285f', '#fff6f8', 'Dân sự'],
  [234, 222, 50, '#fff6f8', '#5a1230', 'Hình sự'],
  [286, 250, 60, '#ffd98a', '#5a1230', 'Lao động'],
]
  .map(
    ([x, height, width, fill, ink, title]) => `
  <g class="b">
    <rect x="${x}" y="${720 - height}" width="${width}" height="${height}" rx="6" fill="${fill}"/>
    <rect x="${x}" y="${738 - height}" width="${width}" height="6" fill="${ink}" opacity=".5"/>
    <text transform="translate(${x + width / 2 + 8} 700) rotate(-90)" fill="${ink}" font-size="23">${title}</text>
  </g>`,
  )
  .join('');

for (const tag of document.querySelectorAll('.tag')) {
  const { t: label } = tag.dataset;
  const [x, y, w] = [tag.dataset.x, tag.dataset.y, tag.dataset.w].map(Number);
  tag.innerHTML = `
    <path d="M${x - 10} ${y + 42}l10 11 10-11z"/>
    <rect x="${x - w / 2}" y="${y}" width="${w}" height="44" rx="22"/>
    <text x="${x}" y="${y + 29}">${label}</text>`;
}

/* ---------- Mèo trên bàn: thức khi con trỏ lại gần, để yên 6 giây thì ngủ ---------- */

let sleepTimer, happyTimer, sayTimer;
let petted = 0;
let lastPoint = null;
let lastLine = -1;
let meows = 0;
let distraction = null; // cuộn len đang chuyển động: mèo nhìn nó thay vì nhìn con trỏ

function wake() {
  cat.classList.remove('asleep');
  clearTimeout(sleepTimer);
  sleepTimer = setTimeout(() => cat.classList.add('asleep'), 6000);
}

function say(line) {
  const text = $('#sayT');
  const bubble = $('#sayR');
  text.textContent = line;
  const width = text.getComputedTextLength() + 48;
  bubble.setAttribute('width', width);
  bubble.setAttribute('x', CAT_HEAD.x - width / 2);
  $('#say').classList.add('on');
  clearTimeout(sayTimer);
  sayTimer = setTimeout(() => $('#say').classList.remove('on'), 1900);
}

function beHappy(x, y) {
  wake();
  cat.classList.add('happy');
  clearTimeout(happyTimer);
  happyTimer = setTimeout(() => cat.classList.remove('happy'), 1100);

  const heart = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  heart.setAttribute('transform', `translate(${x} ${y})`);
  heart.innerHTML = '<path class="heart" d="M0 14c-22-15-18-32-8-32 5 0 7 4 8 7 1-3 3-7 8-7 10 0 14 17-8 32z" fill="#e0467c"/>';
  $('#hearts').append(heart);
  setTimeout(() => heart.remove(), 1300);
}

function meow() {
  let next;
  do next = Math.floor(Math.random() * CAT_LINES.length);
  while (next === lastLine);
  lastLine = next;
  beHappy(CAT_HEAD.x, CAT_HEAD.y - 60);
  cat.classList.add('meow');
  setTimeout(() => cat.classList.remove('meow'), 600);
  say(++meows === 2 ? HINT : CAT_LINES[next]);
}

function watch(point) {
  const dx = point.x - CAT_HEAD.x;
  const dy = point.y - CAT_HEAD.y;
  const distance = Math.hypot(dx, dy) || 1;
  const asleep = cat.classList.contains('asleep');
  if (distance < (asleep ? 430 : 900)) wake();

  const pull = Math.min(1, distance / 160) / distance;
  $('#look').style.transform = `translate(${dx * pull * 6}px, ${dy * pull * 5}px)`;
  $('#head').style.transform = `translate(${dx * pull * 3}px, ${dy * pull * 2}px) rotate(${dx * pull * 3}deg)`;
}

const toScene = (event) => new DOMPoint(event.clientX, event.clientY).matrixTransform(scene.getScreenCTM().inverse());

/* ---------- Con trỏ mèo ---------- */

addEventListener('pointermove', (event) => {
  cursor.style.transform = `translate(${event.clientX - 4}px, ${event.clientY - 4}px)`;
  cursor.classList.toggle('in', event.pointerType === 'mouse');
  cursor.classList.toggle('hot', Boolean(event.target.closest('.hot, .print, #yarn, a, button')));

  const point = toScene(event);
  if (!distraction) watch(point);
  if (event.target.closest('#cat') && lastPoint) {
    petted += Math.hypot(point.x - lastPoint.x, point.y - lastPoint.y);
    if (petted > 170) {
      petted = 0;
      beHappy(point.x, point.y - 20);
    }
  }
  lastPoint = point;
});
document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('in'));
addEventListener('pointerdown', () => cursor.classList.add('down'));
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => cursor.classList.remove('down'));

/* ---------- Bấm vào đồ trên bàn ---------- */

function activate(item) {
  if (item.id === 'cat') return meow();
  if (item.id === 'window') return document.body.classList.toggle('night');
  if (item.id === 'lamp') return document.body.classList.toggle('lampoff');
  if (item.id !== 'gavel') return openPanel(item.dataset.k, item);

  // Gõ búa xong mới mở thẻ; tiếng gõ làm mèo giật mình
  item.classList.remove('knock');
  item.getBoundingClientRect(); // buộc trình duyệt chạy lại animation
  item.classList.add('knock');
  setTimeout(() => {
    wake();
    say('Giật cả mình!');
  }, 180);
  setTimeout(() => openPanel(item.dataset.k, item), 900);
}

// Nút vẽ trong SVG không tự nhận phím, nên nối cả click lẫn Enter/Space
function onPress(element, action) {
  element.addEventListener('click', action);
  if (element instanceof HTMLButtonElement) return;
  element.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    action(event);
  });
}
for (const item of document.querySelectorAll('.hot')) onPress(item, () => activate(item));

/* ---------- Link mạng xã hội ---------- */

for (const link of document.querySelectorAll('[data-social]')) {
  const url = SOCIALS[link.dataset.social];
  if (url) {
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
  } else {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      wake();
      say('Su chưa gắn link này.');
    });
  }
}

// Điện thoại: cảnh rộng hơn màn hình, cuộn sẵn tới chỗ con mèo
const scroller = $('.scroll');
scroller.scrollLeft = scroller.scrollWidth;
