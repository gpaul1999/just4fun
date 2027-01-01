// Trò ẩn: tìm đủ 5 dấu chân mèo thì mở lời nhắn của Su (sửa lời nhắn ở mục "thu" trong index.html)
{
  const prints = [...document.querySelectorAll('.print')];
  const toast = $('#toast');
  const found = new Set();
  let toastTimer;

  const paw = $('#paws').innerHTML;
  $('#paws').innerHTML = paw.repeat(prints.length);

  function celebrate() {
    for (let i = 0; i < 16; i++) {
      setTimeout(() => beHappy(880 + Math.random() * 540, 420 + Math.random() * 260), i * 70);
    }
  }

  for (const print of prints) {
    onPress(print, () => {
      const done = found.size === prints.length;
      if (done) return openPanel('thu', card.classList.contains('on') ? opener : print);

      found.add(print);
      print.classList.add('found');
      const left = prints.length - found.size;
      $('#toastT').textContent = left
        ? L(`Còn ${left} dấu chân nữa`, `${left} more paw print${left > 1 ? 's' : ''} to find`)
        : L('Đủ 5 dấu chân rồi!', 'All 5 paw prints found!');
      [...$('#paws').children].forEach((svg, i) => svg.classList.toggle('found', i < found.size));
      toast.classList.add('on');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('on'), 2600);

      if (left) return;
      celebrate();
      setTimeout(() => openPanel('thu', card.classList.contains('on') ? opener : print), 1500);
    });
  }
}
