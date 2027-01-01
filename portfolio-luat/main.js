const $ = (selector) => document.querySelector(selector);
const scene = $('#scene');
const cat = $('#cat');
const cursor = $('#cursor');

// Toạ độ đầu mèo trong viewBox của #scene
const CAT_HEAD = { x: 1223, y: 639 };

// Điền link vào đây, ví dụ facebook: 'https://facebook.com/ten-cua-su'. Để trống thì mèo báo chưa có link.
const SOCIALS = {
  facebook: '',
  instagram: '',
  tiktok: '',
  linkedin: '',
};

// Lời của Khoai: [tiếng Việt, English]
const CAT_LINES = [
  ['Em là Khoai nè!', "I'm Khoai!"],
  ['Khoai chào bạn nha!', 'Khoai says hello!'],
  ['Su ơi, Khoai đói!', 'Su, Khoai is hungry!'],
  ['Khoai phản đối!', 'Khoai objects!'],
  ['Cho Khoai ngủ thêm xíu.', 'Five more minutes, please.'],
  ['Khoai xin miếng cá.', 'Fish for Khoai?'],
  ['Grừ grừ...', 'Purr purr...'],
];
const HINT = ['Khoai giấu 5 dấu chân đó!', 'Khoai hid 5 paw prints!'];
const PET_LINES = [
  ['Em là Khoai nè!', "I'm Khoai!"],
  ['Khoai thích lắm!', 'Khoai loves that!'],
  ['Vuốt Khoai nữa đi!', 'More pats, please!'],
  ['Grừ grừ...', 'Purr purr...'],
];

/* ---------- Đồ vật lặp lại: cờ, sách, nhãn ---------- */

// Cờ vải treo dọc theo sợi dây, mỗi lá một hoạ tiết
const PATTERNS = {
  heart: '<path d="M0 24c-13-9-11-19-5-19 3 0 4.500 2.300 5 4 .5-1.700 2-4 5-4 6 0 8 10-5 19z" fill="#fff7f8"/>',
  dots: '<g fill="#efb9c7"><circle cx="-9" cy="9" r="2.400"/><circle cx="0" cy="9" r="2.400"/><circle cx="9" cy="9" r="2.400"/><circle cx="-4.500" cy="17" r="2.400"/><circle cx="4.500" cy="17" r="2.400"/><circle cx="0" cy="25" r="2.400"/></g>',
  flower:
    '<g fill="#fff7f8"><circle cx="0" cy="8" r="4"/><circle cx="5.700" cy="12" r="4"/><circle cx="3.500" cy="18.500" r="4"/><circle cx="-3.500" cy="18.500" r="4"/><circle cx="-5.700" cy="12" r="4"/></g><circle cx="0" cy="13.500" r="3" fill="#ebacbd"/>',
};
const onRope = (t) => ({
  x: (1 - t) ** 2 * 690 + 2 * t * (1 - t) * 826 + t * t * 956,
  y: (1 - t) ** 2 * 38 + 2 * t * (1 - t) * 136 + t * t * 58,
  tilt: (Math.atan2((1 - t) * 98 - t * 78, (1 - t) * 136 + t * 130) * 180) / Math.PI,
});
$('#flags').innerHTML = [
  [0.17, '#ebabbc', 'heart'],
  [0.34, '#fff7f8', 'dots'],
  [0.51, '#f8d9a0', 'flower'],
  [0.68, '#fff7f8', 'dots'],
  [0.85, '#ebabbc', 'heart'],
]
  .map(([t, fill, pattern], i) => {
    const { x, y, tilt } = onRope(t);
    const bead = onRope(t + 0.085);
    return `
      <g transform="translate(${x} ${y}) rotate(${tilt * 0.6})">
        <g class="flag" style="animation-delay:${-0.55 * i}s">
          <path d="M-17 2C-6 5 6 5 17 2C13 17 7 29 0 38C-7 29-13 17-17 2z" fill="${fill}" stroke="${fill}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M-15 3C-11 17-6 27 0 35C6 27 11 17 15 3" fill="none" stroke="#c5869a" stroke-width="1.300" stroke-dasharray="3 3" stroke-linecap="round" opacity=".55"/>
          ${PATTERNS[pattern]}
        </g>
      </g>
      ${i < 4 ? `<circle cx="${bead.x}" cy="${bead.y + 2}" r="5.500" fill="#fbe3ea" stroke="#edc2cd" stroke-width="1.300"/>` : ''}`;
  })
  .join('');

const ORNAMENTS = {
  star: '<path d="M0-11L3-3.500 11-3 5 2.500 7 10.500 0 6-7 10.500-5 2.500-11-3-3-3.500z"/>',
  heart: '<path d="M0 10C-15-1-13-11-6-11c3.500 0 5 2.500 6 4.500 1-2 2.500-4.500 6-4.500 7 0 9 10-6 21z"/>',
  scales:
    '<path d="M0-11V9M-6 10H6M-11-7H11M-11-7l-4 9h8zM11-7l-4 9h8z" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
  flower:
    '<circle cy="-6.500" r="4.200"/><circle cx="6.200" cy="-2" r="4.200"/><circle cx="3.800" cy="5.300" r="4.200"/><circle cx="-3.800" cy="5.300" r="4.200"/><circle cx="-6.200" cy="-2" r="4.200"/>',
};
const BOOKS = [
  [118, 210, 54, '#c49bac', '#fff3dc', 'star', ['Hiến pháp', 'Constitution']],
  [174, 240, 58, '#e6adbd', '#fff8f3', 'heart', ['Dân sự', 'Civil']],
  [234, 222, 50, '#f8e6ea', '#d99aad', 'scales', ['Hình sự', 'Criminal']],
  [286, 250, 60, '#f6dfb2', '#c99a6b', 'flower', ['Lao động', 'Labour']],
];

function drawBooks() {
  $('#bk').innerHTML = BOOKS.map(([x, height, width, fill, trim, ornament, title]) => {
    const top = 720 - height;
    const middle = x + width / 2;
    const body = `M${x} 716V${top + 9}Q${x} ${top + 1} ${x + 8} ${top}Q${middle} ${top - 5} ${x + width - 8} ${top}Q${x + width} ${top + 1} ${x + width} ${top + 9}V716Q${x + width} 720 ${x + width - 4} 720H${x + 4}Q${x} 720 ${x} 716z`;
    const band = (y) => `M${x + 1} ${y}Q${middle} ${y + 4} ${x + width - 1} ${y}`;
    return `
  <g class="b">
    <rect x="${x}" y="${top}" width="${width}" height="${height}" fill="transparent"/>
    <g class="pull">
    <path d="${body}" fill="${fill}"/>
    <path d="${band(top + 15)}M${x + 1} ${top + 21}Q${middle} ${top + 25} ${x + width - 1} ${top + 21}${band(708)}${band(702)}" fill="none" stroke="${trim}" stroke-width="2.400"/>
    <g transform="translate(${middle} ${top + 46})" fill="${trim}" stroke="${trim}" stroke-width="0">${ORNAMENTS[ornament]}</g>
    <rect x="${middle - 16}" y="${top + 68}" width="32" height="${height - 94}" rx="9" fill="#fffaf5" stroke="${trim}" stroke-width="1.600"/>
    <text transform="translate(${middle + 7} ${(top + 68 + 694) / 2}) rotate(-90)" text-anchor="middle" fill="#5f3a48" font-size="${L(height < 215 ? 20 : 21, title[1].length > 8 ? 17 : 21)}">${L(...title)}</text>
    <path d="${body}" fill="url(#spine)" pointer-events="none"/>
    </g>
  </g>`;
  }).join('');
}

// Trên điện thoại cả cảnh bị thu nhỏ nên nhãn được phóng lên cho dễ đọc (layout.js đặt data-zoom)
function drawTags() {
  for (const tag of document.querySelectorAll('.tag')) {
    const label = L(tag.dataset.t, tag.dataset.enT);
    const [x, y, w] = [tag.dataset.x, tag.dataset.y, L(tag.dataset.w, tag.dataset.enW)].map(Number);
    const tip = y + 53;
    tag.innerHTML = `<g transform="translate(${x} ${tip}) scale(${tag.dataset.zoom || 1}) translate(${-x} ${-tip})">
    <path d="M${x - 10} ${y + 42}l10 11 10-11z"/>
    <rect x="${x - w / 2}" y="${y}" width="${w}" height="44" rx="22"/>
    <text x="${x}" y="${y + 29}">${label}</text></g>`;
  }
}
drawBooks();
drawTags();
document.addEventListener('langchange', () => {
  drawBooks();
  drawTags();
  $('#say').classList.remove('on');
});

/* ---------- Mèo trên bàn: thức khi con trỏ lại gần, để yên 6 giây thì ngủ ---------- */

let sleepTimer, happyTimer, sayTimer;
let petted = 0;
let pets = 0;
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
  heart.innerHTML = '<path class="heart" d="M0 14c-22-15-18-32-8-32 5 0 7 4 8 7 1-3 3-7 8-7 10 0 14 17-8 32z" fill="#df90a7"/>';
  $('#hearts').append(heart);
  setTimeout(() => heart.remove(), 1300);
}

function meow() {
  // Lần đầu tự giới thiệu, lần hai mách trò tìm dấu chân, sau đó nói ngẫu nhiên
  meows++;
  let next = 0;
  if (meows > 1) {
    do next = 1 + Math.floor(Math.random() * (CAT_LINES.length - 1));
    while (next === lastLine);
  }
  lastLine = next;
  beHappy(CAT_HEAD.x, CAT_HEAD.y - 60);
  cat.classList.add('meow');
  setTimeout(() => cat.classList.remove('meow'), 600);
  say(L(...(meows === 2 ? HINT : CAT_LINES[next])));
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

// Chọn ngôn ngữ xong thì Khoai chào theo
document.addEventListener('greet', ({ detail }) => {
  setTimeout(() => {
    beHappy(CAT_HEAD.x, CAT_HEAD.y - 60);
    say(detail === 'en' ? "Hi! I'm Khoai!" : 'Xin chào! Em là Khoai!');
  }, 260);
});

const toScene = (event) => new DOMPoint(event.clientX, event.clientY).matrixTransform(scene.getScreenCTM().inverse());

/* ---------- Con trỏ mèo ---------- */

addEventListener('pointermove', (event) => {
  cursor.style.transform = `translate(${event.clientX - 5}px, ${event.clientY - 5}px)`;
  cursor.classList.toggle('in', event.pointerType === 'mouse');
  cursor.classList.toggle('hot', Boolean(event.target.closest('.hot, .print, #yarn, a, button')));

  const point = toScene(event);
  if (!distraction) watch(point);
  if (event.target.closest('#cat') && lastPoint) {
    petted += Math.hypot(point.x - lastPoint.x, point.y - lastPoint.y);
    if (petted > 170) {
      petted = 0;
      beHappy(point.x, point.y - 20);
      if (pets++ % 3 === 0) say(L(...PET_LINES[((pets - 1) / 3) % PET_LINES.length]));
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
    say(L('Khoai giật cả mình!', 'You scared Khoai!'));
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
      say(L('Su chưa gắn link này.', 'Su has not added this link yet.'));
    });
  }
}
