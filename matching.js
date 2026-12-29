/* Browser-only transcript timing, template recommendations and non-destructive slot mapping. */
(() => {
  'use strict';
  const catalog = new Map(window.MOTIONS.map(m => [m.id, m]));
  const round = n => Math.round(n * 1e6) / 1e6;
  const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
  const string = x => typeof x === 'string' || typeof x === 'number' ? String(x).trim() : '';
  const copy = o => JSON.parse(JSON.stringify(o));
  const uniq = a => [...new Set(a.filter(Boolean))];
  const colors = ['ink','accent','paper'];
  const has = (obj, k) => Object.prototype.hasOwnProperty.call(obj,k);
  const clock = t => t.replace(',', '.').split(':').reduce((s,n) => s*60+Number(n),0);
  function parseSrt(str) {
    const lines = String(str).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');
    const timeline = /^\s*((?:\d+:)?\d{1,2}:[0-5]\d(?:[.,]\d{1,6})?)\s*-->\s*((?:\d+:)?\d{1,2}:[0-5]\d(?:[.,]\d{1,6})?)(?:\s+.*)?$/;
    const cues = [];
    for (let i=0;i<lines.length;i++) {
      const match=timeline.exec(lines[i]);
      if(!match)continue;
      const start=clock(match[1]),end=clock(match[2]),parts=[];
      for(let j=i+1;j<lines.length;j++) {
        const row=lines[j].trim();
        if(!row || timeline.test(row) || (/^\d+$/.test(row) && timeline.test(lines[j+1]||'')))break;
        parts.push(row);i=j;
      }
      const text=parts.join(' ').replace(/<\/?(?:i|b|u|font|c|v|lang|ruby|rt)(?=[\s.>])[^>]*>|<[\d:.]+>|\{\\[^}]*\}/gi,'')
        .replace(/&(?:lt|gt|amp|nbsp);/g,m=>({'&lt;':'<','&gt;':'>','&amp;':'&','&nbsp;':' '})[m]).trim();
      if (text && Number.isFinite(end) && end>start) cues.push({start,end,text});
    }
    return cues.sort((a,b)=>a.start-b.start || a.end-b.end);
  }

  // Keep measured word times when available. For plain subtitle rows use a weighted
  // reading estimate, reserving short spoken pauses for punctuation between words.
  function words(cue) {
    if (!cue || !(cue.end>cue.start))return [];
    const a=Number(cue.start),b=Number(cue.end);
    if(Array.isArray(cue.words)) {
      const timed=[];
      for (const item of cue.words) {
        if(!item)continue;
        const text=string(item.text??item.word).replace(/^▁+/,'');
        const start=clamp(+item.start,a,b),end=clamp(+item.end,a,b);
        if(text && end>start)timed.push(item.estimated?{text,start,end,estimated:true}:{text,start,end});
      }
      if(timed.length)return timed.sort((x,y)=>x.start-y.start);
    }
    const tokens=string(cue.text).match(/[A-Za-zÀ-ž]+(?:['’-][A-Za-zÀ-ž]+)*|\d+(?:[.,]\d+)*[%％]?|\S/gu)||[];
    const total=[],list=[];let weight=0;
    for(const text of tokens) {
      if(/^[，。？！、：；,.?!:;…]$/.test(text)) { weight+=.65;continue }
      if(/^\p{P}$/u.test(text))continue;
      const from=weight;
      weight+=/^[a-z\d]/i.test(text)?Math.min(3,1+text.length*.15):1;
      total.push({text,from,to:weight});
    }
    for(const t of total)list.push({text:t.text,start:round(a+(b-a)*t.from/weight),end:round(a+(b-a)*t.to/weight),estimated:true});
    return list;
  }
  const trim = s => string(s).replace(/^[\s，、；。]+|[\s，、；。]+$/g,'');
  const parts = s => string(s).split(/[，、；：。？！,;:!?\n]+/).map(trim).filter(Boolean);
  const keyRx=/先核实|核对账号|先问清楚|问清楚|请注意|反馈|对不起|抱歉|找一下|不要|千万|关键|重点|注意|牢记|记住|必须|避免|应该|核实|核对|检查|提醒|区别|变化|原因|答案|问题|结论|建议|总结|步骤|方法|结果|仓库|办公室|账号|地址|视频|词尾|拼写|听力|第一步|第二步|第三步|最后|首先|然后|接下来|因此|所以/;
  function focus(text,given) {
    if(given && text.includes(given))return given;
    const n=numberIn(text);
    if(n)return n.raw;
    const phrases=parts(text), last=phrases.at(-1)||text;
    if(phrases.length>1 && last.length<=8)return last;
    const spokenWord=/词尾|拼写|单词|复数|读音/.test(text) && text.match(/[a-z]+(?:'[a-z]+)?/gi)?.at(-1);
    if(spokenWord)return spokenWord;
    return text.match(keyRx)?.[0] || text.match(/[a-z]+(?:'[a-z]+)?/i)?.[0] || [...last].slice(-4).join('');
  }
  function numberIn(text) {
    // Reject dates, intervals, phone numbers and ambiguous collections of figures.
    const found=[...text.matchAll(/[-+]?\d+(?:\.\d+)?\s*(?:[%％]|亿美元|万元|亿元|人民币|美元|小时|分钟|个月|公斤|千克|千米|公里|平方|毫升|万人|万次|个|次|件|份|款|类|笔|条|人|元|块|倍|天|周|秒|克|斤|岁|万|亿|GB|MB|km|kg|ml)?/gi)];
    if(found.length!==1 || /第\s*\d+|编号|账号|帐号|手机|电话|订单号|版本|\d+\s*[年月日号楼步章节]/.test(text))return null;
    const raw=found[0][0].trim(),v=parseFloat(raw),unit=raw.replace(/^[-+]?\d+(?:\.\d+)?\s*/,'').replace('％','%');
    if(!Number.isFinite(v)||Math.abs(v)>99999999||!unit || /^0\d/.test(raw))return null;
    return {value:v,unit,raw};
  }
  function ordinal(line) {
    const m=/第\s*([一二三四五六七八九十]|\d{1,3})\s*[步条章节项点部分个]/.exec(line);
    return !m?0:/^\d+$/.test(m[1])?Number(m[1]):'零一二三四五六七八九十'.indexOf(m[1]);
  }
  const seriesId=/^(?:D[2679]|X043|X049|X062|X092)$/;
  const chapterId=/^(?:T03|T16|Z6|NT_CHAPTER-TITLE)$/;
  const headingId=/^(?:T09|T07|T05|T12|T14|T21|R1|R2|Q3)$/;
  const isNum = x => typeof x==='number' && Number.isFinite(x);
  const isList = Array.isArray;
  function context(e,cues) {
    const opt=e.options||{}, id=e.id;
    const rows=(cues||[]).filter(c=>c.end>e.start+.005 && c.start<e.end-.005 && string(c.text));
    const ref=rows.find(c=>e.at>=c.start && e.at<c.end) || rows[0];
    const list=(!seriesId.test(id)&&isList(opt.items)?opt.items:[]).map(string).filter(Boolean);
    const title=string(opt.title),body=string(opt.text),sub=string(opt.subtitle);
    const result=chapterId.test(id)?'':string(opt.result);
    const un=has(opt,'完成百分比')?'%':string(opt.unit||opt.单位||({'¥':'元','$':'美元','￥':'元'}[opt.货币]));
    const val=chapterId.test(id)?null:[opt.value,opt.数值,opt.完成百分比,opt.金额].find(isNum);
    const base=(headingId.test(id)?result:'') || (isNum(val)?title:'') || body || title || result || list.join('、') || trim(ref?.text);
    const num=isNum(val)?{value:val,unit:un,raw:String(val)+un}:numberIn(base);
    const primary=isNum(val)&&!base.includes(num.raw)?trim(base+' '+num.raw):base;
    const second=[title,sub,body,result].find(s=>s && s!==base) || '';
    const key=focus(primary,[opt.highlight,opt.keywords?.[0],e.keyword,e.highlight].map(string).find(s=>s&&primary.includes(s)));
    const chapter=chapterId.test(id)?Number(opt.value||opt.result) : ordinal(primary);
    const phrases=parts(primary);
    let pair=second?(primary===title&&!['T06','T13'].includes(id)?[primary,second]:[second,primary]):[];
    if(!pair.length && phrases.length>=2)pair=[phrases.slice(0,-1).join('，'),phrases.at(-1)];
    if(!pair.length){
      // Preserve natural clauses; do not split a sentence at an arbitrary character count.
      const split=/^(.{2,12}?)(请先.+|先(?:问|查|看|听|读|核|确认).+|再.{2,}|在第?[一二三四五六七八九十0-9]+[楼层].*)$/u.exec(primary);
      if(split)pair=[split[1],split[2]];
    }
    const spoken=rows.map(c=>trim(c.text)).join('，');
    const comparison=primary.split(/(?:和|与|还是|而是|对比|\s+vs\.?\s+|→|⇒|相比|[、，,；;])/i).map(trim).filter(Boolean);
    // Only map real enumerations; adjacent subtitles may be fragments of one sentence.
    const enumerated=/(?:、|第[一二三四五六七八九十\d]+[步点条]|首先|其次|分别[是为]|①|②)/.test(primary);
    let items=list,listTitle='';
    if(!items.length && enumerated){
      const lead=/^(.+?[：:]|.*?(?:包括|分别[是为]))(.+)$/.exec(primary);
      const tail=lead?lead[2]:primary;
      if(lead)listTitle=lead[1].replace(/[：:]$/,'');
      items=parts(tail).map(s=>s.replace(/^(?:第[一二三四五六七八九十\d]+[步点条]|首先|其次|最后|[①②③④⑤⑥])\s*/,'')).filter(Boolean);
    }
    return {opt,primary,second,key,num,chapter,pair,items,listTitle,comparison,spoken};
  }

  // Catalog samples are schemas only. A table or chart needing data stays incomplete
  // until the editor confirms real source values, never silently copied demo values.
  function mapFields(e,target,ctx) {
    const o={},missing=new Set(),schema=target.options,id=target.id;
    const {opt,primary,second,key,num,chapter,pair,items,comparison}=ctx;
    const remembered=e.id===id?opt: has(e.variants||{},id)?e.variants[id]:null;
    const value=typeof num?.value==='number'?num.value:'';
    const needPercent=/DONUT|RING-METRIC|DIAL|POUR_FILL|^D5$/.test(id);
    const unit=string(num?.unit);
    const isTitleBody=has(schema,'title')&&has(schema,'text');
    const preferBody=/^(?:H9_|B10|K1|T4|QF|OS_TERM|NT_QUOTE|NT_KEY-POINT)/.test(id);
    const manualResult=/^(?:B13|M5|X028|X041|X052|X059|W8|Q8|R4)$/.test(id);
    for(const [k,example] of Object.entries(schema)) {
      const initial=remembered?.[k];
      let v='';
      if(colors.includes(k))v=[opt[k],initial,example].find(s=>/^#[0-9a-f]{6}$/i.test(s));
      else if(k==='styleId')v=example;
      else if(remembered && has(remembered,k))v=isList(initial)?[...initial]:initial;
      else if(isList(example)){
        let src=[];
        if(k==='keywords')src=key?[key]:[];
        else if(k==='items') {
          if(seriesId.test(id))src=(seriesId.test(e.id)?opt.items:opt.values)||[];
          else if(example.length===1 && id==='H9_SCRIBBLE')src=[key];
          else if(example.length===1 && id==='H9_BLANK_FILL')src=key?[key]:[];
          else if(items.length===example.length)src=items;
          else if(example.length===2 && comparison.length===2)src=comparison;
        }else if(k==='values' && seriesId.test(e.id))src=opt.items;
        else if(k==='titles')src=items;
        else if(isList(opt[k]))src=opt[k];
        else if(k==='labels')src=items;
        v=example.map((v0,i)=>{
          const content=string(src?.[i]);
          if(!content)return '';
          if(typeof v0==='number')return Number.isFinite(+content)?+content:'';
          return content;
        });
      }else if(k==='title'){
        v=primary;
        if (isTitleBody && preferBody)v=second;
        if(headingId.test(id))v=pair[0]||'';
        if(id==='T21')v=primary;
        if (id==='NT_KEYWORD-BLAST')v=pair[1]||primary;
        if (id==='QF01')v=second || trim(primary.replace(/[a-z]+(?:'[a-z]+)?$/i,''));
        if (id==='H9_QUESTION_CARD' || id==='OS_TERM-CARD') v=primary;
        if (id==='B3')v=second||primary;
        if (isList(schema.items) && items.length>1 && ctx.listTitle)v=ctx.listTitle;
        if (chapter && chapterId.test(id))v=primary.replace(/^第\s*(?:[一二三四五六七八九十]|\d{1,3})\s*(?:步|条|章|节|项|点|部分|个)[，。 、：:]*/,'')||primary;
        if (id==='T18')v=pair[0]||primary;
        if (num && !chapterId.test(id) && (has(schema,'value') || typeof schema.数值==='number' || id==='D5' || id==='D3'))v=trim(primary.replace(num.raw,''))||second||primary;
      }else if(k==='text'){
        v=isTitleBody&&!preferBody?second:primary;
        if(id==='H9_QUESTION_CARD'||id==='OS_TERM-CARD')v=second;
        if(id==='NT_KEYWORD-BLAST')v=pair[0]||'';
        if(id==='H9_BLANK_FILL' && key)v=primary.replace(key,'____');
        if(id==='QF01')v=primary.match(/[a-z]+(?:'[a-z]+)?/gi)?.at(-1)||'';
        if(id==='QF03')v=primary.includes('_')?primary:'';
        if(!isTitleBody && (id.startsWith('HC_')||id.startsWith('FX')))v=primary;
      }else if(k==='subtitle') v=id==='T18'?pair[1]||'':second;
      else if(k==='result') {
        if (chapterId.test(id))v=chapter?String(chapter).padStart(2,'0'):'';
        else if (id==='T21')v=key;
        else if(manualResult)v='';
        else v=pair[1]||primary;
      }else if(k==='highlight'){
        if(id==='QF01'){
          const word=o.text||'';
          v=word && word.endsWith(key) && word!==key ? key : word.match(/(?:es|ed|s)$/i)?.[0]||'';
        }else v=key;
      }else if(k==='value'&&chapterId.test(id))v=chapter||'';
      else if((k==='value'||k==='数值'||k==='完成百分比') && typeof example==='number') {
        if (!needPercent || (unit==='%' && value>=0 && value<=100))v=value;
      }else if(k==='单位'||k==='unit'||k==='数据单位')v=unit;
      else if(k==='金额' && /^(元|美元|块)$/.test(unit))v=typeof example==='number'?value:num.raw;
      else if(k==='货币' && /^(元|美元|块)$/.test(unit))v=unit==='美元'?'$':'¥';
      else if(k==='label'||k==='标题栏'||k==='提示')v=primary;
      else if(k==='重点'||k==='重点词')v=key;
      else if(k==='author'||k==='en'||k==='date')v=string(opt[k]);
      else if(k==='总数' && num)v=num.raw;
      else if (typeof example==='number' && isNum(opt[k]))v=opt[k];
      else if (k!=='styleId')v=string(opt[k]);
      o[k]=v??'';
      if(isList(example)) {
        if(!isList(v) || v.length!==example.length || v.some(x=>!string(x)))missing.add(k);
      } else if(typeof example==='number' && !isNum(v))missing.add(k);
      else if(!string(v)) {
        const optional=k==='subtitle'||k==='author'||k==='unit'||k==='单位'||(k==='title'&&isTitleBody)||(k==='text'&&isTitleBody);
        if(!optional)missing.add(k);
      }
    }
    if(id==='T18'&&!o.subtitle)missing.add('subtitle');
    if(['QF01','QF03','B10','K1','QF05','T4','H9_BLANK_FILL'].includes(id)&&!o.text)missing.add('text');
    if(id==='QF01' && !o.highlight)missing.add('highlight');
    if(remembered) {
      // Existing, deliberately blank optional fields are valid when reopening a clip.
      for(const k of Object.keys(remembered))if(!has(o,k) && !['__proto__','constructor','prototype'].includes(k))o[k]=remembered[k];
    }
    return {options:o,missing:[...missing]};
  }
  function swap(e,newId,cues=[]) {
    const target=catalog.get(newId);
    if(!target)throw Error('找不到要替换的模板');
    const {options,missing}=mapFields(e,target,context(e,cues));
    const event=copy(e);
    if(e.id!==newId && catalog.has(e.id)){
      event.variants={...event.variants,[e.id]:copy(e.options||{})};
    }
    event.id=newId;
    event.options=options;
    return {event,missing};
  }
  const simple=['T09','T06','B10','T13','NT_KEYWORD-BLAST','T19','H9_SHINE','OS_PUNCH-PILL','H9_TYPEWRITER','H9_BLUR_FOCUS','H9_TRACKING','H9_MASK_UP','HC_CAPTION-HIGHLIGHT','H9_WEIGHT_BREATH','T18','H9_POP','T4','H9_APPLE_BLUR','H9_SUSPENSE','H9_INK_REVEAL','H9_EMBOSS_FOIL','HC_CAPTION-CLIP-WIPE','H9_CITE_QUOTE','X011','K1'];
  const rules=[
    [/核对|确认|提醒|请先|先核实|下单|注意|别忘|标注|务必|联系|记住|问清楚/,'提醒和核对','B10 T09 T06 T13 NT_KEYWORD-BLAST HC_CAPTION-HIGHLIGHT H9_SHINE'],
    [/什么|怎么|为何|为什么|要不要|吗[？?]?$|能否|如何|[?？]/,'口播设问','H9_QUESTION_CARD H9_SUSPENSE T06 T13 H9_TYPEWRITER NT_KEYWORD-BLAST'],
    [/第一步|第二步|第三步|首先|然后|接下来|最后一步|步骤|流程|先.+再/,'分步说明','NT_THREE-STEP-FLOW H9_STEPS OS_STEP-TIMELINE T03 NT_CHAPTER-TITLE T09 T18 H9_MASK_UP'],
    [/第.{1,3}[条章节部分]|章节|开场|开头|介绍|说明|第一点|第二点|第三点/,'章节切换','T03 NT_CHAPTER-TITLE T16 T09 T13 H9_TRACKING T06'],
    [/清单|三件|要点|三个|包括|分别|、.*、/,'列举要点','B7 T15 OS_CHECKLIST NT_CHECKLIST-POP H9_LIST_STACK H9_STEPS T06'],
    [/对比|区别|相比|还是|和.+哪个|与.+哪个|[Vv][Ss].|以前.+现在|原来.+现在/,'并列对比','OS_VERSUS-CARD NT_STATUS-SPLIT H9_VERSUS_SLAM T18 T09 H9_MASK_UP T06'],
    [/就是指|意思是|定义|概念|所谓|解释|术语/,'解释概念','NT_CONCEPT-SPOTLIGHT OS_TERM-CARD H9_TERM_CARD B10 T06 T4'],
    [/听写|听力|复数|词尾|拼写|音标|原文|单词|发音/,'英语讲解','QF01 QF05 QF06 QF08 B10 HC_CAPTION-HIGHLIGHT T06 T09'],
    [/大家好|你好|我是|hello\b|欢迎|我叫/i,'开场介绍','T09 H9_MASK_UP H9_TRACKING T06 H9_SHINE'],
    [/抱歉|对不起|致歉|不便|感谢|谢谢/,'克制收尾','T06 H9_BLUR_FOCUS H9_WEIGHT_BREATH H9_APPLE_BLUR T09'],
    [/总结|总之|所以|结论|重点|核心|关键|一句话|结果|最后/,'结论和重点','T09 T06 NT_KEYWORD-BLAST OS_PUNCH-PILL T13 B10'],
    [/说过|原话|引用|“.*”|「.*」/,'引用原话','H9_CITE_QUOTE NT_QUOTE-CARD OS_QUOTE-LOCKUP H9_SHARE_CARD H9_TYPEWRITER'],
    [/观察|看看|发现|细节|看看这|仔细/,'观察细节','B10 T06 H9_BLUR_FOCUS H9_TRACKING H9_SHINE'],
    [/别|千万|警惕|小心|不要|不能|避免|停止/,'警示强调','T13 B10 NT_KEYWORD-BLAST H9_IMPACT T06']
  ];
  function candidates(e,ctx,includeSame=false){
    const suggested=new Map(), main=ctx.primary;
    function add(ids,score,reason) {
      for (const [i,id] of ids.split(' ').entries()){
        const item=catalog.get(id);if(!item||(!includeSame&&id===e.id))continue;
        const prev=suggested.get(id),value=score-i*3;
        if(!prev || prev.score<value)suggested.set(id,{id,score:value,reason});
      }
    }
    add(simple.join(' '),77,'保留这段文案和节奏');
    if(ctx.num) {
      const percent=ctx.num.unit==='%';
      if(percent)add('NT_DONUT-PROGRESS OS_RING-METRIC H9_DONUT H9_DIAL',162,'突出占比');
      add('H9_ODOMETER OS_ODOMETER NT_NUMBER-COUNTER NT_METRIC-PULSE H9_KEY_CARD',147,'突出已给出的数值');
      if(Number.isInteger(ctx.num.value))add('D4',144,'强调数字');
    }
    if(/词尾|拼写|复数|单词/.test(main) && /\b[a-z]{2,}(?:ed|s)\b/i.test(main))add('QF01',160,'突出英文词尾');
    if(ctx.chapter)add('T03 NT_CHAPTER-TITLE T16',162,'保留章节编号');
    if(ctx.items.length===3)add('T15 B7 H9_LIST_STACK OS_CHECKLIST H9_STEPS',137,'保留三项内容');
    if(ctx.pair.length===2)add('T09 T18 H9_MASK_UP',87,'分两拍揭示');
    if(main.length<=10)add('T06 T13 NT_KEYWORD-BLAST T19 H9_SHINE',85,'短句强调');
    if(main.length>12)add('HC_CAPTION-HIGHLIGHT B10 H9_TYPEWRITER HC_CAPTION-CLIP-WIPE H9_MASK_UP',96,'长句逐步阅读');
    for(const [re,reason,ids] of rules){
      if(re.test(main))add(ids,130,reason);
      else if(re.test(ctx.spoken))add(ids,106,reason);
    }
    for(const [id,item] of catalog) {
      if(id==='HC_CAPTION-TEXTURE'||!includeSame&&id===e.id)continue;
      const tag=item.tags?.find(s=>s.length>1 && s.length<14 && (main.includes(s)||ctx.spoken.includes(s)));
      if(tag)add(id,88,'匹配「'+tag+'」');
    }
    const scored=[];
    for(const it of suggested.values()){
      const target=catalog.get(it.id);
      if(mapFields(e,target,ctx).missing.length)continue;
      if (it.id==='QF01' && !/词尾|复数|单词|拼写/.test(main+' '+ctx.spoken))continue;
      if (it.id==='T09' && !ctx.pair.length)continue;
      if (e.end-e.start<1.2 && (target.options.items || target.options.values))continue;
      scored.push(it);
    }
    return scored.sort((a,b)=>b.score-a.score).map(({id,reason})=>({id,reason}));
  }
  const rank=(e,cues=[])=>candidates(e,context(e,cues));

  function anchor(cue,keyword){
    const ws=words(cue);
    if(!ws.length)return cue.start;
    const clean=s=>s.toLowerCase().replace(/[\s\p{P}]/gu,'');
    const token=clean(keyword);
    if(token){
      const stream=ws.map(w=>clean(w.text)).join('');
      const charIndex=stream.indexOf(token);
      let offset=0;
      if(charIndex>=0)for(const w of ws){
        offset+=clean(w.text).length;
        if(offset>charIndex)return w.start;
      }
    }
    return ws[Math.floor((ws.length-1)*.45)].start;
  }
  function bestLine(group){
    const scored=[];
    for(const [i,c] of group.entries()){
      const line=trim(c.text);
      const choices=line.length>24?parts(line):[line];
      const next=group[i+1],following=trim(next?.text);
      if(next && line.length+following.length<=20 &&
        (/^(把|将|如果|假如|倘若|要是)/.test(line) || /^(跟|和|与|但|才|就|那么|导到|会被)/.test(following))){
        const text=line+following;
        const incomplete=/^(如果|假如|倘若|要是)/.test(line) && !/就|才|会|应该|可以|别|请|记得|必须|基本上|都是/.test(following);
        const score=incomplete?0:6+(keyRx.test(text)?1:0);
        scored.push({text,cue:{text,start:c.start,end:next.end,words:[...words(c),...words(next)]},score});
      }
      for (const s of choices) {
        if(!s || /^([呃嗯哦哎呀啊唉额诶 ]+|字幕组)$/.test(s))continue;
        let score=(s.length>3?2:0)+(s.length<17?2:0)+(keyRx.test(s)?3:0)+(ordinal(s)?4:0)+(numberIn(s)?5:0);
        if(/[？?]|怎么样|如何|记住|别忘|定位|地址|办公室|仓库/.test(s))score+=2;
        if(/问清楚|请先|务必|千万|记住|不要|可以.{1,6}(找|反馈|联系)|谢谢|感谢|对不起|抱歉|致歉/.test(s))score+=6;
        if(/^(?:hello\b|你好|大家好|我是|我叫|欢迎)/i.test(s))score+=8;
        if(/^(?:把|将|因为|跟|与|又|之类|如果|假如|基本上|近期|所以|现在给|都在)|^说是|(?:里的|的一些|我们公司内部|的是|之后|比如|也就是说|但是|或者)$/.test(s))score-=5;
        scored.push({text:s,cue:c,score});
      }
    }
    return scored.sort((a,b)=>b.score-a.score)[0];
  }
  function auto(cues,duration) {
    const limit=Number(duration);
    if(!(limit>0))return [];
    const sorted=cues.filter(c=>c && string(c.text) && Number.isFinite(+c.start) && Number.isFinite(+c.end))
      .map(c=>({...c,start:Math.max(0,+c.start),end:Math.min(limit,+c.end)}))
      .filter(c=>c.end>c.start).sort((a,b)=>a.start-b.start);
    const groups=[];
    for(const c of sorted){
      const g=groups.at(-1),prev=g?.at(-1);
      const connective=/^(?:把|将|如果|倘若|假如|跟|和|与|但是|那么|就会)/;
      const attached=prev && (connective.test(prev.text)||/^(跟|和|与|但|才|就|那么|导到|会被|又不是)/.test(c.text));
      if(!prev||c.start-prev.end>.78 || c.end-g[0].start>6.4 || (!attached && prev.end-g[0].start>=3.55) ||
        (!attached && prev.end-g[0].start>=1.55 && connective.test(c.text)) ||
        (prev.end-g[0].start>=1.65 && (/[。！？!?]$/.test(prev.text)||ordinal(c.text))))groups.push([c]);
      else g.push(c);
    }
    const events=[];
    for(const [i,g] of groups.entries()){
      const best=bestLine(g);
      if(!best || (best.score<3 && groups.length>1))continue;
      const start=Math.max(g[0].start,events.at(-1)?.end||0);
      const next=groups[i+1]?.[0].start??limit;
      const end=Math.min(limit,next,Math.max(start+1.15,...g.map(c=>c.end)));
      if(end-start<.45)continue;
      const key=focus(best.text);
      const at=anchor(best.cue,key);
      // Leave breathing space around each selected cue. Keep enough time on screen
      // after the keyword for the reveal, without spilling into the next group.
      const left=Math.max(start,best.cue.start-.12,at-4.5);
      const right=Math.min(end,left+8.5,Math.max(best.cue.end+.25,at+.72,left+1.65));
      if(right-left<.45)continue;
      const seed={uid:globalThis.crypto?.randomUUID?.()||('clip-'+Date.now().toString(36)+'-'+i),id:'',
        start:round(left),end:round(right),at:round(clamp(at,left,right-.04)),x:.5,y:.18,scale:.85,locked:false,sfx:'auto',
        options:{text:best.text,highlight:key,ink:'#FFF9EE',accent:'#FFD472',paper:'#231F24'}};
      const ctx=context(seed,[best.cue]),choices=candidates(seed,ctx);
      const recent=events.slice(-5).map(e=>e.id);
      const picked=choices.find(c=>!recent.includes(c.id) && (!['NT_KEYWORD-BLAST','T18'].includes(c.id)||ctx.pair.length))||choices[0];
      if(!picked)continue;
      const {event}=swap(seed,picked.id,g);
      event.reason=picked.reason;
      events.push(event);
    }
    return events;
  }
  window.MagicMatch=Object.freeze({rank,swap,auto,parseSrt,words});
})();
