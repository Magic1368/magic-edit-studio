/* .magic is an uncompressed local bundle. UTF-8 manifest + unchanged media. Sharing requires explicit confirmation. */
(()=>{
'use strict';
const items=new Map(MOTIONS.map(x=>[x.id,x])),num=(n,d=0)=>Number.isFinite(+n)?+n:d;
const cap=(v,a,b)=>Math.max(a,Math.min(b,v)),txt=v=>String(v??'').slice(0,350);
const assert=(v,s)=>{if(!v)throw Error(s)};
const uid=()=>crypto.randomUUID?.()||'clip-'+Math.random().toString(36).slice(2);
function normalizeOptions(id,raw){
 const defs=items.get(id).options,o={};
 const convert=(v,d)=>typeof d==='number'?(v===''||v==null?'':cap(num(v),-99999999,99999999)):txt(v);
 for(const [k,v] of Object.entries(defs)){
  const r=raw?.[k];
  if(k==='styleId'){o[k]=v;continue}
  if(['ink','accent','paper'].includes(k)){o[k]=/^#[\da-f]{6}$/i.test(r)?r:v;continue}
  if(Array.isArray(v))o[k]=v.map((u,i)=>convert(Array.isArray(r)?r[i]:null,u));else o[k]=convert(r,v);
 }
 if(Array.isArray(raw?.row_times))o.row_times=raw.row_times.slice(0,20).map(v=>cap(num(v),0,1));
 if(id.startsWith('HC_')&&Array.isArray(raw?.words)){
  o.words=raw.words.slice(0,600).map(w=>({text:txt(w?.text),start:Math.max(0,num(w?.start)),end:Math.max(0,num(w?.end))}))
   .filter(w=>w.text&&w.end>w.start).sort((a,b)=>a.start-b.start);
 }
 return o;
}
function event(raw,duration,W,H){
 const id=String(raw.id),item=items.get(id);
 assert(item,'该配方含未支持的模板 '+id.slice(0,56));
 const start=num(raw.start),end=num(raw.end);
 assert(start>=0&&end>start&&end<=duration+.05,'动效时间与视频不匹配，请导入同一剪辑版本的底片。');
 const wide=W>=H,b=raw.box;
 const coord=(n,size,fallback)=>n==null?fallback:num(n,fallback)/(num(n)>1?size:1);
 const e={uid:/^[\w-]{1,80}$/.test(raw.uid||'')?raw.uid:uid(),id,start,end:Math.min(duration,end),at:cap(num(raw.at,start+.16),start,end-.005),
  x:cap(coord(raw.x,W,Array.isArray(b)?(num(b[0])+num(b[2])/2)/W:.5),0,1),
  y:cap(coord(raw.y,H,Array.isArray(b)?(num(b[1])+num(b[3])/2)/H:wide?.24:.15),0,1),
  scale:cap(num(raw.scale,.9),.1,2),tempo:cap(num(raw.tempo,.68),.06,8),locked:!!raw.locked,manualSfx:!!raw.manualSfx,
  sfx:['swish','pen','tap','off'].includes(raw.sfx)?raw.sfx:'auto',enter:['rise','slide','pop','still'].includes(raw.enter)?raw.enter:'rise',exit:raw.exit==='hold'?'hold':'fade',
  options:normalizeOptions(id,{ink:'#FFF9E9',accent:'#FFDA78',paper:'#212337',...raw.options}),kf:[],parts:{},variants:{},reason:txt(raw.reason)};
 assert(e.end>e.start,'动效入点超过视频时长');
 e.lane=Number.isInteger(raw.lane)&&raw.lane>=0&&raw.lane<4000?raw.lane:0;
 if(typeof raw.sourceId==='string')e.sourceId=txt(raw.sourceId);
 if(Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[2]>0&&b[3]>0)e.box=b.slice();
 e.at=cap(e.at,start,e.end-.001);
 for(const [i,v] of Object.entries(raw.variants||{}))if(items.has(i))e.variants[i]=normalizeOptions(i,v);
 for(const k of ['text','detail','shape']){
  const v=raw.parts?.[k];if(!v)continue;
  const part={dx:cap(num(v.dx),-1,1),dy:cap(num(v.dy),-1,1)};
  if(v.in!=null)part.in=cap(num(v.in),start,e.end);
  if(v.out!=null)part.out=cap(num(v.out),part.in??start,e.end);
  e.parts[k]=part;
 }
 if(Array.isArray(raw.kf))e.kf=raw.kf.slice(0,300).map(k=>({time:cap(num(k.time),start,e.end),x:cap(num(k.x,e.x),0,1),y:cap(num(k.y,e.y),0,1),scale:cap(num(k.scale,e.scale),.1,2),alpha:cap(num(k.alpha,1),0,1)})).sort((a,b)=>a.time-b.time);
 return e;
}
function events(arr,duration,w,h){
 assert(Array.isArray(arr)&&arr.length<=4000,'动效清单格式不正确或超过 4000 段。');
 const result=arr.map(r=>event(r,duration,w,h)).sort((a,b)=>a.start-b.start);
 const ids=new Set(),ends=[];
 for(const e of result){
  if(ids.has(e.uid))e.uid=uid();ids.add(e.uid);
  // Stable first-fit allocation keeps simultaneous slides, highlights and captions independent.
  if(ends[e.lane]>e.start+.000001){
   e.lane=0;
   while(ends[e.lane]>e.start+.000001)e.lane++;
  }
  ends[e.lane]=e.end;
 }
 return result;
}
function protectedRanges(arr,len){
 if(!Array.isArray(arr))return [];
 return arr.slice(0,10000).map(r=>({start:cap(num(r?.start),0,len),end:cap(num(r?.end),0,len),label:txt(r?.label)||'听力练习'}))
  .filter(r=>r.end>r.start).sort((a,b)=>a.start-b.start);
}
function cues(arr,len){
 assert(Array.isArray(arr)&&arr.length<=20000,'没有读到有效字幕，或字幕超过 20000 条。');
 const list=arr.map(c=>({start:cap(num(c.start),0,len),end:cap(num(c.end),0,len),text:txt(c.text).trim(),
  words:Array.isArray(c.words)?c.words.slice(0,600).map(w=>({text:txt(w.text),start:cap(num(w.start),0,len),end:cap(num(w.end),0,len),estimated:!!w.estimated})).filter(w=>w.text&&w.end>w.start):[]}))
 .filter(c=>c.text&&c.end>c.start).sort((a,b)=>a.start-b.start);
 for(let i=0;i+1<list.length;i++)list[i].end=Math.min(list[i].end,list[i+1].start);
 return list.filter(c=>c.end-c.start>.015);
}
async function read(file){
 const sig=await file.slice(0,16).text();
 assert(/^MAGIC4\n[0-9a-f]{8}\n$/.test(sig),'这不是 V4 工作台项目，请选择 .magic 文件。');
 const n=parseInt(sig.slice(7,15),16);
 assert(n>1&&n<32*1024*1024&&n+16<=file.size,'项目清单损坏或过大。');
 const json=JSON.parse(await file.slice(16,16+n).text());
 assert(json.version===4&&file.size===16+n+json.bytes,'项目文件不完整，请重新保存。');
 const name=txt(json.videoName||'video.mp4').split(/[\\/]/).pop();
 return {json,media:json.bytes?new File([file.slice(16+n)],name,{type:/^video\/[\w.+-]+$/.test(json.videoType)?json.videoType:'video/mp4'}):null};
}
function pack(json,media){
 const meta=new TextEncoder().encode(JSON.stringify({...json,version:4,videoName:media?.name,videoType:media?.type,bytes:media?.size||0}));
 assert(meta.length<32*1024*1024,'项目清单过大，请拆分项目。');
 return new Blob(['MAGIC4\n'+meta.length.toString(16).padStart(8,'0')+'\n',meta,...(media?[media]:[])],{type:'application/octet-stream'});
}
function srt(list){
 function time(n){const i=Math.round(n*1000);return [Math.floor(i/3600000),Math.floor(i/60000)%60,Math.floor(i/1000)%60].map(t=>String(t).padStart(2,'0')).join(':')+','+String(i%1000).padStart(3,'0')}
 return new Blob(['\uFEFF',list.map((c,i)=>[i+1,time(c.start)+' --> '+time(c.end),c.text].join('\n')).join('\n\n')+'\n'],{type:'text/plain;charset=utf-8'});
}
window.MagicProject={read,pack,event,events,cues,srt,uid,normalizeOptions,protectedRanges};
})();
