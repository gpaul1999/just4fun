// Hai ngôn ngữ. Trong index.html: chữ tiếng Việt viết bình thường, chữ tiếng Anh đặt ở data-en (nhãn đọc màn hình: data-en-label).
// Trong JS: L('tiếng Việt', 'English').
let lang = 'vi';
const L = (vi, en) => (lang === 'en' ? en : vi);

{
  const picker = document.querySelector('#lang');
  const buttons = [...picker.querySelectorAll('button')];
  const thumb = picker.querySelector('.thumb');
  const texts = [...document.querySelectorAll('[data-en]')].map((element) => ({
    element,
    vi: element.innerHTML,
    en: element.dataset.en,
  }));
  const labels = [...document.querySelectorAll('[data-en-label]')].map((element) => ({
    element,
    vi: element.getAttribute('aria-label'),
    en: element.dataset.enLabel,
  }));
  const viTitle = document.title;

  function apply(next) {
    lang = next;
    document.documentElement.lang = lang;
    document.title = L(viTitle, "Nguyễn Thanh Cẩm Tiên (Su)'s law corner");
    for (const { element, vi, en } of texts) element.innerHTML = L(vi, en);
    for (const { element, vi, en } of labels) element.setAttribute('aria-label', L(vi, en));
    for (const button of buttons) button.setAttribute('aria-pressed', button.dataset.lang === lang);
    moveThumb();
    document.dispatchEvent(new Event('langchange'));
  }

  // Miếng hồng có tai mèo trượt tới lời chào đang chọn
  function moveThumb() {
    const active = buttons.find((button) => button.dataset.lang === lang);
    thumb.style.width = `${active.offsetWidth}px`;
    thumb.style.height = `${active.offsetHeight}px`;
    thumb.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const next = button.dataset.lang;
      if (next !== lang) {
        // Chữ mờ đi, đổi, rồi hiện lại
        document.body.classList.add('swapping');
        setTimeout(() => {
          apply(next);
          document.body.classList.remove('swapping');
        }, 180);
        try {
          localStorage.setItem('su-lang', next);
        } catch {
          // Trình duyệt chặn lưu trữ: lần sau mở lại bằng tiếng Việt
        }
      }
      document.dispatchEvent(new CustomEvent('greet', { detail: next }));
    });
  }

  let saved = null;
  try {
    saved = localStorage.getItem('su-lang');
  } catch {
    // như trên
  }
  apply(saved === 'en' ? 'en' : 'vi');
  new ResizeObserver(moveThumb).observe(picker);
}
