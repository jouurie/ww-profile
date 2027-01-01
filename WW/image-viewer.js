/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* Shared original-image viewer. Replacing an image src requires no viewer changes. */
(function (global) {
  'use strict';
  const functional = 'a,button,label,summary,[role="button"],[role="tab"],[data-no-image-viewer],.ww-image-viewer';
  let dialog, image, opener;
  let previousOverflow = null;
  let mounted = false;
  let scheduled = false;

  function fillPortraits() {
    for (const [key, name] of [['wyatt', '와이어트 로즈'], ['wade', '웨이드 로즈']]) {
      document.querySelectorAll('.brother-dossier.' + key + ' .portrait,.twin-polaroid.' + key + ' .portrait').forEach(frame => {
        if (frame.querySelector('img')) return;
        const photo = document.createElement('img');
        photo.src = key === 'wade' ? 'https://cdn.imgchest.com/files/24f1f2d40601.png' : 'https://cdn.imgchest.com/files/ffda658d4a16.png';
        photo.alt = name;
        photo.width = 832; photo.height = 1216;
        photo.className = 'ww-character-portrait ww-character-portrait-' + key;
        photo.decoding = 'async';
        frame.classList.add('ww-portrait-filled');
        frame.setAttribute('aria-label', name + ' 프로필 이미지');
        frame.replaceChildren(photo);
      });
    }
  }
  function eligible(photo) {
    if (photo.dataset.imageViewer === 'off' || photo.closest('[data-no-image-viewer]')) return false;
    if (photo.parentElement?.closest(functional)) return false;
    if (photo.hasAttribute('onclick') || (photo.getAttribute('role') === 'button' && !photo.dataset.wwViewer)) return false;
    return photo.dataset.imageViewer === 'on' ||
      (photo.naturalWidth >= 240 && photo.naturalHeight >= 180);
  }
  function register() {
    fillPortraits();
    document.querySelectorAll('main img').forEach(photo => {
      if (!eligible(photo) || photo.dataset.wwViewer) return;
      if (document.documentElement.dataset.wwLayout === 'full' && photo.parentElement.matches(
        '#brothers .brother-dossier:is(.wyatt, .wade) .ww-cdl-body > .portrait.large, #openings .ww-opening-photo'
      )) {
        const viewport = document.createElement('div');
        viewport.className = 'ww-photo-viewport';
        photo.before(viewport);
        viewport.append(photo);
      }
      photo.dataset.wwViewer = 'ready';
      photo.tabIndex = 0;
      photo.setAttribute('role', 'button');
      photo.setAttribute('aria-haspopup', 'dialog');
      photo.setAttribute('aria-label', (photo.alt || '이미지') + ' 원본 보기');
      photo.classList.add('ww-viewable-image');
    });
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => { scheduled = false; register(); });
  }
  function restorePage() {
    if (!previousOverflow) return;
    const saved = previousOverflow;
    previousOverflow = null;
    document.documentElement.style.overflow = saved.html;
    document.body.style.overflow = saved.body;
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  }
  function closeViewer() {
    if (!dialog?.open) return;
    dialog.close();
    restorePage();
  }
  function createViewer() {
    if (dialog) return;
    dialog = document.createElement('dialog');
    dialog.className = 'ww-image-viewer';
    dialog.dataset.horizontalScroll = 'off';
    dialog.innerHTML = '<header class="ww-ticket-head"><h2>이미지 확대</h2><button type="button" class="wwiv-close ww-ticket-close" aria-label="이미지 닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header>';
    image = document.createElement('img');
    image.className = 'wwiv-image';
    image.alt = '';
    const body = document.createElement('div');
    body.className = 'ww-ticket-body';
    body.append(image);
    dialog.append(body);
    document.body.append(dialog);
    dialog.querySelector('.wwiv-close').addEventListener('click', closeViewer);
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeViewer(); });
    image.addEventListener('error', closeViewer);
    dialog.addEventListener('click', event => {
      const bounds = dialog.getBoundingClientRect();
      const outside = event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom;
      if (event.target === dialog && outside) closeViewer();
    });
    dialog.addEventListener('close', () => { if (!dialog.open) restorePage(); });
  }
  /* 확대 창 제목은 그 그림의 설명이다. 설명이 없으면 그림이 놓인 칸의 제목을 쓴다 */
  function describe(photo) {
    return photo.closest('[data-caption]')?.dataset.caption || photo.alt ||
      photo.closest('article,figure,section')?.querySelector('h2,h3,h4')?.textContent.trim() || '이미지';
  }
  function open(photo) {
    if (!eligible(photo)) return;
    createViewer();
    if (dialog.open) return;
    opener = photo;
    dialog.setAttribute('aria-label', describe(photo) + ' 확대 보기');
    image.alt = photo.alt || '';
    dialog.querySelector('h2').textContent = describe(photo);
    image.src = photo.dataset.fullSrc || photo.currentSrc || photo.src;
    previousOverflow = { html: document.documentElement.style.overflow, body: document.body.style.overflow };
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    dialog.querySelector('.wwiv-close').focus({ preventScroll: true });
  }
  function mount() {
    if (mounted) { schedule(); return; }
    mounted = true;
    register();
    document.addEventListener('load', event => { if (event.target instanceof HTMLImageElement) schedule(); }, true);
    document.addEventListener('click', event => {
      const photo = event.target.closest?.('img.ww-viewable-image');
      if (photo && eligible(photo)) { event.preventDefault(); open(photo); }
    });
    document.addEventListener('keydown', event => {
      if ((event.key === 'Enter' || event.key === ' ') && event.target.matches?.('img.ww-viewable-image')) {
        event.preventDefault(); open(event.target);
      }
    });
    global.addEventListener('hashchange', schedule);
    new MutationObserver(schedule).observe(document.querySelector('main') || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset'] });
  }
  global.WWImageViewer = { mount, open };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})(window);
