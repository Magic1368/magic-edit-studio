/* The editable timeline owns the media. Reuse the actual V3.6 graphic frames and
   text keys until that instance is edited. No filesystem paths are in a project. */
(()=>{
'use strict';
const P=window.MagicProject,read=P.read,pack=P.pack,bundles=new WeakMap();
const need=(v)=>{if(!v)throw Error('精剪图层索引与视频不匹配，请重新生成 .magic 项目。')};
let current=null,frame=0;
P.read=async file=>{
 const loaded=await read(file),{json,media}=loaded,n=json.native36;
 if(!n)return loaded;
 need(media&&Number.isSafeInteger(n.videoBytes)&&n.videoBytes>0&&n.videoBytes+8<=media.size);
 const tail=media.slice(n.videoBytes),head=new DataView(await tail.slice(0,8).arrayBuffer());
 need(head.getUint32(0)===tail.size&&head.getUint32(4)===0x66726565);
 need(Array.isArray(n.images)&&n.images.length<200000&&n.items&&typeof n.items==='object');
 const files=[];let off=8;
 for(const [len,w,h] of n.images){
  need([len,w,h].every(x=>Number.isSafeInteger(x)&&x>0)&&w*h<=36000000&&off+len<=tail.size);
  files.push({blob:tail.slice(off,off+len,'image/png'),w,h});off+=len;
 }
 need(off===tail.size);
 const video=new File([media.slice(0,n.videoBytes)],media.name,{type:media.type});
 const clips=new Map();
 for(const [uid,clip] of Object.entries(n.items)){
  const e=P.event(clip.event,json.duration,json.width,json.height);
  need(uid===e.uid&&Array.isArray(clip.layers));
  const layers=clip.layers.map((l,i)=>{
   need(['image','text'].includes(l.kind)&&l.start>=0&&l.end>l.start&&l.end<json.duration+.06&&Array.isArray(l.frames)&&l.frames.length);
   const frames=l.frames.map(row=>{
    need(row.length===6&&row.every(Number.isFinite));
    const [time,x,y,scale,angle,alpha]=row;
    return {time,x,y,scale,angle,alpha};
   });
   const layer={kind:l.kind,group:l.kind==='image'?'graphics':'text0',start:l.start,end:Math.min(json.duration,l.end),frames};
   if(l.kind==='image'){
    need(Number.isInteger(l.image)&&files[l.image]);
    const {w,h,blob}=files[l.image],fit=Math.min(json.width/w,json.height/h);
    Object.assign(layer,{width:w*fit,height:h*fit,blob,image:l.image});
   }else{
    need(typeof l.text==='string'&&l.text.length<5000&&l.size>0&&l.size<5000&&/^#[0-9a-f]{6}$/i.test(l.color));
    Object.assign(layer,{text:l.text,size:l.size,color:l.color,bold:!!l.bold,italic:!!l.italic,stroke:l.stroke?'#15151a':null});
   }
   return layer;
  });
  clips.set(uid,{original:e,options:JSON.stringify(e.options),layers});
 }
 bundles.set(video,{tail,n,files,clips,w:json.width,h:json.height});
 return {json,media:video};
};
P.pack=(json,media)=>{
 const b=bundles.get(media);
 if(!b)return pack(json,media);
 const joined=new File([media,b.tail],media.name,{type:media.type});
 return pack({...json,native36:b.n},joined);
};
function bind(file,repaint){
 if(current)for(const item of current.cache.values())item.image?.close();
 if(frame)cancelAnimationFrame(frame);frame=0;
 const b=bundles.get(file);
 current=b?{...b,cache:new Map(),repaint}:null;
}
function match(e){
 const k=current?.clips.get(e.uid);
 if(!k||!e.box||e.id!==k.original.id||e.kf.length||Object.keys(e.parts||{}).length)return;
 for(const key of ['start','end','at','enter','exit','tempo'])if(e[key]!==k.original[key])return;
 if(JSON.stringify(e.options)!==k.options)return;
 return k;
}
function fetchImage(i){
 const c=current;let cached=c.cache.get(i);
 if(cached){c.cache.delete(i);c.cache.set(i,cached);return cached}
 const f=c.files[i],entry={};
 entry.ready=createImageBitmap(f.blob).then(image=>{
  if(current!==c||!c.cache.has(i)){image.close();return}
  entry.image=image;
  if(entry.requested&&!frame)frame=requestAnimationFrame(()=>{frame=0;if(current===c)c.repaint()});
 }).catch(()=>{entry.failed=true});
 c.cache.set(i,entry);
 let pixels=0;
 for(const [id,item] of [...c.cache].reverse()){
  const src=c.files[id];pixels+=src.w*src.h;
  if(pixels>30000000&&id!==i&&item.image&&!item.visible){item.image.close();c.cache.delete(id)}
 }
 return entry;
}
function needed(k,t,forward){
 const list=[];
 for(const l of k.layers)if(l.kind==='image'&&l.end>t&&l.start<=t+forward){
  const slot=fetchImage(l.image);
  if(l.start<=t){slot.visible=slot.requested=true;list.push(slot)}
 }
 return list;
}
async function prepare(e,t){
 const k=match(e);if(!k)return;
 const now=needed(k,t,0);await Promise.all(now.map(s=>s.ready));
 need(now.every(s=>s.image));
}
function state(frames,t){
 let a=frames[0];
 for(let i=1;i<frames.length;i++){
  const b=frames[i];
  if(b.time>t){
   const f=Math.max(0,(t-a.time)/(b.time-a.time||1)),v={};
   for(const key of ['x','y','scale','angle','alpha'])v[key]=a[key]+(b[key]-a[key])*f;
   return v;
  }
  a=b;
 }
 return a;
}
function transform(e,orig){
 return [(e.x-orig.x*e.scale)*current.w,(e.y-orig.y*e.scale)*current.h,e.scale];
}
function draw(ctx,e,t,W,H){
 const k=match(e);if(!k||W!==current.w||H!==current.h)return false;
 for(const s of current.cache.values())s.visible=false;
 const visible=needed(k,t,.24);
 if(visible.some(s=>s.failed))return false;
 if(visible.some(s=>!s.image))return true;
 const [dx,dy,scale]=transform(e,k.original);
 ctx.save();ctx.translate(dx,dy);ctx.scale(scale,scale);
 try{
  for(const layer of k.layers){
   if(t<layer.start||t>=layer.end)continue;
   const p=state(layer.frames,t);
   ctx.save();
   try{
    ctx.translate(p.x,p.y);ctx.rotate(p.angle*Math.PI/180);ctx.scale(p.scale,p.scale);ctx.globalAlpha=Math.min(1,Math.max(0,p.alpha));
    if(layer.kind==='image'){
     const {width:w,height:h}=layer;
     ctx.drawImage(current.cache.get(layer.image).image,-w/2,-h/2,w,h);
    }else{
     ctx.font=(layer.italic?'italic ':'')+(layer.bold?'bold ':'')+layer.size+'px "Microsoft YaHei","Segoe UI",sans-serif';
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=layer.color;
     const lines=layer.text.split('\n');
     lines.forEach((s,i)=>{
      const y=(i-(lines.length-1)/2)*layer.size*1.16;
      if(layer.stroke){ctx.strokeStyle=layer.stroke;ctx.lineWidth=layer.size*.08;ctx.strokeText(s,0,y)}
      ctx.fillText(s,0,y);
     });
    }
   }finally{ctx.restore()}
  }
 }finally{ctx.restore()}
 return true;
}
function collect(e){
 const k=match(e);if(!k)return;
 const [dx,dy,scale]=transform(e,k.original);
 const layers=k.layers.map(l=>({...l,start:l.start-e.start,end:l.end-e.start,frames:l.frames.map(p=>({
  ...p,time:p.time-e.start,x:p.x*scale+dx,y:p.y*scale+dy,scale:p.scale*scale
 }))}));
 const textCount=layers.filter(l=>l.kind==='text').length;
 return {layers,textCount,graphicFrames:layers.length-textCount,sampling:1};
}
window.MagicNative={bind,prepare,draw,collect};
})();
