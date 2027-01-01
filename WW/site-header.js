/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* One shared, persistent navigation surface for arrival and reading pages. */
(function(){'use strict';
  var host=document.querySelector('body>.ww-site-header');
  var current=document.querySelector('body>.masthead');if(!host&&!current)return;
  if(!host){
  var previousNav=document.querySelector('body>.chapter-nav');
  host=document.createElement('div');host.className='ww-site-header';
  var items=[['intro','소개'],['brothers','형제'],['truck','더 비스트'],['world','도로와 생활'],['npc','NPC'],['openings','도입부'],['guide','이용 가이드'],['radio','플레이리스트']];
  host.innerHTML='<header class="masthead"><a class="brand" aria-label="와이어트, 웨이드 첫 화면"><span class="brand-mark" aria-hidden="true"><span class="brand-row"><span class="twin-w">WYATT</span><em>&amp;</em></span><span class="brand-row"><span class="twin-w">WADE</span></span><strong>RHODES</strong></span><span class="brand-name">와이어트,<br>웨이드</span></a><details class="characters"><summary aria-label="다른 캐릭터" title="다른 캐릭터"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2"/></svg></summary><div class="character-menu" id="character-menu"></div></details></header><nav class="chapter-nav" aria-label="로즈 소개 메뉴"></nav>';
  host.querySelector('.brand').href='./index.html';
  var nav=host.querySelector('nav');items.forEach(function(item,index){var a=document.createElement('a');a.href='#'+item[0];var number=document.createElement('small');number.textContent=String(index+1).padStart(2,'0');a.append(number,document.createTextNode(item[1]));nav.append(a);});
  var menu=host.querySelector('.character-menu');
  menu.innerHTML='<a href="../../index.html">소개 페이지<small>전체 캐릭터</small></a><a href="./index.html" aria-current="page">와이어트, 웨이드<small>현재 소개</small></a><a href="../../ig-profile/index.html">이결<small>소개 바로가기</small></a><a href="../../cr-profile/index.html">채린<small>소개 바로가기</small></a><a href="../../sh-profile/index.html">세혁<small>소개 바로가기</small></a><a href="../../is-profile/index.html">판결의 마녀<small>소개 바로가기</small></a>';
  current.replaceWith(host);if(previousNav)previousNav.remove();
  }
  var characters=host.querySelector('.characters');document.addEventListener('click',function(e){if(!characters.contains(e.target))characters.open=false;});characters.addEventListener('keydown',function(e){if(e.key==='Escape'){characters.open=false;characters.querySelector('summary').focus();}});
  function size(){document.documentElement.style.setProperty('--site-header-height',host.getBoundingClientRect().height/wwFit()+'px');var mast=host.querySelector('.masthead');if(mast)document.documentElement.style.setProperty('--ww-masthead-height',mast.getBoundingClientRect().height/wwFit()+'px');}size();if(window.ResizeObserver)new ResizeObserver(size).observe(host);
  /* 스크롤하는 동안만 뜨는 맨 위로 단추. 아래쪽 단추가 화면에 보이면 겹치지 않게 숨긴다. 누르면 page-shell.js가 맨 위로 옮긴다. */
  var up=document.createElement('button'),timer=0;up.type='button';up.className='ww-to-top';up.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><path class="ww-top-sign" d="M24 8C29 11 34 11.4 38.4 9.4C42.4 15.4 43.2 21.6 40.6 28.4C38 34.8 31 38.2 24 41.4C17 38.2 10 34.8 7.4 28.4C4.8 21.6 5.6 15.4 9.6 9.4C14 11.4 19 11 24 8Z"/><path class="ww-top-crown" d="M24 8C29 11 34 11.4 38.4 9.4C39.5 11.1 40.4 12.8 41 14.6H7C7.6 12.8 8.5 11.1 9.6 9.4C14 11.4 19 11 24 8Z"/><path class="ww-top-arrow" d="M24 18L33 27H27.6V35H20.4V27H15Z"/></svg>';up.setAttribute('data-scroll-top','');up.setAttribute('aria-label','맨 위로');document.body.append(up);
  addEventListener('scroll',function(){
    clearTimeout(timer);var foot=document.querySelector('footer [data-scroll-top]'),box=foot&&foot.getBoundingClientRect();
    if(box)up.setAttribute('aria-label',foot.getAttribute('aria-label'));
    up.toggleAttribute('data-on',scrollY>40&&!(box&&box.height&&box.bottom<=innerHeight));
    timer=setTimeout(function(){up.removeAttribute('data-on');},1500);
  },{passive:true});
})();
