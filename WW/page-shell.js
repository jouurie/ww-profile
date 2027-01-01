/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* Keep the existing home and section URLs inside one document and one header. */
(function (global) {
  'use strict';
  if (global.WWPageShell) return;
  /* 브라우저의 부드러운 스크롤은 윈도우 애니메이션이 꺼져 있으면 튀므로 직접 옮긴다. 만지면 그 자리에서 멈춘다. */
  var glides = new WeakMap();
  global.WWGlide = function (scroller, to) {
    if (glides.has(scroller)) glides.get(scroller)();
    var fromTop = scroller.scrollTop, fromLeft = scroller.scrollLeft;
    var limit = function (value, most, now) { return value === undefined ? now : Math.max(0, Math.min(most, value)); };
    var toTop = limit(to.top, scroller.scrollHeight - scroller.clientHeight, fromTop);
    var toLeft = limit(to.left, scroller.scrollWidth - scroller.clientWidth, fromLeft);
    var far = Math.max(Math.abs(toTop - fromTop), Math.abs(toLeft - fromLeft));
    if (far < 1) return;
    var snap = scroller.style.scrollSnapType, next = 0, spent = 0, last = 0, duration = Math.min(760, 340 + far * .15);
    var touches = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'hashchange', 'popstate'];
    function stop() {
      cancelAnimationFrame(next);
      scroller.style.scrollSnapType = snap;
      touches.forEach(function (type) { removeEventListener(type, stop, true); });
      glides.delete(scroller);
    }
    scroller.style.scrollSnapType = 'none';
    glides.set(scroller, stop);
    touches.forEach(function (type) { addEventListener(type, stop, { capture: true, passive: true }); });
    next = requestAnimationFrame(function step(time) {
      spent += last ? Math.min(34, time - last) : 0; last = time;
      var share = Math.min(1, spent / duration), eased = 1 - Math.pow(1 - share, 4);
      scroller.scrollTop = fromTop + (toTop - fromTop) * eased;
      scroller.scrollLeft = fromLeft + (toLeft - fromLeft) * eased;
      if (share < 1) next = requestAnimationFrame(step); else stop();
    });
  };
  var root = new URL('../', document.currentScript.src);
  var home = new URL(root.href);
  var legacyHome = new URL('WW/', root);
  var detail = new URL('preview-argon/', root);
  var entries = [new URL('kr/', root), new URL('jp/', root), home, legacyHome, detail];
  // The language switch changes the address between kr/ and jp/, so read it each time.
  function currentEntry() { return entries.find(function (base) { return entry(location, base); }); }
  var panels = new Set(['intro', 'brothers', 'truck', 'world', 'npc', 'openings', 'guide', 'radio']);
  function entry(url, base) { return url.pathname === base.pathname || url.pathname === base.pathname + 'index.html'; }
  function resolve(href) {
    var url = new URL(href || location.href, location.href);
    if (url.origin !== home.origin || !entries.some(function (base) { return entry(url, base); })) return null;
    var key = url.hash.slice(1);
    if (!key) return { view: 'home', key: key };
    if (key === 'home') return { view: 'home', key: key };
    if (panels.has(key)) return { view: key, key: key };
    if (/^guide-[a-z0-9-]+$/i.test(key)) return { view: 'guide', key: key };
    return null;
  }
  function canonical(url, state) {
    var target = new URL((currentEntry() || home).href);
    target.search = url.search;
    if (state.view !== 'home') target.hash = url.hash;
    return target;
  }

  // Slide the live panels directly; no asynchronous page snapshot is required.
  var pageTurnSequence = 0;
  var pageTurnAnimation = null;
  var pageTurnOrder = ['home', 'intro', 'brothers', 'truck', 'world', 'npc', 'openings', 'guide', 'radio'];
  var pageTurnSupported = typeof document.documentElement.animate === 'function';
  if (pageTurnSupported && /^https?:$/.test(location.protocol)) document.documentElement.classList.add('ww-page-slides');
  function clearPageTurn() {
    var html = document.documentElement;
    var wasTurning = html.classList.contains('ww-page-turn');
    html.classList.remove('ww-page-turn');
    delete html.dataset.wwPageDirection;
    html.style.removeProperty('--ww-page-top');
    if (wasTurning) global.dispatchEvent(new CustomEvent('ww-page-transition', { detail: { active: false } }));
  }
  function cancelPageTurn() {
    pageTurnSequence++;
    var cancel = pageTurnAnimation;
    pageTurnAnimation = null;
    if (cancel) cancel();
    else clearPageTurn();
  }
  function renderNavigation(update, previous, next) {
    cancelPageTurn();
    var main = document.getElementById('main');
    var outgoing = main && main.querySelector('.panel:not([hidden])');
    var from = pageTurnOrder.indexOf(previous && previous.view);
    var to = pageTurnOrder.indexOf(next.view);
    if (!outgoing || !pageTurnSupported || from < 0 || to < 0 || from === to || next.key.indexOf('guide-') === 0) {
      update();
      return;
    }
    var sequence = pageTurnSequence;
    var html = document.documentElement;
    html.classList.add('ww-page-turn');
    global.dispatchEvent(new CustomEvent('ww-page-transition', { detail: { active: true } }));
    var oldBox = outgoing.getBoundingClientRect();
    var oldDisplay = getComputedStyle(outgoing).display;
    var header = document.querySelector('.ww-site-header');
    var headerBottom = Math.max(0, header ? header.getBoundingClientRect().bottom : 0);
    var forward = to > from;
    html.dataset.wwPageDirection = forward ? 'next' : 'previous';
    html.style.setProperty('--ww-page-top', headerBottom / wwFit() + 'px');
    var incoming, effects = [], savedProperties = [], savedInert = outgoing.getAttribute('inert'), done = false;
    function finish() {
      if (done) return;
      done = true;
      effects.forEach(function (effect) { effect.cancel(); });
      outgoing.classList.remove('ww-page-leaving');
      if (incoming) incoming.classList.remove('ww-page-arriving');
      savedProperties.forEach(function (item) {
        if (item.value) outgoing.style.setProperty(item.name, item.value, item.priority);
        else outgoing.style.removeProperty(item.name);
      });
      if (savedInert === null) outgoing.removeAttribute('inert');
      else outgoing.setAttribute('inert', savedInert);
      if (pageTurnAnimation === finish) pageTurnAnimation = null;
      clearPageTurn();
    }
    pageTurnAnimation = finish;
    try {
      update();
      global.scrollTo({ top: 0, behavior: 'instant' });
      incoming = document.getElementById(next.view);
      if (!incoming || incoming.hidden || incoming === outgoing) { finish(); return; }
      var values = {
        '--ww-page-x': oldBox.left / wwFit() + 'px', '--ww-page-y': oldBox.top / wwFit() + 'px',
        '--ww-page-width': oldBox.width / wwFit() + 'px', '--ww-page-height': oldBox.height / wwFit() + 'px',
        '--ww-page-display': oldDisplay
      };
      Object.keys(values).forEach(function (name) {
        savedProperties.push({ name: name, value: outgoing.style.getPropertyValue(name), priority: outgoing.style.getPropertyPriority(name) });
        outgoing.style.setProperty(name, values[name]);
      });
      outgoing.inert = true;
      outgoing.classList.add('ww-page-leaving');
      incoming.classList.add('ww-page-arriving');
      function slide(element, start, end, id) {
        var effect = element.animate([
          { transform: 'translate3d(' + start + '%,0,0)' },
          { transform: 'translate3d(' + end + '%,0,0)' }
        ], { duration: 216, easing: 'cubic-bezier(.224,.611,.363,1)', fill: 'both' });
        effect.id = id;
        effects.push(effect);
        return effect.finished.catch(function () {});
      }
      Promise.all([
        slide(outgoing, 0, forward ? -100 : 100, 'ww-page-out'),
        slide(incoming, forward ? 100 : -100, 0, 'ww-page-in')
      ]).then(function () { if (sequence === pageTurnSequence) finish(); });
    } catch (_) { finish(); }
  }
  // History and new selections cancel stale slides before restoring the current panel.
  global.addEventListener('popstate', cancelPageTurn, true);
  global.addEventListener('hashchange', function (event) { if (event.isTrusted) cancelPageTurn(); }, true);
  global.addEventListener('pagehide', cancelPageTurn);
  function navigate(href, replace) {
    var target = new URL(href, location.href), state = resolve(target.href);
    if (!state || !currentEntry() || !/^https?:$/.test(location.protocol)) return false;
    target = canonical(target, state);
    if (target.href === location.href) {
      if (panels.has(state.key)) global.scrollTo({ top: 0, behavior: 'instant' });
      return true;
    }
    var previous = location.href;
    var previousView = resolve(previous);
    history[replace ? 'replaceState' : 'pushState'](history.state, '', target.href);
    // Keep section and guide listeners together in their established order.
    renderNavigation(function () {
      global.dispatchEvent(new HashChangeEvent('hashchange', { oldURL: previous, newURL: target.href }));
    }, previousView, state);
    return true;
  }
  global.WWPageShell = Object.freeze({ resolve: resolve, navigate: navigate, home: home.href, detail: detail.href, entrypoint: currentEntry()?.href });
  var initial = resolve();
  if (initial && /^https?:$/.test(location.protocol)) {
    var normalized = canonical(new URL(location.href), initial);
    if (normalized.href !== location.href) history.replaceState(history.state, '', normalized.href);
  }
  document.body.classList.toggle('ww-landing', initial?.view === 'home');
  var footer = document.querySelector('body > footer');
  if (footer) {
    function sizeFooter() {
      var height = footer.getBoundingClientRect().height;
      if (height > 0) document.documentElement.style.setProperty('--site-footer-height', height / wwFit() + 'px');
    }
    sizeFooter();
    if (global.ResizeObserver) new ResizeObserver(sizeFooter).observe(footer);
    else global.addEventListener('resize', sizeFooter, { passive: true });
  }
  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var scrollTop = event.target.closest && event.target.closest('[data-scroll-top]');
    if (scrollTop) {
      event.preventDefault();
      global.WWGlide(document.scrollingElement, { top: 0 });
      return;
    }
    var anchor = event.target.closest && event.target.closest('a[href]');
    if (!anchor || anchor.hasAttribute('download') || anchor.target && anchor.target !== '_self') return;
    if (anchor.classList.contains('skip')) {
      var main = document.getElementById('main');
      if (main) { event.preventDefault(); main.scrollIntoView(); main.focus({ preventScroll: true }); }
      return;
    }
    if (navigate(anchor.href)) {
      event.preventDefault();
      var menu = anchor.closest('details'); if (menu) menu.open = false;
    }
  });

  // Preflight the persistent reader's hidden sections without opening an iframe or player.
  function warmReader() {
    var later = function (callback) {
      if (global.requestIdleCallback) global.requestIdleCallback(callback, { timeout: 750 });
      else global.setTimeout(callback, 50);
    };
    var previews = [
      'WW/intro-preview/elyn.html?v=20261219-scrollbar',
      'WW/status-preview/status'+(document.documentElement.dataset.wwLang==='ja'?'-ja':'')+'.html?v=20261231-status'
    ];
    // Let the actual hidden panels share the browser's image cache.
    if (!navigator.connection?.saveData) {
      var artwork = new Set();
      document.querySelectorAll('main > section img[loading=lazy][src]').forEach(function (image) {
        if (image.closest('section[hidden]')) image.fetchPriority = 'low';
        image.loading = 'eager';
        if (artwork.has(image.src)) return;
        artwork.add(image.src);
        image.decode?.().catch(function () {});
      });
    }
    later(function () {
      if (document.fonts) {
        [['700 1em PayboocFont', '이용 가이드'], ['400 1em Mujeokhaebeong', '로즈 형제'],
          ['700 1em Mujeokhaebeong', '로즈 형제'], ['400 1em Taenada', '도입부 장면'],
          ['400 1em Anton', 'WYATT WADE RHODES 123']].forEach(function (face) {
          document.fonts.load(face[0], face[1]).catch(function () {});
        });
      }
      if (navigator.connection && navigator.connection.saveData) return;
      previews.forEach(function (href) {
        var hint = document.createElement('link');
        hint.rel = 'prefetch';
        hint.href = new URL(href, root).href;
        hint.fetchPriority = 'low';
        document.head.append(hint);
      });
    });
  }
  // Deferred scripts still have to mount the galleries during "interactive".
  if (document.readyState === 'complete') warmReader();
  else document.addEventListener('DOMContentLoaded', warmReader, { once: true });
})(window);
