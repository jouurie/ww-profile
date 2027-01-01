/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';
  const gallery = document.querySelector('#world .ww-places');
  if (!gallery) return;
  const buttons = [...gallery.querySelectorAll('.ww-place-selector')];
  const image = gallery.querySelector('#place-image');
  const name = gallery.querySelector('#place-name');
  const description = gallery.querySelector('#place-description');
  const pins = [];
  function syncCurrent(control, current) {
    if (current) control.setAttribute('aria-current','location');
    else control.removeAttribute('aria-current');
  }
  function select(button) {
    const thumbnail = button.querySelector('img');
    image.src = thumbnail.src;
    image.alt = thumbnail.alt;
    name.textContent = button.querySelector('span').textContent;
    name.classList.toggle('is-english',/^[\x00-\x7F]+$/.test(name.textContent));
    description.textContent = button.dataset.placeDescription;
    description.classList.toggle('needs-shadow',/^(임시 오두막|도시|트럭스톱)$/.test(name.textContent));
    buttons.forEach((item, index) => {
      const pressed = String(item === button);
      item.setAttribute('aria-pressed', pressed);
      pins[index]?.setAttribute('aria-pressed', pressed);
      syncCurrent(item, item === button);
      if (pins[index]) syncCurrent(pins[index], item === button);
    });
    const rail = button.parentElement;
    const item = button.getBoundingClientRect();
    const bounds = rail.getBoundingClientRect();
    if (item.left < bounds.left) rail.scrollLeft += (item.left - bounds.left) / wwFit();
    else if (item.right > bounds.right) rail.scrollLeft += (item.right - bounds.right) / wwFit();
  }
  buttons.forEach((button, index) => {
    const label=button.querySelector('span');
    label.classList.toggle('is-english',/^[\x00-\x7F]+$/.test(label.textContent));
    syncCurrent(button, button.getAttribute('aria-pressed') === 'true');
    button.addEventListener('click', () => select(button));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % buttons.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + buttons.length) % buttons.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = buttons.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      buttons[next].focus({preventScroll:true});
      select(buttons[next]);
    });
  });

  const atlas = document.querySelector('#world .ww-road-atlas');
  // Map-relative waypoints, in the same order as the activity-area selectors.
  // Every point sits on land; the coast is near x 13 at this height.
  const waypoints = [[16.5, 33], [31.8, 43], [47.1, 51], [62.4, 44], [77.7, 53], [93, 48]];
  if (atlas && buttons.length === waypoints.length) {
    const overlay = document.createElement('div');
    overlay.className = 'ww-atlas-overlay';
    overlay.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><polyline fill="none" vector-effect="non-scaling-stroke"></polyline></svg>';
    overlay.querySelector('polyline').setAttribute('points', waypoints.map(point => point.join(',')).join(' '));
    buttons.forEach((button, index) => {
      const [x, y] = waypoints[index];
      const label = button.querySelector('span').textContent.trim();
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'ww-atlas-pin';
      pin.style.left = x + '%';
      pin.style.top = y + '%';
      pin.title = label;
      pin.setAttribute('aria-label', label);
      pin.setAttribute('aria-controls', button.getAttribute('aria-controls'));
      pin.setAttribute('aria-pressed', button.getAttribute('aria-pressed'));
      syncCurrent(pin, button.getAttribute('aria-pressed') === 'true');
      pin.addEventListener('click', () => select(buttons[index]));
      overlay.append(pin);
      pins.push(pin);
    });
    atlas.append(overlay);
    function arrangePins() {
      const width = overlay.clientWidth, height = overlay.clientHeight;
      if (!width || !height) return;
      const size = pins[0].offsetWidth, gap = size + 4;
      const centers = waypoints.map(([x, y]) => ({x: x * width / 100, y: y * height / 100}));
      const needsSpace = centers.some((point, i) => centers.slice(i + 1).some(other =>
        Math.abs(point.x - other.x) < gap && Math.abs(point.y - other.y) < gap));
      // Too narrow for the real heights: zigzag the road so neighbours keep a full tap target apart.
      const points = needsSpace
        ? centers.map((point, i) => ({x: point.x, y: height * .45 + (i % 2 ? gap : -gap) / 2}))
        : centers;
      pins.forEach((pin, i) => {
        pin.style.left = points[i].x + 'px';
        pin.style.top = points[i].y + 'px';
      });
      overlay.querySelector('polyline').setAttribute('points', points.map(point =>
        [point.x / width * 100, point.y / height * 100].join(',')).join(' '));
    }
    if (typeof ResizeObserver === 'function') new ResizeObserver(arrangePins).observe(overlay);
    else window.addEventListener('resize', arrangePins, {passive: true});
    arrangePins();
  }
})();
