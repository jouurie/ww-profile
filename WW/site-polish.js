/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* Shared heading anatomy; content-specific views retain their own controls. */
(function(){'use strict';
  var descriptions={"brothers":["같은 얼굴의 25세 쌍둥이가 운전·장부와","바깥 대응·안쪽 단속을 나눠 맡습니다."],"truck":["로즈 형제의 집이자 일터, 은신처인","검은 18륜 피터빌트입니다."],"world":["1996~1999년, 종이 지도책·무전·로그북을 쓰고","현금으로 모텔을 이용하던 미국입니다."],"npc":["브로커와 모텔 지배인, 트럭커 등","도로에서 마주치는 10명을 소개합니다."],"openings":["이야기를 시작할 시점과","상황을 고릅니다."],"guide":["진행 방식과 설정,","명령어와 상태창 사용법을 설명합니다."],"radio":["도로 위에서 함께 듣는 12곡입니다."]};
  function mount(){
    document.querySelectorAll('main>.panel:not(#intro)').forEach(function(panel){
      var title=panel.querySelector('h2');if(!title)return;
      var head=title.closest('.section-head,.ww-npc-heading-row,.ww-openings-heading');
      if(!head){head=document.createElement('header');title.before(head);head.append(title);}
      head.classList.add('ww-section-head');
      head.querySelectorAll('.eyebrow').forEach(function(label){label.remove();});
      title.classList.add('ww-section-title');
      var desc=head.querySelector('.head-desc');
      if(!desc){desc=document.createElement('p');desc.className='head-desc';head.append(desc);}
      var parts=descriptions[panel.id];if(!parts)return;
      desc.replaceChildren();parts.forEach(function(text,index){if(index)desc.append(document.createTextNode(' '));var phrase=document.createElement('span');phrase.className='ww-desc-phrase';phrase.textContent=text;desc.append(phrase);});
    });
  }
  var sharedTip, atlasTooltip;
  function polishTooltip(element){
    if(!element.matches||!element.matches('main [title],.ww-site-header [title]')||element.tagName==='IFRAME')return;
    var text=element.getAttribute('title');if(!text)return;
    element.removeAttribute('title');
    if(element.querySelector('.ww-key-action'))return;
    if(!element.getAttribute('aria-label')||element.dataset.wwTooltipLabel==='owned'){element.setAttribute('aria-label',text);element.dataset.wwTooltipLabel='owned';}
    element.dataset.wwTooltip=text;element.classList.add('ww-tooltip-host');
  }
  function placeTooltip(event){
    atlasTooltip=false;
    var host=event.target.closest&&event.target.closest('.ww-tooltip-host');if(!host){sharedTip.classList.remove('is-visible');return;}
    sharedTip.textContent=host.dataset.wwTooltip;
    var box=host.getBoundingClientRect(),width=sharedTip.getBoundingClientRect().width,height=sharedTip.getBoundingClientRect().height;
    var top=box.bottom+height+12>innerHeight?Math.max(8,box.top-height-8):box.bottom+8;
    var atlas=matchMedia('(max-width: 640px)').matches&&host.matches('.ww-atlas-pin')&&host.closest('.ww-road-atlas');
    if(atlas){
      var map=atlas.getBoundingClientRect();
      top=map.top-height-8;
      if(top<8)top=map.bottom+8;
      if(top+height>innerHeight-8){sharedTip.classList.remove('is-visible');return;}
      atlasTooltip=true;
    }
    sharedTip.style.left=Math.max(width/2+12,Math.min(document.documentElement.clientWidth-width/2-12,box.left+box.width/2))/wwFit()+'px';
    sharedTip.style.top=top/wwFit()+'px';
    sharedTip.classList.add('is-visible');
  }
  function hideTooltip(event){
    if(event.relatedTarget&&event.relatedTarget.closest&&event.relatedTarget.closest('.ww-tooltip-host')===event.target.closest('.ww-tooltip-host'))return;
    sharedTip.classList.remove('is-visible');
  }
  function tooltips(){
    sharedTip=document.createElement('span');sharedTip.className='ww-html-tooltip';sharedTip.setAttribute('aria-hidden','true');document.body.append(sharedTip);
    document.addEventListener('pointerover',placeTooltip);document.addEventListener('focusin',placeTooltip);
    document.addEventListener('pointerout',hideTooltip);document.addEventListener('focusout',hideTooltip);
    document.addEventListener('scroll',function(){if(atlasTooltip)sharedTip.classList.remove('is-visible');},{passive:true,capture:true});
    document.querySelectorAll('main [title],.ww-site-header [title]').forEach(polishTooltip);
    new MutationObserver(function(records){records.forEach(function(record){if(record.type==='attributes')polishTooltip(record.target);else record.addedNodes.forEach(function(node){if(node.nodeType!==1)return;polishTooltip(node);node.querySelectorAll('[title]').forEach(polishTooltip);});});}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['title']});
  }
  /* Informational tags respond to a touch without gaining action semantics. */
  var pressedTrait;
  function releaseTrait(){if(pressedTrait){pressedTrait.removeAttribute('data-ww-trait-pressed');pressedTrait=null;}}
  document.addEventListener('pointerdown',function(event){
    if(event.pointerType==='mouse')return;
    releaseTrait();
    var trait=event.target.closest&&event.target.closest('#brothers .ww-profile-c .ww-profile-traits>li,#intro .kw-chip,#npc .ww-npc-traits>.ww-npc-trait');
    if(trait){pressedTrait=trait;trait.setAttribute('data-ww-trait-pressed','');}
  },{passive:true});
  ['pointerup','pointercancel','scroll'].forEach(function(type){document.addEventListener(type,releaseTrait,{passive:true,capture:true});});
  document.addEventListener('pointerout',function(event){if(pressedTrait&&event.pointerType!=='mouse'&&!pressedTrait.contains(event.relatedTarget))releaseTrait();},{passive:true});
  window.addEventListener('blur',releaseTrait);

  let touchPressed;
  function clearTouchPress() {
    touchPressed?.removeAttribute('data-ww-touch-pressed');
    touchPressed = null;
  }
  const touchPressOptions = { passive: true, capture: true };
  document.addEventListener('touchstart', event => {
    clearTouchPress();
    touchPressed = event.target.closest?.('.ww-start-trigger, .chapter-nav a[href], button:not(:disabled)');
    touchPressed?.setAttribute('data-ww-touch-pressed', '');
  }, touchPressOptions);
  for (const type of ['touchend', 'touchcancel', 'pointercancel', 'scroll']) {
    document.addEventListener(type, clearTouchPress, touchPressOptions);
  }
  window.addEventListener('blur', clearTouchPress);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearTouchPress();
  });

  /* Match photo-rail controls to actual thumbnail borders, excluding rail scrollbars. */
  function photoRailArrows(){
    var rails=new Set(),pending=0;
    function measure(){
      pending=0;
      rails.forEach(function(rail){
        if(!rail.isConnected){rails.delete(rail);resize.unobserve(rail);return;}
        var shell=rail.parentElement,items=Array.from(rail.children).filter(function(item){return item.matches('.wwtruck-thumbnail, .ww-npc-catalog-thumb')&&item.getClientRects().length;});
        if(!items.length||!shell.getClientRects().length)return;
        var boxes=items.map(function(item){return item.getBoundingClientRect();}),top=Math.min.apply(null,boxes.map(function(box){return box.top;})),bottom=Math.max.apply(null,boxes.map(function(box){return box.bottom;}));
        var values={'--ww-photo-arrow-height':(bottom-top)/wwFit()+'px','--ww-photo-arrow-top':(top-shell.getBoundingClientRect().top)/wwFit()+'px'};
        Object.keys(values).forEach(function(key){if(shell.style.getPropertyValue(key)!==values[key])shell.style.setProperty(key,values[key]);});
      });
    }
    function schedule(){if(!pending)pending=requestAnimationFrame(measure);}
    var resize=new ResizeObserver(schedule);
    function scan(){document.querySelectorAll('#truck .wwtruck-thumbnail-strip, #npc .ww-npc-catalog-rail').forEach(function(rail){if(rails.has(rail))return;rails.add(rail);resize.observe(rail);Array.from(rail.children).forEach(function(item){resize.observe(item);});});schedule();}
    new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('resize',schedule,{passive:true});document.addEventListener('load',schedule,true);
    window.addEventListener('hashchange',schedule);if(document.fonts)document.fonts.ready.then(schedule);
    scan();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',photoRailArrows,{once:true});else photoRailArrows();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){mount();tooltips();},{once:true});else{mount();tooltips();}
})();

/* Local background-first preview; shared by the existing entrypoints. */
(function () {
  var script = document.createElement('script');
  script.src = new URL('scene-backdrop.js?v=20261203-cockpit1', document.currentScript.src).href;
  document.head.append(script);
})();


/* Short, one-shot accents on the existing reading surfaces. */
(() => {
  const install = () => {
    if (!document.body.classList.contains('ww-landing') && !document.querySelector('#main > #truck')) return;
    const main = document.querySelector('main');
    if (!main || !window.IntersectionObserver || !Element.prototype.animate) return;

    const observed = new Map();
    const seen = new Set();
    const groups = [
      ['rule', '.panel:not(#home) .ww-section-head, #world .ww-places-heading'],
      ['label', '.panel:not(#home) .piece-head > .sq-label, .panel:not(#home) .clipboard-head > .sq-label, .panel:not(#home) .wwtruck-spec > span, #brothers .ww-cdl-kicker, #world .ww-broadsheet-dateline'],
      ['card', '#world #world-mosaic .paper-piece, #brothers .brother-dossier, #brothers .profile-sheet']
    ];
    const routeKey = host => host.closest('#main > .panel')?.id || 'home';
    const ease = 'cubic-bezier(.224,.611,.363,1)';

    function play(element, frames, duration, delay, kind) {
      if (document.hidden) return;
      const animation = element.animate(frames, { duration, delay, easing: ease, fill: 'backwards' });
      animation.id = 'chapter-accent-' + kind;
    }

    function line(host) {
      const rule = document.createElement('span');
      rule.setAttribute('aria-hidden', 'true');
      rule.setAttribute('data-chapter-accent-line', '');
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      Object.assign(rule.style, {
        position: 'absolute', display: 'block', insetInlineStart: '0',
        insetBlockEnd: '-1px', inlineSize: 'min(42px, 16%)', blockSize: '2px',
        background: 'var(--brass)', pointerEvents: 'none', transformOrigin: 'left center'
      });
      host.append(rule);
      return rule;
    }

    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      visible.forEach((entry, index) => {
        const host = entry.target;
        const record = observed.get(host);
        if (!record) return;
        observer.unobserve(host);
        observed.delete(host);
        const first = !seen.has(record.key);
        seen.add(record.key);
        const delay = Math.min(index * 38, 114);
        if (record.kind === 'rule') {
          const rule = line(host);
          if (first) play(rule, [
            { opacity: .2, transform: 'scaleX(.14)' },
            { opacity: 1, transform: 'scaleX(1)' }
          ], 280, delay, 'rule');
          return;
        }
        if (!first) return;
        if (record.kind === 'card') {
          play(host, [{ opacity: .78, translate: '0 12px' }, { opacity: 1, translate: '0 0' }], 260, delay + 48, 'card');
        } else {
          play(host, [{ opacity: .45 }, { opacity: 1 }], 210, delay + 55, 'label');
        }
      });
    }, { root: null, rootMargin: '0px 0px -8% 0px', threshold: .03 });

    const registered = new WeakSet();
    function scan() {
      for (const host of observed.keys()) {
        if (host.isConnected) continue;
        observer.unobserve(host);
        observed.delete(host);
      }
      for (const [kind, selector] of groups) {
        const counts = new Map();
        main.querySelectorAll(selector).forEach(host => {
          const route = routeKey(host);
          const index = counts.get(route) || 0;
          counts.set(route, index + 1);
          if (registered.has(host) || host.closest('a,button,summary,[role="button"]')) return;
          registered.add(host);
          observed.set(host, { kind, key: route + ':' + kind + ':' + index });
          observer.observe(host);
        });
      }
    }

    scan();
    new MutationObserver(changes => {
      if (changes.some(change => [...change.addedNodes, ...change.removedNodes]
        .some(node => node.nodeType === 1 && !node.hasAttribute('data-chapter-accent-line')))) scan();
    }).observe(main, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once: true });
  else install();
})();
