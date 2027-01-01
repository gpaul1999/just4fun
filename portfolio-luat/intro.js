// Màn mở đầu: phòng tối, đèn bàn chớp rồi sáng, mèo vươn vai, tên hiện ra từng chữ. Bấm hoặc gõ phím để bỏ qua.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const body = document.body;
  const title = $('h1');
  const original = title.innerHTML;
  const timers = [];

  let order = 0;
  title.setAttribute('aria-label', title.innerText.replace(/\s+/g, ' ').trim());
  title.innerHTML = original
    .split(/<br\s*\/?>/)
    .map((line) =>
      line
        .trim()
        .split(' ')
        .map((word) => {
          const letters = [...word].map((letter) => `<span class="ch" style="--i:${order++}">${letter}</span>`).join('');
          return `<span class="word" aria-hidden="true">${letters}</span>`;
        })
        .join(' '),
    )
    .join('<br>');

  const dark = document.createElement('div');
  dark.id = 'dark';
  body.append(dark);
  body.classList.add('intro');

  function finish() {
    timers.forEach(clearTimeout);
    body.classList.remove('intro', 'lit', 'named');
    cat.classList.remove('stretch');
    dark.remove();
    title.innerHTML = original;
    title.removeAttribute('aria-label');
    removeEventListener('keydown', finish);
  }
  dark.addEventListener('click', finish); // nghe trên lớp tối để cú chạm bỏ qua không bấm luôn món đồ bên dưới
  addEventListener('keydown', finish);

  const at = (time, action) => timers.push(setTimeout(action, time));
  at(500, () => body.classList.add('lit'));
  at(1500, () => {
    wake();
    cat.classList.add('stretch');
  });
  at(2500, () => body.classList.add('named'));
  at(4300, finish);
}
