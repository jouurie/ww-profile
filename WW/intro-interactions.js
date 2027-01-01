/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* Keep the physical key's destination discoverable for pointer, keyboard and touch. */
(function (global) {
  'use strict';
  function mount() {
    var key = document.querySelector('#intro .key-tag[href="#truck"]');
    if (!key || key.dataset.introInteraction) return;
    key.dataset.introInteraction = 'ready';
    key.removeAttribute('title');
    key.setAttribute('aria-label', '차량 소개 보기');
    if (key.querySelector('.ww-key-action')) return;
    var label = document.createElement('span');
    label.className = 'ww-key-action';
    label.textContent = '차량 소개 보기';
    label.setAttribute('aria-hidden', 'true');
    key.append(label);
  }
  global.WWIntroInteractions = { mount: mount };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})(window);
