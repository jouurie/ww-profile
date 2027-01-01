/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
'use strict';

window.WWRender = (() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  const escapeHTML = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));

  const linkify = (s) =>
    escapeHTML(s).replace(
      /https:\/\/[^\s<>]+/g,
      (u) => `<a href="${u}" target="_blank" rel="noreferrer">링크</a>`
    );

  function getLabelTone(label) {
    if (label.includes('와이어트')) return 'wyatt';
    if (label.includes('웨이드')) return 'wade';
    if (label.startsWith('/')) return 'cmd';
    return '';
  }

  function inlineLabel(key, value) {
    return '<span class="sq-sub '+getLabelTone(key)+'">'+escapeHTML(key)+'</span> <span class="kv-value">'+linkify(value)+'</span>';
  }
  function personTone(key){return /^(와이어트|와이어트 로즈)$/.test(key)?'wyatt':/^(웨이드|웨이드 로즈)$/.test(key)?'wade':'';}
  function personRow(key,values){return '<div class="profile-person-row '+personTone(key)+'"><span class="profile-person-icon" role="img" aria-label="'+escapeHTML(key)+'">'+profileMark(personTone(key))+'</span><div class="profile-person-copy">'+values.map(value=>'<p class="kv-line">'+linkify(value)+'</p>').join('')+'</div></div>';}
  function groupReadingPeople(blocks){const result=[],people=[];const flush=()=>{if(people.length)result.push('<div class="profile-person-group">'+people.splice(0).join('')+'</div>');};for(const block of blocks){if(block.startsWith('<div class="profile-person-row '))people.push(block);else{flush();result.push(block);}}flush();return result.join('');}
  function readingSubLines(lines){const blocks=[];for(let i=0;i<lines.length;){const clean=lines[i].replace(/^[▸·↳]\s*/,''),match=clean.match(/^([^:]+):\s*(.*)$/);if(!match||!personTone(match[1])){blocks.push(lines[i].startsWith('<RStatus')?'<pre class="code-box">'+escapeHTML(lines[i])+'</pre>':formatSubLine(lines[i]));i++;continue;}const values=[match[2]];let j=i+1;while(j<lines.length){const next=lines[j].replace(/^[▸·↳]\s*/,'').match(/^([^:]+):\s*(.*)$/);if(!next||next[1]!==match[1])break;values.push(next[2]);j++;}blocks.push(personRow(match[1],values));i=j;}return groupReadingPeople(blocks);}
  function fieldSection(key,value){
    return '<section class="kv-section"><h4 class="kv-heading"><span class="sq-sub '+getLabelTone(key)+'">'+escapeHTML(key)+'</span></h4><div class="kv-section-body"><p class="kv-line">'+linkify(value)+'</p></div></section>';
  }
  function formatSubLine(rawLine,stackedFields=false) {
    const body=rawLine.replace(/^[·↳]\s*/, '').trim();
    const at=body.indexOf(':');
    if(at>0&&at<=22&&!body.startsWith('http')){const key=body.slice(0,at).trim(),value=body.slice(at+1).trim();if(personTone(key))return personRow(key,[value]);return stackedFields?fieldSection(key,value):'<p class="kv-line">'+inlineLabel(key,value)+'</p>';}
    return '<p class="kv-line">'+linkify(body)+'</p>';
  }
  function formatProfileSubLines(lines) {
    const blocks=[];
    for(let i=0;i<lines.length;){
      const match=lines[i].replace(/^[·↳]\s*/, '').trim().match(/^(와이어트|웨이드):\s*(.*)$/);
      if(!match){blocks.push(lines[i].startsWith('<RStatus')?'<pre class="code-box">'+escapeHTML(lines[i])+'</pre>':formatSubLine(lines[i]));i++;continue;}
      const values=[match[2]];let j=i+1;
      while(j<lines.length){const next=lines[j].replace(/^[·↳]\s*/, '').trim().match(/^(와이어트|웨이드):\s*(.*)$/);if(!next||next[1]!==match[1])break;values.push(next[2]);j++;}
      blocks.push(values.length===1?formatSubLine(lines[i]):'<p class="kv-line"><span class="sq-sub '+getLabelTone(match[1])+'">'+escapeHTML(match[1])+'</span> <span class="kv-value">'+values.map(value=>'<span class="kv-value-paragraph">'+linkify(value)+'</span>').join('')+'</span></p>');
      i=j;
    }
    return blocks.join('');
  }
  function renderStructuredText(rawText, mergeProfileLabels=false, stackedFields=false) {
    const lines=String(rawText||'').split('\n'),blocks=[];
    for(let i=0;i<lines.length;){
      const line=lines[i].trim();if(!line){i++;continue;}
      if(line.startsWith('※')){blocks.push('<aside class="warning-banner-piece">'+linkify(line.replace(/^※\s*/,''))+'</aside>');i++;continue;}
      if(line.startsWith('<RStatus')){blocks.push('<pre class="code-box">'+escapeHTML(line)+'</pre>');i++;continue;}
      if(line.startsWith('▸')){
        const content=line.replace(/^▸\s*/,'');let j=i+1,subs=[];
        while(j<lines.length){const next=lines[j].trim();if(next.startsWith('▸')||next.startsWith('※'))break;if(next)subs.push(next);j++;}
        if(subs.length){
          const entity=/^(와이어트 로즈|웨이드 로즈|더 비스트)\s*\(/.test(content);
          blocks.push('<section class="kv-section'+(entity?' kv-entity':'')+'"><h4 class="kv-heading"><span class="sq-sub '+getLabelTone(content)+'">'+escapeHTML(content)+'</span></h4><div class="kv-section-body">'+readingSubLines(subs)+'</div></section>');i=j;continue;
        }
        const pair=content.match(/^(.{1,28}?)(?: → | \| |:\s+)([\s\S]+)$/);
        blocks.push(pair&&personTone(pair[1])?personRow(pair[1],[pair[2]]):pair&&!content.startsWith('http')&&stackedFields?fieldSection(pair[1],pair[2]):'<p class="kv-line">'+(pair&&!content.startsWith('http')?inlineLabel(pair[1],pair[2]):linkify(content))+'</p>');i++;continue;
      }
      blocks.push(formatSubLine(line,stackedFields));i++;
    }
    return '<div class="kv-stack">'+groupReadingPeople(blocks)+'</div>';
  }

  function renderBasicProfile(rawText) {
    const text=String(rawText||'').replace(/(^|\n)(▸\s*)와이어트 로즈 \(Wyatt Rhodes\)/g,'$1$2와이어트 로즈').replace(/(^|\n)(▸\s*)웨이드 로즈 \(Wade Rhodes\)/g,'$1$2웨이드 로즈');
    return renderStructuredText(text,true);
  }

  function profileMark(tone) {
    const marks={
      wyatt:'<path d="M4.4 12.6 10 6.8l5.6 5.8M4.4 16.2h11.2"/>',
      wade:'<circle cx="14.2" cy="10.2" r="2.6"/><path d="M11.6 10.2H4.2M6.6 10.2v2.8M9.4 10.2v2.8"/>',
      beast:'<path d="M3 7.2h8.2v5.4H3zM11.2 9.2h3.1l2.9 3.2v.2h-6z"/><circle cx="6.4" cy="14.8" r="1.6"/><circle cx="14" cy="14.8" r="1.6"/>'
    };
    return '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7">'+marks[tone]+'</svg>';
  }
  function renderProfileBody(rawText,index) {
    const lines=String(rawText||'').split('\n').map(line=>line.trim()).filter(Boolean);
    const paragraph=text=>{const copy=index===0?text.replace(/^25세\s*\/\s*/,''):index===1?text.replace(/^5['’]9["”]\s*\/\s*174cm\.\s*/,''):text;return '<p class="kv-line">'+linkify(copy)+'</p>';};
    const content=source=>{
      const blocks=[],personRows=[];
      const flushPeople=()=>{if(personRows.length)blocks.push('<div class="profile-person-group">'+personRows.splice(0).join('')+'</div>');};
      for(let i=0;i<source.length;){
        const clean=source[i].replace(/^[▸·↳]\s*/,''),person=clean.match(/^(와이어트|웨이드):\s*(.*)$/);
        if(!person){flushPeople();blocks.push(paragraph(clean));i++;continue;}
        const tone=getLabelTone(person[1]),values=[person[2]];let j=i+1;
        while(j<source.length){const next=source[j].replace(/^[▸·↳]\s*/,'').match(/^(와이어트|웨이드):\s*(.*)$/);if(!next||next[1]!==person[1])break;values.push(next[2]);j++;}
        personRows.push('<div class="profile-person-row '+tone+'"><span class="profile-person-icon" role="img" aria-label="'+escapeHTML(person[1])+'">'+profileMark(tone)+'</span><div class="profile-person-copy">'+values.map(paragraph).join('')+'</div></div>');i=j;
      }
      flushPeople();return blocks.join('');
    };
    if(index===0||index===2||index===5){
      const groups=[];
      for(const line of lines){if(line.startsWith('▸'))groups.push({title:line.replace(/^▸\s*/,''),lines:[]});else if(groups.length)groups[groups.length-1].lines.push(line);}
      return '<div class="kv-stack profile-columns">'+groups.map(group=>{
        const tone=index===0?(getLabelTone(group.title)||'beast'):'';
        const title=index===0?group.title.replace(/ \((?:Wyatt|Wade) Rhodes\)$/,''):group.title;
        return '<section class="kv-section"><h4 class="kv-heading'+(index===0?' profile-person-name '+tone:' profile-subheading')+'">'+(index===0?profileMark(tone):'')+escapeHTML(title)+'</h4><div class="kv-section-body">'+content(group.lines)+'</div></section>';
      }).join('')+'</div>';
    }
    return '<div class="kv-stack'+(index===4?' profile-facts':'')+'">'+content(lines)+'</div>';
  }

  function mountProfileTabs(sheet) {
    if (!sheet) return;
    const sections = [...sheet.querySelectorAll('.profile-section')];
    const groups = [
      ['기본 · 외형', [0, 1]],
      ['성격 · 버릇', [2]],
      ['말투 · 특징', [3, 4]],
      ['취향', [5]],
      ['전체 보기', sections.map((_, index) => index)]
    ];
    const tablist = document.createElement('div');
    tablist.className = 'ww-brothers-tabs';
    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute('aria-label', '상세 프로필');
    const tabs = groups.map(([label, panels]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', panels.map(index => sections[index]?.id).filter(Boolean).join(' '));
      return button;
    });
    function select(index) {
      tabs.forEach((tab, i) => {
        tab.tabIndex = i === index ? 0 : -1;
        tab.setAttribute('aria-selected', String(i === index));
      });
      sections.forEach((section, i) => { section.hidden = !groups[index][1].includes(i); });
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(index));
      tab.addEventListener('keydown', event => {
        let next;
        switch (event.key) {
          case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
          case 'ArrowRight': next = (index + 1) % tabs.length; break;
          case 'Home': next = 0; break;
          case 'End': next = tabs.length - 1; break;
          default: return;
        }
        event.preventDefault();
        select(next);
        tabs[next].focus();
      });
    });
    select(0);
    tablist.append(...tabs);
    sheet.prepend(tablist);
  }

  /* 도로와 생활: 원래 칸을 형제 메뉴와 같은 탭으로 하나씩 보여 준다 */
  const WORLD_PHOTOS={
    1:[['3a390120bde0.webp','해 질 녘 산길을 도는 트럭']],
    2:[['d657eab7aaf3.webp','정비소 벽에 걸린 작업복 두 벌']],
    3:[['f627c50972e6.webp','트럭스톱의 세탁실과 샤워실']],
    4:[['37aa5cb5ea3c.webp','조수석 바닥에 놓인 신발 두 켤레']],
    5:[['8316fb21f69f.webp','비 오는 밤의 길가 모텔']]
  };
  function mountWorldTabs(root) {
    if (!root) return;
    const cards=[...root.querySelectorAll('.guide-source-card')];
    const places=$('#world > .ww-places');
    const figure=([file,caption])=>{
      const node=document.createElement('figure');
      node.className='ww-road-photo';
      node.innerHTML=`<div><img src="https://cdn.imgchest.com/files/${file}" alt="${escapeHTML(caption)}" loading="lazy" decoding="async"></div>`;
      node.dataset.caption=caption;
      return node;
    };
    const tablist=document.createElement('div');
    tablist.className='ww-road-tabs';
    tablist.setAttribute('role','tablist');
    tablist.setAttribute('aria-label','도로와 생활');
    cards.forEach((card,index)=>(WORLD_PHOTOS[index]||[]).forEach(photo=>card.append(figure(photo))));
    if(places){
      /* 활동 구역은 트럭 생활 다음 탭이다 */
      const card=document.createElement('article'),title=places.querySelector('#places-title');
      card.className='paper-piece guide-source-card';card.id='world-places';
      title.classList.add('piece-title');card.append(title,places);
      cards.splice(4,0,card);
    }
    const tabs=cards.map(card=>{
      const title=card.querySelector('.piece-title'),tab=document.createElement('button');
      tab.type='button';tab.id=card.id.replace('world-','world-tab-');tab.textContent=title.textContent;
      tab.setAttribute('role','tab');tab.setAttribute('aria-controls',card.id);
      card.setAttribute('role','tabpanel');card.setAttribute('aria-labelledby',tab.id);
      return tab;
    });
    const select=index=>tabs.forEach((tab,i)=>{
      tab.tabIndex=i===index?0:-1;tab.setAttribute('aria-selected',String(i===index));cards[i].hidden=i!==index;
    });
    tabs.forEach((tab,index)=>{
      tab.addEventListener('click',()=>select(index));
      tab.addEventListener('keydown',event=>{
        const next={ArrowLeft:(index+tabs.length-1)%tabs.length,ArrowRight:(index+1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
        if(next===undefined)return;
        event.preventDefault();select(next);tabs[next].focus();
      });
    });
    select(0);
    tablist.append(...tabs);
    root.querySelectorAll('.mosaic-row-2').forEach(row=>row.replaceWith(...row.childNodes));
    root.querySelector('.ww-broadsheet-head').after(tablist);
    const placesCard=$('#world-places')||cards.find(card=>card.id==='world-places');
    if(placesCard)$('#world-3').after(placesCard);
    const atlas=$('#world > .ww-road-atlas');
    if(atlas)cards[0]?.querySelector('.piece-title').after(atlas);
    /* 지도 핀을 누르면 그 장소가 골라진 활동 구역 탭을 연다 */
    if(atlas&&placesCard)atlas.addEventListener('click',event=>{
      if(!event.target.closest('.ww-atlas-pin'))return;
      const index=cards.indexOf(placesCard);
      select(index);tabs[index].focus({preventScroll:true});
      const chosen=placesCard.querySelector('.ww-place-selector[aria-pressed="true"]');
      if(chosen)chosen.parentElement.scrollLeft=chosen.offsetLeft-chosen.parentElement.offsetLeft;
    });
    mountPhotoTip(root);
  }

  /* 그림 설명: 포인터를 따라다니는 상자. 모양은 사이트 말풍선과 같다 */
  function mountPhotoTip(root) {
    let tip,timer;
    const hide=()=>{clearTimeout(timer);tip?.classList.remove('is-visible');};
    const show=(photo,x,y,touch)=>{
      if(!tip){
        tip=document.createElement('span');
        tip.className='ww-html-tooltip ww-photo-tip';tip.setAttribute('aria-hidden','true');
        document.body.append(tip);
      }
      clearTimeout(timer);
      tip.textContent=photo.dataset.caption;
      const fit=wwFit();x/=fit;y/=fit;
      const {offsetWidth:w,offsetHeight:h}=tip,maxX=document.documentElement.clientWidth/fit-w-8,maxY=innerHeight/fit-h-8;
      let left=touch?x-w/2:x+16,top=touch?y-h-28:y+20;
      if(!touch&&left>maxX)left=x-w-12;
      if(touch?top<8:top>maxY)top=touch?y+28:y-h-12;
      tip.style.left=Math.max(8,Math.min(maxX,left))+'px';
      tip.style.top=Math.max(8,Math.min(maxY,top))+'px';
      tip.classList.add('is-visible');
    };
    root.querySelectorAll('.ww-road-photo').forEach(photo=>{
      const follow=event=>show(photo,event.clientX,event.clientY,event.pointerType==='touch');
      photo.addEventListener('pointerenter',follow);
      photo.addEventListener('pointerdown',follow);
      photo.addEventListener('pointermove',follow);
      photo.addEventListener('pointerleave',event=>{if(event.pointerType!=='touch')hide();});
      photo.addEventListener('pointercancel',hide);
      photo.addEventListener('click',hide);
      photo.addEventListener('pointerup',event=>{if(event.pointerType==='touch'){clearTimeout(timer);timer=setTimeout(hide,1600);}});
      photo.addEventListener('focusin',()=>{
        if(!photo.querySelector(':focus-visible'))return;
        const box=photo.getBoundingClientRect();show(photo,box.left,box.bottom-64,false);
      });
      photo.addEventListener('focusout',hide);
    });
    document.addEventListener('scroll',hide,{passive:true,capture:true});
    document.addEventListener('pointerdown',event=>{if(!event.target.closest?.('.ww-road-photo'))hide();});
  }

  function makeDetails(items, prefix) {
    return items
      .map(
        (item, i) =>
          `<details id="${prefix}-${i}" ${i === 0 ? 'open' : ''}>` +
            `<summary>${escapeHTML(item.title)}</summary>` +
            `<div class="prose" data-raw="${escapeHTML(item.text)}">${renderStructuredText(item.text)}</div>` +
            (item.title.includes('가이던스') || item.title.includes('요약 지침') || item.title === '상태창'
              ? `<button type="button" class="copy-line" data-copy="${prefix}-${i}">원문 복사</button>`
              : '') +
          `</details>`
      )
      .join('');
  }

  /* 도입부 6개 상시 펼침 카드 렌더링 (details/summary 미사용) */
  function renderOpeningCards(openings) {
    const openingMeta = [
      { code: '01', mark: '⑴', time: '납치 직후', tag: '18+ · 성인', adult: true, loc: 'THE BEAST · SLEEPER CAB' },
      { code: '02', mark: '⑵', time: '검문소 앞 · 납치 후 며칠', tag: '18+ · 성인', adult: true, loc: 'PASSENGER FLOOR · CHECKPOINT' },
      { code: '03', mark: '⑶', time: '납치 후 며칠', tag: '차량 무전 · 위장', adult: false, loc: 'CB RADIO · CAB' },
      { code: '04', mark: '⑷', time: '납치 후 일주일', tag: '모텔에서의 밤', adult: false, loc: 'CASH MOTEL · NIGHT' },
      { code: '05', mark: '⑸', time: '납치 후 몇 주', tag: '노선 변경 · 공범화', adult: false, loc: 'HIGHWAY DETOUR' },
      { code: '06', mark: '⑹', time: '자율 도입부', tag: 'FREE ROUTE', adult: false, loc: 'CUSTOM STARTING POINT' }
    ];

    return openings
      .map((raw, idx) => {
        const meta = openingMeta[idx] || {
          code: String(idx + 1).padStart(2, '0'),
          mark: `(${idx + 1})`,
          time: `도입부 ${idx + 1}`,
          tag: 'SCENE',
          adult: false,
          loc: 'ON THE ROAD'
        };
        const cleanBody = String(raw)
          .replace(/^[⑴⑵⑶⑷⑸⑹]\s*/, '')
          .replace(/^🔞\s*/, '')
          .trim();

        return (
          `<article class="opening-card ${meta.adult ? 'is-adult' : ''}" aria-label="도입부 ${meta.code} ${escapeHTML(meta.time)}">` +
            `<header class="opening-card-head">` +
              `<div class="opening-num-group">` +
                `<span class="opening-num">${meta.code} · ${meta.mark}</span>` +
                `<strong class="opening-time">${escapeHTML(meta.time)}</strong>` +
              `</div>` +
              `<span class="opening-badge">${escapeHTML(meta.tag)}</span>` +
            `</header>` +
            `<div class="opening-body">${linkify(cleanBody)}</div>` +
            `<footer class="opening-foot">` +
              `<span>${escapeHTML(meta.loc)}</span>` +
              `<span>RHODES / SCENE ${meta.code}</span>` +
            `</footer>` +
          `</article>`
        );
      })
      .join('');
  }

  /* 모든 UI/접근성 텍스트에서 '작품' 단어 제거 및 미완성 이미지 슬롯 방어 */
  function sanitizeDOMLabels() {
    const introMoreBtn = $('#intro-more');
    if (introMoreBtn && introMoreBtn.textContent.includes('작품')) {
      introMoreBtn.textContent = '소개';
    }
    const closeDialogBtn = $('.close-dialog');
    if (closeDialogBtn && closeDialogBtn.getAttribute('aria-label')?.includes('작품')) {
      closeDialogBtn.setAttribute('aria-label', '소개 닫기');
    }
    const contentNoteSummary = $('.content-note summary');
    if (contentNoteSummary && contentNoteSummary.textContent.includes('작품')) {
      contentNoteSummary.textContent = '성인 · 강압 요소 안내';
    }
    const contentNoteDetails = $('details.content-note');
    if (contentNoteDetails) {
      contentNoteDetails.open = true;
    }


  }

  function renderAll(WW) {
    if(!WW)return;
    sanitizeDOMLabels();
    const put=(id,html)=>{const element=document.getElementById(id);if(element)element.innerHTML=html;};
    const heading=item=>escapeHTML(item.title.replace(/^⭐\s*/,''));
    const card=(item,id='')=>`<article class="paper-piece guide-source-card" ${id?`id="${id}"`:''}><h3 class="piece-title">${heading(item)}</h3><div class="prose" data-raw="${escapeHTML(item.text)}">${renderStructuredText(item.text,false,item.title==='세계관')}</div>${/가이던스|요약 지침|^상태창$/.test(item.title)?`<button type="button" class="copy-line" data-copy="${id}">원문 복사</button>`:''}</article>`;
    const rows=(items,prefix)=>Array.from({length:Math.ceil(items.length/2)},(_,row)=>`<div class="mosaic-row-2">${items.slice(row*2,row*2+2).map((item,offset)=>card(item,prefix?`${prefix}-${row*2+offset}`:'')).join('')}</div>`).join('');
    put('character-menu',`<a href="../../index.html">소개 페이지<small>전체 캐릭터</small></a><a href="./index.html" aria-current="page">와이어트, 웨이드<small>현재 소개</small></a><a href="../../ig-profile/index.html">이결<small>소개 바로가기</small></a><a href="../../cr-profile/index.html">채린<small>소개 바로가기</small></a><a href="../../sh-profile/index.html">세혁<small>소개 바로가기</small></a><a href="../../is-profile/index.html">판결의 마녀<small>소개 바로가기</small></a>`);
    put('platforms',['elyn','nody'].filter(id=>WW.platforms[id]).map(id=>'<a class="platform-link '+id+'" href="'+escapeHTML(WW.platforms[id])+'" target="_blank" rel="noreferrer">'+(id==='elyn'?'ELYN':'NODY')+'</a>').join(''));
    const introLines=WW.intro.split('\n\n');
    put('intro-story-grid','<div class="intro-whole-body">'+introLines.map(text=>`<p>${linkify(text).replace(/\n/g,'<br>')}</p>`).join('')+'</div>');
    const sourceLine=$('#intro-source-line');if(sourceLine)sourceLine.textContent=WW.intro.split('\n')[0];
    const tw=$('#intro-tw-text');
    if(tw){
      tw.textContent=WW.warning ?? '';
      tw.hidden=!tw.textContent.trim();
    }
    const cdlSeal = `<svg class="ww-cdl-seal" viewBox="0 0 64 64" role="img" aria-label="CLASS A" focusable="false">
      <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor"/>
      <circle cx="32" cy="32" r="25.5" fill="none" stroke="currentColor" stroke-dasharray="1 2"/>
      <path d="M16 24h32M16 40h32M32 13l3 4-3 4-3-4zM32 43l3 4-3 4-3-4z" fill="none" stroke="currentColor"/>
      <text x="32" y="35.5" text-anchor="middle" fill="currentColor">CLASS A</text>
    </svg>`;
    const dossiers = [
      ['wyatt', 'WYATT', '와이어트 로즈', '형', 'Wyatt', 'ID 379-W1'],
      ['wade', 'WADE', '웨이드 로즈', '동생', 'Wade', 'ID 379-W2']
    ].map(([tone, english, name, role, givenName, serial]) => `
      <article class="brother-dossier ${tone}">
        <header class="ww-cdl-bar"><span class="ww-cdl-kicker">COMMERCIAL DRIVER LICENSE · CLASS A</span><span class="ww-cdl-serial">${serial}</span></header>
        <div class="ww-cdl-body">
          <div class="portrait large" aria-label="${name} 이미지 자리">${english}</div>
          <div class="bd-head">
            <small class="bd-role">${role}</small><h3>${name.split(' ').map(part=>`<span>${part}</span>`).join(' ')}</h3>
            <span class="bd-name-en"><span>${givenName}</span> <span>Rhodes</span></span>
            <div class="bd-spec-table"><div><span>AGE</span>25세</div><div><span>HEIGHT</span>5'9&quot;<small>(174cm)</small></div></div>
          </div>
          <ul class="ww-profile-traits">${(window.WWProfileTraits?.[tone]||[]).map(tag=>`<li>${escapeHTML(tag)}</li>`).join('')}</ul>
        </div>
        <footer class="ww-cdl-footer"><span class="ww-cdl-barcode" aria-hidden="true"></span><span class="ww-cdl-signature">${givenName} R.</span>${cdlSeal}</footer>
      </article>`).join('');
    document.getElementById('brothers-mosaic')?.classList.add('ww-profile-c');
    put('brothers-mosaic',`<div class="mosaic-row-2">${dossiers}</div><article class="paper-piece profile-sheet">`+WW.profile.map((item,i)=>`<section class="profile-section" id="profile-${i}" role="tabpanel" aria-labelledby="profile-heading-${i}" tabindex="0"${i > 1 ? ' hidden' : ''}><h3 class="piece-title" id="profile-heading-${i}">${heading(item)}</h3><div class="prose" data-raw="${escapeHTML(item.text)}">${renderProfileBody(item.text,i)}</div></section>`).join('')+'</article>');
    mountProfileTabs(document.querySelector('#brothers .profile-sheet'));
    const personIcon='<svg viewBox="0 0 20 22" aria-hidden="true" focusable="false"><circle cx="10" cy="5.5" r="3.5" fill="currentColor" stroke="var(--ink)" stroke-width="1"/><path d="M3 21v-5.5a7 7 0 0 1 14 0V21Z" fill="currentColor" stroke="var(--ink)" stroke-width="1"/></svg>';
    document.querySelectorAll('#brothers #profile-0 .kv-heading>.sq-sub:is(.wyatt,.wade)').forEach(label=>{
      const name=label.textContent;label.classList.add('profile-person-name');label.innerHTML=personIcon;label.append(document.createTextNode(name));
    });
    document.querySelectorAll('#brothers .profile-section:not(#profile-0) .kv-line>.sq-sub:is(.wyatt,.wade)').forEach(label=>{
      label.setAttribute('aria-label',label.textContent.trim());label.setAttribute('role','img');label.classList.add('profile-person-icon');
      label.innerHTML=personIcon;
    });
    const beast=(WW.supplement||[]).find(item=>item.title==='더 비스트');
    if(beast){const parts=[...beast.text.matchAll(/▸ ([^\n]+)\n([\s\S]*?)(?=\n▸ |$)/g)].map(match=>({title:match[1],text:match[2].trim()}));put('truck-three-zones',parts.filter(item=>['앞좌석','커튼 뒤 슬리퍼 캡','장부와 영수증'].includes(item.title)).map(item=>card(item)).join(''));}
    const worldTitles=['세계관','미국 전역 장거리 화물노선','로즈 형제','트럭 생활','공범화','진행 소재'];
    const broadsheetHead='<header class="ww-broadsheet-head"><span class="ww-broadsheet-dateline">1996—1999 · INTERSTATE GAZETTE</span><strong>ROAD &amp; LIFE DISPATCH</strong><span class="ww-broadsheet-dateline">I-80 · US-50 · US-66</span></header>';
    put('world-mosaic',broadsheetHead+rows(WW.supplement.filter(item=>worldTitles.includes(item.title)),'world'));
    mountWorldTabs($('#world-mosaic'));
    put('npc-directory-split',[0,5].map(start=>`<section class="dark-piece"><div class="piece-head"><span class="sq-label">CONTACTS ${String(start+1).padStart(2,'0')}—${String(start+5).padStart(2,'0')}</span></div><div class="npc-dir-grid">${WW.npcs.slice(start,start+5).map((npc,i)=>`<button type="button" class="npc-dir-btn" data-npc-directory="${start+i}"><strong>${escapeHTML(npc.name)}</strong><small>${escapeHTML(npc.english)}</small></button>`).join('')}</div></section>`).join(''));
    put('opening-list',renderOpeningCards(WW.openings));
    const warning=$('#content-warning');if(warning)warning.textContent=WW.warning;
    const guides=WW.supplement.slice(0,12);
    put('guide-index',guides.map((item,i)=>`<a href="#guide-${i}" data-guide="guide-${i}">${heading(item)}</a>`).join(''));
    put('guide-mosaic',rows(guides,'guide'));
    put('synopsis-body',WW.intro.split('\n\n').map(text=>`<p>${linkify(text).replace(/\n/g,'<br>')}</p>`).join(''));
  }

  return {
    escapeHTML,
    linkify,
    renderStructuredText,
    renderAll
  };
})();
