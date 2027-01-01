/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* One shared CSS flip keeps the visible card frame and both faces in one plane. */
(function(global){
  'use strict';
  const ready=new WeakSet();
  function mount(root=document){
    root.querySelectorAll('#intro button[data-intro-card]').forEach(button=>{
      if(ready.has(button))return;
      ready.add(button);
      const front=button.querySelector('.tp-card-front'),back=button.querySelector('.tp-card-back');
      if(!front||!back)return;
      const name=button.dataset.introCard==='wyatt'?'와이어트 로즈':'웨이드 로즈';
      const plane=document.createElement('span');
      plane.className='tp-card-inner';
      button.append(plane);plane.append(front,back);
      button.addEventListener('click',()=>{
        const flipped=button.getAttribute('aria-pressed')!=='true';
        button.setAttribute('aria-pressed',String(flipped));
        front.setAttribute('aria-hidden',String(flipped));front.inert=flipped;
        back.setAttribute('aria-hidden',String(!flipped));back.inert=!flipped;
        button.setAttribute('aria-label',flipped?name+' 대표 한마디: '+back.textContent.trim()+' 앞면 보기':name+' 대표 한마디 보기');
      });
    });
  }
  global.WWIntroCards={mount};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>mount(),{once:true});else mount();
})(window);
