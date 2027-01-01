/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* Initialize the existing arrival scene once, alongside the detailed views. */
(function (global) {
  'use strict';
  var root = document.getElementById('home');
  if (!root || root.dataset.homeReady) return;
  root.dataset.homeReady = 'true';
  var stage = root.querySelector('.ww-home-hero');
  var data = global.WW;
  if (stage && !stage.querySelector(".ww-home-cabbar")) {
    var telemetry = document.createElement('dl');
    telemetry.className = 'ww-home-telemetry';
    telemetry.innerHTML = `
      <div><dt>ROUTE</dt><dd>I-80 · US-50 · US-66</dd></div>
      <div><dt>ERA</dt><dd>1996—1999</dd></div>
      <div><dt>RIG</dt><dd>PETERBILT 379</dd></div>
      <div><dt>CREW</dt><dd><span class="ww-home-crew wyatt">WYATT</span> / <span class="ww-home-crew wade">WADE</span></dd></div>
      <div><dt>COMMS</dt><dd>CB CH.19 · CASH ONLY</dd></div>`;
    var cabbar = document.createElement('nav');
    cabbar.className = 'ww-home-cabbar';
    cabbar.setAttribute('aria-label', '주요 구획 바로가기');
    cabbar.innerHTML = `
      <span>18-WHEELER · SLEEPER CAB</span>
      <a href="#intro">소개</a><a href="#brothers">형제</a>
      <a href="#truck">더 비스트</a><a href="#world">도로와 생활</a>`;
    stage.append(telemetry, cabbar);
  }
  function mountStart() {
    if (!stage || !data?.platforms) return;
    var wrap = stage.querySelector('.ww-start');
    if (!wrap) return;
    var trigger = wrap.querySelector('button'), links = wrap.querySelector('nav');
    ['elyn', 'nody'].forEach(function (key) {
      var anchor = document.createElement('a');
      anchor.dataset.platform = key;
      if(data.platforms[key]){anchor.href=data.platforms[key];anchor.target='_blank';anchor.rel='noopener noreferrer';}else{anchor.setAttribute('aria-disabled','true');anchor.tabIndex=-1;}
      anchor.textContent = key === 'elyn' ? '엘린' : '노디'; links.append(anchor);
    });
    function toggle(open) { trigger.setAttribute('aria-expanded', String(open)); links.hidden = !open; }
    trigger.disabled = false;
    trigger.addEventListener('click', function () { toggle(links.hidden); });
    document.addEventListener('click', function (event) { if (!wrap.contains(event.target)) toggle(false); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !links.hidden) { toggle(false); trigger.focus({ preventScroll: true }); }
    });
    global.addEventListener('hashchange', function () { toggle(false); });
    global.addEventListener('popstate', function () { toggle(false); });
  }
  mountStart();
  global.WWMotion?.mount(document);
})(window);
