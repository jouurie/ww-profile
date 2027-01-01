/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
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
