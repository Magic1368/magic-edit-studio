(()=>{
'use strict';
const A=MagicArt,P=MagicProject,M=MagicMatch;
const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s));
const make=(tag,cls='',s='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=s;return e};
const copy=structuredClone,items=new Map(MOTIONS.map(x=>[x.id,x])),cap=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const rnd=t=>Math.round(t*1000)/1000,fmt=t=>{const a=Math.round(t*100);return String(Math.floor(a/6000)).padStart(2,'0')+':'+String(Math.floor(a/100)%60).padStart(2,'0')+'.'+String(a%100).padStart(2,'0')};
const paths={folder:'M3 5h6l2 3h10v11H3z M3 12h18',help:'M12 2a10 10 0 1 0 .01 0M9 9a3 3 0 1 1 4 2.8Q12 12 12 14M12 17h.1',download:'M5 15v5h14v-5M12 3v12l5-5m-5 5-5-5',save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-7h10v7',
 shuffle:'M3 6h2c6 0 7 12 14 12h2m-3-3 3 3-3 3M3 18h2c6 0 7-12 14-12h2m-3-3 3 3-3 3',search:'M10 3a7 7 0 1 1-.01 0M15 15l6 6',plus:'M5 12h14M12 5v14',expand:'M9 4H4v5M15 4h5v5M4 15v5h5m6 0h5v-5',
 prev:'M5 5v14m14-14L8 12l11 7z',next:'M19 5v14M5 5l11 7-11 7z',play:'M6 4v16l13-8z',pause:'M6 5h3v14H6zM15 5h3v14h-3z',loop:'M4 10V7h15l-3-3m3 3-3 3m4 4v3H5l3 3m-3-3 3-3',volume:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q6 7 0 14',muted:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',lock:'M7 11V8a5 5 0 0 1 10 0v3M4 11h16v10H4zM12 15v2',unlock:'M7 11V8a5 5 0 0 1 10 0M4 11h16v10H4zM12 15v2',reset:'M4 4v6h6M4 10a8 8 0 1 1 .8 6',undo:'M8 5l-5 5 5 5M4 10h10a6 6 0 0 1 6 7',redo:'M16 5l5 5-5 5m4-5H10a6 6 0 0 0-6 7',trash:'M3 6h18M9 3h6m-10 3 1 15h12l1-15M10 10v7m4-7v7',magic:'M3 18L14 7l3 3L6 21zM10 11l3 3m4-12v4m-2-2h4m0 10v5m-2.5-2.5h5M5 4v4M3 6h4',text:'M3 8V5h18v3m-9-3v14m-4 0h8',mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 1 0 14 0m-7 7v3m-4 0h8',magnet:'M4 4h5v10a3 3 0 1 0 6 0V4h5v10a8 8 0 1 1-16 0zM4 8h5m6 0h5',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',close:'M6 6l12 12M18 6 6 18'};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
all('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));
const button=(s,fn,cls='')=>{const b=make('button',cls,s);b.type='button';b.onclick=fn;return b};
const note=s=>make('p','note',s),wide=fn=>button('应用',fn,'primary full');
const names={title:'主标题',subtitle:'副标题',result:'结果 / 序号',text:'正文',items:'分项',labels:'标签',label:'标注',highlight:'高亮词',value:'数字',values:'数值',unit:'单位',keywords:'关键词',author:'署名',en:'英文',date:'日期',titles:'标题组',ink:'文字',accent:'强调',paper:'底色'};
const groupNames={ML:'经典动效',NT:'栗噔噔',H9:'九帽',OS:'信息卡片',HC:'跟读字幕',QF:'起风讲题',FX:'口播版式'};
const video=$('video'),scene=$('scene'),modal=$('modal'),content=$('content'),small=matchMedia('(max-width:945px)');
let doc,media,url,decoded,wave,audio,t=0,playing=false,last=0,hover=null,observer,currentPanel='props',partName='text',library=false,snap=true,muted=false,loop=false,toastHandle,renderFail=false;
let history=[],future=[],dirty=false,cache=new Map(),controller,links=[],serial=0,listenEnd=null;
const active=()=>doc.events.find(e=>e.uid===doc.selected),cueAt=s=>doc.cues.find(c=>s>=c.start&&s<c.end);
const overlaps=(a,b)=>a.start<b.end-.0001&&b.start<a.end-.0001;
const covering=(e,s)=>e.start<=s&&s<e.end;
const timeOrder=(a,b)=>a.start-b.start||a.lane-b.lane;
const protectedAt=s=>doc.protectedRanges.find(r=>covering(r,s));
const labels=e=>e.options.text||e.options.title||e.options.result||items.get(e.id)?.name||e.id;
function say(msg){const el=$('status');el.textContent=msg;el.hidden=false;clearTimeout(toastHandle);toastHandle=setTimeout(()=>el.hidden=true,3300)}
function action(label,sub,ico,fn){
 const b=button('',fn,'file-action'),body=make('div'),i=make('i');i.innerHTML=icon(ico);
 body.append(make('strong','',label),make('small','',sub));b.append(i,body);content.append(b);return b;
}
function close(){controller?.abort();controller=null;modal.close();$('close').disabled=false}
function dialog(title){
 stop();endHover();$('modalTitle').textContent=title;content.replaceChildren();if(!modal.open)modal.showModal();
}
function issue(err){if(err?.name==='AbortError')return;console.warn(err);dialog('未能完成');content.append(note(err.message||String(err)),button('知道了',close,'full pale'))}
modal.oncancel=e=>{e.preventDefault();if(!$('close').disabled)close()};$('close').onclick=close;
function safe(s){return String(s||'口播剪辑').slice(0,70).replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_')}
function download(b,filename,el){
 const a=el||make('a'),link=URL.createObjectURL(b);a.download=filename;a.href=link;
 if(!el)setTimeout(()=>URL.revokeObjectURL(link),60000);else links.push(link);
 a.click();
}
modal.addEventListener('close',()=>{const old=links.splice(0);setTimeout(()=>old.forEach(s=>URL.revokeObjectURL(s)),30000)});
function tab(id){
 document.body.dataset.tab=id;all('#phone button').forEach(b=>b.classList.toggle('on',b.dataset.tab===id));fit();
}
all('#phone button').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
function panel(k){currentPanel=k;$('insBody').scrollTop=0;all('[data-panel]').forEach(b=>{b.classList.toggle('on',b.dataset.panel===k);$(b.dataset.panel).hidden=b.dataset.panel!==k});inspector();if(k==='script')scrollCue()}
all('[data-panel]').forEach(b=>b.onclick=()=>panel(b.dataset.panel));
function commit(){
 history.push(copy(doc));if(history.length>45)history.shift();future=[];dirty=true;editButtons();
}
function editButtons(){
 $('undo').disabled=!history.length;$('redo').disabled=!future.length;
}
function undo(from,to){
 if(!from.length)return;stop();to.push(doc);doc=from.pop();dirty=true;refresh();if(active())seek(Math.min(active().end-.02,active().at+.35));
}
$('undo').onclick=()=>undo(history,future);$('redo').onclick=()=>undo(future,history);
window.addEventListener('beforeunload',e=>{if(dirty&&media){e.preventDefault();e.returnValue=''}});
function historyClearShare(){
 try{window.history.replaceState(null,'',location.pathname+location.search)}catch{}
}
function initDocument(json,file,src,duration,width,height){
 stop();if(url)URL.revokeObjectURL(url);url=src;media=file;decoded=null;wave=null;
 shareSession++;$('received').hidden=true;
 if(location.hash.startsWith('#share='))historyClearShare();
 doc=json;doc.duration=duration;doc.width=width;doc.height=height;
 doc.protectedRanges??=[];
 window.MagicNative?.bind(file,paint);
 doc.selected=active()?.uid||doc.events[0]?.uid;doc.originals??=copy(doc.events);
 if(!media){video.removeAttribute('src');video.load()}else video.src=src;
 video.hidden=!media;scene.width=width;scene.height=height;
 $('query').value='';$('zoom').value=1;$('zoom').max=Math.min(300,Math.max(8,Math.ceil(duration/4)));
 $('projectName').textContent=doc.name;
 $('meta').textContent=width+' × '+height;$('total').textContent=' / '+fmt(duration);
 library=false;history=[];future=[];dirty=false;partName='text';
 $('match').title='保留已锁定片段，按口播重新匹配';
 t=cap(+doc.playhead||0,0,duration);
 tab('monitor');panel('props');refresh();seek(t);
 if(file)buildWave(file);
}
function demo(){
 const cues=[{start:0,end:2.5,text:'一句话，要怎么讲清楚？'},{start:2.5,end:5,text:'先把重点放在前面'},{start:5,end:8,text:'举一个具体的例子'},{start:8,end:11,text:'给听众一点时间消化'},{start:11,end:14.5,text:'最后，落回一句话'},{start:14.5,end:18,text:'让观众记住你的重点'}];
 const specs=[['T09',0,5,.55,{title:'表达练习',result:'一句话讲清楚'}],['B10',5,8,5.8,{title:'举个例子',text:'细节越具体越好',highlight:'越具体'}],['T06',8,11,8.56,{title:'留一点停顿',subtitle:'说到重点时'}],['T03',11,14.5,11.12,{title:'回到主题',subtitle:'用一句话收尾',result:'03'}],['T13',14.5,18,15,{title:'记住重点',subtitle:'试试替换左边的动效'}]];
 const events=specs.map(([id,start,end,at,options])=>P.event({id,start,end,at,options,x:.5,y:.45,scale:1.15},18,1280,720));
 initDocument({name:'试剪示例 · 拖入 .magic 开始编辑',events,cues,playhead:1.55},null,null,18,1280,720);
}
const background=document.createElement('canvas');
function sampleBackdrop(w,h){
 if(background.width!==w||background.height!==h||!background.dataset.done){
  background.width=w;background.height=h;background.dataset.done='1';
  const c=background.getContext('2d'),g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#202245');g.addColorStop(.62,'#191b34');g.addColorStop(1,'#33376f');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<32;i++){c.strokeStyle='rgba(159,162,255,.17)';c.lineWidth=1.3;c.beginPath();c.moveTo(-20,h*.34+i*14);c.bezierCurveTo(w*.15,h*.9+i*7,w*.78,h*1.04-i*4,w+10,h*.34-i*10);c.stroke()}
  for(let i=0;i<15;i++){c.strokeStyle='rgba(173,175,255,.13)';c.beginPath();c.moveTo(0,h*.07+i*8);c.quadraticCurveTo(w*.26,h*.27+i*4,w*.47,-20);c.stroke()}
 }
 return background;
}
function fit(){
 if(!doc)return;
 const s=$('stage'),a=doc.width/doc.height,w=Math.min(s.clientWidth-16,s.clientHeight*a);
 if(w>0){$('screen').style.width=w+'px';$('screen').style.height=w/a+'px'}
}
new ResizeObserver(fit).observe($('stage'));
const overlay=make('canvas');
function compose(ctx){
 const visible=doc.events.filter(e=>covering(e,t)&&e.lane!==hover?.event.lane);
 if(hover)visible.push(hover.event);
 if(visible.length<2){A.draw(scene,visible[0],hover?.time??t);return}
 overlay.getContext('2d',{willReadFrequently:true});
 if(overlay.width!==scene.width||overlay.height!==scene.height){overlay.width=scene.width;overlay.height=scene.height}
 // Each renderer clears its own surface. Keep adjacent layers at the playhead during a hover.
 ctx.clearRect(0,0,scene.width,scene.height);
 for(const e of visible.sort((a,b)=>a.lane-b.lane)){
  A.draw(overlay,e,e===hover?.event?hover.time:t);
  ctx.drawImage(overlay,0,0);
 }
}
function paint(){
 if(!doc)return;
 const e=active(),c=scene.getContext('2d',{willReadFrequently:true});
 try{compose(c);renderFail=false}catch(error){if(!renderFail){say('请检查这个模板的文案或数据');console.warn(error);renderFail=true}}
 A.captions(scene,cueAt(t));
 if(!media){c.save();c.globalCompositeOperation='destination-over';c.drawImage(sampleBackdrop(scene.width,scene.height),0,0);c.restore()}
 $('clock').textContent=fmt(t);$('cursor').style.left=(t/doc.duration*100)+'%';
 const handle=$('dragArt');
 handle.hidden=!e||!!hover||playing||!covering(e,t)||e.locked;
 if(!handle.hidden){
  const p=A.position(e,t);
  const w=e.box?100*e.box[2]/doc.width:87*Math.min(1,doc.height/doc.width);
  const h=e.box?100*e.box[3]/doc.height:26*Math.min(1.6,doc.width/doc.height*1.35);
  Object.assign(handle.style,{left:p.x*100+'%',top:p.y*100+'%',width:Math.min(95,w*p.scale)+'%',height:Math.min(80,h*p.scale)+'%'});
 }
 if(playing){
  const sc=$('scroll'),x=$('cursor').offsetLeft;if(x-sc.scrollLeft>sc.clientWidth-24||x<sc.scrollLeft)sc.scrollLeft=Math.max(0,x-40);
 }
}
function seek(s){
 t=cap(s,0,doc.duration);if(media&&Number.isFinite(video.duration))video.currentTime=t;
 paint();
}
video.addEventListener('loadedmetadata',()=>{if(media)video.currentTime=t});
function audition(){
 const e=active();if(!e)return;stop();seek(Math.max(e.start,e.at-.85));listenEnd=Math.min(e.end,e.at+Math.max(1.35,e.tempo+.4));play();
}
$('audition').onclick=audition;
function stop(){listenEnd=null;playing=false;video.pause();$('play').innerHTML=icon('play')}
const context=()=>audio??=new AudioContext();
function beep(e){
 if(muted||!e)return;const s=A.sound(e);if(!s)return;
 try{const ctx=context();if(ctx.state==='suspended')ctx.resume();const src=ctx.createBufferSource(),b=ctx.createBuffer(1,s.pcm.length,48000);b.copyToChannel(s.pcm,0);src.buffer=b;src.playbackRate.value=+$('rate').value;src.connect(ctx.destination);src.start()}catch{}
}
async function play(){
 if(playing){stop();return}
 endHover();const e=active();if(loop&&e&&(t<e.start||t>=e.end-.01))seek(e.start);else if(t>=doc.duration-.025)seek(0);
 try{context().resume();if(media)await video.play()}catch{say('浏览器暂时无法播放，请换用 H.264 格式的 MP4');return}
 playing=true;last=performance.now();$('play').innerHTML=icon('pause');
 doc.events.filter(e=>Math.abs(e.at-t)<.004).forEach(beep);
}
function tick(now){
 requestAnimationFrame(tick);
 if(hover){
  const span=hover.event.end-hover.event.start;
  const k=((now-hover.since)/1000)%2.3;
  hover.time=k<1.1?Math.max(hover.event.start,hover.event.at-.28)+k*.82:Math.min(hover.event.end-.002,hover.event.at+1.24);
  hover.time=cap(hover.time,hover.event.start,hover.event.start+span-.002);
  paint();return;
 }
 if(!playing)return;
 const prev=t;
 t=media?video.currentTime:Math.min(doc.duration,t+(now-last)*+$('rate').value/1000);last=now;
 for(const e of doc.events)if(e.at>prev&&e.at<=t)beep(e);
 const e=active();
 if(listenEnd!=null&&t>=listenEnd-.003){
  const at=listenEnd;stop();seek(Math.max(0,at-.02));return;
 }
 if(loop&&e&&t>=e.end-.005){seek(e.start);if(media&&video.paused)video.play().catch(stop)}
 else if(t>=doc.duration-.002||(media&&video.ended)){stop();t=doc.duration}
 paint();
}
$('play').onclick=play;scene.onclick=play;$('rate').onchange=()=>video.playbackRate=+$('rate').value;
$('mute').onclick=()=>{video.muted=muted=!muted;$('mute').innerHTML=icon(muted?'muted':'volume')};
$('loop').onclick=()=>{loop=!loop;$('loop').classList.toggle('active',loop)};
$('expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('stage').requestFullscreen?.();
function pick(e,s=e?Math.min(e.at+.35,e.end-.02):0){
 stop();endHover();if(!e)return;doc.selected=e.uid;
 seek(s??e.start);refresh();const sc=$('scroll'),x=$('cursor').offsetLeft;if(x<sc.scrollLeft||x>sc.scrollLeft+sc.clientWidth-30)sc.scrollLeft=Math.max(0,x-sc.clientWidth/3);
}
function step(n){if(doc.events.length)pick(doc.events[cap(doc.events.indexOf(active())+n,0,doc.events.length-1)])}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
window.addEventListener('keydown',ev=>{
 if(modal.open||/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName))return;
 if(ev.code==='Space'){ev.preventDefault();play()}
 if(ev.ctrlKey&&ev.key.toLowerCase()==='z'){ev.preventDefault();$(ev.shiftKey?'redo':'undo').click()}
 if(['ArrowLeft','ArrowRight'].includes(ev.key)){ev.preventDefault();stop();seek(t+(ev.key==='ArrowLeft'?-1:1)*(ev.shiftKey?1:1/30));if(currentPanel==='timing')inspector()}
});
function endHover(){
 if(!hover)return;hover=null;$('previewing').hidden=true;paint();
}
function candidate(id,e=active()){
 if(!e)return null;
 if(e.id===id)return {event:e,missing:[]};
 let c=cache.get(id);if(c)return c;
 c=M.swap(e,id,doc.cues);
 c.event=P.event(c.event,doc.duration,doc.width,doc.height);cache.set(id,c);return c;
}
function thumb(canvas,id){
 const item=items.get(id),r=candidate(id);
 const test=r&&!r.missing.length?r.event:{id,options:item.options};
 const ex={...test,box:undefined,start:0,end:3,at:.22,scale:1.01,x:.5,y:.5,kf:[],parts:{},enter:'still',exit:'hold'};
 const c=canvas.getContext('2d');
 try{A.draw(canvas,ex,2.16)}catch{StudioFrames.render(canvas,item,.74,item.options,1280,720)}
 c.save();c.globalCompositeOperation='destination-over';const hex=ex.options.ink||'#fff9ed';
 const light=parseInt(hex.slice(1,3),16)*.3+parseInt(hex.slice(3,5),16)*.6+parseInt(hex.slice(5,7),16)*.1>138;
 const shades=light?['#242e48','#352f4c','#153741','#302d2e','#1e243a']:['#f5efde','#d9ebe8','#e3e5fb','#f1e3e9'];
 c.fillStyle=shades[[...id].reduce((n,s)=>n+s.charCodeAt(0),0)%shades.length];c.fillRect(0,0,canvas.width,canvas.height);c.restore();
}
function cards(){
 observer?.disconnect();cache.clear();endHover();
 const e=active(),q=$('query').value.trim().toLowerCase(),full=library||!!q||!e,wrap=$('cards');
 $('recommended').classList.toggle('on',!full);$('library').classList.toggle('on',full);
 const list=full?MOTIONS.filter(i=>[i.name,i.id,i.category,groupNames[i.group],...i.tags||[]].join(' ').toLowerCase().includes(q))
 :[items.get(e.id),...M.rank(e,doc.cues).filter(i=>i.id!==e.id).map(r=>({...items.get(r.id),reason:r.reason}))];
 $('count').textContent=full?list.length:MOTIONS.length;
 $('lib-hint').textContent=!e?'先在时间线上添加动效':e.locked?'片段已锁定，解锁后可替换':small.matches?'点按模板完成替换':'悬停看效果，点击替换当前片段';
 const top=wrap.scrollTop;wrap.replaceChildren();
 observer=new IntersectionObserver(set=>{for(const v of set)if(v.isIntersecting){observer.unobserve(v.target);thumb(v.target,v.target.dataset.id)}},{root:wrap,rootMargin:'90px'});
 for(const it of list){
  const b=button('',()=>replace(it.id),'card'+(it.id===e?.id?' picked':'')),canvas=make('canvas');
  b.title=[it.id,it.name,it.reason].filter(Boolean).join(' · ');b.dataset.id=it.id;b.disabled=!e||e.locked;
  canvas.width=280;canvas.height=175;canvas.dataset.id=it.id;
  b.append(canvas,make('small','',it.id===e?.id?'当前':it.id),make('span','',it.name));wrap.append(b);observer.observe(canvas);
  b.onpointermove=ev=>{
   if(ev.pointerType==='touch'||hover?.event.id===it.id||!e||e.locked||playing||small.matches||!b.isConnected)return;
   if(!covering(e,t))seek(Math.min(e.at+.35,e.end-.002));
   const r=candidate(it.id);
   hover={event:r.event,time:r.event.at,since:performance.now()};$('previewing').textContent=(r.missing.length?'需补填 · ':'仅预览 · ')+it.name;$('previewing').hidden=false;
  };
  b.onpointerleave=endHover;
 }
 if(!list.length)wrap.append(note('没有匹配的模板'));
 wrap.scrollTop=top;
}
$('query').oninput=()=>{$('cards').scrollTop=0;cards()};
function mode(b){library=b;$('query').value='';$('cards').scrollTop=0;cards()}
$('library').onclick=()=>mode(true);$('recommended').onclick=()=>mode(false);
function replace(id,proposed){
 const e=active();if(!e||e.locked)return;
 const r=proposed||candidate(id);
 if(!r||id===e.id)return;
 endHover();stop();
 if(r.missing.length){
  dialog('补充「'+items.get(id).name+'」的内容');
  content.append(note('这个模板需要更多信息。保留原来的时间、位置和配色，补完后再应用。'));
  const edited=copy(r.event),checks=[];
  for(const k of r.missing){
   const def=items.get(id).options[k],arr=Array.isArray(def),num=typeof def==='number'||(arr&&typeof def[0]==='number');
   const box=make(arr?'textarea':'input');if(arr)box.rows=3;else if(num)box.type='number';
   const v=edited.options[k];box.value=arr&&Array.isArray(v)?v.join('\n'):v??'';
   content.append(field((names[k]||k)+(arr?' · 每行一项，共 '+def.length+' 项':''),box));
   checks.push(()=>{const lines=box.value.trim().split('\n');
    if(!box.value.trim()||lines.some(s=>!s.trim()||num&&!Number.isFinite(+s))||arr&&lines.length!==def.length){box.focus();box.setCustomValidity('请填写完整'+(num?'数字':'内容'));box.reportValidity();box.oninput=()=>box.setCustomValidity('');return false}
    edited.options[k]=arr?(num?lines.map(Number):lines):(num?+box.value:box.value.trim());return true});
  }
  content.append(button('应用替换',()=>{if(checks.every(fn=>fn())){close();replace(id,{event:P.event(edited,doc.duration,doc.width,doc.height),missing:[]})}},'full primary'));return;
 }
 if(!e.manualSfx&&e.sfx!=='off')r.event.sfx='auto';
 commit();doc.events[doc.events.indexOf(e)]=r.event;
 if(!library)$('cards').scrollTop=0;
 if(small.matches)tab('monitor');
 seek(covering(e,t)&&doc.events.some(s=>s!==e&&covering(s,t))?t:Math.min(e.end-.08,e.at+.52));refresh();say('已替换为「'+items.get(id).name+'」 · 强调点 '+fmt(e.at));
}
$('shuffle').onclick=()=>{
 const e=active();if(!e||e.locked)return;
 const choices=M.rank(e,doc.cues).filter(r=>r.id!==e.id&&!candidate(r.id).missing.length);
 const choice=choices.find(r=>!Object.hasOwn(e.variants||{},r.id))||choices[0];
 if(choice)replace(choice.id);else say('没有可直接套用的推荐，请从全部模板中选择');
};
$('lock').onclick=()=>{const e=active();if(!e)return;commit();e.locked=!e.locked;refresh();say(e.locked?'已锁定，重新匹配会保留这个片段':'已解锁')};
$('restore').onclick=()=>{
 const e=active(),orig=doc.originals.find(x=>x.uid===e?.uid);if(!e||!orig||e.locked)return;
 commit();const conflict=doc.events.some(x=>x!==e&&x.lane===e.lane&&overlaps(x,orig))||doc.protectedRanges.some(r=>overlaps(r,orig)),restored=copy(orig);
 restored.lane=e.lane;
 if(conflict)moveTimes(restored,e.start,e.end);
 doc.events[doc.events.indexOf(e)]=restored;doc.events.sort(timeOrder);pick(restored,Math.min(restored.end-.05,restored.at+.39));say(conflict?'原时间被占用，已在当前时段恢复原动效':'已还原为初始动效');
};
function addEvent(ev){
 stop();let start=cap(t,0,doc.duration);
 if(protectedAt(start))return say('听力练习期间保留题目和原声，请将播放头移到练习外');
 let lane=active()?.lane??0;
 if(ev.shiftKey){
  const occupied=new Set(doc.events.filter(x=>covering(x,start)).map(x=>x.lane));
  while(occupied.has(lane))lane++;
 }
 const e=doc.events.find(x=>x.lane===lane&&covering(x,start));
 if(e){if(e.locked||start-e.start<.45||e.end-start<.45){say('请将播放头移到空白处，或未锁定片段的中间');return}}
 const end=e?.end??Math.min(start+3,doc.events.find(z=>z.lane===lane&&z.start>=start)?.start??doc.duration,
  doc.protectedRanges.find(r=>r.start>=start)?.start??doc.duration);
 if(end-start<.3){say('请在空白处预留至少 0.3 秒');return}
 commit();if(e)moveTimes(e,e.start,start);
 const next=P.event({id:'T06',lane,start,end,at:start+.15,sfx:doc.audioMixed?'off':'auto',options:{title:cueAt(start)?.text||'输入标题'}},doc.duration,doc.width,doc.height);
 doc.events.push(next);doc.events.sort(timeOrder);doc.originals.push(copy(next));pick(next,start+.25);
}
$('add').title='在选中轨道添加，按住 Shift 点击可叠加新动效';
$('add').onclick=addEvent;$('remove').onclick=()=>{
 const e=active();if(!e||e.locked)return;commit();doc.events=doc.events.filter(x=>x!==e);doc.selected=doc.events.find(x=>x.start>=e.end)?.uid||doc.events.at(-1)?.uid;refresh();say('已删除动效，可以撤销');
};
function rematch(){
 const locked=doc.events.filter(e=>e.locked);
 const barriers=[...locked,...doc.protectedRanges];
 const source=doc.cues.filter(c=>!barriers.some(l=>overlaps(l,c)));
 if(!source.length){say(doc.cues.length?'没有可匹配的未锁定字幕':'请先导入字幕或识别口播');return}
 const next=auto(source,doc.duration,doc.width,doc.height,barriers,doc.audioMixed);
 if(!next.length){say('没有足够的字幕内容可供匹配');return}
 commit();doc.events=[...locked,...next].sort(timeOrder);
 doc.originals=[...doc.originals.filter(x=>locked.some(l=>l.uid===x.uid)),...copy(next)];
 const e=doc.events.find(x=>x.start<=t&&x.end>t)||doc.events[0];pick(e,Math.min(e.end-.01,e.at+.31));say('新匹配 '+next.length+' 个片段 · 保留 '+locked.length+' 个锁定片段');
}
$('match').onclick=rematch;
function field(name,input){const lab=make('label','field');lab.append(make('span','',name),input);return lab}
function number(name,v,min,max,fn){
 const i=make('input');i.type='number';i.min=min;i.max=max;i.step='any';i.value=rnd(v);
 i.onchange=()=>{if(!i.value||!Number.isFinite(+i.value)){i.value=rnd(v);return}commit();fn(cap(+i.value,min,max));refresh()};
 return field(name,i);
}
function select(name,list,value,change){
 const i=make('select');for(const [v,s] of Object.entries(list))i.add(new Option(s,v));i.value=value;
 i.onchange=()=>{commit();change(i.value);refresh()};return field(name,i);
}
function split(...els){const row=make('div','split');row.append(...els);return row}
function slider(name,v,min,max,fn){
 const row=make('label','slider'),i=make('input'),out=make('span','',Math.round(v*100)+'%');
 i.type='range';i.min=min;i.max=max;i.step=1;i.value=Math.round(v*100);i.setAttribute('aria-label',name);
 let edited=false;
 i.oninput=()=>{if(!edited)commit();edited=true;out.textContent=i.value+'%';fn(+i.value/100);paint()};
 i.onchange=()=>{edited=false;inspector();cards()};
 row.append(name,i,out);return row;
}
function textEdit(k,v,def,fn){
 const arr=Array.isArray(def),num=typeof def==='number',txt=make(arr||String(v).length>26?'textarea':'input');
 txt.value=arr?v.join('\n'):v??'';txt.dataset.key=k;
 if(arr)txt.rows=cap(def.length,2,6);
 if(num){txt.type='number';txt.step='any'}else txt.maxLength=arr?2000:250;
 let started=false;
 txt.oninput=()=>{
  if(num&&!txt.value)return;
  if(!started)commit();started=true;
  const lines=txt.value.split('\n');
  fn(arr?def.map((n,i)=>typeof n==='number'?cap(+lines[i]||0,-99999999,99999999):lines[i]||''):num?cap(+txt.value,-99999999,99999999):txt.value);
  cache.clear();paint();
 };
 txt.onchange=()=>{started=false;tracks();cards()};
 return field((names[k]||k)+(arr?' · 每行一项，共 '+def.length+' 项':''),txt);
}
function props(e,box){
 const o=e.options,defs=items.get(e.id).options;
 box.append(make('h3','','文字与内容'));
 for(const k of Object.keys(defs))if(!['ink','accent','paper','styleId'].includes(k))box.append(textEdit(k,o[k],defs[k],v=>{o[k]=v;if(k==='text')delete o.words}));
 const h=make('div','section');h.append(make('b','','配色与位置'));const sw=make('div','split swatches');sw.style.marginTop='8px';
 for(const k of ['ink','accent','paper']){
  const l=make('label'),i=make('input');i.type='color';i.value=o[k];let started=false;
  i.oninput=()=>{if(!started)commit();started=true;o[k]=i.value;cache.clear();paint()};
  i.onchange=()=>{started=false;cards()};l.append(i,names[k]);sw.append(l);
 }
 h.append(sw,button('从当前画面取色',()=>{commit();autoColor(e);refresh()},'full pale'));
 h.append(slider('水平',e.x,0,100,v=>e.x=v),slider('垂直',e.y,0,100,v=>e.y=v),slider('缩放',e.scale,10,200,v=>e.scale=v));
 h.append(select('提示音',{auto:'自动匹配 · '+({pen:'划线',tap:'轻点',swish:'掠过'}[A.kind({...e,sfx:'auto'})]),off:doc.audioMixed?'沿用原混音':'静音',tap:'轻点',swish:'掠过',pen:'划线'},e.sfx,v=>{e.sfx=v;e.manualSfx=v!=='auto';beep(e)}));
 if(doc.audioMixed)h.append(note('底片保留原有混音，这里只调整额外添加的提示音。'));
 h.append(note('画面底层保持透明。底色只影响模板内的色块与卡片。'));box.append(h);
}
function autoColor(e){
 const c=make('canvas');c.width=100;c.height=100;const x=c.getContext('2d');x.drawImage(media?video:sampleBackdrop(doc.width,doc.height),0,0,100,100);
 const px=x.getImageData(0,cap(Math.round(e.y*100)-7,0,86),100,14).data;let sum=0;
 for(let n=0;n<px.length;n+=4)sum+=px[n]*.2126+px[n+1]*.7152+px[n+2]*.0722;
 Object.assign(e.options,sum/1400>148?{ink:'#182338',accent:'#b35612',paper:'#fff8e8'}:{ink:'#fff9ef',accent:'#ffda78',paper:'#202338'});
}
function moveTimes(e,start,end,shift=0){
 const fit=s=>cap(s+shift,start,end);
 for(const p of Object.values(e.parts)){
  if(p.in!=null)p.in=fit(p.in);
  if(p.out!=null)p.out=fit(p.out);
 }
 for(const k of e.kf)k.time=fit(k.time);
 e.start=start;e.end=end;e.at=cap(e.at+shift,start,end-.005);
}
function limits(e){
 let lo=0,hi=doc.duration;
 for(const b of [...doc.events.filter(x=>x!==e&&x.lane===e.lane),...doc.protectedRanges]){
  if(b.end<=e.start+.0001)lo=Math.max(lo,b.end);
  if(b.start>=e.end-.0001)hi=Math.min(hi,b.start);
 }
 return [lo,hi];
}
function condition(e){return Math.min(.18,e.end-e.start)}
function setPoint(e,s){stop();e.at=cap(s,e.start,e.end-.005);seek(e.at);beep(e)}
function timing(e,box){
 const [lo,hi]=limits(e),min=condition(e);
 box.append(make('h3','','片段时间 · 秒'),split(
  number('入点',e.start,lo,e.end-min,v=>{moveTimes(e,v,e.end);seek(v)}),
  number('出点',e.end,e.start+min,hi,v=>{moveTimes(e,e.start,v);seek(v-.06)})),
  split(number('强调点',e.at,e.start,e.end-.005,v=>setPoint(e,v)),number('强调时长',e.tempo,.06,8,v=>e.tempo=v)),
  split(button('对齐播放头',()=>{commit();setPoint(e,t);refresh()},'pale'),button('试听卡点',audition,'pale')));
 const words=make('div','words');let approximate=false;
 for(const cue of doc.cues.filter(c=>overlaps(c,e)))for(const w of M.words(cue)){
  if(w.start<e.start-.001||w.start>=e.end)continue;
  const b=button(w.text,()=>{commit();setPoint(e,w.start);refresh()},Math.abs(w.start-e.at)<.008?'chosen':'');
  b.dataset.at=w.start;b.title=fmt(w.start)+(w.estimated?' · 估算时间':'');
  if(w.estimated){b.classList.add('estimated');approximate=true}words.append(b);
 }
 if(words.children.length)box.append(note((e.sfx==='off'?'点字对齐动效':'点字对齐动效和提示音')+(approximate?'，虚线表示估算时间':'')),words);
 box.append(split(select('入场',{rise:'上浮',pop:'弹出',slide:'滑入',still:'直接显示'},e.enter,v=>e.enter=v),
  select('出场',{fade:'淡出',hold:'直接结束'},e.exit,v=>e.exit=v)));
 const section=make('div','section'),menu=make('select');
 for(const [k,s] of Object.entries({text:'主要文字',detail:'辅助文字',shape:'装饰图形'}))menu.add(new Option(s,k));
 menu.value=partName;menu.onchange=()=>{partName=menu.value;inspector()};
 const p=e.parts[partName]||{},update=(k,v)=>{(e.parts[partName]??={})[k]=v};
 section.append(field('分层调整 · 仅对模板已有图层生效',menu),
  split(number('显示',p.in??e.start,e.start,p.out??e.end,v=>update('in',v)),number('隐藏',p.out??e.end,p.in??e.start,e.end,v=>update('out',v))),
  slider('水平偏移',p.dx||0,-100,100,v=>update('dx',v)),slider('垂直偏移',p.dy||0,-100,100,v=>update('dy',v)),
  button('重置这层',()=>{commit();delete e.parts[partName];refresh()},'pale full'));
 box.append(section);
 const kf=make('div','section'),list=make('div','kf');
 kf.append(make('b','','位置、大小与透明度关键帧'),note('先移动播放头，再添加关键帧。'));
 for(const f of e.kf)list.append(button('◆ '+fmt(f.time),()=>{stop();seek(f.time);inspector()},Math.abs(f.time-t)<.002?'chosen':''));
 const k=e.kf.find(f=>Math.abs(f.time-t)<.002);
 kf.append(list);
 if(k){
  kf.append(...[['x','水平',0,100],['y','垂直',0,100],['scale','缩放',10,200],['alpha','透明度',0,100]].map(([key,label,a,b])=>slider(label,k[key],a,b,v=>k[key]=v)),
   button('删除关键帧',()=>{commit();e.kf.splice(e.kf.indexOf(k),1);refresh()},'pale full'));
 }else kf.append(button('＋ 在播放头添加关键帧',()=>{
  if(t<e.start||t>e.end)return say('请将播放头移到当前动效内');
  if(e.kf.length>=300)return say('单段最多 300 个关键帧');
  stop();commit();e.kf.push({...A.position(e,t),time:t});e.kf.sort((a,b)=>a.time-b.time);refresh();
 },'full pale'));
 box.append(kf);
}
function scriptPanel(box){
 const current=cueAt(t),idx=doc.cues.indexOf(current);
 box.append(button('＋ 在播放头添加字幕',()=>{
  stop();if(cueAt(t))return say('当前位置已有字幕，请先调整时间或删除该句');
  const end=Math.min(doc.cues.find(c=>c.start>t)?.start??doc.duration,t+2);if(end-t<.1)return say('此处剩余时间太短');
  commit();doc.cues.push({text:'输入字幕',start:t,end,words:[]});doc.cues.sort((a,b)=>a.start-b.start);refresh();scrollCue();
 },'full pale'),note('点击时间定位。修改后的句子按字数估算节奏。'));
 const start=Math.max(0,idx-60);
 for(const [i,c] of doc.cues.entries()){
  if(doc.cues.length>300&&(i<start||i>start+150))continue;
  const r=make('div','cue'+(c===current?' active':'')),inp=make('textarea');
  r.append(button(fmt(c.start)+' – '+fmt(c.end),()=>jumpCue(c)));
  let editing=false;inp.value=c.text;inp.rows=2;inp.maxLength=350;
  inp.oninput=()=>{if(!editing)commit();editing=true;c.words=[];c.text=inp.value;cache.clear();paint()};
  inp.onchange=()=>{editing=false;tracks();cards()};r.append(inp);
  if(current===c){
   const edit=(key,v)=>{c[key]=v;c.words=[];seek(c.start)};
   r.append(split(number('入点',c.start,doc.cues[i-1]?.end??0,c.end-.016,v=>edit('start',v)),number('出点',c.end,c.start+.016,doc.cues[i+1]?.start??doc.duration,v=>edit('end',v))),
    button('删除该句',()=>{commit();doc.cues.splice(i,1);refresh()}));
  }
  box.append(r);
 }
}
function scrollCue(){
 const el=$('script').querySelector('.active');if(el)el.scrollIntoView({block:'nearest'});
}
function jumpCue(c){stop();seek(c.start);panel('script');if(small.matches)tab('right');scrollCue()}
function inspector(){
 const e=active(),box=$(currentPanel),lock=!!e?.locked;
 $('clipId').textContent=e?.id||'';$('clipName').textContent=e?items.get(e.id).name:'未选择动效';
 $('audition').disabled=$('lock').disabled=!e;$('lock').innerHTML=icon(lock?'lock':'unlock');$('lock').classList.toggle('active',lock);
 $('restore').disabled=lock||!e||!doc.originals.some(x=>x.uid===e.uid);
 $('shuffle').disabled=$('remove').disabled=!e||lock;
 $('notice').hidden=!lock||currentPanel==='script';$('notice').textContent='已锁定 · 重新匹配会保留此段';
 const top=$('insBody').scrollTop;box.replaceChildren();
 if(currentPanel==='script')scriptPanel(box);
 else if(!e)box.append(note('在时间线上选择动效，或点「加动效」插入一段。'));
 else{
  if(currentPanel==='timing')timing(e,box);else props(e,box);
  if(lock)box.querySelectorAll('input,textarea,select,button').forEach(b=>b.disabled=true);
 }
 $('insBody').scrollTop=top;
}
function refresh(){endHover();editButtons();cards();inspector();tracks();paint()}
async function buildWave(file){
 const hint=$('wave').querySelector('span');hint.textContent='正在读取音频…';
 try{
  if(file.size>600*1024*1024||doc.duration>1800)throw Error('large');
  const buf=await new OfflineAudioContext(2,1,48000).decodeAudioData(await file.arrayBuffer());
  if(file!==media)return;decoded=buf;
  const a=buf.getChannelData(0),n=Math.min(80000,Math.ceil(doc.duration*350)),peaks=new Float32Array(n);
  for(let i=0;i<a.length;i+=2){const j=Math.floor(i*n/a.length);peaks[j]=Math.max(peaks[j],Math.abs(a[i]))}
  wave=peaks;drawWave();
 }catch{if(file===media)hint.textContent='无可用波形 · 导出时保留视频原音'}
}
function drawWave(){
 const c=$('wave').querySelector('canvas'),hint=$('wave').querySelector('span');
 c.width=Math.min(16000,Math.max(2,$('axis').clientWidth));c.height=80;
 if(!wave){if(!media)hint.textContent='试剪示例 · 导入口播查看波形';return}
 hint.textContent='';const ctx=c.getContext('2d');ctx.fillStyle='#3a9c9d';
 for(let i=0;i<c.width;i+=2){
  let p=0;
  for(let j=Math.floor(i*wave.length/c.width);j<Math.min(wave.length,(i+2)*wave.length/c.width);j++)p=Math.max(p,wave[j]);
  const size=Math.min(39,1+Math.sqrt(p)*47);ctx.fillRect(i,40-size,1.5,size*2);
 }
}
const px=s=>s/doc.duration*100+'%';
function layout(){
 if(!doc)return;
 const w=Math.max(1,($('scroll').clientWidth-24)*+$('zoom').value);
 $('axis').style.width=w+'px';
 const p=w/doc.duration,r=$('ruler'),every=[.1,.25,.5,1,2,5,10,20,30,60,120,300,600,1200,3600].find(v=>p*v>=56)||3600;
 r.style.setProperty('--tick',p*every/5+'px');r.replaceChildren();
 for(let i=0;i<doc.duration-12/p;i+=every){
  const tick=make('span','',fmt(i).slice(0,every<1?8:5));tick.style.left=px(i);r.append(tick);
 }
 drawWave();
}
new ResizeObserver(layout).observe($('scroll'));
$('zoom').oninput=()=>{layout();$('scroll').scrollLeft=$('cursor').offsetLeft-$('scroll').clientWidth*.45};
$('fit').onclick=()=>{$('zoom').value=1;layout();$('scroll').scrollLeft=0};
$('snap').onclick=()=>{$('snap').classList.toggle('active',snap=!snap)};
function block(lane,s,d,label,fn,cls='bar'){
 const b=button(label,fn,cls);b.title=fmt(s)+' – '+fmt(s+d)+'  '+label;
 b.style.left=px(s);b.style.width='calc('+px(d)+' - 1px)';$(lane).append(b);return b;
}
function tracks(){
 const fx=$('fx'),oldScroll=fx.scrollTop;
 for(const id of ['subs','fx','sounds'])$(id).replaceChildren();
 doc.events.sort(timeOrder);
 const lanes=[...new Set(doc.events.map(e=>e.lane))].sort((a,b)=>a-b);
 const count=Math.max(1,lanes.length),shown=Math.min(count,4);
 const row=100/shown;
 document.body.style.setProperty('--fx-extra',String(shown-1));
 $('timeline').style.setProperty('--fx-height',shown===1?'1.25fr':shown+'fr');
 fx.classList.toggle('stacked',count>1);fx.classList.toggle('scrollable',count>shown);
 const laneLabel=document.querySelector('.lanes span:nth-child(4)');
 laneLabel.lastChild.textContent=count>1?'动效 ×'+count:'动效';
 for(const r of doc.protectedRanges){
  const marker=make('div','listening',r.label);
  marker.style.left=px(r.start);marker.style.width=px(r.end-r.start);marker.style.height=(row*count)+'%';
  marker.title=r.label+' · '+fmt(r.start)+' – '+fmt(r.end)+' · 保护原声与题目';fx.append(marker);
 }
 if(doc.audioMixed&&doc.events.every(e=>e.sfx==='off'))$('sounds').append(make('span','mixed-audio','已保留原混音'));
 for(const c of doc.cues)block('subs',c.start,c.end-c.start,c.text,()=>jumpCue(c));
 for(const e of doc.events){
  const b=block('fx',e.start,e.end-e.start,(e.locked?'▣ ':'')+labels(e),ev=>{if(!ev.detail)selectEvent(e)},'bar'+(e===active()?' chosen':'')+(e.locked?' protected':''));
  b.dataset.uid=e.uid;b.dataset.id=e.id;
  b.dataset.lane=e.lane;
  if(count>1){
   const index=lanes.indexOf(e.lane);
   b.style.top=(index*row)+'%';b.style.height='calc('+row+'% - 2px)';
   b.title='动效 '+(index+1)+' · '+b.title;
  }
  const dot=make('span','diamond','◆');dot.style.left=(e.at-e.start)/(e.end-e.start)*100+'%';dot.title='拖动强调点 · '+fmt(e.at);
  if(e===active()&&!e.locked)b.append(make('span','handle start'),make('span','handle end'));
  b.append(dot);b.onpointerdown=ev=>dragEvent(ev,e);
  if(e.sfx!=='off'){
   const s=block('sounds',e.at,Math.min(.35,doc.duration-e.at),'♪',()=>{pick(e,e.at);beep(e)},'');
   s.title=fmt(e.at)+' · '+({pen:'划线',tap:'轻点',swish:'掠过'}[A.kind(e)]||'提示音');
  }
 }
 if(count>shown){
  const chosen=fx.querySelector('.chosen');fx.scrollTop=oldScroll;
  if(chosen){
   if(chosen.offsetTop<oldScroll)fx.scrollTop=chosen.offsetTop;
   else if(chosen.offsetTop+chosen.offsetHeight>oldScroll+fx.clientHeight)fx.scrollTop=chosen.offsetTop+chosen.offsetHeight-fx.clientHeight;
  }
 }
 layout();
}
function selectEvent(e){
 if(!library&&!$('query').value)$('cards').scrollTop=0;
 $('insBody').scrollTop=0;
 if(currentPanel==='script')panel('props');
 pick(e,Math.min(e.end-.02,e.at+.35));
}
function drag(ev,update,finish){
 ev.preventDefault();stop();endHover();
 const x=ev.clientX,y=ev.clientY;let moved=false;
 function move(p){
  if(!moved&&Math.hypot(p.clientX-x,p.clientY-y)<3)return;
  if(!moved)commit();moved=true;update(p.clientX-x,p.clientY-y);
 }
 function end(){
  window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);finish(moved);
 }
 window.addEventListener('pointermove',move);window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
}
function dragEvent(ev,e){
 if(ev.button!==0)return;
 if(e.locked){selectEvent(e);return}
 const old=copy(e),[lo,hi]=limits(e),d=old.end-old.start,min=condition(e),scale=doc.duration/$('axis').clientWidth;
 const edge=['diamond','start','end'].find(k=>ev.target.classList.contains(k));
 const marks=snap?[t,...doc.cues.flatMap(c=>[c.start,c.end,...M.words(c).map(w=>w.start)]),lo,hi]:[];
 const stick=s=>marks.reduce((best,a)=>Math.abs(a-s)<Math.min(.28,scale*8,Math.abs(best-s))?a:best,Infinity);
 drag(ev,dx=>{
  const delta=dx*scale;
  const point=edge==='diamond'?old.at:edge==='end'?old.end:old.start;
  let v=point+delta,next=stick(v);
  if(!edge){
   const last=stick(v+d)-d;if(Math.abs(last-v)<Math.abs(next-v))next=last;
  }
  if(Number.isFinite(next))v=next;
  Object.assign(e,copy(old));doc.selected=e.uid;
  if(edge==='diamond')e.at=cap(v,e.start,e.end-.005);
  else if(edge==='start')moveTimes(e,cap(v,lo,e.end-min),e.end);
  else if(edge==='end')moveTimes(e,e.start,cap(v,e.start+min,hi));
  else{v=cap(v,lo,hi-d);moveTimes(e,v,v+d,v-e.start)}
  seek(edge==='end'?e.end-.04:edge==='start'?e.start+.04:e.at);
  tracks();
 },moved=>{if(moved)refresh();else selectEvent(e)});
}
$('axis').onpointerdown=ev=>{
 if(ev.button!==0||ev.target.closest('button'))return;
 stop();endHover();const box=$('axis').getBoundingClientRect();
 const jump=p=>{seek((p.clientX-box.left)*doc.duration/box.width)};
 const release=()=>{window.removeEventListener('pointermove',jump);window.removeEventListener('pointerup',release);window.removeEventListener('pointercancel',release);if(currentPanel!=='props')inspector()};
 jump(ev);window.addEventListener('pointermove',jump);window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
};
$('dragArt').onpointerdown=ev=>{
 const e=active();if(ev.button||!e||e.locked)return;
 const b=scene.getBoundingClientRect(),p=A.position(e,t);let k=e.kf.find(f=>Math.abs(f.time-t)<.002);
 drag(ev,(dx,dy)=>{
  if(!k&&e.kf.length&&e.kf.length<300){k={...p,time:t};e.kf.push(k);e.kf.sort((a,b)=>a.time-b.time)}
  const target=k||e;target.x=cap(p.x+dx/b.width);target.y=cap(p.y+dy/b.height);paint();
 },moved=>{if(moved)refresh()});
};
function probe(file,src){
 return new Promise((resolve,reject)=>{
  const v=make('video');v.preload='metadata';
  v.onloadedmetadata=()=>{if(v.videoWidth&&v.videoHeight&&v.duration>0&&Number.isFinite(v.duration))resolve([v.duration,v.videoWidth,v.videoHeight]);else v.onerror()};
  v.onerror=()=>reject(Error('浏览器无法读取这段视频，请使用 H.264 编码的 MP4。'));v.src=src;
 });
}
function normalizedCuts(cuts,len){
 if(!Array.isArray(cuts)||cuts.length>10000)return [];
 return cuts.map(c=>({start:+c.start,end:+c.end,src:+c.src,source_end:+c.source_end})).filter(c=>Object.values(c).every(Number.isFinite)&&c.start>=0&&c.start<c.end&&c.end<=len+.05&&c.src>=0&&c.source_end>=c.src);
}
function auto(cues,len,w,h,barriers=[],mixed=false){
 const allowed=e=>!barriers.some(b=>overlaps(b,e));
 const result=P.events(M.auto(cues.filter(allowed),len).filter(allowed),len,w,h);
 if(mixed)for(const e of result)e.sfx='off';
 return result;
}
async function openFiles(list,initial=false,changes=null){
 const files=Array.from(list);if(!files.length)return;
 const job=++serial;
 const find=re=>files.find(f=>re.test(f.name));
 const project=find(/\.magic$/i),movie=find(/\.(mp4|mov|m4v|mkv|webm)$/i),sub=find(/\.(srt|vtt)$/i);
 if(!movie&&!project&&!sub&&!find(/\.json$/i))throw Error('请选择 .magic 项目，或视频、SRT、V3.6 配方。');
 if(!initial&&dirty&&(project||movie)&&!confirm('打开新项目会离开当前编辑，确定继续吗？'))return;
 stop();let src;
 try{
  let json={},file=movie;
  if(project){
   ({json,media:file}=await P.read(project));
   if(changes){
    if(!Array.isArray(changes.events)||!Array.isArray(changes.cues))throw Error('动效更新格式不完整。');
    for(const k of ['events','cues','selected','originals','playhead'])json[k]=changes[k];
   }
  }
  let [duration,width,height]=[doc.duration,doc.width,doc.height];
  if(file){
   src=URL.createObjectURL(file);[duration,width,height]=await probe(file,src);
  }else if(project){
   duration=+json.duration;width=+json.width;height=+json.height;
  }
  if(project&&duration>=json.duration&&duration-json.duration<=.050001)duration=+json.duration;
  if(!(Number.isFinite(duration)&&duration>.05&&duration<=86400&&[width,height].every(v=>Number.isInteger(v)&&v>0&&v<=8192)))throw Error('暂不支持该画幅或片长。');
  let rawCues=json.cues,rawEvents=json.events;
  if(!project){
   for(const f of files.filter(f=>/\.json$/i.test(f.name))){
    if(f.size>32*1024*1024)throw Error('请选择精剪配方或逐字字幕文件。');
    const data=JSON.parse((await f.text()).replace(/^\uFEFF/,''));
    if(data.events)rawEvents=data.events;
    if(data.cues||Array.isArray(data))rawCues=data.cues||data;
    if(!data.events&&!data.cues&&!Array.isArray(data))throw Error('未找到 V3.6 动效清单或逐字字幕。');
   }
   if(sub){rawCues=M.parseSrt(await sub.text());if(!rawCues.length)throw Error('未读到字幕，请选择 UTF-8 编码的 SRT 文件。')}
  }
  if(job!==serial)return;
  const opening=!!(project||file);
  const protectedRanges=opening?P.protectedRanges(json.protectedRanges,duration):doc.protectedRanges;
  const audioMixed=opening?json.audioMixed===true:doc.audioMixed;
  const cues=P.cues(rawCues||[],duration);
  if(rawCues?.length&&!cues.length)throw Error('字幕不在当前视频的时间范围内。');
  const events=rawEvents?P.events(rawEvents,duration,width,height):null;
  if(events?.some(e=>protectedRanges.some(r=>overlaps(e,r))))throw Error('动效进入听力练习时段，请检查该剪辑版本的动效时间。');
  if(opening){
   const next={name:safe(json.name||file?.name.replace(/\.[^.]+$/,'')||'口播剪辑'),cues,protectedRanges,audioMixed,events:events||auto(cues,duration,width,height,protectedRanges,audioMixed),
    cuts:normalizedCuts(json.cuts,duration),originals:Array.isArray(json.originals)?json.originals.slice(0,4000).map(x=>P.event(x,duration,width,height)):undefined,selected:json.selected,playhead:json.playhead};
   if(next.playhead==null&&next.events.length)next.playhead=Math.min(next.events[0].at+.3,next.events[0].end-.02);
   initDocument(next,file,src,duration,width,height);src=null;
   if(!project&&!cues.length&&!events){
    dialog('为口播添加字幕');
    action('导入字幕','选择 SRT 或逐字 JSON，自动推荐动效。','text',()=>{close();$('srtPick').click()});
    content.append(note('网页版支持导入字幕。自动语音识别可在本机版完成。'));
    content.append(button('先手动编辑',close,'pale full'));return;
   }
  }else{
   if(!media)throw Error('请先导入视频，也可把视频和字幕一起拖入。');
   if(events&&doc.events.length&&!confirm('导入配方会替换当前动效轨，可用撤销恢复。继续吗？'))return;
   commit();if(rawCues)doc.cues=cues;
   if(events||!doc.events.length){
    doc.events=events||auto(cues,duration,width,height,protectedRanges,audioMixed);doc.originals=copy(doc.events);doc.selected=doc.events[0]?.uid;
    if(active())seek(Math.min(active().at+.4,active().end-.03));
   }
   refresh();
  }
  say('已打开 · '+doc.cues.length+' 条字幕，'+doc.events.length+' 段动效');
 }finally{if(src)URL.revokeObjectURL(src)}
}
function choose(types){const f=$('picker');f.value='';f.accept=types;f.click()}
$('open').onclick=()=>choose('.magic,.mp4,.mov,.mkv,.webm,.m4v,.srt,.vtt,.json');
$('videoPick').onclick=()=>choose('.mp4,.mov,.mkv,.webm,.m4v,.srt,.json');
$('srtPick').onclick=()=>choose('.srt,.vtt,.json');
$('picker').onchange=ev=>openFiles(ev.target.files).catch(issue);
window.addEventListener('dragover',ev=>{if(ev.dataTransfer.types.includes('Files')){ev.preventDefault();if(!modal.open)document.body.classList.add('dropping')}});
window.addEventListener('dragleave',ev=>{if(!ev.relatedTarget)document.body.classList.remove('dropping')});
window.addEventListener('drop',ev=>{
 ev.preventDefault();document.body.classList.remove('dropping');
 if(!modal.open)openFiles(ev.dataTransfer.files).catch(issue);
});
$('save').onclick=()=>{
 try{download(P.pack({...doc,playhead:t},media),safe(doc.name)+'.magic');dirty=false;say('已请求下载 .magic 项目 · 可再次打开继续编辑')}
 catch(err){issue(err)}
};
$('privacy').onclick=()=>{
 dialog('项目与隐私');
 content.append(make('h3','','普通网址只显示示例'),note('打开、编辑、保存和导出均在本机完成，网页没有后台同步。'),
  make('h3','','专属分享链接'),note('只有管理员点击「确认上传并生成链接」，才会上传已加密的项目。链接包含解密所需的信息，持有者可查看、修改并保存副本。'),
  make('h3','','保存和撤销'),note('分享链接 7 天后失效。撤销只能停止新的读取，不能收回对方已保存的副本。离开网页前请把修改保存到本机。'));
};
async function cover(){
 if(video.readyState<2)return;
 const c=make('canvas');c.width=Math.round(doc.width*480/Math.max(doc.width,doc.height));c.height=Math.round(doc.height*480/Math.max(doc.width,doc.height));
 const ctx=c.getContext('2d');ctx.drawImage(video,0,0,c.width,c.height);ctx.drawImage(scene,0,0,c.width,c.height);
 return new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.9));
}
function folderAction(blob){
 const path=make('input');path.placeholder='例如 D:\\JianyingPro Drafts';
 const msg=note('先退出剪映。填写草稿根目录，再选择同一文件夹，将在其中创建一个新草稿。');
 const save=button('直接写入剪映草稿目录',async()=>{
  if(!path.value.trim()){msg.textContent='请填写剪映设置中完整的草稿根目录。';path.focus();return}
  save.disabled=true;$('close').disabled=true;
  try{
   const handle=await window.showDirectoryPicker({mode:'readwrite'});
   msg.textContent='正在新建草稿，请勿关闭页面…';const dir=await JYExport.writeFolder(blob,handle,path.value);
   msg.textContent='已写入「'+dir+'」，重新打开剪映，在首页查看新草稿。';save.hidden=true;
  }catch(err){if(err.name!=='AbortError')msg.textContent=err.message}
  finally{save.disabled=false;$('close').disabled=false}
 },'full pale');
 content.append(field('本机草稿根目录 · 可选',path),save,msg);
}
async function output(full){
 const e=active(),{width,height}=doc;
 dialog(full?'正在生成整片工程':'正在生成透明 MOV');
 const bar=make('progress'),line=note('正在准备素材…');bar.max=1;bar.value=0;content.append(bar,line,button('取消',close,'pale full'));
 const ctl=controller=new AbortController();
 const update=(p,s)=>{bar.value=p;line.textContent=Math.round(100*p)+'%  '+s};
 try{
  const blob=full?await MagicExport.build({name:safe(doc.name),width,height,seconds:doc.duration,video:media,events:doc.events,
   cues:doc.cues,cuts:doc.cuts||[],sound:A.sound,draw:A.draw,fps:15,audioBuffer:decoded,cover:await cover()},update,ctl.signal):
   await renderStudioMOV({width,height,seconds:e.end-e.start,paint:async(canvas,s)=>{await window.MagicNative?.prepare(e,e.start+s);A.draw(canvas,e,e.start+s)}},p=>update(p,'正在绘制透明帧'),ctl.signal);
  if(ctl.signal.aborted)return;
  controller=null;
  dialog(full?'整片工程已生成':'透明 MOV 已生成');
  const link=make('a','','重新下载');link.id='again';
  content.append(note(full?'下载的 ZIP 可用配套 restore.py 还原，或直接写入草稿目录。请在剪映首页查看新草稿。继续编辑请另存 .magic。':'把 MOV 放在口播上方的叠加轨，起点对齐 '+fmt(e.start)+'。此文件只含透明动效。'),link);
  if(full){
   const help=make('a','','查看还原步骤');help.href='about.html';help.target='_blank';help.rel='noopener';help.style.marginLeft='20px';content.append(help);
   if(window.showDirectoryPicker)folderAction(blob);
  }
  download(blob,safe(doc.name)+(full?'-剪映分层工程.zip':'-'+e.id+'-'+rnd(e.start)+'s.mov'),link);
 }catch(err){if(!ctl.signal.aborted){controller=null;issue(err)}}
}
$('export').onclick=()=>{
 dialog('导出');
 const e=active(),btn=action('整片剪映分层工程 · ZIP',media?'底片、字幕、分层动效和提示音按时间线打包。源视频最多 768 MB、1 小时。':'导入口播视频后可用。','layers',()=>output(true));
 btn.id='makeFull';btn.disabled=!media;
 const mov=action('当前动效 · 透明 MOV',e?'保留位置和强调点，无声，30 帧/秒，最长 60 秒。':'请先选一段动效。','download',()=>output(false));
 mov.id='makeMov';mov.disabled=!e;
 action('整片字幕 · SRT',doc.cues.length+' 条字幕，含修改后的文字和起止时间。','text',()=>{download(P.srt(doc.cues),safe(doc.name)+'.srt');close()}).disabled=!doc.cues.length;
 content.append(note('剪映工程里的文字可编辑，复杂图形按透明图层采样。想继续替换模板，请点顶部「保存项目」。'));
};
$('help').onclick=()=>{
 dialog('V4.2 多轨工作台 · 快速上手');
 for(const [h,s] of [
  ['1　打开口播或项目','将视频和 SRT 一起拖入，或打开 .magic 项目。已有 V3.6 配方可随底片导入 applied-recipe.json。可在本机版先识别口播，再将字幕导入网页。'],
  ['2　选择片段，点击替换','点时间线上的紫色片段，悬停模板看效果，再点击应用。「换一个」会优先试没用过的推荐。「锁定」可保留满意的片段。'],
  ['3　对齐口播','拖动片段调整位置，拖两端调整时长，黄色菱形是强调点。在「节奏」点字对齐，虚线代表估算。可拖动画面上的动效调整位置。'],
  ['多轨与听力练习','同一时间出现的动效分轨显示，点击只替换选中片段。按住 Shift 点击「加动效」可叠加新层。带斜纹的听力练习区保留题目和原声，不添加动效。'],
  ['4　保存与导出','保存项目会下载包含底片的 .magic。整片导出会生成一个新剪映草稿，原有草稿不变。请妥善保管含私人视频的文件。'],
  ['快捷键','空格播放或暂停，左右键逐帧查看，按住 Shift 每次移动一秒。Ctrl + Z 撤销，Ctrl + Shift + Z 重做。']
 ])content.append(make('h3','',h),note(s));
 const a=make('a','','更多导入与导出说明');a.href='about.html';a.target='_blank';a.rel='noopener';content.append(a);
};
let shareSession=0; const sharedHash=location.hash;
demo();requestAnimationFrame(tick);
window.MagicShare.start({
 dialog,close,content,say,hash:sharedHash,clearHash:historyClearShare,
 title:()=>doc.name,pack:()=>P.pack({...doc,playhead:t},media),
 session:()=>shareSession,
 timeline:()=>({events:doc.events,cues:doc.cues,originals:doc.originals,playhead:t,selected:doc.selected}),
 open:async (file,edit)=>{await openFiles([file],false,edit);$('received').hidden=false}
});
})();
