/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';
  const root=document.querySelector('#guide');
  if(!root||!window.WWGuideData||!window.WW)return;
  const data=window.WWGuideData.build(window.WW);
  const groups=['play','start','commands','recovery','license'].map(id=>data.groups.find(group=>group.id===id));
  const moduleBase=new URL('.',document.currentScript?.src||new URL('guide.js',location.href));
  const payloads=new Map();
  let copyIndex=0;
  const esc=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const clean=value=>String(value).replace(/^엘린 (?=FREE)/,'').replace(/^\s*#{1,6}\s*/gm,'').replace(/\u{1f517}\s*/gu,'').replace(/\u2b50\s*/g,'');
  const links=value=>clean(value).split(/(https?:\/\/[^\s<>]+)/g).map(part=>/^https?:\/\//.test(part)?'<a class="wg-resource-link" href="'+esc(part)+'" target="_blank" rel="noreferrer">지침 보기</a>':esc(part)).join('').replace(/하단\s*\[\s*출력 가이던스\s*\]/g,'<a class="wg-resource-link" href="#guide-7">출력 가이던스</a>');
  const badge=()=>'';
  function body(raw){
    return raw.split('\n').filter(line=>line.trim()).map(line=>{
      const text=clean(line.replace(/^[·↳] /,''));
      if(/^\s*#{1,6}\s+/.test(line))return '<h4>'+links(text)+'</h4>';
      const guidance=text.match(/^(.*?)하단\s*\[\s*출력 가이던스\s*\](.*)$/);
      if(guidance)return bookmark('출력 가이던스','#guide-7',guidance[1].trim(),guidance[2].trim());
      if(text.startsWith('<RStatus'))return copyPanel('<pre class="wg-code"><code>'+esc(text)+'</code></pre>',text,text.includes('n={N}')?'입력 형식 복사':'예시 복사',text.includes('n={N}')?'엘린 입력 형식':'엘린 예시');
      return '<p'+(line.startsWith('↳ ')?' class="wg-note"':'')+'>'+links(text)+'</p>';
    }).join('');
  }
  function unit(raw){
    const rows=raw.split('\n'),first=rows[0].replace(/^· /,'');
    const pair=first.match(/^([^:]{1,28}):\s*(.+)$/);
    if(pair&&clean(pair[1])==='추천')return '<p class="wg-inline-recommendation"><span>'+links(pair[2])+'</span></p>'+body(rows.slice(1).join('\n'));
    if(pair&&clean(pair[1])==='차선책')return '<div class="wg-auxiliary"><span class="wg-auxiliary-label">차선책</span><p>'+links(pair[2])+'</p>'+body(rows.slice(1).join('\n'))+'</div>';
    if(pair&&!first.startsWith('https://'))return '<p class="wg-keyvalue"><strong class="wg-inline-label">'+esc(clean(pair[1]))+': </strong> <span class="wg-value">'+links(pair[2])+'</span></p>'+body(rows.slice(1).join('\n'));
    return body(raw);
  }
  function bookmark(title, url, context='', detail=''){
    const external=!url.startsWith('#');
    return '<a class="wg-bookmark-link" href="'+esc(url)+'"'+(external?' target="_blank" rel="noreferrer"':'')+'><span class="wg-bookmark-copy">'+(context?'<span>'+esc(context)+'</span>':'')+'<strong>'+esc(title)+'</strong>'+(detail?'<span>'+esc(detail)+'</span>':'')+'</span><span class="wg-bookmark-action" aria-hidden="true">'+(external?'열기 ↗':'바로가기 →')+'</span></a>';
  }
  function neutralPlatform(attribute){
    return '<div class="wg-neutral-platform" '+attribute+'><h4>플랫폼 미선택</h4><p>엘린 또는 노디를 선택하세요.</p><div class="wg-neutral-choices">'+[['elyn','엘린'],['nody','노디']].map(([id,name])=>'<button type="button" class="wg-neutral-choice" data-wg-choose="'+id+'"><strong>'+id.toUpperCase()+'</strong><span>'+name+'</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12H19M13 6L19 12L13 18"/></svg></button>').join('')+'</div></div>';
  }
  function section(section,item,index){
    const url=section.body.trim();
    if(item.index===11&&url==='https://rentry.co/rp-status-recovery-rhodes')return bookmark('상태창 복원 방법',url);
    const pair=section.heading.match(/^(.{1,36}?)( → | \| )(.+)$/);
    if(pair&&item.index===1&&pair[3].includes("'/장면완화'")){
      const copy=proseList(pair[3]+'\n'+section.body).replace('/장면완화','<code data-guide-command-token>/장면완화</code>');
      return '<article class="wg-fragment" data-guide-command-group="reduce-scene-pressure"><h4>'+esc(pair[1])+'</h4>'+copy+'</article>';
    }
    if(pair)return '<article class="wg-fragment"><h4>'+esc(pair[1])+'</h4>'+proseList(pair[3]+'\n'+section.body)+'</article>';
    if(!section.heading){if(section.body.length>600)return '<div class="wg-preface wg-summary-pieces">'+section.body.split(/\n+/).filter(line=>line.trim()).map(line=>'<article class="wg-fragment">'+body(line)+'</article>').join('')+'</div>';return '<div class="wg-preface">'+body(section.body)+'</div>';}
    if(!section.body.trim())return '<article class="wg-fragment wg-short">'+body(section.heading)+'</article>';
    let units=section.units;
    const metrics=item.index===6&&section===item.sections[0];
    if(metrics&&units.length===4)units=[units[0],units[1],units.slice(2).join('')];
    const content=units.length>1?'<div class="wg-units '+(metrics?'wg-metrics':'')+'">'+units.map(raw=>'<div class="wg-unit">'+unit(raw)+'</div>').join('')+'</div>':body(section.body);
    return '<section class="wg-section'+(section.body.includes('<RStatus')?' wg-wide':'')+'"><h4>'+links(section.heading.replace(/:$/,''))+'</h4>'+content+'</section>';
  }

  function pieces(item,parts=item.sections){
    const short=parts.every(part=>!part.body.trim()||part.heading.includes(' → ')||part.heading.includes(' | '));
    const layout=item.index===1?' wg-tip-grid':short?' wg-short-pieces':'';
    return '<div class="wg-pieces'+layout+'">'+parts.map((part,index)=>section(part,item,index)).join('')+'</div>';
  }
  function copyControl(payload,label='복사'){
    const id='wg-copy-'+(++copyIndex);payloads.set(id,payload);
    return '<div class="wg-copy-control"><button type="button" data-copy-block="'+id+'" aria-label="'+esc(label)+'" title="'+esc(label)+'"><span class="wg-copy-icon" aria-hidden="true"></span></button><span role="status"></span></div>';
  }
  function copyPanel(content,payload,label,title,note=''){
    const code=content.replace('<pre class="wg-code">','<pre class="wg-code" tabindex="0" aria-label="'+esc(title)+'">');
    return '<section class="wg-copy-block"><header class="wg-copy-block-head"><h4>'+esc(title).replace(/\([^()]*\)/g,'<span class="wg-keep">$&</span>')+'</h4>'+copyControl(payload,label)+'</header><div class="wg-copy-block-body">'+(note?'<p class="wg-copy-note">'+note+'</p>':'')+code+'</div></section>';
  }
  function promptPanel(payload,label,title,note){
    const template=payload.indexOf('\n[시간:');
    const content=template<0?esc(payload):esc(payload.slice(0,template+1))+
      '<span class="wg-template-lines">'+esc(payload.slice(template+1))+'</span>';
    return copyPanel('<pre class="wg-code"><code>'+content+'</code></pre>',payload,label,title,note);
  }
  /* 꼭 유지할 설정. 프롬프트가 고정한 방식이나 상태창·기억과 짝인 설정만 싣고, 유저가 취향대로 고를 토글은 싣지 않는다.
     값은 유저가 할 조작으로 적는다: 끝까지 당기면 최대·최소, 올려도 되면 이상, 꼭 그 값이면 숫자만. */
  const settings={
    elyn:[
      {path:'채팅 설정 → 출력',steps:['chat-settings','output-tab'],groups:[
        ['답변',['과금 방식: 종량제','출력 길이: 5,000 이상','로어북 예산: 최대'],['정량제에서는 출력 길이, 로어북 예산, 출력 가이던스를 조절할 수 없습니다.','답변이 중간에 잘리면 맨 끝에 나오는 상태창이 빠질 수 있습니다.','로어북 예산을 줄이면 필요한 설정이 빠질 수 있습니다. 비용 때문에 줄이더라도 18,000 이상은 유지하세요.']],
        ['출력 가이던스',['역할극 유지: 적용','관계 진행: 적용','분량과 리듬: 적용'],[],['넣을 내용','가이던스 보기','#guide-7']],
        ['프롬프트와 사칭',['프롬프트: 작가 프롬프트','사칭 방지: 끔'],['소설 프롬프트를 쓰면 상태창이 가끔 빠지니 작가 프롬프트를 사용하세요.','사칭 방지 지침이 작가 프롬프트에 들어 있으니 토글은 꺼 두세요.']]
      ]},
      {path:'채팅 설정 → 기억',steps:['chat-settings','memory-tab'],groups:[],bookmark:['기억 지침','#guide-8','추가 요약 지침']}
    ],
    nody:[
      {path:'채팅방 설정 → 대화',steps:['chat-settings','conversation'],groups:[
        ['답변',['출력량: 길게','최대 출력량: 6,000토큰 이상','로어북 예산: 최대'],['답변이 중간에 잘리면 맨 끝에 나오는 상태창이 빠질 수 있습니다.','로어북 예산은 한 번에 불러올 설정의 글자수 한도이며, 캐시 금액이 아닙니다. 예산을 줄이면 필요한 설정이 빠질 수 있습니다.']],
        ['출력 가이던스',['역할극 유지: 적용','관계 진행: 적용','분량과 리듬: 적용'],[],['넣을 내용','가이던스 보기','#guide-7']],
        ['화면과 연기',['상태창 표시: 켬','지문 별표 쓰기: 끔','캐릭터 태도: 중립 또는 거칠게'],['상태창과 연결된 로어북이 있으므로, 상태창 표시를 켜 주세요.']]
      ]},
      {path:'채팅방 설정 → 기억',steps:['chat-settings','memory'],groups:[
        ['대화 기억과 요약',['최근 대화: 5턴','요약 주기: 최소','요약 글자수: 6,000자 이상','자동으로 요약하기: 켬'],['원문 비용을 줄이려면 최근 대화부터 조절하세요.','대화가 길어져 기억할 내용이 많아지면 요약 글자수를 늘리세요.']]
      ],bookmark:['기억 지침','#guide-8','요약 방식']}
    ]
  };
  function settingsBody(platform){
    return '<div class="wg-pieces">'+settings[platform].map(place=>settingPath(place.path,place.steps)+place.groups.map(([title,rows,notes,link])=>
      '<section class="wg-model-support-section"><h4>'+esc(title)+'</h4><table class="wg-model-support-table"><tbody>'+rows.map(modelUnit).join('')+
      (link?'<tr><th scope="row">'+settingLabel(link[0])+'</th><td><div class="wg-support-value"><a class="wg-resource-link" href="'+link[2]+'">'+esc(link[1])+'</a></div></td></tr>':'')+'</tbody></table>'+
      notes.map(note=>'<p class="wg-note">'+esc(note)+'</p>').join('')+'</section>').join('')+(place.bookmark?bookmark(...place.bookmark):'')).join('')+'</div>';
  }
  function settingPath(text,stepIds){
    const steps=text.split(' → ');
    return '<div class="wg-setting-path" data-guide-path="'+esc(stepIds.join('/'))+'"><span class="wg-path-label" aria-hidden="true">위치</span><span class="wg-path-steps">'+steps.map((step,index)=>'<span data-guide-step="'+esc(stepIds[index])+'">'+esc(step)+'</span>').join('')+'</span></div>';
  }
  function modelBody(item){
    const operation=item.sections.find(part=>part.heading==='운용');
    const reference=item.sections.find(part=>part.heading==='참고');
    const notes=reference?reference.units.filter(raw=>!/^([^:\n]{1,28}):\s*(.+)$/.test(raw.trim().replace(/^· /,'').split('\n')[0])).join('\n'):'';
    return settingPath('채팅 설정 → 출력 → 채팅 모델',['chat-settings','output-tab','chat-model'])+(operation?modelSupport(operation):'')+(notes?'<section class="wg-section"><h4>참고</h4>'+body(notes)+'</section>':'');
  }
  function modelSupport(part){
    return '<section class="wg-model-support-section"><h4>'+esc(part.heading)+'</h4><table class="wg-model-support-table"><tbody>'+part.units.map(modelUnit).join('')+'</tbody></table></section>';
  }
  function settingLabel(text){
    if(text==='엘린 FREE')text='FREE';
    const groups={'자동으로 요약하기':['자동으로','요약하기'],'원문 줄바꿈 그대로':['원문 줄바꿈','그대로'],'내 캐릭터 대신하기':['내 캐릭터','대신하기'],'적극적인 사칭 플레이':['적극적인','사칭 플레이']};
    return (groups[text]||text.split(' ')).map(part=>'<span class="wg-label-part">'+esc(part)+'</span>').join(' ');
  }
  function modelUnit(raw){
    const rows=raw.split('\n'),first=rows.shift().replace(/^· /,'');
    const pair=first.match(/^([^:]{1,28}):\s*(.+)$/);
    const emphasize=text=>{
      const [main,...extra]=text.split(' / 별도 선택: ');
      const choices=main.includes(' ↔ ')
        ? '<div class="wg-model-choices">'+main.split(' ↔ ').map((part,index)=>{
          const [name,...others]=part.split(' / ');
          const alternatives=[name,...others].map((model,option)=>'<span class="wg-model-name">'+(index&&!option?'<span class="wg-model-separator">↔</span> ':'')+links(model)+'</span>');
          return '<span class="wg-model-choice">'+alternatives.join(' / ')+'</span>';
        }).join(' ')+'</div>'
        : links(main);
      const range=!extra.length&&main.match(/^([\d,]+ [-–] [\d,]+) \/ (.+)$/);
      if(range)return '<span class="wg-range">'+esc(range[1])+'</span><span class="wg-range-slash"> / </span><span class="wg-range-level">'+esc(range[2])+'</span>';
      return choices+extra.map(part=>'<div class="wg-model-extra"><span>별도 선택</span> <span>'+part.split(' 또는 ').map(name=>'<span class="wg-keep">'+links(name)+'</span>').join(' 또는 ')+'</span></div>').join('');
    };
    const notes=rows.some(row=>row.trim())?'<div class="wg-support-notes">'+body(rows.join('\n'))+'</div>':'';
    return pair?'<tr><th scope="row">'+settingLabel(pair[1])+'</th><td><div class="wg-support-value">'+emphasize(pair[2])+'</div>'+notes+'</td></tr>':'<tr><td colspan="2"><div class="wg-support-statement">'+links(first)+'</div>'+notes+'</td></tr>';
  }
  function commandsBody(){
    const row=command=>'<tr><th scope="row"><code class="wg-command-name">'+esc(command.name)+'</code></th><td>'+esc(command.description)+'</td></tr>';
    return '<div class="wg-pieces"><p class="wg-lead-note">명령어를 직접 입력하거나 상태창의 명령어 버튼을 사용합니다.</p>'+data.commandGroups.map(group=>{
      const hasPinball=data.commands.some(command=>command.pinball&&group.names.includes(command.name));
      const heading=hasPinball?'<div class="wg-command-heading"><h4>'+esc(group.title)+'</h4><span class="wg-copy-control"><button type="button" data-pinball-preview aria-haspopup="dialog"><span class="wg-pinball-preview-face"><svg aria-hidden="true" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 2H2v8h8V7M7 2h3v3M10 2 5.5 6.5"/></svg>플레이 화면 보기</span></button></span></div>':'<h4>'+esc(group.title)+'</h4>';
      return '<section class="wg-command-group">'+heading+'<table class="wg-model-support-table wg-command-rows"><tbody>'+data.commands.filter(command=>group.names.includes(command.name)).map(row).join('')+'</tbody></table></section>';
    }).join('')+'</div>';
  }

  function proseLines(raw){
    return raw.trim().split(/\n+|(?<=[.!?。！？])\s+(?=[^\s.!?。！？)])/u).filter(Boolean);
  }
  function proseList(raw){
    const lines=proseLines(raw);
    return lines.length>1?'<ul class="wg-prose-list">'+lines.map(line=>'<li>'+links(line)+'</li>').join('')+'</ul>':body(lines.join(''));
  }
  function statusMeaning(meaning){
    const numbered=meaning.match(/^(?:([^\n]+)\n)?(\d+=[^,\n]+(?:, \d+=[^,\n]+)+)(?:\n([\s\S]+))?$/u);
    const choices=meaning.split(' / ');
    if(!numbered&&choices.length===1)return proseList(meaning);
    let intro='',tail='',values=choices;
    if(numbered){[,intro='',,tail='']=numbered;values=numbered[2].split(', ');}
    else {
      const final=choices.at(-1).match(/^(.*?)( (?:중(?:에서)? |하나를 ).*)$/u);
      if(final){
        choices[choices.length-1]=final[1];
        const [instruction,...notes]=proseLines(final[2]);
        const first=instruction.startsWith('중에서 ')?choices[0].match(/^(.*?[을를]) (.+)$/u):null;
        if(first)choices[0]=first[2];
        const reference=instruction.startsWith('중')?'다음 ':'다음 중 ';
        intro=(first?first[1]+' ':'')+reference+instruction;
        tail=notes.join('\n');
      }
    }
    return (intro.trim()?'<p>'+links(intro.trim())+'</p>':'')+
      '<ul class="wg-field-values">'+values.map(value=>'<li>'+links(value)+'</li>').join('')+'</ul>'+
      (tail.trim()?proseList(tail):'');
  }
  function statusFields(fields){
    return '<div class="wg-field-cards">'+fields.map(([key,meaning])=>'<article'+(key==='loreKeys'?' class="wg-status-nody"':'')+'><h5><code>'+esc(key)+'</code></h5><div>'+statusMeaning(meaning)+'</div></article>').join('')+'</div>';
  }
  function guideSection(kind,title,content){
    return '<section class="'+kind+'"><h4>'+esc(title)+'</h4><div class="wg-section-body">'+content+'</div></section>';
  }
  function statusNotes(item){
    const [format,settings,meaning,example]=item.sections;
    const rows=meaning.body.split('\n');
    const elynFields=rows.filter(line=>line.startsWith('· ')).map(line=>{const colon=line.indexOf(':');return [line.slice(2,colon),line.slice(colon+1).trimStart()];});
    const notes=body(rows.filter(line=>!line.startsWith('· ')).join('\n'));
    const note=format.heading.split(/ (?=\()/u,2)[1]||'';
    const elynInput='<section>'+promptPanel(format.body.trim(),'입력 형식 복사','엘린 입력 형식',links(note))+body(example.body)+'</section>';
    const nodyInput=nodyStatusInput(elynFields,example.body);
    const loreKeys=['loreKeys','현재 동행 단계, 계절, 날씨와 확인된 장소에 맞춰 갱신합니다.'];
    return '<div class="wg-status-notes wg-status-guide">'+guideSection('wg-status-card wg-status-input','입력 형식과 예시',elynInput+nodyInput)+
      guideSection('wg-status-card wg-status-settings',settings.heading,proseList(settings.body))+
      guideSection('wg-status-card wg-status-fields','항목별 의미',statusFields([...elynFields,loreKeys])+'<div class="wg-status-field-notes">'+notes+'</div>')+'</div>';
  }
  function nodyStatusInput(elynFields,sourceExample){
    const elynOnly=['n','userName','intro'];
    const keys=[...elynFields.map(([key])=>key).filter(key=>!elynOnly.includes(key)),'loreKeys'];
    const values=Object.fromEntries(keys.map(key=>[key,key==='duration'?'0':'']));
    const template='```status\n'+JSON.stringify(values,null,2)+'\n```';
    const sourceValues=Object.fromEntries([...sourceExample.matchAll(/(\w+)=(?:"([^"]*)"|\{(\d+)\})/g)].map(match=>[match[1],match[2]??match[3]]));
    const exampleValues=Object.fromEntries(keys.map(key=>[key,key==='loreKeys'?'duration='+sourceValues.duration+' month='+sourceValues.month+' weather='+sourceValues.weather+' scene=더_비스트_캡':sourceValues[key]??'']));
    const example='```status\n'+JSON.stringify(exampleValues,null,2)+'\n```';
    const note='status 코드블록 안의 JSON을 읽어 상태창으로 표시합니다. 첫 줄의 <code>```status</code>와 마지막 줄의 <code>```</code>를 포함해 복사하세요.';
    const input=promptPanel(template,'입력 형식 복사','노디 입력 형식',note)+promptPanel(example,'예시 복사','노디 예시');
    const settings='21개 값은 모두 문자열입니다. duration도 따옴표 안에 적습니다. 빈 문자열에는 현재 확인된 값을 넣고, 바뀌지 않은 유효한 상태는 유지합니다.\nloreKeys는 현재 duration, month, weather와 맞춰 갱신합니다. 예시처럼 확인된 장소에 따라 scene 토큰이 붙을 수 있습니다.';
    return '<section class="wg-status-nody">'+input+proseList(settings)+'</section>';
  }
  function statusURL(lang){
    return new URL('status-preview/status'+(lang==='ja'?'-ja':'')+'.html?v=20261231-status',moduleBase).href;
  }
  function statusPreview(){
    return '<div class="wg-status-preview"><div class="wg-local-tabs"><button type="button" aria-expanded="false" aria-controls="wg-status-preview-body">상태창 보기</button></div><div class="wg-status-preview-body" id="wg-status-preview-body" hidden></div></div>';
  }
  function handoffBody(platform){
    const uses=["대화가 길어져 맥락이 흐려졌을 때","새 채팅방에서 이어가고 싶을 때"];
    return '<div class="wg-pieces"><section class="wg-section"><h4>사용 시점</h4><div class="wg-units">'+uses.map(text=>'<div class="wg-unit"><p>'+text+'</p></div>').join('')+'</div></section>'+bookmark('RP 인계 방법','https://rentry.co/rp-handoff-note'+(platform==='nody'?'-nody':''))+'</div>';
  }
  function itemBody(item){
    if(item.index===4)return handoffBody('elyn');
    if(item.index===0){
      const labels=['진행 방식','사건 발생','다음 행동'];
      return '<div class="wg-pieces">'+item.text.split('\n').filter(line=>line.trim()).map((line,index)=>guideSection('wg-section',labels[index],proseList(line.replace(/^▸\s*/,'')))).join('')+'</div>';
    }
    if(item.index===12)return '<div class="wg-pieces">'+item.sections.filter(part=>part.heading).map(part=>guideSection('wg-section',part.heading,'<ul class="wg-prose-list">'+proseLines(part.body).map(line=>'<li>'+links(line)+'</li>').join('')+'</ul>')).join('')+'</div>';
    if(item.index===2)return '<ol class="wg-play-list">'+item.text.split('\n').filter(line=>line.trim()).map((line,index)=>'<li><span class="wg-play-number" aria-hidden="true">'+String(index+1).padStart(2,'0')+'</span><span>'+links(line.replace(/^▸\s*/,''))+'</span></li>').join('')+'</ol>';
    if(item.index===5)return settingsBody('elyn');
    if(item.index===6)return modelBody(item);
    if(item.index===9)return commandsBody();
    if(item.index===10)return statusPreview()+statusNotes(item);
    if(item.index===7)return '<div class="wg-pieces">'+item.sections.map(part=>{
      if(!part.heading){const [, ...intro]=part.body.trim().split('\n');return settingPath('채팅 설정 → 출력 → 출력 가이던스',['chat-settings','output-tab','output-guidance'])+'<div class="wg-lead-note">'+body(intro.join('\n').trim())+body("기본 프롬프트는 유저 행동을 일부 묘사할 수 있는 약사칭 기준이므로, 사칭 플레이를 원할 때는 플랫폼 토글 대신 선택 항목인 ‘소설식 진행과 유저 대필’을 추가하세요.")+'</div>';}
      const payload=part.body.trim().replace(/\n+\(선택 사항\)\s*$/,'');
      return '<div class="wg-prompt-block'+(part.heading==='소설식 진행과 유저 대필'?' is-optional':'')+'">'+promptPanel(payload,'영어 본문 전체 복사',part.heading+(part.heading==='소설식 진행과 유저 대필'?' (선택 사항)':''))+'</div>';
    }).join('')+'</div>';
    if(item.index===8){
      const [, ...prompt]=item.text.split('\n');
      const payload=prompt.join('\n').trim();
      return '<div class="wg-pieces">'+settingPath('채팅 설정 → 기억 → 세부 조정 → 요약 지침',['chat-settings','memory-tab','memory-options','memory-guidance'])+'<div class="wg-prompt-block">'+
        promptPanel(payload,'요약 지침 전체 복사','추가 요약 지침')+'</div></div>';
    }
    return item.index===11?pieces(item).replaceAll('복원 지침','복원 안내'):pieces(item);
  }
  function nodyBody(item){
    if(item.index===5)return settingsBody('nody');
    const active=({6:"models",7:"output",8:"memory"})[item.index];
    const make=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
    const panel=make("div","wg-pieces");
    const paragraphs=(host,text)=>{host.innerHTML+=body(text);};
    const card=(title,text)=>{const node=make("section","wg-section");node.append(make("h4","",title));if(text)paragraphs(node,text);return node;};
    const settingsPath=(text,...stepIds)=>{const node=make("div");node.innerHTML=settingPath(text,stepIds);return node.firstElementChild;};
    const tableBlock=block=>{const [heading,...rows]=block.split("\n");if(rows.every(row=>!/^.{1,28}:\s/.test(row)))return card(heading,rows.join('\n'));const node=make("section","wg-model-support-section");node.innerHTML="<h4>"+esc(heading)+"</h4><table class=\"wg-model-support-table\"><tbody>"+rows.filter(Boolean).map(modelUnit).join("")+"</tbody></table>";return node;};
    const copyBlock=(title,content)=>{const node=make("div","wg-prompt-block"+(title.startsWith("(선택)")?" is-optional":""));node.innerHTML=promptPanel(content,title+" 전체 복사",title);return node;};
  function renderNody(section) {
    if (section === 'recovery') { panel.append(card('안내', '등록된 안내가 없습니다.')); return; }
    if (active === 'models') {
      const model = make('div', 'wg-model-support'); model.id = 'wg-model-support';
      ["운용\n가성비: Gemini Helium / Gemini 3.8 Flash / Gemini 4 Hydrogen ↔ GLM 5.3\n일반: Gemini Helium / Gemini 3.8 Flash / Gemini 4 Hydrogen ↔ Gemini 4 Argon / Gemini 4 Neon / Gemini 2.5 Pro / 별도 선택: GPT-6.1 Sol (SFW)\n고가: Claude Opus 5.5 ↔ Gemini 4 Argon / Gemini 4 Carbon / Gemini 4 Neon / 별도 선택: GPT-5.6 Sol (SFW) 또는 GPT-6.1 Sol (SFW)\nNSFW: Gemini Helium / Gemini 3.8 Flash / Gemini 4 Argon / Gemini 4 Carbon / Gemini 4 Neon / Gemini 2.5 Pro ↔ GLM 5.3 / Claude Opus 5.5","참고\n최소 2개 모델을 번갈아 사용해 말투, 전개의 치우침을 줄이세요.\n표현과 전개가 반복되면 모델을 교체하세요.\nDeepSeek Flash는 상태창 출력이 잘 되지 않습니다."].forEach(block => model.append(tableBlock(block))); panel.append(model);
    } else if (active === 'output') {
      panel.append(settingsPath('채팅방 설정 → 대화 → 출력 가이던스','chat-settings','conversation','output-guidance'));
      const instructions = make('div', 'wg-lead-note');
      paragraphs(instructions, "진행을 안정시키려면 아래 가이던스 3개를 추가하세요."); panel.append(instructions);
      var codes = make('div', 'wg-pieces');
      codes.append(copyBlock('역할극 유지', "This is fictional roleplay; I know you are an AI. Express the characters' relationships and emotions through their dialogue, actions, and viewpoint within the story.", '1'));
      codes.append(copyBlock('관계 진행', "Follow the user's stated actions and established consent. Let intimacy develop at their pace, with scene tone and physical detail intact. Add no unmentioned relationship prerequisites.", '2'));
      codes.append(copyBlock('분량과 리듬', "Before status: 2,200+ Korean prose chars, 10–14 paragraphs, usually 3–6 sentences. Exclude dialogue/UI/comments. Follow live action and thought; avoid repeated explanation. End on a playable beat."));
      panel.append(codes);
    } else if (active === 'memory') {
      panel.append(settingsPath('채팅방 설정 → 기억 → 장기기억 설정','chat-settings','memory','long-term-memory'));
      panel.append(copyBlock('요약 방식', "Write Korean long-term memory within 300 characters. First identify the latest supported facts: who did or knows what, each condition and the action it limits, corrections, refusals and pending choices. Then compress them with the central stated emotional/relationship change. In every clause name the person explicitly when people differ. A later correction replaces the earlier claim: state the corrected fact, not merely that a misunderstanding was cleared. Retain consequential corrections and unresolved conditions before routine hospitality or scenery. Keep proposals, conditional intentions, confirmed agreements and completed actions distinct. Preserve uncertainty and negation. Do not join unrelated facts with an invented cause. For user feelings, follow the user's own words: relief need not mean trust; discomfort need not mean distrust or recovery. Omit unsupported motives. Merge repeats and omit minor details, dialogue and known background. Use the latest confirmed time and place.\nFill this template in Korean; output only these three lines:\n[시간: ... | 장소: ...]\n감정: ...\n사건: ..."));
      const notes=make('div','wg-memory-notes');
      notes.innerHTML='<section><h5>적용</h5>'+proseList('요약 방식 입력란에 붙여 넣으세요. 다음 요약부터 적용됩니다. 구간별 요약이 장기기억에 덧붙고, 확정 사실은 별도 목록으로 쌓입니다.')+'</section>'+
        '<section><h5>주의</h5><p>중요한 약속이나 기한, 조건은 <strong>확정 사실</strong>이나 노트에도 남겨두세요.</p></section>';
      panel.append(notes);
    }
  }
    renderNody("settings");return panel.outerHTML;
  }
  function nodyRecoveryBody(item){
    if(item.index===4)return handoffBody('nody');
    return itemBody(item).replace('https://rentry.co/rp-status-recovery-rhodes','https://rentry.co/rp-status-recovery-rhodes-nody');
  }
  function entry(item){
    const platformOnly=['start','recovery'].some(id=>data.groups.find(group=>group.id===id).items.includes(item));
    const html=itemBody(item);
    return '<section class="wg-item" id="'+item.id+'" data-source-index="'+item.index+'" hidden><header class="wg-entry-head"><h3>'+esc(clean(item.title).replace('복원 지침','복원 안내'))+badge(item)+'</h3></header>'+(platformOnly?neutralPlatform('data-category-neutral')+'<div data-category-platform="elyn" hidden>'+html+'</div><div data-category-platform="nody" hidden>'+(data.groups.find(group=>group.id==='start').items.includes(item)?nodyBody(item):nodyRecoveryBody(item))+'</div>':html)+'</section>';
  }
  const mount=document.createElement('div');mount.className='ww-guide';mount.id='ww-guide-module';
  const platformTabs='<div class="wg-platform-slot"><nav class="wg-category-platforms wg-local-tabs" role="tablist" aria-label="설정 플랫폼">'+['elyn','nody'].map((platform,index)=>'<button type="button" role="tab" data-wg-category-platform="'+platform+'" aria-controls="wg-control-panel" aria-selected="false" tabindex="'+(index===0?'0':'-1')+'">'+platform.toUpperCase()+'</button>').join('')+'</nav></div>';
  const directory=groups.map(group=>'<section class="wg-directory-group"><h3 class="wg-directory-heading" id="wg-directory-'+group.id+'">'+esc(group.title)+'</h3><div class="wg-item-selector" id="wg-selector-'+group.id+'" data-wg-selector="'+group.id+'" role="tablist" aria-labelledby="wg-directory-'+group.id+'">'+group.items.map(item=>'<button type="button" role="tab" id="wg-item-tab-'+item.index+'" aria-controls="'+item.id+'" data-wg-item="'+item.index+'" data-item-group="'+group.id+'">'+(item.index===11?'<span>상태창과 대사<span class="wg-directory-wrap"> 복원 안내</span></span>':esc(clean(item.title)))+badge(item)+'</button>').join('')+'</div></section>').join('');
  const groupTabs='<div class="wg-mobile-groups" role="tablist" aria-label="이용 가이드" hidden>'+groups.map(group=>'<button type="button" role="tab" id="wg-group-tab-'+group.id+'" data-wg-group="'+group.id+'" aria-controls="wg-group-panel-'+group.id+'">'+esc(group.title)+'</button>').join('')+'</div>';
  mount.innerHTML='<nav class="wg-directory" aria-label="가이드 전체 항목">'+groupTabs+directory+'</nav><div class="wg-control-panel" id="wg-control-panel"><div class="wg-content" id="wg-content">'+data.items.filter(item=>item.index!==3).map(entry).join('')+'</div></div>'+platformTabs;
  root.querySelectorAll('.guide-layout,#guide-index,#guide-details,#guide-mosaic,#guide-info,#ww-guide-module').forEach(element=>element.remove());
  root.append(mount);root.classList.add('ww-guide-ready');
  mount.querySelectorAll('.wg-local-tabs button').forEach(button=>{const label=document.createElement('span');label.textContent=button.textContent;button.replaceChildren(label);});
  const sectionBody=()=>Object.assign(document.createElement('div'),{className:'wg-section-body'});
  mount.querySelectorAll('.wg-setting-path').forEach(path=>{
    const location=document.createElement('section'),content=sectionBody();
    location.className='wg-settings-location';
    path.before(location);
    for(let next=path.nextElementSibling;next&&!next.matches('.wg-setting-path');){
      const sibling=next.nextElementSibling;
      content.append(next);
      next=sibling;
    }
    location.append(path,content);
    const short=section=>{
      const table=section.querySelector(':scope > table');
      return table?.rows.length===1&&table.rows[0].cells.length===2&&table.rows[0].textContent.trim().length<=75;
    };
    const peers=[...content.children].filter(short);
    if(peers.length>1){
      const paired=document.createElement('div');paired.className='wg-setting-cards';
      peers.at(-1).after(paired);paired.append(...peers);
    }
  });
  mount.querySelectorAll('.wg-section,.wg-fragment,.wg-model-support-section,.wg-model-section,.wg-command-group,.wg-status-card,.wg-model-defaults.wg-support-notes,.wg-memory-notes > section,.wg-copy-block').forEach(section=>{
    const head=section.querySelector(':scope > h4,:scope > h5,:scope > .wg-command-heading,:scope > .wg-copy-block-head');
    section.classList.add('wg-group');
    if(head)head.classList.add('wg-group-head');
    let content=head?head.nextElementSibling:section.firstElementChild;
    if(!content?.matches('.wg-section-body,.wg-copy-block-body')){
      content=sectionBody();
      if(!head)content.append(...section.childNodes);
      else while(head.nextSibling)content.append(head.nextSibling);
      section.append(content);
    }
  });
  mount.querySelectorAll('.wg-model-support-table:not(.wg-command-rows, :has(.wg-model-choices))').forEach(table=>{
    if([...table.rows].some(row=>row.cells[1]?.textContent.trim().length>28))table.classList.add('wg-sentences');
  });
  const mobileTables=matchMedia('(max-width:650px)');
  mount.querySelectorAll('.wg-model-support-section,.wg-model-section').forEach(section=>{
    const table=section.querySelector('table'),grid=section.querySelector('.wg-model-grid'),heading=section.querySelector(':scope>h4,:scope>h5');
    if(!heading||(!grid&&(!table||table.rows.length<3)))return;
    const details=document.createElement('details'),summary=document.createElement('summary');
    details.className='wg-table-disclosure';summary.className=heading.className;heading.classList.remove('wg-group-head');summary.append(heading);
    details.open=true;summary.tabIndex=mobileTables.matches?0:-1;
    summary.addEventListener('click',event=>{if(!mobileTables.matches)event.preventDefault();});
    details.append(summary,...section.childNodes);section.append(details);
  });
  mobileTables.addEventListener('change',()=>mount.querySelectorAll('.wg-table-disclosure').forEach(details=>{details.querySelector('summary').tabIndex=mobileTables.matches?0:-1;}));

  const description=root.querySelector('.head-desc')||root.querySelector('.section-head>p:last-child');
  if(description&&!description.classList.contains('eyebrow'))description.textContent='진행 안내와 설정을 확인하세요.';
  let selected='play';
  const chosen={start:5,play:0,commands:9,recovery:4},platforms={start:null,recovery:null};
  const mobileDirectory=matchMedia('(max-width:700px)');
  const directoryNav=mount.querySelector('nav.wg-directory');
  const groupBar=directoryNav.querySelector('.wg-mobile-groups');
  const directorySections=groups.map(group=>{
    const selector=mount.querySelector('#wg-selector-'+group.id);
    return {id:group.id,selector,section:selector.parentElement,tab:groupBar.querySelector('#wg-group-tab-'+group.id)};
  });
  function updateDirectory(){
    const compact=mobileDirectory.matches&&document.documentElement.dataset.wwLayout==='full';
    const focused=document.activeElement;
    directoryNav.classList.toggle('wg-directory',!compact);
    directoryNav.classList.toggle('wg-compact-directory',compact);
    groupBar.hidden=!compact;
    directorySections.forEach(({id,selector,section,tab})=>{
      const active=id===selected;
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex=active?0:-1;
      section.hidden=compact&&!active;
      if(compact){
        section.id=tab.getAttribute('aria-controls');
        section.setAttribute('role','tabpanel');
        section.setAttribute('aria-labelledby',tab.id);
      }else{
        section.removeAttribute('id');
        section.removeAttribute('role');
        section.removeAttribute('aria-labelledby');
      }
      selector.setAttribute('aria-labelledby',compact?tab.id:'wg-directory-'+id);
    });
    const activeGroup=directorySections.find(group=>group.id===selected);
    if(compact&&directorySections.some(({section})=>section.hidden&&section.contains(focused)))activeGroup.tab.focus({preventScroll:true});
    if(!compact&&groupBar.contains(focused))activeGroup.selector.querySelector('[aria-selected="true"]').focus({preventScroll:true});
  }
  mobileDirectory.addEventListener('change',updateDirectory);
  function revealSelections(){
    mount.querySelectorAll('.wg-groups,.wg-item-selector').forEach(bar=>{
      if(!bar.clientWidth||bar.scrollWidth<=bar.clientWidth+1)return;
      const active=bar.querySelector('[aria-selected="true"]');if(!active)return;
      const item=active.getBoundingClientRect(),rail=bar.getBoundingClientRect();
      if(item.left<rail.left)bar.scrollLeft+=(item.left-rail.left)/wwFit();
      else if(item.right>rail.right)bar.scrollLeft+=(item.right-rail.right)/wwFit();
    });
  }
  window.addEventListener('resize',revealSelections);
  function display(groupID,itemIndex){
    const group=data.groups.find(group=>group.id===groupID)||data.groups[0];
    const next=group.items.find(item=>item.index===itemIndex)||group.items.find(item=>item.index===chosen[group.id])||group.items[0];
    if(selected!==group.id&&Object.hasOwn(platforms,selected))platforms[selected]=null;
    if(selected==='commands'&&chosen.commands===10&&(group.id!=='commands'||next.index!==10))resetStatus();
    selected=group.id;chosen[selected]=next.index;
    const platformCategory=selected==='start'||selected==='recovery';
    const platformSlot=mount.querySelector('.wg-platform-slot');
    const activePanel=mount.querySelector('.wg-item[data-source-index="'+next.index+'"]');
    platformSlot.hidden=!platformCategory;
    (platformCategory?activePanel.querySelector('.wg-entry-head'):mount).append(platformSlot);
    mount.querySelector('.wg-category-platforms').hidden=!platformCategory||!platforms[selected];
    mount.querySelector('#wg-control-panel').hidden=false;
    mount.querySelectorAll('[data-wg-category-platform]').forEach((button,index)=>{const active=button.dataset.wgCategoryPlatform===platforms[selected];button.setAttribute('aria-selected',String(active));button.tabIndex=active||(!platforms[selected]&&index===0)?0:-1;});
    mount.querySelectorAll('[data-wg-item]').forEach(button=>{const active=Number(button.dataset.wgItem)===next.index;button.setAttribute('aria-selected',String(active));button.tabIndex=active||(button.dataset.itemGroup!==selected&&button===button.parentElement.firstElementChild)?0:-1;});
    mount.querySelectorAll('.wg-item').forEach(panel=>{
      panel.hidden=Number(panel.dataset.sourceIndex)!==next.index;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','wg-item-tab-'+panel.dataset.sourceIndex);
      if(!panel.hidden&&platformCategory){
        panel.querySelector('[data-category-neutral]').hidden=Boolean(platforms[selected]);
        panel.querySelectorAll('[data-category-platform]').forEach(page=>page.hidden=page.dataset.categoryPlatform!==platforms[selected]);
      }
    });
    updateDirectory();
    revealSelections();
  }
  function keepPosition(action){
    const x=window.scrollX,y=window.scrollY;
    action();
    window.scrollTo({left:x,top:y,behavior:'instant'});
  }
  function updateGuideHash(hash){
    if(location.hash!==hash)history.pushState({...history.state},'',new URL(hash,location.href));
  }
  function navigate(groupID,itemIndex){
    keepPosition(()=>{display(groupID,itemIndex);updateGuideHash(itemIndex===undefined?'#guide-'+selected:'#guide-'+chosen[selected]);});
  }
  function alignBookmarkHeading(item){
    const expected=location.hash,panel=mount.querySelector('#'+item.id);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(location.hash!==expected||!panel||panel.hidden)return;
      const heading=panel.querySelector(':scope>.wg-entry-head>h3');
      if(!heading)return;
      const header=document.querySelector('.ww-site-header');
      const offset=Math.max(0,header?.getBoundingClientRect().bottom||0)+16;
      heading.tabIndex=-1;heading.focus({preventScroll:true});
      window.scrollTo({top:Math.max(0,heading.getBoundingClientRect().top+scrollY-offset),behavior:'instant'});
    }));
  }
  function synchronize(){
    const itemRoute=location.hash.match(/^#guide-(\d+)$/);
    if(itemRoute){const item=data.items[Number(itemRoute[1])];if(item){const group=data.groups.find(group=>group.items.includes(item));display(group.id,item.index);alignBookmarkHeading(item);}return;}
    const route=location.hash.match(/^#guide-(start|play|commands|recovery|license)(?:-(common|elyn|nody))?$/);
    if(route)display(route[1]);
    else if(location.hash==='#guide')display(selected);
    else resetPlatforms();
  }
  const statusBody=mount.querySelector('#wg-status-preview-body');
  const statusButton=mount.querySelector('[aria-controls="wg-status-preview-body"]');
  let statusFrame;
  function resetStatus(){
    statusBody.hidden=true;
    statusButton.setAttribute('aria-expanded','false');
  }
  function resetPlatforms(){
    platforms.start=null;platforms.recovery=null;resetStatus();display(selected);
  }
  statusButton.addEventListener('click',()=>keepPosition(()=>{
    if(!statusBody.hidden){resetStatus();return;}
    statusBody.hidden=false;
    statusButton.setAttribute('aria-expanded','true');
    if(statusFrame)return;
    const frame=document.createElement('iframe');
    frame.className='wg-status-frame';frame.title='상태창 미리보기';frame.scrolling='no';
    frame.src=statusURL(document.documentElement.dataset.wwLang);
    frame.addEventListener('load',()=>{
      // 같은 주소에서는 안쪽 높이를 직접 읽는다. 파일로 연 화면은 아래 message가 맡는다.
      let content;try{content=frame.contentDocument?.getElementById('root');}catch{}
      if(!content)return;
      const fit=()=>{const height=Math.ceil(content.getBoundingClientRect().height);if(height>0)frame.style.height=height+'px';};
      new ResizeObserver(fit).observe(content);fit();
    });
    statusFrame=frame;statusBody.append(frame);
  }));
  window.addEventListener('message',event=>{
    const expectedOrigin=location.protocol==='file:'?'null':location.origin;
    if(event.origin!==expectedOrigin || event.data?.type!=='ww-status-preview-height')return;
    const height=event.data.height;
    if(!Number.isInteger(height)||height<1||height>20000)return;
    if(statusFrame && statusFrame.contentWindow===event.source && statusFrame.style.height!==height+'px')statusFrame.style.height=height+'px';
  });
  window.addEventListener('ww-lang-change',event=>{
    if(statusFrame)statusFrame.src=statusURL(event.detail.lang);
  });
  mount.querySelectorAll('[data-wg-group]').forEach(button=>button.addEventListener('click',()=>navigate(button.dataset.wgGroup)));
  mount.querySelectorAll('[data-wg-item]').forEach(button=>button.addEventListener('click',()=>navigate(button.dataset.itemGroup,Number(button.dataset.wgItem))));
  mount.querySelectorAll('[data-wg-category-platform]').forEach(button=>button.addEventListener('click',()=>keepPosition(()=>{platforms[selected]=button.dataset.wgCategoryPlatform;display(selected);})));
  // 고르기 전 화면의 큰 버튼은 제목 옆 탭과 같은 일을 한다.
  mount.querySelectorAll('[data-wg-choose]').forEach(button=>button.addEventListener('click',()=>{const id=button.dataset.wgChoose,tab=mount.querySelector('[data-wg-category-platform="'+id+'"]');tab.click();tab.focus({preventScroll:true});}));
  function keyboardTabs(bar,selector,activate){
    bar.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      const buttons=[...bar.querySelectorAll(selector)],current=buttons.indexOf(document.activeElement);if(current<0)return;event.preventDefault();
      const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(current+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;
      buttons[next].focus({preventScroll:true});activate(buttons[next]);
    });
  }
  mount.querySelectorAll('.wg-item-selector').forEach(bar=>keyboardTabs(bar,'[data-wg-item]',button=>navigate(button.dataset.itemGroup,Number(button.dataset.wgItem))));
  keyboardTabs(groupBar,'[data-wg-group]',button=>navigate(button.dataset.wgGroup));
  keyboardTabs(mount.querySelector('.wg-category-platforms'),'[data-wg-category-platform]',button=>keepPosition(()=>{platforms[selected]=button.dataset.wgCategoryPlatform;display(selected);}));
  mount.querySelectorAll('[data-copy-block]').forEach(button=>button.addEventListener('click',async()=>{
    const status=button.parentElement.querySelector('[role="status"]');
    try{await navigator.clipboard.writeText(payloads.get(button.dataset.copyBlock));button.dataset.copied='true';status.textContent='복사됨';}
    catch{delete button.dataset.copied;status.textContent='본문을 선택해 복사해 주세요.';}
  }));
  let pinballDialog;
  mount.addEventListener('click',event=>{
    const trigger=event.target.closest('[data-pinball-preview]');
    if(!trigger)return;
    if(!pinballDialog){
      pinballDialog=document.createElement('dialog');
      pinballDialog.className='wg-play-dialog';
      pinballDialog.setAttribute('aria-labelledby','wg-play-title');
      pinballDialog.dataset.horizontalScroll='off';
      pinballDialog.innerHTML='<header class="ww-ticket-head"><h2 id="wg-play-title"><span class="ww-ticket-code" lang="en">PINBALL</span>핀볼 플레이</h2><button class="ww-ticket-close" type="button" aria-label="플레이 화면 닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header><div class="ww-ticket-body"><img width="428" height="834" alt="핀볼 중앙 범퍼를 맞혀 점수가 오르는 플레이 영상"><p>공 3개로 플레이하며, 좌우 플리퍼로 범퍼와 표적을 맞혀 점수를 쌓습니다.</p><p class="ww-ticket-note"><span>엘린에서는 상태창 안에서 플레이합니다.</span> <span class="wg-pinball-nody">노디에서는 별도 핀볼 패널에서 플레이합니다.</span></p></div>';
      document.body.append(pinballDialog);
      pinballDialog.querySelector('button').addEventListener('click',()=>pinballDialog.close());
      pinballDialog.addEventListener('click',e=>{if(e.target!==pinballDialog)return;const r=pinballDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pinballDialog.close();});
      pinballDialog.addEventListener('close',()=>{pinballDialog.querySelector('img').removeAttribute('src');});
    }
    pinballDialog.querySelector('img').src=new URL('https://cdn.imgchest.com/files/0ef0ff76aacf.webp',moduleBase).href;
    pinballDialog.showModal();
    pinballDialog.scrollTop=0;
  });
  // Resolve guide bookmarks in this document, independently of its base URL.
  mount.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#guide-"]');
    if(!link||!mount.contains(link))return;
    event.preventDefault();event.stopPropagation();
    const hash=link.getAttribute('href');
    updateGuideHash(hash);
    synchronize();
  });
  window.addEventListener('hashchange',synchronize);window.addEventListener('popstate',synchronize);
  display('play');synchronize();
})();

(() => {
 let held=null,start=null;
 const clear=()=>{held?.removeAttribute('data-role-feedback');held=null;start=null;};
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;clear();held=e.target.closest('table th,table td');if(held){held.dataset.roleFeedback=held.matches('th')?'label':'value';start={x:e.clientX,y:e.clientY};}},{passive:true});
 document.addEventListener('pointermove',e=>{if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>8)clear();},{passive:true});
 for(const type of ['pointerup','pointercancel','scroll'])document.addEventListener(type,clear,{passive:true,capture:true});
 window.addEventListener('blur',clear);
})();
