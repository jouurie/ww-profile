/* Independent truck gallery; all artwork is newly generated and resolved beside this script. */
(function (global) {
  'use strict';
  var active = null;
  var scriptURL = document.currentScript && document.currentScript.src || document.baseURI;
  var assetBase = new URL('assets/truck-details/', scriptURL).href;
  var categories = [
    { id: 'exterior', label: '외관' }, { id: 'interior', label: '실내' }, { id: 'structure', label: '구조·취침' }
  ];
  var initial = [
    {
      "id": "exterior-overview",
      "title": "외관 전체",
      "group": "exterior",
      "spec": "전체 외관 · Peterbilt 379 계열 커스텀 슬리퍼 트랙터",
      "file": "https://cdn.imgchest.com/files/b7cc7bc6bf45.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/ab1b30efefac.png"
    },
    {
      "id": "exterior-front",
      "title": "정면",
      "group": "exterior",
      "spec": "정면 · 긴 보닛과 전면 그릴",
      "file": "https://cdn.imgchest.com/files/70a8f6d5c792.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/6cdeca298bdd.png"
    },
    {
      "id": "exterior-side",
      "title": "측면·슬리퍼 외관",
      "group": "exterior",
      "spec": "캡 뒤 슬리퍼 외관 · 창·출입부·하부 연료 탱크",
      "file": "https://cdn.imgchest.com/files/d3b8c9a1cdf0.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/c4a1577b6765.png"
    },
    {
      "id": "exterior-rear",
      "title": "후면",
      "group": "exterior",
      "spec": "후면 · 슬리퍼 뒤와 탠덤 후륜",
      "file": "https://cdn.imgchest.com/files/0d55bc4f67af.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/5b1eb2b106b0.png"
    },
    {
      "id": "exhaust-stacks",
      "title": "배기 스택",
      "group": "exterior",
      "spec": "캡 양쪽의 배기 스택",
      "file": "https://cdn.imgchest.com/files/f9392db2f85c.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/2e3c5a95e372.png"
    },
    {
      "id": "tandem-axles",
      "title": "탠덤 후륜",
      "group": "exterior",
      "spec": "뒤쪽의 두 후륜 축",
      "file": "https://cdn.imgchest.com/files/25f495c5f28f.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/b85f02b24c7a.png"
    },
    {
      "id": "fuel-tank",
      "title": "연료 탱크",
      "group": "exterior",
      "spec": "캡 아래 원통형 연료 탱크",
      "file": "https://cdn.imgchest.com/files/5d852c25fd50.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/3c0f82e04085.png"
    },
    {
      "id": "side-steps",
      "title": "사이드 스텝",
      "group": "exterior",
      "spec": "캡 옆 승하차 발판",
      "file": "https://cdn.imgchest.com/files/9fc974d3b629.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/d6908fb6e4ad.png"
    },
    {
      "id": "roof-horns",
      "title": "에어 혼·루프 마커",
      "group": "exterior",
      "spec": "루프 위 에어 혼과 마커등",
      "file": "https://cdn.imgchest.com/files/93c804615314.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/6450e5a3a3e1.png"
    },
    {
      "id": "interior-front",
      "title": "앞좌석 전체",
      "group": "interior",
      "spec": "운전석·조수석 · 사이 통로 약 55~60cm",
      "file": "https://cdn.imgchest.com/files/00b5abef4d14.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/e895547b6f62.png"
    },
    {
      "id": "interior-sleeper",
      "title": "슬리퍼 전체",
      "group": "interior",
      "spec": "차량 뒤쪽을 본 슬리퍼 캡",
      "file": "https://cdn.imgchest.com/files/f1a1889765eb.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/2473fd23296b.png"
    },
    {
      "id": "transverse-bed",
      "title": "가로 침대",
      "group": "interior",
      "spec": "좌우 약 200cm · 앞뒤 약 110~120cm",
      "file": "https://cdn.imgchest.com/files/5d9b7b36f17a.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/15438827aa69.png"
    },
    {
      "id": "upper-storage",
      "title": "상부 수납함",
      "group": "interior",
      "spec": "침대 위쪽 상부 수납",
      "file": "https://cdn.imgchest.com/files/b29c7da2a1ab.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/f4a6652a61a1.png"
    },
    {
      "id": "curtain",
      "title": "커튼",
      "group": "interior",
      "spec": "앞좌석과 슬리퍼 사이의 커튼",
      "file": "https://cdn.imgchest.com/files/a52362449f0d.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/2f377d0d7760.png"
    },
    {
      "id": "fridge-cooler",
      "title": "냉장고·쿨러",
      "group": "interior",
      "spec": "침대 하부의 냉장고와 쿨러",
      "file": "https://cdn.imgchest.com/files/56647a3d9058.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/c98aa85f53e5.png"
    },
    {
      "id": "personal-storage",
      "title": "개인 수납",
      "group": "interior",
      "spec": "슬리퍼의 개인 수납",
      "file": "https://cdn.imgchest.com/files/ac00d8b1b5bb.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/9d17871080f1.png"
    },
    {
      "id": "dashboard",
      "title": "대시보드",
      "group": "interior",
      "spec": "앞좌석 대시보드",
      "file": "https://cdn.imgchest.com/files/5e2dc432f034.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/c17f6faeb1fa.png"
    },
    {
      "id": "cb-radio",
      "title": "CB 라디오",
      "group": "interior",
      "spec": "차량 무전기와 마이크",
      "file": "https://cdn.imgchest.com/files/bbeaadc22e1e.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/987154be980c.png"
    },
    {
      "id": "sleeper-foyer",
      "title": "슬리퍼 전실",
      "group": "interior",
      "spec": "커튼 뒤와 침대 앞 · 약 60~70cm",
      "file": "https://cdn.imgchest.com/files/5df8b07ce26e.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/acb14e027686.png"
    },
    {
      "id": "boot-storage",
      "title": "부츠 수납",
      "group": "interior",
      "spec": "침대 하부 부츠 수납",
      "file": "https://cdn.imgchest.com/files/6f70857a5f7f.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/2b08fbe66eb0.png"
    },
    {
      "id": "lower-drawers",
      "title": "하부 수납함",
      "group": "interior",
      "spec": "침대 하부 서랍",
      "file": "https://cdn.imgchest.com/files/8f3d5df568fc.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/bfb409c04395.png"
    },
    {
      "id": "tool-storage",
      "title": "공구 수납",
      "group": "interior",
      "spec": "침대 하부 공구 수납",
      "file": "https://cdn.imgchest.com/files/92775511ac68.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/d6a2bfb9aeef.png"
    },
    {
      "id": "floor-lockbox",
      "title": "바닥 잠금함",
      "group": "interior",
      "spec": "슬리퍼 바닥 잠금함",
      "file": "https://cdn.imgchest.com/files/9230475613a9.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/0b23a820111b.png"
    },
    {
      "id": "ledger-receipts",
      "title": "장부·영수증",
      "group": "interior",
      "spec": "조수석이나 침대 옆에 두는 기록",
      "file": "https://cdn.imgchest.com/files/ad01aa7479f6.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/0c1eefa5dd7b.png"
    },
    {
      "id": "floor-plan",
      "title": "위에서 본 구조",
      "group": "structure",
      "spec": "가로 침대 약 200 × 110~120cm · 슬리퍼 전실 약 60~70cm",
      "file": "https://cdn.imgchest.com/files/5216c80a280a.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/f83f068e116a.png"
    },
    {
      "id": "sleep-one",
      "title": "1인 취침",
      "group": "structure",
      "spec": "침대 전체 사용 · 여유 있음",
      "file": "https://cdn.imgchest.com/files/8d9eead00097.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/be7358033585.png"
    },
    {
      "id": "sleep-two",
      "title": "2인 취침",
      "group": "structure",
      "spec": "1인당 약 55~60cm · 매우 비좁지만 가능",
      "file": "https://cdn.imgchest.com/files/7602b9ddbe11.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/a7983063a4c2.png"
    },
    {
      "id": "sleep-three",
      "title": "3인 나란히 불가",
      "group": "structure",
      "spec": "1인당 약 37~40cm · 정상 취침 불가",
      "file": "https://cdn.imgchest.com/files/5e307993264b.png",
      "thumb": "https://cdn.imgchest.com/files/530b8711426d.png",
      "width": 1536,
      "height": 1024
    },
    {
      "id": "sleep-floor-option",
      "title": "대안 · 바닥 매트",
      "group": "structure",
      "spec": "침대 2인 + 임시 바닥 매트 1인",
      "file": "https://cdn.imgchest.com/files/e7c309fff07c.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/1bd34ed2c3ed.png"
    },
    {
      "id": "sleep-seat-option",
      "title": "대안 · 빈 조수석",
      "group": "structure",
      "spec": "침대 2인 + 빈 조수석 1인",
      "file": "https://cdn.imgchest.com/files/75b6f52e41de.png",
      "width": 1536,
      "height": 1024,
      "thumb": "https://cdn.imgchest.com/files/3b84f7982b55.png"
    }
  ];
  var extra = {
    'exterior-overview': ['검은 18륜 피터빌트로, 로즈 형제의 집이자 일터이며 은신처입니다.'],
    'interior-front': ['앞좌석 사이 낡은 콘솔·차량 무전기'],
    'interior-sleeper': ['담요 · 작은 냉장고 · 바닥 잠금함'],
    'sleep-three': ['3명이 나란히 누워 정상적으로 취침할 수는 없습니다. 한 명은 침대 앞 가장자리로 밀려납니다.'],
    'curtain': ['커튼을 닫으면 침대 쪽이 가려집니다.', '문을 열면 주유소 불빛과 직원의 시선이 들어옵니다.'],
    'ledger-receipts': ['장부와 영수증은 조수석이나 침대 옆에 보관합니다.', '정차지에서 쓸 이름을 서류에 고쳐 적습니다.'],
    'floor-plan': ['좌: 운전석 / 우: 조수석', '앞좌석 사이 통로 약 55~60cm']
  };
  var planLabels = [
    ['차량 앞', 50, 4], ['운전석', 33, 24], ['조수석', 66, 24],
    ['커튼', 50, 38], ['전실', 50, 49], ['가로 침대', 51, 76], ['차량 뒤', 50, 96]
  ];
  function node(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function isCatalogImage(value) {
    if (typeof value !== 'string') return false;
    if (/^[a-z0-9-]+\.png$/.test(value)) return true;
    try {
      var imageURL = new URL(value);
      return imageURL.origin === 'https://cdn.imgchest.com'
        && /^\/files\/[a-z0-9]+\.png$/.test(imageURL.pathname)
        && !imageURL.username && !imageURL.password && !imageURL.search && !imageURL.hash;
    } catch {
      return false;
    }
  }
  function valid(items) {
    var seen = new Set();
    return (Array.isArray(items) ? items : []).filter(function (item) {
      if (!item || !/^[a-z0-9-]+$/.test(item.id || '') || seen.has(item.id)) return false;
      if (!isCatalogImage(item.file) || !categories.some(function (group) { return group.id === item.group; })) return false;
      seen.add(item.id);
      return typeof item.title === 'string' && typeof item.spec === 'string';
    }).map(function (item) {
      return { ...item, thumb: isCatalogImage(item.thumb) ? item.thumb : '' };
    });
  }
  function sleepingBackground(item) {
    var builtIn = initial.find(function (entry) { return entry.id === item.id; });
    return item.file === builtIn?.file
      ? 'https://cdn.imgchest.com/files/6e4363a3fc46.png'
      : new URL(item.file, assetBase).href;
  }
  function sleepingDiagram(item, thumb) {
    var diagram = node('div', 'wwtruck-sleep-diagram' + (thumb ? ' is-thumbnail' : ''));
    diagram.dataset.sleepDiagram = item.id;
    if (thumb) diagram.setAttribute('aria-hidden', 'true');
    else { diagram.setAttribute('role', 'img'); diagram.setAttribute('aria-label', item.title + ' 배치: ' + item.spec); }
    var background = node('img', 'wwtruck-sleep-background');
    background.src = sleepingBackground(item);
    background.alt = ''; background.width = 1536; background.height = 1024;
    background.loading = thumb ? 'lazy' : 'eager'; background.decoding = 'async'; background.draggable = false;
    diagram.append(background);
    var positions = item.id === 'sleep-one' ? [[51, 77]] : [[51, 69], [51, 84]];
    if (item.id === 'sleep-three') positions.push([51, 56]);
    if (item.id === 'sleep-floor-option') positions.push([50, 49]);
    if (item.id === 'sleep-seat-option') positions.push([65, 27]);
    positions.forEach(function (position, index) {
      var slot = node('span', 'wwtruck-sleep-slot', '자리 ' + (index + 1));
      slot.dataset.occupant = String(index + 1);
      slot.style.setProperty('--slot-left', position[0] + '%');
      slot.style.setProperty('--slot-top', position[1] + '%');
      if (index === 2 && item.id === 'sleep-three') slot.classList.add('is-outside');
      if (index === 2 && item.id !== 'sleep-three') slot.classList.add('is-alternative');
      diagram.append(slot);
    });
    return diagram;
  }
  function picture(item, thumb) {
    if (/^sleep-/.test(item.id)) return sleepingDiagram(item, thumb);
    var image = node('img', thumb ? 'wwtruck-thumbnail-image' : 'wwtruck-gallery-image');
    var file = thumb ? item.thumb || item.file : item.file;
    image.src = new URL(file, assetBase).href;
    image.alt = thumb ? '' : item.title;
    image.width = item.width || 1536; image.height = item.height || 1024;
    image.loading = thumb ? 'lazy' : 'eager'; image.decoding = 'async'; image.draggable = false;
    return image;
  }
  function mount(root, data) {
    destroy();
    if (!root || typeof root.replaceChildren !== 'function') return api;
    var session = { root: root, original: Array.from(root.childNodes), alive: true, listeners: [],
      oldLabel: root.getAttribute('aria-labelledby'), ownClass: !root.classList.contains('wwtruck'),
      oldThumb: root.getAttribute('data-active-thumb'),
      selected: 'exterior-overview', group: 'exterior', items: [], request: 0, abort: null };
    active = session;
    function on(target, event, handler) {
      target.addEventListener(event, handler);
      session.listeners.push(function () { target.removeEventListener(event, handler); });
    }
    var shell = session.shell = node('div', 'wwtruck-shell');
    var heading = node('h2', 'wwtruck-heading', '더 비스트');
    heading.id = 'wwtruck-title';
    var stage = node('div', 'wwtruck-gallery-stage');
    var viewer = node('figure', 'wwtruck-viewer');
    viewer.id = 'wwtruck-viewer'; viewer.setAttribute('aria-label', '선택한 트럭 이미지');
    var visual = node('div', 'wwtruck-visual');
    var large = null;
    var overlays = node('div', 'wwtruck-plan-labels');
    overlays.hidden = true;
    planLabels.forEach(function (label) {
      var element = node('span', '', label[0]);
      element.style.left = label[1] + '%'; element.style.top = label[2] + '%';
      overlays.append(element);
    });
    viewer.append(visual, overlays);
    var captions = node('div', 'wwtruck-captions');
    stage.append(viewer, captions);
    var categoryBar = node('div', 'wwtruck-categories');
    categoryBar.setAttribute('role', 'tablist'); categoryBar.setAttribute('aria-label', '트럭 이미지 분류');
    var groups = node('div', 'wwtruck-group-panels');
    var categoryButtons = [], groupPanels = new Map(), thumbnailButtons = new Map(), captionPanels = new Map();
    categories.forEach(function (group) {
      var button = node('button', 'wwtruck-category', group.label);
      button.type = 'button'; button.id = 'wwtruck-category-' + group.id;
      button.dataset.truckGroup = group.id; button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', 'wwtruck-group-' + group.id);
      var panel = node('div', 'wwtruck-group-panel');
      panel.id = 'wwtruck-group-' + group.id; panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', button.id);
      var strip = node('div', 'wwtruck-thumbnail-strip');
      strip.setAttribute('data-horizontal-scroll', 'select');
      strip.setAttribute('aria-label', group.label + ' 이미지');
      panel.append(strip); groups.append(panel); groupPanels.set(group.id, { panel: panel, strip: strip });
      categoryButtons.push(button); categoryBar.append(button);
    });
    var note = node('p', 'wwtruck-concept-note');
    note.append(node('span', 'wwtruck-note-label', '참고용 콘셉트'));
    note.append(node('span', '', '제조사 공식 설계도나'));
    note.append(node('span', '', '실측·축척 도면이 아닙니다.'));
    var status = node('p', 'wwtruck-gallery-status', '');
    status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
    var rail = node('div', 'wwtruck-rail');
    rail.append(categoryBar, groups);
    shell.append(heading, rail, stage, status);
    root.classList.add('wwtruck'); root.setAttribute('aria-labelledby', heading.id); root.replaceChildren(shell);
    function select(id, focus) {
      var item = session.items.find(function (entry) { return entry.id === id; });
      if (!item || !session.alive) return;
      session.selected = id; session.group = item.group;
      root.dataset.activeThumb = new URL(item.thumb || item.file, assetBase).href;
      if (!large || large.dataset.imageId !== id) {
        large = picture(item, false); large.dataset.imageId = id; visual.replaceChildren(large);
      } else if (large.dataset.catalogFile !== item.file) {
        var background = large.querySelector('.wwtruck-sleep-background');
        if (background) background.src = sleepingBackground(item);
        else large.src = new URL(item.file, assetBase).href;
      }
      large.dataset.catalogFile = item.file;
      overlays.hidden = id !== 'floor-plan';
      thumbnailButtons.forEach(function (button, key) {
        button.setAttribute('aria-pressed', String(key === id));
        button.tabIndex = key === id ? 0 : -1;
      });
      captionPanels.forEach(function (panel, key) {
        panel.dataset.active = String(key === id); panel.inert = key !== id;
        panel.setAttribute('aria-hidden', String(key !== id));
      });
      categoryButtons.forEach(function (button) {
        var selected = button.dataset.truckGroup === session.group;
        button.setAttribute('aria-selected', String(selected)); button.tabIndex = selected ? 0 : -1;
      });
      groupPanels.forEach(function (value, key) {
        var selected = key === session.group;
        value.panel.dataset.active = String(selected); value.panel.inert = !selected;
        value.panel.setAttribute('aria-hidden', String(!selected));
      });
      var selectedThumb = thumbnailButtons.get(id);
      var selectedRail = selectedThumb && selectedThumb.closest('.wwtruck-thumbnail-strip');
      if (selectedRail && selectedRail.clientWidth > 0) {
        var railBox = selectedRail.getBoundingClientRect(), thumbBox = selectedThumb.getBoundingClientRect();
        var availableLeft = railBox.left + selectedRail.clientLeft;
        var availableRight = availableLeft + selectedRail.clientWidth;
        var delta = thumbBox.left < availableLeft ? thumbBox.left - availableLeft : thumbBox.right > availableRight ? thumbBox.right - availableRight : 0;
        if (delta) selectedRail.scrollTo({ left: Math.max(0, Math.min(selectedRail.scrollWidth - selectedRail.clientWidth, selectedRail.scrollLeft + delta)), behavior: 'instant' });
      }
      if (focus) thumbnailButtons.get(id)?.focus({ preventScroll: true });
    }
    function render(items) {
      if (!session.alive) return;
      var nextItems = valid(items);
      if (!nextItems.length) return;
      session.items = nextItems;
      captions.replaceChildren(); captionPanels.clear(); thumbnailButtons.clear();
      groupPanels.forEach(function (value) { value.strip.replaceChildren(); });
      session.items.forEach(function (item) {
        var button = node('button', 'wwtruck-thumbnail');
        button.type = 'button'; button.dataset.truckImage = item.id; button.setAttribute('aria-controls', 'wwtruck-viewer');
        button.dataset.thumb = item.thumb || item.file;
        button.append(picture(item, true), node('span', 'wwtruck-thumbnail-title', item.title));
        groupPanels.get(item.group).strip.append(button); thumbnailButtons.set(item.id, button);
        var caption = node('section', 'wwtruck-caption');
        var spec = node('p', 'wwtruck-spec');
        var units = item.id === 'exterior-overview' ? item.spec.split(/( · |(?<=계열) )/) : item.spec.split(/( · | \+ )/);
        units.forEach(function (text, index) {
          spec.append(index % 2 ? document.createTextNode(text) : node('span', '', text));
        });
        caption.append(node('h3', '', item.title), spec);
        (extra[item.id] || []).forEach(function (text) { caption.append(node('p', 'wwtruck-detail', text)); });
        captions.append(caption); captionPanels.set(item.id, caption);
      });
      captions.append(note);
      categoryButtons.forEach(function (button) {
        button.hidden = !session.items.some(function (item) { return item.group === button.dataset.truckGroup; });
      });
      if (!session.items.some(function (item) { return item.id === session.selected; })) session.selected = session.items[0].id;
      select(session.selected, false);
      global.WWMotion?.refresh(root);
    }
    on(groups, 'click', function (event) {
      var button = event.target.closest('[data-truck-image]');
      if (button && groups.contains(button)) select(button.dataset.truckImage, false);
    });
    on(groups, 'keydown', function (event) {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      var items = session.items.filter(function (item) { return item.group === session.group; });
      var index = items.findIndex(function (item) { return item.id === session.selected; });
      index = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 :
        (index + (event.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length;
      if (items[index]) select(items[index].id, true);
    });
    on(categoryBar, 'click', function (event) {
      var button = event.target.closest('[data-truck-group]');
      if (!button || !categoryBar.contains(button)) return;
      var item = session.items.find(function (entry) { return entry.group === button.dataset.truckGroup; });
      if (item) select(item.id, false);
    });
    on(categoryBar, 'keydown', function (event) {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      var buttons = categoryButtons.filter(function (button) { return !button.hidden; });
      var index = buttons.findIndex(function (button) { return button.dataset.truckGroup === session.group; });
      index = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 :
        (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
      var button = buttons[index];
      var item = session.items.find(function (entry) { return entry.group === button.dataset.truckGroup; });
      if (item) { select(item.id, false); button.focus({ preventScroll: true }); }
    });
    function bindGestures() {
      var bindDrag = global.WWHorizontalScroll?.bindGalleryDrag;
      if (!session.alive || !bindDrag) return;
      groupPanels.forEach(function (value) { session.listeners.push(bindDrag(value.strip)); });
      session.listeners.push(bindDrag(visual, {
        photoControl: 'img.ww-viewable-image',
        step: function (direction) {
          var items = session.items.filter(function (item) { return item.group === session.group; });
          var index = items.findIndex(function (item) { return item.id === session.selected; });
          if (items.length > 1 && index >= 0) select(items[(index + direction + items.length) % items.length].id, false);
        }
      }));
    }
    if (global.WWHorizontalScroll) bindGestures();
    else on(document, 'DOMContentLoaded', bindGestures);
    session.render = render; session.status = status;
    render(initial); refresh();
    return api;
  }
  function refresh() {
    var session = active;
    if (!session || typeof global.fetch !== 'function') return Promise.resolve(api);
    var token = ++session.request;
    session.abort?.abort(); session.abort = typeof AbortController === 'function' ? new AbortController() : null;
    return global.fetch(new URL('gallery.json', assetBase).href, { cache: 'no-store', signal: session.abort?.signal }).then(function (response) {
      if (!response.ok) throw Error('catalog');
      return response.json();
    }).then(function (catalog) {
      if (session.alive && token === session.request) session.render(catalog.items);
      return api;
    }).catch(function (error) {
      if (session.alive && token === session.request && error.name !== 'AbortError') session.status.textContent = '';
      return api;
    });
  }
  function destroy() {
    var session = active;
    if (!session) return api;
    active = null; session.alive = false; session.request++; session.abort?.abort();
    session.listeners.splice(0).forEach(function (remove) { remove(); });
    if (session.shell.parentNode === session.root) session.root.replaceChildren.apply(session.root, session.original);
    if (session.ownClass) session.root.classList.remove('wwtruck');
    if (session.oldThumb === null) delete session.root.dataset.activeThumb;
    else session.root.dataset.activeThumb = session.oldThumb;
    if (session.root.getAttribute('aria-labelledby') === 'wwtruck-title') {
      if (session.oldLabel === null) session.root.removeAttribute('aria-labelledby');
      else session.root.setAttribute('aria-labelledby', session.oldLabel);
    }
    global.WWMotion?.refresh(session.root);
    return api;
  }
  var api = Object.freeze({ mount: mount, refresh: refresh, destroy: destroy });
  global.WWTruckUI = api;
})(window);
