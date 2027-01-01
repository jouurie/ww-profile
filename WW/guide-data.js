/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';
  const definitions=[
    {id:'start',title:'시작 전 설정',sources:[5,6,7,8]},
    {id:'play',title:'플레이 방법',sources:[0,1,2]},
    {id:'commands',title:'명령어와 상태창',sources:[9,10]},
    {id:'recovery',title:'복원과 이전',sources:[4,11]},
    {id:'license',title:'라이선스 안내',sources:[12]}
  ];
  function divide(text){
    const starts=[0,...[...text.matchAll(/^▸ /gm)].map(match=>match.index)].filter((value,index,array)=>index===0||value!==array[index-1]);
    return starts.map((start,index)=>{
      const raw=text.slice(start,starts[index+1]??text.length);
      const first=raw.split('\n')[0];
      const marked=first.startsWith('▸ ');
      const body=marked?raw.slice(first.length).replace(/^\n/,''):raw;
      const offsets=[0,...[...body.matchAll(/^· /gm)].map(match=>match.index)].filter((value,i,array)=>i===0||value!==array[i-1]);
      const units=offsets.map((offset,i)=>body.slice(offset,offsets[i+1]??body.length)).filter(Boolean);
      return Object.freeze({raw,heading:marked?first.slice(2):'',body,units:Object.freeze(units)});
    });
  }
  function build(WW){
    const source=WW?.supplement?.slice(0,12);
    if(!source||source.length!==12)throw Error('가이드 원문 12항목이 필요합니다.');
    const items=source.map((entry,index)=>Object.freeze({
      id:'guide-'+index,index,title:index===5?'꼭 유지할 설정':index===8?'기억 지침':entry.title.replace(/^⭐\s*/,''),recommended:entry.title.includes('⭐'),
      text:entry.text,platform:index<3||index===9?'common':'elyn',
      sections:Object.freeze(divide(entry.text))
    }));
    const license='▸ 무단 사용 금지\n이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 무단으로 저장하거나, 고치거나, 다시 올리는 것을 금지합니다.\n\n▸ 소재\n생성형 AI · 유료 구매 후 재가공\n\n▸ 서체\nCourier Prime · 페이북체 · Marines · 태나다체 · 온글잎 안될과학약체 · Paperlogy · Pretendard · Anton · VT323 · Permanent Marker · Shadows Into Light · Makinas 4 · Kazesawa · CP Font';
    items.push(Object.freeze({id:'guide-12',index:12,title:'소재와 서체',recommended:false,text:license,platform:'common',sections:Object.freeze(divide(license))}));
    const groups=definitions.map(group=>Object.freeze({...group,items:Object.freeze(group.sources.map(index=>items[index]))}));
    const commandGroups=Object.freeze([
      Object.freeze({title:'이어가기와 시간',names:Object.freeze(['/이어서','/잠시후','/다음날','/다음달'])}),
      Object.freeze({title:'사건과 분위기',names:Object.freeze(['/사건','/장면고조','/장면완화','/이벤트'])}),
      Object.freeze({title:'출력과 장면 전환',names:Object.freeze(['/회복','/스킵'])}),
      Object.freeze({title:'패널과 게임',names:Object.freeze(['/핀볼','/라디오','/로그북'])})
    ]);
    const commands=items[9].sections.filter(part=>part.heading.startsWith('/')).map(part=>{
      const split=part.heading.indexOf(' | '),name=part.heading.slice(0,split);
      return Object.freeze({name,description:part.heading.slice(split+3),pinball:name==='/핀볼'});
    });
    return Object.freeze({items:Object.freeze(items),groups:Object.freeze(groups),commands:Object.freeze(commands),commandGroups});
  }
  window.WWGuideData=Object.freeze({build});
})();
