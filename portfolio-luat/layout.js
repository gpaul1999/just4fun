// Màn dọc: xếp lại đồ cho vừa khít bề ngang. Tường ở trên (dây cờ, lịch, cửa sổ), kệ ở giữa (đèn, sách, búa),
// mặt bàn ở dưới (MacBook, tách trà, Khoai). Mặt bàn giữ nguyên toạ độ nên mèo và cuộn len không phải tính lại.
// Màn ngang: bỏ hết biến đổi, về đúng khung 1440 x 900.
let sceneLeft = 0; // mép trái của vùng đang thấy, cuộn len nảy lại ở đây

{
  const portrait = matchMedia('(max-aspect-ratio: 1/1)');
  const LEFT = 690;
  const WIDTH = 750;
  const DESK = 720;
  const YARN_ROOM = 52; // chỗ cho cuộn len giữa mép bàn và hàng nút mạng xã hội
  const MAX_WALL = 1120;
  const TAG_ZOOM = 1.2;
  const TAG_HEIGHT = 64;
  const SHELF = 395;

  const place = (selector, scale, fromX, fromY, toX, toY) =>
    $(selector).setAttribute('transform', `translate(${toX} ${toY}) scale(${scale}) translate(${-fromX} ${-fromY})`);
  const zoomTag = (selector, zoom) => ($(`${selector} .tag`).dataset.zoom = zoom);
  const mix = (a, b, t) => a + (b - a) * t;

  function layoutPortrait() {
    const free = innerHeight - $('header').getBoundingClientRect().bottom - 6;
    const buttons = innerHeight - $('nav').getBoundingClientRect().top;
    const scale = Math.min(innerWidth / WIDTH, (free - buttons) / (DESK + YARN_ROOM));
    const bottom = DESK + Math.max(170, buttons / scale + YARN_ROOM);
    const wall = Math.min(MAX_WALL, free / scale - (bottom - DESK)); // phần tường phía trên mặt bàn
    const roomy = Math.max(0, (wall - DESK) / (MAX_WALL - DESK)); // 0: màn thấp, 1: màn cao
    const top = DESK - wall;
    const height = bottom - top;

    scene.setAttribute('viewBox', `${LEFT} ${top} ${WIDTH} ${height}`);
    scene.style.width = `${WIDTH * scale}px`;
    scene.style.height = `${height * scale}px`;
    scene.style.left = `${(innerWidth - WIDTH * scale) / 2}px`;

    const shelf = mix(0.7, 0.92, roomy);
    place('#booksSet', shelf, 14, 720, 702, SHELF);
    place('#gavel', shelf, 704, 731, 1420, SHELF);
    zoomTag('#books', TAG_ZOOM / shelf);
    zoomTag('#gavel', TAG_ZOOM / shelf);

    // Đủ cao thì lịch treo dưới dây cờ, không thì lịch đứng giữa dây cờ và cửa sổ
    const booksTop = SHELF - (720 - 455) * shelf - TAG_HEIGHT;
    const stackedSize = Math.min(1, (booksTop - top - 24) / (116 + 224));
    const stacked = stackedSize >= 0.8;
    const small = stacked ? stackedSize : 0.8;
    place('#garlandSet', small, 668, 20, 700, top + 6);
    place('#calendar', small, 800, 150, stacked ? 850 : 1030, top + 10 + (stacked ? 116 * small : 6));

    // Cửa sổ nằm trên nhãn của búa, to nhất có thể
    const gavelTop = SHELF - (731 - 545) * shelf - TAG_HEIGHT;
    const pane = Math.min(stacked ? 0.95 : 0.72, (gavelTop - 8 - top - 6) / (414 - 44));
    place('#windowSet', pane, 1408, 44, 1428, top + 6);
    for (const circle of document.querySelectorAll('#windowSet .print > circle'))
      circle.setAttribute('r', Math.min(50, 22 / (pane * scale)));
    zoomTag('#calendar', TAG_ZOOM / small);

    zoomTag('#laptop', TAG_ZOOM);
    zoomTag('#cup', TAG_ZOOM);
    place('#saySet', TAG_ZOOM, 1223, 488, 1223, 488);
    sceneLeft = LEFT;
  }

  function layoutLandscape() {
    scene.setAttribute('viewBox', '0 0 1440 900');
    scene.removeAttribute('style');
    for (const id of ['booksSet', 'gavel', 'windowSet', 'garlandSet', 'calendar', 'saySet'])
      $(`#${id}`).removeAttribute('transform');
    for (const circle of document.querySelectorAll('#windowSet .print > circle')) circle.setAttribute('r', 30);
    for (const tag of document.querySelectorAll('.tag')) delete tag.dataset.zoom;
    sceneLeft = 0;
  }

  function layout() {
    if (portrait.matches) layoutPortrait();
    else layoutLandscape();
    drawTags();
  }

  layout();
  addEventListener('resize', layout);
  document.addEventListener('langchange', layout); // chữ dài ngắn khác nhau làm phần đầu trang cao thấp khác nhau
  document.fonts.ready.then(layout);
}
