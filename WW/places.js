(() => {
  'use strict';
  const gallery = document.querySelector('#world .ww-places');
  if (!gallery) return;
  const buttons = [...gallery.querySelectorAll('.ww-place-selector')];
  const image = gallery.querySelector('#place-image');
  const name = gallery.querySelector('#place-name');
  const description = gallery.querySelector('#place-description');
  const pins = [];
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
    });
    const rail=button.parentElement;
    if(button.offsetTop<rail.scrollTop)rail.scrollTop=button.offsetTop;
    else if(button.offsetTop+button.offsetHeight>rail.scrollTop+rail.clientHeight)rail.scrollTop=button.offsetTop+button.offsetHeight-rail.clientHeight;
  }
  buttons.forEach((button, index) => {
    const label=button.querySelector('span');
    label.classList.toggle('is-english',/^[\x00-\x7F]+$/.test(label.textContent));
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
  const waypoints = [[10, 33], [26, 43], [42, 51], [58, 44], [74, 53], [90, 48]];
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
      pin.addEventListener('click', () => select(buttons[index]));
      overlay.append(pin);
      pins.push(pin);
    });
    atlas.append(overlay);
  }
})();
