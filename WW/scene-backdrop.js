/* Paint the selected truck thumbnail behind the reader using CSS. */
(() => {
  'use strict';
  if (document.getElementById('ww-scene-backdrop')) return;
  const truck = document.getElementById('truck');
  if (!truck) return;

  const stage = document.createElement('div');
  stage.id = 'ww-scene-backdrop';
  stage.setAttribute('aria-hidden', 'true');
  stage.hidden = true;
  const media = document.createElement('div');
  media.className = 'ww-backdrop-media';
  const scrim = document.createElement('div');
  scrim.className = 'ww-backdrop-scrim';
  stage.append(media, scrim);
  document.body.prepend(stage);

  let current = '';
  let pending = false;

  function update() {
    pending = false;
    stage.hidden = truck.hidden;
    if (truck.hidden) return;

    const active = truck.querySelector('.wwtruck-thumbnail[aria-pressed="true"] img');
    const url = truck.dataset.activeThumb || active?.src || truck.querySelector('.wwtruck-visual img')?.src;
    if (!url || url === current) return;

    if (current) {
      media.style.setProperty('--ww-backdrop-previous', media.style.backgroundImage);
      media.classList.add('ww-backdrop-switching');
      // Commit the old image at full opacity before fading it over the new one.
      void getComputedStyle(media, '::before').opacity;
    }
    media.style.backgroundImage = 'url("' + url + '")';
    media.classList.remove('ww-backdrop-switching');
    stage.dataset.state = 'ready';
    current = url;
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }

  new MutationObserver(schedule).observe(truck, {
    subtree: true, childList: true, attributes: true,
    attributeFilter: ['hidden', 'src', 'aria-pressed', 'data-active-thumb']
  });
  window.addEventListener('hashchange', schedule);
  window.addEventListener('popstate', schedule);
  window.addEventListener('ww-page-transition', schedule);
  schedule();
})();
