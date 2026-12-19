/* Initialize the existing arrival scene once, alongside the detailed views. */
(function (global) {
  'use strict';
  var root = document.getElementById('home');
  if (!root || root.dataset.homeReady) return;
  root.dataset.homeReady = 'true';
  var stage = root.querySelector('.ww-home-hero');
  var data = global.WW;
  if (stage) {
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
    if (stage.querySelector('.ww-start')) return;
    var wrap = document.createElement('div');
    wrap.className = 'ww-start';
    wrap.innerHTML = '<button type="button" class="ww-start-trigger" aria-expanded="false" aria-controls="ww-start-platforms">시작하기</button><nav class="ww-start-platforms" id="ww-start-platforms" aria-label="플레이 플랫폼" hidden></nav>';
    var trigger = wrap.querySelector('button'), links = wrap.querySelector('nav');
    ['elyn', 'nody'].forEach(function (key) {
      var anchor = document.createElement('a');
      if(data.platforms[key]){anchor.href=data.platforms[key];anchor.target='_blank';anchor.rel='noopener noreferrer';}else{anchor.setAttribute('aria-disabled','true');anchor.tabIndex=-1;}
      anchor.textContent = key === 'elyn' ? '엘린 ↗' : '노디 ↗'; links.append(anchor);
    });
    function toggle(open) { trigger.setAttribute('aria-expanded', String(open)); links.hidden = !open; }
    trigger.addEventListener('click', function () { toggle(links.hidden); });
    document.addEventListener('click', function (event) { if (!wrap.contains(event.target)) toggle(false); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !links.hidden) { toggle(false); trigger.focus({ preventScroll: true }); }
    });
    global.addEventListener('hashchange', function () { toggle(false); });
    global.addEventListener('popstate', function () { toggle(false); });
    var fact = stage.querySelector('.hero-fact');
    if (fact) fact.after(wrap);
    else stage.prepend(wrap);
  }
  mountStart();
  global.WWMotion?.mount(document);
})(window);
