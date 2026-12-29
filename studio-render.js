/* V4. The same clock, placement and artwork are used for preview, MOV and native tracks. */
(()=>{
'use strict';
const items=new Map(MOTIONS.map(v=>[v.id,v])), clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const ease=t=>1-(1-clamp(t))**3, make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const inkFont='"Microsoft YaHei","PingFang SC",Arial,sans-serif';
const keyText=e=>e.options.highlight||e.options.result||e.options.title||e.options.text||'';
function position(e,t){
 const init={x:e.x,y:e.y,scale:e.scale,alpha:1,time:e.start};
 const frames=e.kf||[]; let left=init;
 for(const right of frames){
  if(t<right.time){
   const p=clamp((t-left.time)/(right.time-left.time||1));
   return Object.fromEntries(['x','y','scale','alpha'].map(k=>[k,left[k]+(right[k]-left[k])*p]));
  }
  left=right;
 }
 return {...left};
}
// Compress or extend the action on either side of the emphasis without moving that anchor.
function phase(e,t){
 const a=clamp(e.at,e.start,e.end),release=Math.min(e.end,a+Math.max(.18,(e.tempo||.75)));
 if(t<a)return .26*clamp((t-e.start)/(a-e.start||.001));
 if(t<release)return .26+.53*clamp((t-a)/(release-a||.001));
 return .79+.17*clamp((t-release)/(e.end-release||.001));
}
const memo=new Map();
function original(c,item,f,o){
 c.save();
 try{
  if(['FX12','Z4','Z7'].includes(item.id)){
   const h=item.id==='FX12'?570:980;
   c.beginPath();c.roundRect(40,(1080-h)/2,1840,h,46);c.clip();
  }
  StudioFrames.draw(c,item,f,o,1920,1080);
 }finally{c.restore()}
}
function bounds(item,o){
 const key=item.id+JSON.stringify(o);
 if(memo.has(key))return memo.get(key);
 const sm=make(240,135),cx=sm.getContext('2d',{willReadFrequently:true});
 let x=240,y=135,r=0,d=0;
 for(const f of [.22,.46,.76,.93]){
  cx.clearRect(0,0,240,135);cx.save();cx.scale(.125,.125);original(cx,item,f,o);cx.restore();
  const a=cx.getImageData(0,0,240,135).data;
  for(let i=3;i<a.length;i+=4)if(a[i]>23){
   const p=i>>2,u=p%240,v=(p/240)|0;
   x=Math.min(u,x);y=Math.min(y,v);r=Math.max(r,u+1);d=Math.max(d,v+1);
  }
 }
 const b=r>x&&d>y?[(x+r)*4,(y+d)*4,(r-x)*8+18,(d-y)*8+18]:[960,540,1920,1080];
 if(memo.size>95)memo.clear();memo.set(key,b);return b;
}
function draw(canvas,e,t){
 const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
 if(!e||t<e.start||t>=e.end)return;
 if(window.MagicNative?.draw(c,e,t,W,H))return;
 const item=items.get(e.id),o=e.options,p=position(e,t),wide=W>=H;
 if(!item)throw Error('找不到这个模板');
 const custom=['T03','NT_CHAPTER-TITLE','B10','T06','T09','T13'].includes(e.id);
 const size=e.box&&custom?1080*Math.min(e.box[2]/1000,e.box[3]/(e.id==='T13'?300:238)):Math.min(W,H*1.04),unit=size/1080*p.scale,elapsed=t-e.start;
 const span=e.end-e.start,fade=Math.min(.15,span*.14),intro=Math.min(.24,span*.2);
 const introP=ease(elapsed/intro),out=e.exit==='hold'?1:clamp((e.end-t)/fade);
 const act=ease((t-e.at)/Math.min(e.tempo||.75,Math.max(.08,e.end-e.at)));
 const a=o.accent||'#FFDA78',fg=o.ink||'#FFF9E9',paper=o.paper||'#142239',phaseT=phase(e,t);
 const mode=e.enter||'rise',pop=mode==='pop'?.75+.25*introP:1;
 const initial=mode==='still'?1:Math.max(.04,introP);
 const part=k=>e.parts?.[k]||{};
 function apply(k){
  const v=part(k);
  if((v.in!=null&&t<v.in)||(v.out!=null&&t>=v.out))return false;
  c.translate((v.dx||0)/unit*W,(v.dy||0)/unit*H);
  return true;
 }
 function group(k,fn){c.save();try{if(apply(k))fn()}finally{c.restore()}}
 const text=(str,x,y,sz,color=fg,mw=956,align='center',face=inkFont,style='bold')=>{
  if(str==null||str==='')return;
  const s=String(str).replace(/\s*\n\s*/g,' ');
  c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;
  c.font=style+' '+sz+'px '+face;
  const px=sz*Math.min(1,mw/Math.max(1,c.measureText(s).width));
  c.font=style+' '+px+'px '+face;
  c.shadowColor='rgba(0,0,0,.38)';c.shadowBlur=5*unit;c.shadowOffsetY=2*unit;
  c.fillText(s,x,y,mw);c.shadowBlur=c.shadowOffsetY=0;c.shadowColor='transparent';
 };
 const line=(x,y,len,h,color=a)=>{if(len<=0)return;c.fillStyle=color;c.beginPath();c.roundRect(x,y,len,h,Math.min(h/2,len/2));c.fill()};
 const top=(s,y)=>{if(!s)return;
  group('detail',()=>text(s,0,y,46,fg,530));
  group('shape',()=>{for(const sign of [-1,1])line(sign*351-59,y,118,2.6)});
 };
 c.save();
 try{
  c.translate(W*p.x,H*p.y);
  c.scale(unit*pop,unit*pop);
  c.translate(mode==='slide'?-58*(1-introP):0,mode==='rise'?38*(1-introP):0);
  c.globalAlpha=clamp(p.alpha*initial*out);
  if(e.id==='T03'||e.id==='NT_CHAPTER-TITLE'){
   const n=e.id==='T03'?o.result:String(o.value??'').padStart(2,'0');
   const sub=e.id==='T03'?o.subtitle:o.text;
   group('detail',()=>{text(n,-378-46*(1-introP),-9,146,a,207,'center','Georgia,serif','italic bold');text(sub,-205,63,45,a,697,'left')});
   group('shape',()=>{line(-253,-82,4,166*introP)});
   group('text',()=>text(o.title,-205,-47+28*(1-introP),92,fg,695,'left'));
  }else if(e.id==='B10'){
   top(o.title,-77);
   const str=String(o.text||o.title||'').replace(/\n/g,' '),k=o.highlight||str;
   const y=o.title?28:0;
   c.font='bold 94px '+inkFont;
   const f=94*Math.min(1,940/Math.max(1,c.measureText(str).width));c.font='bold '+f+'px '+inkFont;
   const suffix=e.sourceId==='QF01'||/词尾|复数|后缀/.test(o.title||'');
   const width=c.measureText(str).width,i=suffix&&str.endsWith(k)?str.lastIndexOf(k):str.indexOf(k);
   const begin=i<0?-width/2:c.measureText(str.slice(0,i)).width-width/2;
   const len=(i<0?width:c.measureText(k).width)*ease((t-e.at)/Math.min(.33,e.tempo||.75));
   group('text',()=>text(str,0,y,f,fg,942));
   group('shape',()=>{if(len<1)return;c.strokeStyle=a;c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(begin,y+f*.67);c.quadraticCurveTo(begin+.51*len,y+f*.51,begin+len,y+f*.61);c.stroke()});
  }else if(e.id==='T06'||e.id==='T09'){
   const sweep=e.id==='T09',s=sweep?o.result:o.title,h=sweep?o.title:o.subtitle,y=h?35:0;
   top(h,-80);
   const content=String(s||'').replace(/\n/g,' '),chars=Array.from(content);
   const size=sweep?103:95;
   c.font='bold '+size+'px '+inkFont;
   const px=size*Math.min(1,920/Math.max(1,c.measureText(content).width));
   c.font='bold '+px+'px '+inkFont;const len=c.measureText(content).width;
   group('text',()=>{
    if(act>=.996||act===0){text(content,0,y,px,act===0?(sweep?fg:a):(sweep?a:fg),925);return}
    let x=-len/2;
    for(let i=0;i<chars.length;i++){
     c.font='bold '+px+'px '+inkFont;const w=c.measureText(chars[i]).width,light=act*chars.length-i;
     text(chars[i],x+w/2,y-(light>0&&light<1?6:0),px,light>0?(sweep?a:fg):(sweep?fg:a),w+1);x+=w;
    }
   });
   if(sweep)group('shape',()=>line(-len*.49,y+px*.66,len*.98*act,5));
  }else if(e.id==='T13'){
   const f=clamp(act*1.08);
   group('shape',()=>line(-470, -100,940*f,148,a));
   group('text',()=>text(o.title,0,-26,94,f>.53?paper:fg,865));
   group('detail',()=>text(o.subtitle,0,100,54,fg,850));
  }else{
   const [mx,my,w,h]=bounds(item,o);
   // On a near-edge replacement, keep the same centre and fit the new artwork in the free space.
   const fitW=Math.max(210,2*(Math.min(e.x,1-e.x)-.014)*W/(size/1080));
   const fitH=Math.max(170,2*(Math.min(e.y,1-e.y)-.012)*H/(size/1080));
   const s=e.box?Math.min(e.box[2]/w,e.box[3]/h)*1080/size:Math.min(933/w,(wide?680:565)/h,fitW/w,fitH/h);
   c.scale(s,s);c.translate(-mx,-my);
   const saved={};
   // Route text and artwork through the same Canvas methods used for native text capture.
   try{
    for(const k of ['fillText','strokeText','stroke','fill','drawImage','fillRect','strokeRect']){
     const src=saved[k]=c[k];
     c[k]=function(...args){
      const role=k.endsWith('Text')?([o.subtitle,o.author,o.label].includes(args[0])?'detail':'text'):'shape';
      const b=part(role);
      if((b.in!=null&&t<b.in)||(b.out!=null&&t>=b.out))return;
      if(!b.dx&&!b.dy)return src.apply(this,args);
      this.save();try{const m=this.getTransform();m.e+=(b.dx||0)*W;m.f+=(b.dy||0)*H;this.setTransform(m);return src.apply(this,args)}finally{this.restore()}
     };
    }
    original(c,item,phaseT,o);
   }finally{Object.assign(c,saved)}
  }
 }finally{c.restore()}
}
function captions(canvas,cue){
 if(!cue)return;
 const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 const line=cue.text.replace(/\s*\n\s*/g,' ');
 const px=Math.min(W*.059,H*(W>H?.051:.068),W*.83/Math.max(1,Array.from(line).length));
 c.font='bold '+px+'px '+inkFont;c.strokeStyle='#141318';c.fillStyle='white';c.lineWidth=Math.max(1,px*.083);
 c.shadowColor='#0a0806a0';c.shadowBlur=px*.13;c.shadowOffsetY=px*.055;
 c.strokeText(line,W/2,H*(W>H?.9:.865),W*.86);c.shadowBlur=c.shadowOffsetY=0;c.fillText(line,W/2,H*(W>H?.9:.865),W*.86);c.restore();
}
const bank=new Map();
function kind(e){return e.sfx==='auto'||!e.sfx?(/B10|QF0[145]|MARKER|PEN/.test(e.id)?'pen':/T0[39]|CHAPTER|SLIDE|FX/.test(e.id)?'swish':'tap'):e.sfx}
function sound(e){
 const k=kind(e);if(k==='off')return null;
 const start=e.at,rate=48000,count=Math.min(k==='tap'?9360:14880,Math.floor((e.end-start)*rate));
 if(count<500)return null;
 const key=k+count;
 if(!bank.has(key)){
  const pcm=new Float32Array(count),raw=new ArrayBuffer(44+2*count),v=new DataView(raw);
  const str=(i,s)=>[...s].forEach((c,n)=>v.setUint8(i+n,c.charCodeAt(0)));
  str(0,'RIFF');v.setUint32(4,36+count*2,true);str(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
  v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,count*2,true);
  let seed=98,y=0,last=0;const pi=Math.PI;
  for(let i=0;i<count;i++){
   const t=i/rate,p=i/count;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const noise=(seed/2147483648-1);y+=.12*(noise-y);
   const value=k==='tap'?.058*Math.sin(2*pi*(850*t-930*t*t))*Math.exp(-22*t)
    :k==='pen'?.115*(y-last)*(.54+.46*Math.sin(12*pi*p))*Math.sin(pi*p):.093*y*Math.sin(pi*p)**2;
   last=y;pcm[i]=value*Math.min(1,i/135,(count-i)/340);v.setInt16(44+2*i,pcm[i]*32767,true);
  }
  if(bank.size>48)bank.clear();bank.set(key,{blob:new Blob([raw],{type:'audio/wav'}),pcm,duration:count/rate});
 }
 return {...bank.get(key),start};
}
window.MagicArt={draw,position,phase,sound,kind,captions,keyText};
})();
