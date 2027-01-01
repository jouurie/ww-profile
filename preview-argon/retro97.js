/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
'use strict';

(() => {
  const log = 'RHODES FREIGHT LOG · 1996—1999';
  const header = document.querySelector('.ww-site-header') || document.body;
  const masthead = header.querySelector('.masthead');
  const nav = header.querySelector('.chapter-nav');
  const main = document.getElementById('main');
  const home = document.getElementById('home');
  const panels = [...main.querySelectorAll(':scope > .panel')];
  const characterSummary = masthead.querySelector('details.characters > summary');

  const langSwitch = masthead.querySelector('[data-ww-lang-switch]');
  if (langSwitch) {
    const page = document.documentElement;
    const guide = document.getElementById('guide');
    const buttons = langSwitch.querySelectorAll('.r-lang-btn');
    const platformAttrs = ['data-wg-category-platform', 'data-wg-status-platform'];
    const platformButtons = platformAttrs.map(attr => 'button[' + attr + ']').join(',');
    const isLanguage = lang => lang === 'ko' || lang === 'ja';
    const get = () => page.dataset.wwLang;

    function selectElyn() {
      if (get() !== 'ja' || !guide) return;
      for (const attr of platformAttrs) {
        const button = guide.querySelector('button[' + attr + '="elyn"]');
        // The tab row itself stays hidden until a platform is chosen.
        if (button && !button.parentElement.parentElement.closest('[hidden]') && button.getAttribute('aria-selected') !== 'true') {
          button.click();
        }
      }
    }

    function set(lang, persist = false) {
      if (!isLanguage(lang)) return;
      const changed = get() !== lang;
      page.dataset.wwLang = lang;
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
      }
      if (persist) {
        try { localStorage.setItem('ww-lang', lang); } catch {}
      }
      selectElyn();
      if (changed) window.dispatchEvent(new CustomEvent('ww-lang-change', { detail: { lang } }));
    }

    // kr/ and jp/ sit side by side, so the text changes in place and only the address moves.
    function choose(lang) {
      if (!isLanguage(lang)) return;
      const target = new URL(lang === 'ja' ? '../jp/index.html' : '../kr/index.html', window.location.href);
      target.hash = window.location.hash;
      if (window.location.protocol === 'file:') {
        try { localStorage.setItem('ww-lang', lang); } catch {}
        if (lang !== get()) window.location.replace(target.href);
        return;
      }
      target.pathname = target.pathname.replace(/index\.html$/, '');
      history.replaceState(history.state, '', target.href);
      set(lang, true);
    }

    window.WWLang = { get, set: lang => set(lang) };
    set(get() === 'ja' ? 'ja' : 'ko');

    for (const button of buttons) {
      button.addEventListener('click', () => choose(button.dataset.lang));
    }
    window.addEventListener('popstate', () => {
      const folder = /\/(kr|jp)\/(?:index\.html)?$/.exec(window.location.pathname);
      if (folder) set(folder[1] === 'jp' ? 'ja' : 'ko');
    });
    guide?.addEventListener('click', selectElyn);
    guide?.addEventListener('keydown', event => {
      if (get() !== 'ja' || !event.target.closest(platformButtons)) return;
      // The guide's keyboard navigation still includes the CSS-hidden NODY button.
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);
    window.addEventListener('hashchange', selectElyn);
    window.addEventListener('popstate', selectElyn);
    document.addEventListener('DOMContentLoaded', selectElyn, { once: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const tooltip = document.querySelector('body > .ww-html-tooltip');
    if (!tooltip || !characterSummary) return;
    new MutationObserver(() => {
      tooltip.toggleAttribute('data-r-character-tooltip', tooltip.textContent === characterSummary.dataset.wwTooltip);
    }).observe(tooltip, { childList: true });
  }, { once: true });

  // A masked word can be disclosed once without moving its inline text.
  for (const word of document.querySelectorAll("#openings .ww-opening-masked-word:not(details)")) {
    word.tabIndex = 0;
    word.setAttribute("role", "button");
    word.setAttribute("aria-label", "가려진 문구 공개");
    const reveal = () => {
      if (word.hasAttribute("data-ww-revealed")) return;
      word.setAttribute("data-ww-revealed", "");
      word.removeAttribute("aria-label");
      word.setAttribute("aria-disabled", "true");
    };
    word.addEventListener("click", reveal);
    word.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      reveal();
    });
  }

  // Demand the faces used by initially hidden routes from the persistent page.
  if (document.fonts) {
    for (const [face, sample] of [
      ['800 40px Paperlogy', '도로와 생활'],
      ['400 11px "Courier Prime"', 'SECTION 02 / 08'],
      ['700 11px "Courier Prime"', 'CH.19'],
      ['400 22px VT323', 'PLAY 00:00:00:00']
    ]) {
      document.fonts.load(face, sample).catch(() => {});
    }
  }

  if (!masthead.querySelector(".r-masthead-meta")) {
    const mastheadMeta = document.createElement("p");
    mastheadMeta.className = "r-masthead-meta";
    mastheadMeta.textContent = "1996—1999 · I-80 · US-50 · US-66 · CB CH.19";
    masthead.append(mastheadMeta);
  }

  const links = [...nav.querySelectorAll(':scope > a')];
  const mobileNav = matchMedia('(max-width: 720px)');
  for (const link of links) {
    const number = link.querySelector('small');
    const label = document.createElement('span');
    label.className = 'r-nav-label';
    for (const node of [...link.childNodes]) {
      if (node !== number) label.append(node);
    }
    link.append(label);

    const id = link.hash.slice(1);
    const panel = document.getElementById(id);
    const heading = panel?.querySelector(id === 'intro' ? '.stamp-bar' : '.ww-section-head');
    if (!heading) continue;
    const section = document.createElement('span');
    section.textContent = `SECTION ${number.textContent} / ${String(links.length).padStart(2, '0')}`;
    if (id === 'intro') {
      const route = document.createElement('div');
      route.className = 'r-intro-route';
      route.append(...heading.children);
      heading.classList.add('r-section-meta');
      heading.append(section, route);
      continue;
    }
    const meta = document.createElement('div');
    meta.className = 'r-section-meta';
    const series = document.createElement('span');
    series.textContent = log;
    meta.append(section, series);
    heading.prepend(meta);
    const title = heading.querySelector('h2, .ww-section-title');
    if (title) title.dataset.chapter = number.textContent;
  }

  function updateIndicator(behavior) {
    const current = nav.querySelector('a[aria-current="page"]');
    if (current) {
      const box = current.getBoundingClientRect();
      const x = (box.left - nav.getBoundingClientRect().left) / wwFit() - nav.clientLeft + nav.scrollLeft;
      nav.style.setProperty('--nav-x', `${x}px`);
      nav.style.setProperty('--nav-w', `${box.width / wwFit()}px`);
      if (behavior && mobileNav.matches && nav.clientWidth) {
        const max = nav.scrollWidth - nav.clientWidth;
        const clamped = Math.max(0, Math.min(max, x + (box.width - nav.clientWidth) / 2));
        if (Math.abs(nav.scrollLeft - clamped) > 1) { if (behavior === 'instant') nav.scrollLeft = clamped; else window.WWGlide(nav, { left: clamped }); }
      }
    }
    nav.style.setProperty('--r-tab-visible', current ? '1' : '0');
  }

  const syncNavLayout = () => updateIndicator('instant');

  syncNavLayout();
  nav.classList.add('r-nav-ready');
  requestAnimationFrame(() => {
    syncNavLayout();
    nav.classList.add('r-nav-moving');
  });
  new MutationObserver(() => updateIndicator('smooth')).observe(nav, {
    subtree: true, attributes: true, attributeFilter: ['aria-current']
  });
  if (typeof ResizeObserver === 'function') {
    const navResize = new ResizeObserver(syncNavLayout);
    navResize.observe(nav);
    links.forEach(link => navResize.observe(link));
  } else {
    window.addEventListener('resize', syncNavLayout, { passive: true });
  }
  document.fonts?.ready.then(syncNavLayout);
  mobileNav.addEventListener('change', syncNavLayout);
  window.addEventListener('hashchange', () => requestAnimationFrame(() => updateIndicator('smooth')));

  const openingSpeakerColors = new Map([
    ['rgb(16, 206, 217)', 'var(--wyatt-ink)'],
    ['rgb(255, 75, 75)', 'var(--stamp)']
  ]);
  document.addEventListener('focusin', event => {
    const preview = event.target.closest('.ww-opening-preview[open]');
    if (!preview) return;
    for (const line of preview.querySelectorAll('.ww-opening-dialogue')) {
      const color = openingSpeakerColors.get(line.style.color);
      if (color) line.style.color = color;
    }
  });

  const intro = document.getElementById('intro');
  const waybillHeader = intro?.querySelector('.paper-clipboard-piece > .clipboard-head');
  if (waybillHeader) {
    const cashStamp = document.createElement('span');
    cashStamp.className = 'r-waybill-stamp';
    cashStamp.setAttribute('aria-hidden', 'true');
    cashStamp.textContent = 'CASH ONLY';
    waybillHeader.append(cashStamp);
    if (typeof IntersectionObserver === 'function') {
      cashStamp.classList.add('r-stamp-pending');
      let fallback;
      function reveal() {
        window.clearTimeout(fallback);
        cashStamp.classList.replace('r-stamp-pending', 'r-stamp-thunk');
        observer.disconnect();
        routeObserver.disconnect();
      }
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !intro.hidden) reveal();
      });
      function syncStamp() {
        window.clearTimeout(fallback);
      if (!intro.hidden) fallback = window.setTimeout(reveal, 400);
      }
      const routeObserver = new MutationObserver(syncStamp);
      routeObserver.observe(intro, { attributes: true, attributeFilter: ['hidden'] });
      observer.observe(cashStamp);
      syncStamp();
    }
  }

  const stamp = home.querySelector('.r-timecode').firstChild;
  const broadcast = home.querySelector('.r-hero-broadcast');
  const radio = document.getElementById('radio');
  const meter = radio?.querySelector('.r-deck-instruments');
  const cassetteBay = radio?.querySelector('#cassette-window');
  let lastRadioIndex = window.WWRadioEngine?.state.index;
  let cassetteTimer;

  function stopCassetteSwap() {
    window.clearTimeout(cassetteTimer);
    if (radio) delete radio.dataset.swap;
  }

  if (cassetteBay) {
    window.addEventListener('ww-radio-state', ({ detail }) => {
      const index = detail?.index;
      if (!Number.isInteger(index) || lastRadioIndex === index) return;
      const initialized = lastRadioIndex !== undefined;
      lastRadioIndex = index;
      if (!initialized || radio.hidden || document.hidden || cassetteBay.hasAttribute('data-offscreen')) return;

      const interrupted = Boolean(radio.dataset.swap);
      stopCassetteSwap();
      // Commit the reset before replaying the eject keyframes after a rapid selection.
      if (interrupted) void cassetteBay.offsetWidth;
      radio.dataset.swap = 'ejecting';
      cassetteTimer = window.setTimeout(() => {
        radio.dataset.swap = 'inserting';
        cassetteTimer = window.setTimeout(stopCassetteSwap, 340);
      }, 220);
    });
  }
  const cabbar = home.querySelector('.ww-home-cabbar');
  const crawl = cabbar?.querySelector(".r-crawl");
  let measureCrawl = () => {};
  let crawlInView = typeof IntersectionObserver !== 'function';
  let stampInView = crawlInView;
  let started = false;
  let clockFrame = 0;
  let elapsed = 0;
  let lastTick;

  if (crawl) {
    const track = crawl.querySelector(".r-crawl-track");
    const original = track.firstElementChild;
    const duplicate = original.cloneNode(true);
    duplicate.setAttribute("aria-hidden", "true");
    track.append(duplicate);
    crawl.toggleAttribute("data-paused", true);

    let measuredWidth = 0;
    measureCrawl = () => {
      const width = original.getBoundingClientRect().width;
      if (!width || width === measuredWidth) return;
      measuredWidth = width;
      crawl.style.setProperty('--r-crawl-time', `${width / 60}s`);
      crawl.toggleAttribute('data-running', true);
    };

    if (typeof ResizeObserver === 'function') new ResizeObserver(measureCrawl).observe(original);
    document.fonts?.ready.then(measureCrawl);
  }

  function tick(now) {
    if (lastTick !== undefined) elapsed += now - lastTick;
    lastTick = now;
    const frames = Math.floor(elapsed * 30 / 1000);
    const seconds = Math.floor(frames / 30);
    const value = [Math.floor(seconds / 3600) % 100, Math.floor(seconds / 60) % 60, seconds % 60, frames % 30]
      .map(part => String(part).padStart(2, '0')).join(':');
    // Keep clock ticks out of the shared rail's child-list observer.
    if (stamp.data !== value) stamp.data = value;
    clockFrame = requestAnimationFrame(tick);
  }

  function syncHome() {
    const visible = !home.hidden && !document.hidden;
    if (!started && visible) {
      started = true;
      home.classList.add('r-home-entry');
      window.setTimeout(() => home.classList.remove('r-home-entry'), 1100);
    }
    if (home.hidden) home.classList.remove('r-home-entry');
    crawl?.toggleAttribute('data-paused', !visible || !crawlInView);
    broadcast?.toggleAttribute('data-paused', !visible || !stampInView);
    if (visible && stampInView) {
      if (!clockFrame) clockFrame = requestAnimationFrame(tick);
    } else if (clockFrame) {
      cancelAnimationFrame(clockFrame);
      clockFrame = 0;
      lastTick = undefined;
    }
  }

  if (typeof IntersectionObserver === 'function') {
    const stampHost = stamp.parentElement.parentElement;
    meter?.toggleAttribute('data-offscreen', true);
    cassetteBay?.toggleAttribute('data-offscreen', true);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === stampHost) stampInView = entry.isIntersecting;
        else if (entry.target === meter) meter.toggleAttribute('data-offscreen', !entry.isIntersecting);
        else if (entry.target === cassetteBay) cassetteBay.toggleAttribute('data-offscreen', !entry.isIntersecting);
        else crawlInView = entry.isIntersecting;
      }
      syncHome();
    });
    observer.observe(stampHost);
    if (crawl) observer.observe(crawl);
    if (meter) observer.observe(meter);
    if (cassetteBay) observer.observe(cassetteBay);
  }

  const backdrop = document.createElement('div');
  backdrop.className = 'r-scene-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  backdrop.hidden = true;
  const sceneMedia = document.createElement('div');
  sceneMedia.className = 'r-scene-media';
  backdrop.append(sceneMedia);
  document.body.prepend(backdrop);

  const imgChest = 'https://cdn.imgchest.com/files/';
  const truckDusk = imgChest + '860206c7a235.png';
  const dinerDusk = imgChest + 'ef72bbb9167f.png';
  const scenes = {
    intro: [truckDusk],
    brothers: [imgChest + 'ffda658d4a16.png', imgChest + '24f1f2d40601.png'],
    truck: [truckDusk],
    world: [imgChest + '23fcabb993d2.webp'],
    npc: [imgChest + '712860a9ff09.png'],
    openings: [imgChest + '087260cae7e1.png'],
    guide: [dinerDusk],
    radio: [dinerDusk]
  };
  const sceneSelectors = {
    truck: '#wwtruck-viewer img',
    world: '#place-image',
    npc: '.ww-npc-catalog-card:not([hidden]) .ww-npc-catalog-image'
  };
  let sceneKey = '';
  let sceneRequest = 0;
  let sceneFrame = 0;
  let detailSelection;
  let imageLock;
  let bezelLock;

  function stopImageLock() {
    imageLock?.cancel();
    bezelLock?.cancel();
  }

  function syncDetailImage(route, photo, source) {
    const previous = detailSelection;
    if (previous && previous.route === route && previous.photo === photo && previous.source === source) return;

    const selection = { route, photo, source };
    detailSelection = selection;
    stopImageLock();
    if (!previous?.photo || previous.route !== route || !source || !photo?.animate || document.hidden) return;

    const frame = photo.closest('.wwtruck-visual, .ww-place-stage, .ww-npc-photo');
    if (!frame) return;

    photo.decode().then(() => {
      if (detailSelection !== selection || !photo.isConnected || photo.src !== source ||
          currentPanel?.id !== route || currentPanel.hidden || document.hidden) return;

      let bezel = frame.querySelector(':scope > .r-image-lock');
      if (!bezel) {
        bezel = document.createElement('span');
        bezel.className = 'r-image-lock';
        bezel.setAttribute('aria-hidden', 'true');
        frame.append(bezel);
      }

      imageLock = photo.animate(
        [{ opacity: .72 }, { opacity: 1 }],
        { duration: 237, easing: 'ease-out' }
      );
      bezelLock = bezel.animate([{ opacity: .85 }, { opacity: 0 }], { duration: 237 });
    }).catch(() => {});
  }

  function loadSceneImage(source) {
    const image = new Image();
    image.alt = '';
    image.src = source;
    return image.decode().then(() => image);
  }

  function syncBackdrop() {
    sceneFrame = 0;
    const route = currentPanel?.id;
    const selector = sceneSelectors[route];
    const photo = selector && currentPanel.querySelector(selector);
    const source = photo?.src || photo?.currentSrc;
    syncDetailImage(route, photo, source);

    const fallback = scenes[route];
    if (!fallback) {
      sceneRequest++;
      sceneKey = '';
      backdrop.hidden = true;
      sceneMedia.replaceChildren();
      return;
    }

    const urls = source?.startsWith(imgChest) ? [source] : fallback;
    const key = [route, ...urls].join('|');
    if (key === sceneKey) return;
    sceneKey = key;
    const request = ++sceneRequest;

    Promise.allSettled(urls.map((url, index) => loadSceneImage(url).catch(() => {
      if (url !== fallback[index]) return loadSceneImage(fallback[index]);
      return null;
    }))).then(results => {
      if (request !== sceneRequest) return;
      const images = results.flatMap(result => result.status === 'fulfilled' && result.value ? [result.value] : []);
      if (!images.length) return;

      const layer = document.createElement('div');
      layer.className = 'r-scene-layer';
      layer.dataset.route = route;
      if (images.length === 2) layer.classList.add('r-scene-split');
      layer.append(...images);
      const previous = sceneMedia.lastElementChild;
      sceneMedia.append(layer);
      backdrop.hidden = false;
      if (previous) window.setTimeout(() => previous.remove(), 480);
    });
  }

  function scheduleBackdrop() {
    if (!sceneFrame) sceneFrame = requestAnimationFrame(syncBackdrop);
  }

  const sceneChanges = new MutationObserver(scheduleBackdrop);
  for (const id of Object.keys(sceneSelectors)) {
    const panel = document.getElementById(id);
    if (panel) sceneChanges.observe(panel, {
      subtree: true, childList: true, attributes: true,
      attributeFilter: ['src', 'srcset', 'hidden', 'aria-current']
    });
  }

  // The shell's arriving class lasts 220 ms. The sweep runs to completion above it.
  const tracking = document.createElement('div');
  tracking.className = 'r-tracking';
  tracking.setAttribute('aria-hidden', 'true');
  document.body.append(tracking);
  let sweep;
  let jitter;
  let currentPanel = panels.find(panel => !panel.hidden);

  const routes = new MutationObserver(() => {
    const next = panels.find(panel => panel.classList.contains('ww-page-arriving') && !panel.hidden)
      || panels.find(panel => !panel.hidden);
    if (next === currentPanel) return;
    currentPanel = next;
    if (next !== radio) stopCassetteSwap();
    stopImageLock();
    scheduleBackdrop();
    syncHome();
    if (next === home) measureCrawl();
    if (!next || document.hidden || !tracking.animate) return;
    sweep?.cancel();
    jitter?.cancel();
    sweep = tracking.animate({ translate: ['0 0', '0 calc(100dvh + 18px)'] }, { duration: 519 });
    jitter = next.animate({ translate: ['0 0', '2px 0', '-1px 0', '0 0'] }, { duration: 136 });
  });

  panels.forEach(panel => routes.observe(panel, { attributes: true, attributeFilter: ['class', 'hidden'] }));
  document.addEventListener('visibilitychange', () => {
    meter?.toggleAttribute('data-background', document.hidden);
    if (document.hidden) {
      stopCassetteSwap();
      stopImageLock();
    }
    syncHome();
  });
  meter?.toggleAttribute('data-background', document.hidden);
  measureCrawl();
  syncHome();
  scheduleBackdrop();
})();
