/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* WW live motion: page entrances, content swaps and pointer response.
   Every effect starts from an offset and ends at the design's own position,
   so the page stays complete when this file is missing. */
(() => {
  'use strict';
  const main = document.getElementById('main');
  if (!main || !main.animate) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const HEAVY = 'cubic-bezier(.162,1.083,.304,1)', SPRING = 'cubic-bezier(.304,1.504,.501,1)', BRAKE = 'cubic-bezier(.124,.804,.203,1)';
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const shown = el => el && el.isConnected && el.checkVisibility() && el.getBoundingClientRect().width > 0;
  const inView = el => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };

  /* Bold distance, no waiting: the reply is readable within a few frames of the press. */
  const PACE = .78, WAIT = .22, READABLE = .2;
  const running = new Map();
  function play(el, frames, duration, delay = 0, easing = HEAVY) {
    if (!shown(el) || document.hidden) return;
    running.get(el)?.cancel();
    const a = el.animate(frames, { duration: duration * PACE, delay: delay * WAIT, easing, fill: 'backwards' });
    running.set(el, a);
    a.onfinish = a.oncancel = () => { if (running.get(el) === a) running.delete(el); };
    return a;
  }
  const from = (el, start, duration, delay, easing) => play(el, [start, ...('opacity' in start ? [{ opacity: 1, offset: READABLE }] : []), { translate: '0 0', rotate: '0deg', scale: 1, opacity: 1 }], duration, delay, easing);
  const each = (list, start, duration, step, base = 0, easing) => list.filter(shown).slice(0, 14).forEach((el, i) => from(el, typeof start === 'function' ? start(i) : start, duration, base + i * step, easing));

  function jolt(el, size = 7) {
    play(el, [
      { translate: '0 0' }, { translate: `${size}px ${-size * .5}px`, offset: .15 }, { translate: `${-size * .8}px ${size * .5}px`, offset: .35 },
      { translate: `${size * .45}px ${-size * .2}px`, offset: .6 }, { translate: '0 0' }
    ], 360, 0, 'ease-out');
  }

  const beam = document.createElement('div');
  beam.className = 'ww-live-beam';
  beam.setAttribute('aria-hidden', 'true');
  document.body.append(beam);
  let beamRun;
  function sweep(back) {
    beamRun?.cancel();
    const path = ['translateX(-60vw) skewX(-16deg)', 'translateX(125vw) skewX(-16deg)'];
    if (back) path.reverse();
    beamRun = beam.animate([{ transform: path[0], opacity: 1 }, { transform: path[1], opacity: 1 }], { duration: 758, easing: 'cubic-bezier(.401,.104,.402,1)' });
  }

  /* Section pages: the number is stamped, and the blow pushes the title out beside it. */
  const DROP = 'cubic-bezier(.601,.002,.901,.503)', SETTLE = 150;
  function heading(panel) {
    const title = $('h2', panel);
    if (!shown(title) || document.hidden) return;
    const mark = title.animate([
      { opacity: 0, transform: 'scale(2.1) rotate(-7deg)', offset: 0 }, { opacity: 1, transform: 'scale(2.1) rotate(-7deg)', offset: .01, easing: DROP }, { transform: 'scale(.94) rotate(0deg)', offset: .5 }, { transform: 'scale(1.03)', offset: .74 }, { opacity: 1, transform: 'scale(1)' }
    ], { duration: 236, delay: SETTLE, pseudoElement: '::before', fill: 'backwards' });
    /* The title's own letters move as one block; the number and the rule keep their places. */
    const words = title.dataset.chapter && split(title, true);
    if (!words) { mark.cancel(); from(title, { translate: '-90px 0', opacity: 0 }, 460, 0, BRAKE); }
    else {
      const run = words.parts[0].animate([{ translate: '-.9em 0', opacity: 0 }, { opacity: 1, offset: .3 }, { translate: '.05em 0', offset: .62 }, { translate: '0 0', opacity: 1 }], { duration: 270, delay: SETTLE + 92, easing: BRAKE, fill: 'backwards' });
      run.finished.then(words.join, words.join);
    }
    from($('.head-desc', panel), { translate: '-40px 0', opacity: 0 }, 420, 420);
  }
  /* Letters are parted only while they move, at the places the unbroken text gives them. */
  const parted = new WeakMap();
  function split(el, whole) {
    parted.get(el)?.();
    if (!shown(el)) return;
    const nodes = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) if (walk.currentNode.data.trim()) nodes.push(walk.currentNode);
    if (!nodes.length) return;
    const spots = [], range = document.createRange(), parts = [];
    if (!whole) for (const n of nodes) spots.push([...n.data].map((ch, i) => { range.setStart(n, i); range.setEnd(n, i + 1); return range.getBoundingClientRect().left; }));
    const swaps = nodes.map(n => {
      const box = document.createElement('span');
      box.className = 'ww-strike' + (whole ? ' is-whole' : '');
      n.replaceWith(box);
      if (whole) { box.append(n); parts.push(box); }
      else for (const word of n.data.split(/(\s+)/)) {
        if (!word.trim()) { box.append(word); continue; }
        const run = document.createElement('span');
        run.className = 'ww-strike-word';
        for (const ch of word) { const s = document.createElement('span'); s.textContent = ch; run.append(s); parts.push(s); }
        box.append(run);
      }
      return [box, n];
    });
    if (!whole) {
      /* Give back the kerning that separate letters lose. */
      const fit = wwFit(), want = nodes.flatMap((n, k) => spots[k].filter((_, i) => n.data[i].trim())), have = parts.map(s => s.getBoundingClientRect().left);
      parts.forEach((s, i) => { s.style.left = (want[i] - have[i]) / fit + 'px'; });
    }
    const join = () => { if (parted.get(el) !== join) return; parted.delete(el); for (const [box, n] of swaps) box.replaceWith(n); };
    parted.set(el, join);
    return { parts, join };
  }
  function type(el, start, step, late = 0) {
    if (document.hidden) return;
    const cut = split(el);
    if (!cut) return;
    const runs = cut.parts.map((s, i) => s.animate([
      { opacity: 0, scale: start, rotate: `${i % 2 ? 6 : -6}deg`, offset: 0 }, { opacity: 1, scale: start, rotate: `${i % 2 ? 6 : -6}deg`, offset: .01, easing: DROP }, { scale: .95, rotate: '0deg', offset: .62 }, { opacity: 1, scale: 1, rotate: '0deg' }
    ], { duration: 104, delay: late + i * step, fill: 'backwards' }).finished);
    Promise.all(runs).then(cut.join, cut.join);
  }

  /* The parked truck: its own painted lamps go dark, then the ignition brings them back.
     Lamp positions are pixels of the 1672 x 941 arrival picture. */
  const row = (y, ...xs) => xs.map(x => [x, y]), column = (x, ...ys) => ys.map(y => [x, y]);
  const LAMPS = [
    [30, 24, [[977, 248], [1018, 239], [1044, 234], [1072, 230], [1102, 226], [1155, 219]]],
    [18, 90, [[1172, 167], [1218, 166], [1262, 159], [1345, 149]]],
    [18, 120, column(1120, 403, 421, 439, 457, 475, 494)],
    [18, 190, column(1170, 560, 578, 597, 617, 637, 657)],
    [15, 150, row(540, 1169, 1222, 1247, 1269, 1338, 1358, 1383, 1405, 1424, 1441, 1458, 1475)]
  ];
  const HEADS = [[682, 535, 56, 40], [941, 529, 64, 42]];
  let rig, night, bulbs = [], heads = [], beams = [], glare = [], cold = false;
  function buildRig() {
    const image = $('#home .hero-image');
    if (!image) return;
    const make = (name, x, y, w, h) => {
      const el = document.createElement('i');
      el.className = name;
      if (w) el.style.cssText = `left:${(x - w / 2) / 16.72}%;top:${(y - h / 2) / 9.41}%;width:${w / 16.72}%;height:${h / 9.41}%`;
      frame.append(el);
      return el;
    };
    rig = document.createElement('div');
    rig.className = 'ww-rig is-cold';
    rig.setAttribute('aria-hidden', 'true');
    rig.dataset.motion = image.dataset.motion;
    const frame = document.createElement('div');
    frame.className = 'ww-rig-frame';
    rig.append(frame);
    night = make('ww-rig-night');
    image.after(rig);
    window.WWMotion?.refresh(rig);
    cold = true;
    /* The first paint carries only the dark sheet; the lamps are hung right after it. */
    const painted = new Promise(done => requestAnimationFrame(() => setTimeout(done)));
    const begin = performance.now(), awake = () => { if (document.hidden) document.addEventListener('visibilitychange', awake, { once: true }); else setTimeout(ignite, Math.max(0, 240 - (performance.now() - begin))); };
    painted.then(() => hangLamps(image, frame, make));
    Promise.all([painted, image.decode?.()]).then(awake, () => { cold = false; rig.classList.remove('is-cold'); });
  }
  function hangLamps(image, frame, make) {
    beams = HEADS.map(([x, y]) => { const el = make('ww-rig-beam'); el.style.cssText = `right:${(1672 - x) / 16.72}%;top:${y / 9.41}%`; return el; });
    /* The same loaded picture, brighter, seen only where the headlights fall. */
    const lit = new Image();
    lit.className = 'ww-rig-lit'; lit.alt = ''; lit.draggable = false; lit.dataset.imageViewer = 'off'; lit.src = image.currentSrc || image.src;
    frame.append(lit);
    beams.push(lit);
    for (const [size, start, spots] of LAMPS) spots.forEach(([x, y], i) => bulbs.push({
      at: start + i * 18, off: make('ww-rig-off', x, y, size, size), on: make('ww-rig-on', x, y, size * 4.5, size * 4.5)
    }));
    heads = HEADS.map(([x, y, w, h]) => make('ww-rig-off is-head', x, y, w, h));
    glare = HEADS.map(([x, y]) => make('ww-rig-glare', x, y, 230, 230));
  }
  function ignite() {
    if (!rig || (slam && !slam.lit) || (cold && !$('#home .hero-image').complete)) return;
    cold = false;
    rig.classList.remove('is-cold');
    if (!shown(rig) || document.hidden) return;
    const run = (el, frames, duration, delay, easing = 'ease-out') => el.animate(frames, { duration, delay, easing, fill: 'backwards' });
    run(night, [{ opacity: .66 }, { opacity: .5, offset: .55, easing: 'cubic-bezier(.301,.002,.202,1)' }, { opacity: 0 }], 640, 0, 'linear');
    for (const { at, off, on } of bulbs) {
      run(off, [{ opacity: 1 }, { opacity: 0 }], 60, at);
      run(on, [{ opacity: 0 }, { opacity: 1, offset: .18 }, { opacity: 0 }], 420, at);
    }
    for (const el of heads) run(el, [{ opacity: 1 }, { opacity: .2, offset: .25 }, { opacity: .8, offset: .45 }, { opacity: 0 }], 130, 330, 'linear');
    for (const el of [...glare, ...beams]) run(el, [{ opacity: 0, offset: 0 }, { opacity: 1, offset: .16 }, { opacity: .8, offset: .45 }], 460, 380);
    for (const el of [$('#home .hero-image'), rig]) el.animate([
      { translate: '0 0' }, { translate: '3px -4px', offset: .14 }, { translate: '-3px 3px', offset: .32 }, { translate: '2px -2px', offset: .54 }, { translate: '-1px 1px', offset: .76 }, { translate: '0 0' }
    ], { duration: 340, delay: 380, easing: 'ease-out' });
  }
  function highBeams() {
    for (const el of [...glare, ...beams]) el.animate([{ opacity: 1, offset: 0 }, { opacity: .15, offset: .3 }, { opacity: 1, offset: .46 }, { opacity: .85, offset: .7 }], { duration: 480, easing: 'linear' });
  }
  function watchTruck() {
    const stage = $('#home .ww-home-hero');
    if (!rig || !stage) return;
    let queued = 0;
    stage.addEventListener('pointermove', event => {
      if (!fine.matches || queued) return;
      queued = requestAnimationFrame(() => {
        queued = 0;
        const r = rig.firstChild.getBoundingClientRect(), x = (event.clientX - r.left) / r.width, y = (event.clientY - r.top) / r.height;
        const over = x > .37 && x < .97 && y > (x < .53 ? .38 : .08) && y < .82 && !event.target.closest?.('a, button, .ww-home-telemetry, .ww-home-cabbar');
        rig.classList.toggle('is-awake', over);
        if (over) rig.style.setProperty('--ww-aim', ((.67 - x) * 22).toFixed(2) + 'deg');
      });
    });
    stage.addEventListener('pointerleave', () => { cancelAnimationFrame(queued); queued = 0; rig.classList.remove('is-awake'); });
  }

  /* The name is struck across the whole window, one letter at a time, then every word
     shrinks onto its own place in the home title. Positions are read from the real title. */
  const STRIKE = 34, WHIP = 90;
  let slam = null;
  function openSlam() {
    const title = $('#home-title'), home = $('#home');
    const type = performance.getEntriesByType('navigation')[0]?.type;
    /* Once per tab, so coming back does not replay it; a reload does. */
    let seen = false;
    try { seen = type !== 'reload' && sessionStorage.getItem('ww-name-struck') === '1'; } catch {}
    if (!title || !home || home.hidden || !['', '#', '#home'].includes(location.hash) || type === 'back_forward' || seen || scrollY > 40) return;
    const root = document.documentElement, layer = document.createElement('div'), sheet = document.createElement('div'), stage = document.createElement('div');
    layer.className = 'ww-slam'; layer.setAttribute('aria-hidden', 'true');
    sheet.className = 'ww-slam-sheet'; stage.className = 'ww-slam-stage';
    layer.append(sheet, stage);
    document.body.append(layer);
    root.classList.add('ww-slamming');
    let words = [], moves = [], landing = false;
    const close = () => {
      if (!slam) return;
      slam = null;
      root.classList.remove('ww-slamming', 'ww-slam-lifting');
      rig?.classList.remove('is-warmed');
      layer.remove();
      removeEventListener('keydown', skip, true); removeEventListener('wheel', skip); removeEventListener('resize', resized); removeEventListener('hashchange', close);
    };
    const give = () => { if (slam && !words.length) { close(); ignite(); } };
    const skip = event => { if (event.type === 'wheel') event.preventDefault(); if (event.type === 'keydown' && /^(?:Shift|Control|Alt|Meta)$/.test(event.key)) return; if (words.length) land(); else give(); };
    /* Phones report a resize for the address bar too; only a new width moves the title. */
    const wide = innerWidth, resized = () => { if (innerWidth !== wide && words.length) land(); };
    slam = { close };
    layer.addEventListener('pointerdown', skip);
    addEventListener('keydown', skip, true); addEventListener('wheel', skip, { passive: false });
    addEventListener('resize', resized); addEventListener('hashchange', close);

    const zoom = () => layer.getBoundingClientRect().width / layer.offsetWidth || 1;
    const ink = document.createElement('canvas').getContext('2d');
    /* Where a word of the real title stands: left edge, cap top and letter offsets. */
    function read(node, z) {
      const s = getComputedStyle(node.parentElement), size = parseFloat(s.fontSize), range = document.createRange(), boxes = [];
      for (let i = 0; i < node.data.length; i++) { range.setStart(node, i); range.setEnd(node, i + 1); boxes.push(range.getBoundingClientRect()); }
      ink.font = `400 200px ${s.fontFamily}`;
      const m = ink.measureText('H'), up = m.fontBoundingBoxAscent / 200, down = m.fontBoundingBoxDescent / 200, cap = m.actualBoundingBoxAscent / 200;
      const scale = boxes[0].height / z / ((up + down) * size) || 1, real = size * scale;
      return { text: node.data, color: s.color, size: real, up, down, cap, left: boxes[0].left / z, right: boxes[boxes.length - 1].right / z,
        top: boxes[0].top / z + (up - cap) * real, at: boxes.map(b => (b.left - boxes[0].left) / z / real) };
    }
    const nodes = () => {
      const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT), found = [];
      while (walk.nextNode()) if (walk.currentNode.data.trim()) found.push(walk.currentNode);
      return found;
    };
    function strike() {
      const z = zoom(), W = layer.offsetWidth, H = layer.offsetHeight, real = nodes().map(n => read(n, z));
      if (real.length !== 4) return give();
      const [wyatt, and, wade, rhodes] = real, tall = H > W, gap = Math.min(W, H) * (tall ? .045 : .034);
      const rows = tall ? [[wyatt], [and, wade], [rhodes]] : [[wyatt, and, wade], [rhodes]];
      const span = r => r[r.length - 1].right - r[0].left, lead = r => r[r.length - 1], height = rows.reduce((h, r) => h + lead(r).cap * lead(r).size / span(r), 0);
      const width = Math.min(W * .92, (H * .9 - gap * (rows.length - 1)) / height), left = (W - width) / 2;
      /* On a tall window the letters are drawn out to fill it and spring back as they shrink. */
      const draw = tall ? Math.min(1.85, Math.max(1, (H * .86 - gap * (rows.length - 1)) / (width * height))) : 1;
      let y = (H - width * height * draw - gap * (rows.length - 1)) / 2;
      for (const r of rows) {
        const k = width / span(r);
        for (const w of r) {
          const el = document.createElement('div'), size = w.size * k;
          el.className = 'ww-slam-word';
          const lift = ((1 - w.up - w.down) / 2 + w.up - w.cap) * size;
          w.x = left + (w.left - r[0].left) * k; w.y = y + (w.top - lead(r).top) * k * draw; w.big = size; w.w = (w.right - w.left) * k; w.h = w.cap * size * draw; w.draw = draw;
          el.style.cssText = `left:${w.x}px;top:${w.y - lift}px;font-size:${size}px;color:${w.color};transform-origin:0 ${lift}px;transform:scale(1, ${draw})`;
          w.letters = [...w.text].map((ch, i) => {
            const s = document.createElement('span');
            s.textContent = ch; s.style.left = w.at[i] + 'em';
            el.append(s);
            return s;
          });
          w.el = el; stage.append(el);
        }
        y += lead(r).cap * lead(r).size * k * draw + gap;
      }
      words = real;
      const run = (el, frames, options) => { const a = el.animate(frames, { fill: 'backwards', ...options }); moves.push(a); return a; };
      const shots = [[wyatt], [and, wade], [rhodes]].map(list => {
        const a = list[0], b = list[list.length - 1], w = b.x + b.w - a.x, s = Math.min(W * .95 / w, H * .86 / b.h, 3.4);
        const at = (k, dx = 0, dy = 0) => `translate(${W / 2 - (a.x + w / 2) * s * k + dx}px, ${H / 2 - (b.y + b.h / 2) * s * k + dy}px) scale(${s * k})`;
        return { letters: list.flatMap(o => o.letters), at };
      });
      const beats = [], shake = Math.min(W, H) * .012;
      let t = 40;
      shots.forEach((shot, i) => {
        const start = t;
        shot.letters.forEach((el, n) => run(el, [
          { opacity: 0, scale: 1.9, rotate: `${n % 2 ? 5 : -5}deg`, offset: 0 }, { opacity: 1, scale: 1.9, rotate: `${n % 2 ? 5 : -5}deg`, offset: .01, easing: 'cubic-bezier(.601,.002,.901,.503)' },
          { opacity: 1, scale: .952, rotate: '0deg', offset: .6 }, { opacity: 1, scale: 1, rotate: '0deg' }
        ], { duration: 104, delay: start + n * STRIKE }));
        t = start + shot.letters.length * STRIKE + 104;
        beats.push([i ? start + 30 : 0, shot.at(1)], [t - 62, shot.at(1.012)], [t - 40, shot.at(1.024, shake, -shake)], [t - 16, shot.at(1.018, -shake, shake * .6)], [t, shot.at(1.024)]);
        t += i < 2 ? 0 : 50;
      });
      const pull = t, still = pull + 200, total = still + 100;
      beats.push([pull, shots[2].at(1.024)], [still, 'translate(0px, 0px) scale(1)'], [still + 26, `translate(${shake}px, ${-shake}px) scale(1.012)`], [still + 60, `translate(${-shake * .7}px, ${shake * .7}px) scale(1.004)`], [total, 'translate(0px, 0px) scale(1)']);
      run(stage, beats.map(([at, transform], i) => ({ transform, offset: at / total, easing: at === pull ? 'cubic-bezier(.602,.003,.303,1)' : i % 5 === 4 ? BRAKE : 'linear' })), { duration: total, easing: 'linear' }).onfinish = uncover;
      /* Each brother is struck in his own colour until the whole name stands. */
      const tint = (list, color) => list.forEach(w => run(w.el, [{ color: `var(${color})` }, { color: `var(${color})` }], { duration: still }));
      tint([wyatt], '--wyatt'); tint([wade], '--wade');
    }
    /* The page behind is first painted while the name stands still, so a busy first frame is never seen. */
    function uncover() {
      root.classList.add('ww-slam-lifting');
      const begin = performance.now();
      let last = begin, calm = 0;
      const wait = now => {
        if (!slam || landing) return;
        calm = now - last < 28 ? calm + 1 : 0; last = now;
        if ((now - begin > 150 && calm > 4) || now - begin > 1100) land(); else requestAnimationFrame(wait);
      };
      requestAnimationFrame(wait);
    }
    function land() {
      if (!slam || landing) return;
      landing = true;
      root.classList.add('ww-slam-lifting');
      rig?.classList.add('is-warmed');
      layer.style.pointerEvents = 'none';
      for (const a of moves) { a.onfinish = null; a.cancel(); }
      const z = zoom(), real = nodes().map(n => read(n, z));
      const ends = words.map((w, i) => {
        const to = real[i], s = to.size / w.big;
        if (w.draw > 1) {
          /* Stacked words drop in one after another, and shrink ahead of their travel so they never cross. */
          const delay = [110, 0, 0, 200][i], easing = 'cubic-bezier(.402,.002,.102,1)';
          w.el.style.transform = 'none';
          w.el.animate([{ scale: `1 ${w.draw}` }, { scale: `${s} ${s}` }], { duration: i ? 380 : 320, delay, easing: i ? easing : 'cubic-bezier(.202,.602,.102,1)', fill: 'both' });
          return w.el.animate([{ translate: '0px 0px' }, { translate: `${to.left - w.x}px ${to.top - w.y}px` }], { duration: 400, delay, easing, fill: 'both' }).finished;
        }
        return w.el.animate([{ transform: `translate(0px, 0px) scale(1, ${w.draw})` }, { transform: `translate(${to.left - w.x}px, ${to.top - w.y}px) scale(${s}, ${s})` }],
          { duration: 520, delay: i === 3 ? 0 : 26, easing: 'cubic-bezier(.502,.002,.102,1)', fill: 'both' }).finished;
      });
      sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, delay: 60, easing: 'ease-out', fill: 'both' });
      setTimeout(() => { if (slam) slam.lit = true; ignite(); }, 130);
      for (const el of [$('#home .hero-image'), rig]) if (el) play(el, [{ scale: 1.16, offset: 0 }], 1000, 0, BRAKE);
      from($('.r-hero-kicker', home), { translate: '-40px 0', opacity: 0 }, 420, 900, BRAKE);
      const later = words[0].draw > 1 ? 1100 : 0;
      from($('.hero-fact', home), { translate: '-40px 0', opacity: 0 }, 420, 1200 + later, BRAKE);
      from($('.ww-start-trigger', home), { translate: '-40px 0', opacity: 0 }, 420, 1500 + later, BRAKE);
      Promise.all(ends).then(() => { close(); jolt(title, 4); }, close);
    }
    const face = document.fonts.load('400 100px Anton', 'WYATDEROHS&'), late = new Promise((_, no) => setTimeout(no, 900));
    const visible = new Promise(done => { if (!document.hidden) done(); else document.addEventListener('visibilitychange', done, { once: true }); });
    const parsed = new Promise(done => { if (document.readyState === 'complete' || document.readyState === 'interactive') requestAnimationFrame(() => setTimeout(done)); else document.addEventListener('DOMContentLoaded', () => setTimeout(done), { once: true }); });
    Promise.all([Promise.race([face, late]), parsed]).then(() => visible).then(() => { if (!slam) return; setTimeout(close, 5000); strike(); try { sessionStorage.setItem('ww-name-struck', '1'); } catch {} }).catch(() => { if (slam) { close(); ignite(); } });
  }

  /* Each page arrives as the thing it shows. */
  const enter = {
    home() {
      for (const el of [$('#home .hero-image'), rig]) if (el) play(el, [{ scale: 1.16, offset: 0 }], 1000, 0, BRAKE);
      ignite();
    },
    intro(panel) {
      type($('#intro-title', panel), 1.7, 22, SETTLE);
      each($$('.kw-chip', panel), { translate: '0 22px', rotate: '-6deg', opacity: 0 }, 320, 22, 120, SPRING);
      const truck = $('.truck-photo-frame > img', panel);
      if (truck) play(truck, [
        { translate: '46% 0', scale: 1.08 }, { translate: '-1.6% 0', scale: 1.03, offset: .72 }, { translate: '.6% 0', scale: 1.02, offset: .86 }, { translate: '0 0', scale: 1 }
      ], 1050, 60, 'cubic-bezier(.202,.704,.301,1)');
      from($('.key-tag', panel), { translate: '0 -260px', rotate: '-30deg', opacity: 0 }, 620, 420, SPRING);
    },
    brothers(panel) {
      heading(panel);
      const cards = $$('.brother-dossier', panel);
      from(cards[0], { translate: '-70% 60px', rotate: '-14deg', opacity: 0 }, 640, 80, HEAVY);
      from(cards[1], { translate: '70% 60px', rotate: '14deg', opacity: 0 }, 640, 200, HEAVY);
      from($('.profile-sheet', panel), { translate: '0 90px', opacity: 0 }, 520, 300);
    },
    truck(panel) {
      heading(panel);
      const visual = $('.wwtruck-visual > img', panel);
      if (visual) play(visual, [{ translate: '60% 0' }, { translate: '-2% 0', offset: .74 }, { translate: '.7% 0', offset: .88 }, { translate: '0 0' }], 900, 60, 'cubic-bezier(.202,.704,.301,1)');
      each($$('.wwtruck-thumbnail-strip button', panel), { translate: '-60px 0', opacity: 0 }, 360, 40, 100);
      each($$('.wwtruck-caption', panel), { translate: '0 40px', opacity: 0 }, 420, 60, 380);
    },
    world(panel) {
      heading(panel);
      const sheet = $('#world-mosaic', panel);
      if (sheet) play(sheet, [{ rotate: 'x -70deg', scale: '.96', opacity: 0, transformOrigin: '50% 0' }, { opacity: 1, offset: READABLE }, { rotate: 'x 6deg', offset: .7, transformOrigin: '50% 0' }, { rotate: 'x 0deg', scale: '1', transformOrigin: '50% 0' }], 760, 60, 'cubic-bezier(.202,.704,.301,1)');
      each($$('.ww-atlas-pin', panel), { translate: '0 -120px', scale: 1.8, opacity: 0 }, 420, 80, 480, SPRING);
      route();
    },
    npc(panel) {
      heading(panel);
      each($$('.ww-npc-catalog-thumb', panel), { translate: '0 70px', opacity: 0 }, 420, 36, 60, SPRING);
      person(1, SETTLE + 60);
    },
    openings(panel) {
      heading(panel);
      const angle = [-16, 8, 18, 12, -10, 15];
      each($$('.ww-opening-card', panel), i => ({ translate: `${(1 - i % 3) * 80}% 160px`, rotate: angle[i % 6] + 'deg', opacity: 0 }), 620, 70, 60, HEAVY);
    },
    guide(panel) {
      heading(panel);
      each($$('.wg-item-selector > button', panel), { translate: '-36px 0', opacity: 0 }, 300, 18, 40);
      from($('.wg-control-panel', panel), { translate: '70px 0', opacity: 0 }, 420, 60);
    },
    radio(panel) {
      heading(panel);
      const deck = $('.radio-deck-piece', panel);
      if (deck) play(deck, [{ translate: '0 -140px', rotate: '-3deg', opacity: 0 }, { opacity: 1, offset: READABLE }, { translate: '0 8px', rotate: '.6deg', offset: .62 }, { translate: '0 -3px', rotate: '0deg', offset: .82 }, { translate: '0 0', rotate: '0deg' }], 680, 60, 'cubic-bezier(.301,.602,.301,1)');
      each($$('.radio-side-stack > *', panel), { translate: '110px 0', opacity: 0 }, 480, 90, 160);
      each($$('.track-card', panel), i => ({ translate: (i % 2 ? 90 : -90) + 'px 0', opacity: 0 }), 380, 32, 220);
    }
  };

  function route() {
    const line = $('.ww-atlas-overlay polyline');
    if (!shown(line)) return;
    line.setAttribute('pathLength', '1');
    line.animate([{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration: 899, delay: 420, easing: 'ease-in-out', fill: 'backwards' })
      .finished.catch(() => {}).then(() => line.removeAttribute('pathLength'));
  }
  function person(side, late = 0) {
    const card = $$('#npc .ww-npc-catalog-card').find(shown);
    if (!card) return;
    from($('.ww-npc-photo', card), { translate: `${side * -46}% 20px`, rotate: side * -10 + 'deg', opacity: 0 }, 520, 0, HEAVY);
    const name = $('.ww-npc-english', card), big = parseFloat(getComputedStyle(name).fontSize) > 30;
    each([...($('.ww-npc-copy', card)?.children || [])].filter(el => !big || el !== name), { translate: side * 60 + 'px 0', opacity: 0 }, 400, 50, 90);
    if (big) type(name, 1.7, 20, late);
  }

  const order = ['home', 'intro', 'brothers', 'truck', 'world', 'npc', 'openings', 'guide', 'radio'];
  let current = '';
  function arrive() {
    const panel = $$(':scope > .panel', main).find(p => !p.hidden && !p.classList.contains('ww-page-leaving'));
    if (!panel || panel.id === current) return;
    const back = order.indexOf(panel.id) < order.indexOf(current), first = !current;
    current = panel.id;
    requestAnimationFrame(() => {
      if (current !== panel.id) return;
      if (!first) sweep(back);
      if (!(first && panel.id === 'home')) enter[panel.id]?.(panel);
      watchLetters();
    });
  }
  new MutationObserver(arrive).observe(main, { subtree: false, childList: false, attributes: true });
  $$(':scope > .panel', main).forEach(p => new MutationObserver(arrive).observe(p, { attributes: true, attributeFilter: ['hidden'] }));

  /* Content swaps: the new content comes from the side that was chosen. */
  const lastIndex = new WeakMap();
  const picks = '.ww-brothers-tabs > button, .ww-road-tabs > button, .wwtruck-category, .wwtruck-thumbnail-strip button, .wg-item-selector > button, .wg-local-tabs > button, .ww-place-selector, .ww-atlas-pin, .track-card';
  document.addEventListener('click', event => {
    const pick = event.target.closest?.(picks);
    if (!pick) return;
    const row = pick.parentElement, index = [...row.children].indexOf(pick), side = index >= (lastIndex.get(row) ?? 0) ? 1 : -1;
    lastIndex.set(row, index);
    swap(pick, side);
  });
  function swap(pick, side) {
    if (pick.matches('.ww-brothers-tabs > button')) {
      const section = $$('#brothers .profile-section').find(shown);
      if (section) each([$('.piece-title', section), ...$$('.kv-stack > *', section)], { translate: side * 90 + 'px 0', opacity: 0 }, 380, 45);
    } else if (pick.matches('.ww-road-tabs > button')) {
      const sheet = $$('#world-mosaic > article').find(shown);
      if (!sheet) return;
      each([$('.piece-title', sheet), ...$$('.kv-stack > *', sheet)], { translate: side * 90 + 'px 0', opacity: 0 }, 380, 50);
      $$('.ww-road-photo > div, .ww-road-atlas, .ww-place-gallery', sheet).forEach((photo, i) => from(photo, { translate: `${side * 40}px 60px`, rotate: side * 5 + 'deg', opacity: 0 }, 520, 80 + i * 70));
      if ($('.ww-road-atlas', sheet)) route();
    } else if (pick.matches('.wwtruck-category')) {
      each($$('.wwtruck-thumbnail-strip button'), { translate: '-60px 0', opacity: 0 }, 340, 34);
    } else if (pick.matches('.wwtruck-thumbnail-strip button')) {
      const image = $('#truck .wwtruck-visual > img');
      if (image) play(image, [{ translate: side * 16 + '% 0' }, { translate: side * -1.4 + '% 0', offset: .7 }, { translate: '0 0' }], 520, 0, 'cubic-bezier(.202,.704,.301,1)');
      each($$('.wwtruck-caption > *'), { translate: side * 60 + 'px 0', opacity: 0 }, 360, 45);
    } else if (pick.matches('.wg-item-selector > button, .wg-local-tabs > button')) {
      const item = $$('#wg-content > .wg-item').find(shown);
      if (item) each([...item.children], { translate: '48px 0', opacity: 0 }, 300, 40);
    } else if (pick.matches('.ww-place-selector, .ww-atlas-pin')) {
      each($$('#place-stage figcaption > *'), { translate: '-70px 0', opacity: 0 }, 420, 70);
    } else if (pick.matches('.track-card')) {
      jolt($('#cassette-window'), 3);
      from($('.tc-num', pick), { translate: '-14px 0', opacity: 0 }, 360, 0, HEAVY);
    }
  }
  let personIndex = 0;
  document.addEventListener('change', event => {
    if (!event.target.matches?.('.ww-npc-state')) return;
    const people = $$('#npc .ww-npc-state'), index = people.indexOf(event.target), side = index >= personIndex ? 1 : -1;
    personIndex = index;
    person(side);
  });

  /* The horn: pressing the truck shakes the whole cab. */
  document.addEventListener('pointerdown', event => {
    const t = event.target;
    if (!t.closest || t.closest('a, button, input, summary, label')) return;
    if (t.closest('#home .ww-home-hero')) {
      for (const el of [$('#home .hero-image'), rig]) jolt(el, 14);
      jolt($('#home-title'), 6);
      highBeams();
    } else if (t.closest('.ww-page-closing')) letters(true);
  });
  $('#radio-play')?.addEventListener('click', () => jolt($('#cassette-window'), 5));

  /* Lean and look */
  let pointerFrame = 0;
  function lean(el, max) {
    if (!el) return;
    el.classList.add('ww-live-tilt');
    el.addEventListener('pointermove', event => {
      if (!fine.matches || pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        const r = el.getBoundingClientRect(), x = (event.clientX - r.left) / r.width * 2 - 1, y = (event.clientY - r.top) / r.height * 2 - 1;
        el.classList.add('is-leaning');
        el.style.setProperty('--ww-tx', (-y).toFixed(3));
        el.style.setProperty('--ww-ty', (x || .001).toFixed(3));
        el.style.setProperty('--ww-ta', (Math.min(1, Math.hypot(x, y)) * max).toFixed(2) + 'deg');
      });
    });
    el.addEventListener('pointerleave', () => {
      cancelAnimationFrame(pointerFrame); pointerFrame = 0;
      el.classList.remove('is-leaning');
      el.style.setProperty('--ww-ta', '0deg');
    });
  }
  function look(frame) {
    if (!frame) return;
    frame.classList.add('ww-live-look');
    frame.addEventListener('pointermove', event => {
      if (!fine.matches) return;
      const labels = $('.wwtruck-plan-labels', frame.parentElement);
      if (labels && labels.childElementCount && shown(labels)) { frame.classList.remove('is-looking'); return; }
      const r = frame.getBoundingClientRect();
      frame.classList.add('is-looking');
      frame.style.setProperty('--ww-lx', (-((event.clientX - r.left) / r.width - .5) * 8).toFixed(2) + '%');
      frame.style.setProperty('--ww-ly', (-((event.clientY - r.top) / r.height - .5) * 8).toFixed(2) + '%');
    });
    frame.addEventListener('pointerleave', () => frame.classList.remove('is-looking'));
  }

  /* Closing word: letters rise under the pointer and roll in when reached. */
  const words = $$('.ww-page-closing-wordmark');
  words.forEach(word => {
    const text = word.textContent;
    word.setAttribute('aria-label', text);
    word.setAttribute('role', 'img');
    word.replaceChildren(...[...text].map(ch => {
      if (ch === ' ') return document.createTextNode(' ');
      const s = document.createElement('span');
      s.className = 'ww-live-letter'; s.textContent = ch; s.setAttribute('aria-hidden', 'true');
      return s;
    }));
    word.addEventListener('pointermove', event => {
      if (!fine.matches) return;
      for (const s of word.children) {
        const r = s.getBoundingClientRect(), d = Math.abs(event.clientX - (r.left + r.width / 2)) / (r.width * 2.4);
        s.style.setProperty('--ww-lift', d < 1 ? (-(1 - d) * r.height * .2).toFixed(1) + 'px' : '0px');
        s.style.color = d < .25 ? 'var(--wade)' : '';
      }
    });
    word.addEventListener('pointerleave', () => { for (const s of word.children) { s.style.removeProperty('--ww-lift'); s.style.color = ''; } });
  });
  let letterSeen = '';
  function letters(force) {
    const word = words.find(shown);
    if (!word || (!force && letterSeen === current)) return;
    letterSeen = current;
    each([...word.children], { translate: '0 70%', rotate: '9deg', opacity: 0 }, 520, 38, 0, SPRING);
  }
  const letterObserver = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) letters(); }, { threshold: .25 });
  function watchLetters() {
    letterSeen = '';
    letterObserver.disconnect();
    const word = words.find(shown);
    if (word) letterObserver.observe(word);
  }

  openSlam();
  buildRig();
  function ready() {
    watchTruck();
    $$('.brother-dossier').forEach(el => lean(el, 9));
    $$('.ww-opening-card').forEach(el => lean(el, 8));
    look($('#truck .wwtruck-visual'));
    look($('#place-stage'));
    $$('#npc .ww-npc-photo, .ww-road-photo > div').forEach(look);
    arrive();
  }
  if (document.readyState === 'loading' || document.readyState === 'interactive') document.addEventListener('DOMContentLoaded', () => setTimeout(ready), { once: true }); else ready();
})();
