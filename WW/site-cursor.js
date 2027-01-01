/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
'use strict';

(() => {
  const media = matchMedia('(hover:hover) and (pointer:fine)');
  const canvas = document.createElement('canvas');
  canvas.id = 'ww-site-cursor';
  canvas.hidden = true;
  canvas.inert = true;
  canvas.setAttribute('aria-hidden', 'true');
  const supportsPopover = typeof canvas.showPopover === 'function';
  if (supportsPopover) canvas.setAttribute('popover', 'manual');
  document.body.append(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let owner = null;
  let previousInline = null;
  let layer = null;
  let shown = false;
  let mode = '';
  let last = null;
  let down = false;
  let scale = 0;
  let tracking = 0;

  function restoreNative() {
    if (!owner) return;
    owner.removeAttribute('data-ww-cursor-target');
    if (previousInline && owner.style.getPropertyValue('cursor') === 'none' && owner.style.getPropertyPriority('cursor') === 'important') {
      if (previousInline.value) owner.style.setProperty('cursor', previousInline.value, previousInline.priority);
      else owner.style.removeProperty('cursor');
    }
    owner = null;
    previousInline = null;
  }

  function hide() {
    restoreNative();
    last = null;
    down = false;
    canvas.hidden = true;
    if (supportsPopover && canvas.matches(':popover-open')) canvas.hidePopover();
    shown = false;
    layer = null;
    if (tracking) cancelAnimationFrame(tracking);
    tracking = 0;
  }

  function show(target) {
    const topLayer = target.closest('dialog:modal, [popover]:popover-open');
    // Manual and inert: this overlay never focuses, dismisses, or intercepts an application control.
    // Reorder it only when a different application top-layer surface is entered.
    if (topLayer !== layer && supportsPopover && canvas.matches(':popover-open')) canvas.hidePopover();
    if (topLayer && !supportsPopover) return false;
    canvas.hidden = false;
    if (supportsPopover && !canvas.matches(':popover-open')) {
      try { canvas.showPopover(); }
      catch { canvas.hidden = true; return false; }
    }
    layer = topLayer;
    shown = true;
    return true;
  }

  function classify(target) {
    const cursor = getComputedStyle(target).cursor;
    if (!['auto', 'default', 'pointer'].includes(cursor)) return '';
    if (target.closest('[disabled], [aria-disabled="true"]')) return 'default';
    const link = target.closest('a[href], area[href]');
    if (link && !link.matches('[role="button"], [role="tab"]')) return 'link';
    return cursor === 'pointer' ? 'control' : 'default';
  }

  function paint(next) {
    const dpr = Math.min(window.devicePixelRatio || 1, 8);
    if (scale === dpr && mode === next) return;
    if (scale !== dpr) {
      canvas.width = Math.round(32 * dpr);
      canvas.height = Math.round(32 * dpr);
      scale = dpr;
    }
    mode = next;
    canvas.dataset.cursorMode = mode;
    ctx.setTransform(canvas.width / 32, 0, 0, canvas.height / 32, 0, 0);
    ctx.clearRect(0, 0, 32, 32);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.fillStyle = next.endsWith('-pressed') ? '#929296' : next.startsWith('control') ? '#c4c4c6' : '#f4f4f5';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (next.startsWith('link')) {
      // A familiar pointing hand, with the precise hotspot at the index tip.
      // Its silhouette itself identifies links, with no symbol or badge.
      ctx.moveTo(10, 2);
      ctx.bezierCurveTo(8.3, 2, 7.5, 3.4, 7.5, 5);
      ctx.lineTo(7.5, 17);
      ctx.lineTo(5.1, 13.9);
      ctx.bezierCurveTo(4, 12.8, 2.5, 13.1, 2, 14.3);
      ctx.bezierCurveTo(1.6, 15.2, 2.1, 16.2, 2.8, 17.2);
      ctx.lineTo(9, 26.2);
      ctx.bezierCurveTo(10.2, 28, 11.8, 29, 14.4, 29);
      ctx.lineTo(20.2, 29);
      ctx.bezierCurveTo(23.1, 29, 25.5, 25.4, 25.5, 21.8);
      ctx.lineTo(25.5, 15.4);
      ctx.bezierCurveTo(25.5, 13.6, 23.2, 12.4, 21.7, 13.8);
      ctx.lineTo(21.7, 13.1);
      ctx.bezierCurveTo(21.7, 10.7, 18.7, 10.2, 17, 12.4);
      ctx.lineTo(17, 11.1);
      ctx.bezierCurveTo(17, 8.8, 13.6, 8.2, 12.5, 10.9);
      ctx.lineTo(12.5, 5);
      ctx.bezierCurveTo(12.5, 3.4, 11.8, 2, 10, 2);
    } else {
      // Original Rhodes triangle: 32×32 artboard, hotspot 2,2, 1.5px outline.
      ctx.moveTo(2, 2);
      ctx.lineTo(5, 23);
      ctx.lineTo(17, 15);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  function update(x, y, target) {
    if (!media.matches || !document.hasFocus() || document.hidden || !(target instanceof Element) || target === canvas || target.closest('iframe,textarea,[contenteditable]:not([contenteditable="false"]),input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]):not([type="range"])')) {
      hide(); return;
    }
    if (target !== owner) restoreNative();
    // A reclassified target's genuine CSS cursor must not be read through our suppression.
    let kind;
    if (owner === target) kind = mode.replace(/-pressed$/, '');
    else kind = classify(target);
    if (!kind || !show(target)) { hide(); return; }
    if (!owner) {
      owner = target;
      target.setAttribute('data-ww-cursor-target', '');
      if (getComputedStyle(target).cursor !== 'none' && target.style) {
        previousInline = { value: target.style.getPropertyValue('cursor'), priority: target.style.getPropertyPriority('cursor') };
        target.style.setProperty('cursor', 'none', 'important');
      }
      if (getComputedStyle(target).cursor !== 'none') { hide(); return; }
    }
    last = { x, y };
    paint(kind + (down && kind !== 'default' ? '-pressed' : ''));
    // One transparent, inert overlay follows the real hotspot; no physical input is synthesized.
    canvas.style.transform = `translate3d(${x - (kind === 'link' ? 10 : 2)}px, ${y - 2}px, 0)`;
    if (!tracking) tracking = requestAnimationFrame(trackStationaryPointer);
  }

  function trackStationaryPointer() {
    tracking = 0;
    if (!last || !shown) return;
    const { x, y } = last;
    const target = document.elementFromPoint(x, y);
    // The normal route transitions and continuously moving controls can change
    // the real target without another pointermove. Rebind only when it changes.
    if (target !== owner) update(x, y, target);
    if (last && shown && !tracking) tracking = requestAnimationFrame(trackStationaryPointer);
  }

  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') { hide(); return; }
    update(event.clientX, event.clientY, event.target);
  }, { passive: true, capture: true });
  document.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse') { hide(); return; }
    down = event.button === 0;
    update(event.clientX, event.clientY, event.target);
  }, { passive: true, capture: true });
  document.addEventListener('pointerup', event => {
    down = false;
    if (event.pointerType === 'mouse') update(event.clientX, event.clientY, event.target);
    else hide();
  }, { passive: true, capture: true });
  document.addEventListener('pointercancel', hide, { passive: true, capture: true });
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) hide(); }, { passive: true, capture: true });
  window.addEventListener('blur', hide);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); });
  media.addEventListener('change', () => { if (!media.matches) hide(); });
  // A scroll or route/modal change can move interactive elements underneath a stationary pointer.
  document.addEventListener('scroll', () => {
    if (!last) return;
    const { x, y } = last;
    update(x, y, document.elementFromPoint(x, y));
  }, { passive: true, capture: true });
  document.addEventListener('toggle', () => {
    if (!shown || !last) return;
    const { x, y } = last;
    update(x, y, document.elementFromPoint(x, y));
  }, { capture: true });
})();
