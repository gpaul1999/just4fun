// Thẻ nội dung: mỗi mục một kiểu mở (sách lật trang, hồ sơ đóng dấu, màn hình gõ chữ, ảnh xoè ra)
const card = $('#card');
const room = ['header', 'nav', '#lang', '.scroll'].map($);
let opener = null;

function openPanel(name, from) {
  opener = from;
  for (const panel of card.querySelectorAll('.panel')) panel.classList.toggle('show', panel.dataset.panel === name);
  card.setAttribute('aria-label', card.querySelector('.panel.show').getAttribute('aria-label'));
  card.dataset.open = name;
  card.classList.add('on');
  for (const element of room) element.inert = true;
  if (name === 'hoc') openBook();
  $('#close').focus({ preventScroll: true });
}

function closePanel() {
  if (!card.classList.contains('on')) return;
  card.classList.remove('on');
  for (const element of room) element.inert = false;
  opener.focus({ preventScroll: true });
}

$('#close').addEventListener('click', closePanel);
card.addEventListener('click', (event) => {
  if (event.target === card) closePanel();
});
addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closePanel();
});

/* ---------- Sách: tờ nào đã lật thì nằm bên trái ---------- */

const book = $('.book');
const leaves = [...book.querySelectorAll('.leaf')].reverse(); // trong HTML tờ bìa nằm cuối để ở trên cùng
let turned = 0;
let bookTimer;

function turnTo(count) {
  turned = Math.max(0, Math.min(leaves.length, count));
  book.dataset.turned = turned;
  leaves.forEach((leaf, i) => {
    const isTurned = i < turned;
    if (leaf.classList.contains('turned') !== isTurned) {
      leaf.style.zIndex = 9;
      setTimeout(() => (leaf.style.zIndex = leaf.classList.contains('turned') ? i + 1 : leaves.length - i), 420);
    }
    leaf.classList.toggle('turned', isTurned);
    leaf.querySelector('.front').inert = i !== turned;
    leaf.querySelector('.back').inert = i !== turned - 1;
  });
  book.querySelector('.base').inert = turned !== leaves.length;
  $('#prev').disabled = turned <= 1;
  $('#next').disabled = turned === leaves.length;
}

function openBook() {
  clearTimeout(bookTimer);
  turnTo(0);
  bookTimer = setTimeout(() => turnTo(1), 550);
}

$('#prev').addEventListener('click', () => turnTo(turned - 1));
$('#next').addEventListener('click', () => turnTo(turned + 1));
book.addEventListener('click', (event) => {
  if (event.target.closest('.print')) return;
  const box = book.getBoundingClientRect();
  turnTo(event.clientX > box.left + box.width / 2 ? turned + 1 : Math.max(1, turned - 1));
});

/* ---------- Hồ sơ: bấm con dấu để đóng lại lần nữa ---------- */

const stamp = $('.stamp');
stamp.addEventListener('click', () => {
  stamp.classList.remove('again');
  stamp.getBoundingClientRect();
  stamp.classList.add('again');
});
