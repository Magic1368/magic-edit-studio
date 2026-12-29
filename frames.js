/* Canvas scene → timed native lettering and independent transparent PNG art. */
(() => {
'use strict';
const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const swatch=make(1,1).getContext('2d',{willReadFrequently:true});
const encode=(c,format='image/png')=>new Promise((ok,fail)=>c.toBlob(b=>b?ok(b):fail(Error('此浏览器无法编码画面，请使用新版 Chrome 或 Edge。')),format,.92));
const rgba=new Map();
function color(style,accent){
  if(typeof style!=='string')return [accent,1];
  if(/^#[0-9a-f]{6}$/i.test(style))return [style,1];
  if(rgba.has(style))return rgba.get(style);
  swatch.clearRect(0,0,1,1);swatch.fillStyle=style;swatch.fillRect(0,0,1,1);
  const [r,g,b,a]=swatch.getImageData(0,0,1,1).data;
  const result=['#'+[r,g,b].map(n=>n.toString(16).padStart(2,'0')).join(''),a/255];
  rgba.set(style,result);return result;
}
function draw(c,item,t,o,w,h){
  c.save();
  try{(item.group==='QF'||item.group==='ML'?window.motion118:window.motion148)(c,item,t,o,w,h)}
  finally{c.restore()}
}
function render(canvas,item,t,o,w,h,transparent=false){
  const c=canvas.getContext('2d');
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
  c.save();c.scale(canvas.width/w,canvas.height/h);
  if(!transparent){c.fillStyle=o.paper;c.fillRect(0,0,w,h)}
  try{draw(c,item,t,o,w,h)}finally{c.restore()}
}
function record(c,W,H,accent){
  const letters=[],clips=[],saved=[];
  let path=new Path2D();
  for(const op of ['save','restore','beginPath','moveTo','lineTo','closePath','arcTo','arc','roundRect','rect','ellipse','quadraticCurveTo','bezierCurveTo','clip']){
    if(!c[op])continue;
    const call=c[op].bind(c);
    c[op]=function(...a){
      if(op==='save')saved.push(clips.length);
      else if(op==='restore'){if(saved.length)clips.length=saved.pop()}
      else if(op==='beginPath')path=new Path2D();
      else if(op==='clip'){
        const p=new Path2D();p.addPath(a[0] instanceof Path2D?a[0]:path,c.getTransform());clips.push(p);
      }else if(path[op])path[op](...a);
      return call(...a)
    }
  }
  function capture(str,x,y,limit,stroke){
    str=String(str);if(!str.trim()||c.globalAlpha<.012)return;
    const m=c.getTransform(),tm=c.measureText(str),sz=parseFloat(c.font.match(/[\d.]+px/)?.[0]||'14');
    const sx=Math.hypot(m.a,m.b),sy=Math.hypot(m.c,m.d),squeeze=Math.min(1,(limit||Infinity)/Math.max(.01,tm.width));
    const w=tm.width*sx*squeeze,h=sz*sy;
    if(!Number.isFinite(w+h+x+y)||w<.7||h<1||h>H*1.9)return;
    x+=(tm.actualBoundingBoxRight-tm.actualBoundingBoxLeft)*.5*squeeze;
    y+=(tm.actualBoundingBoxDescent-tm.actualBoundingBoxAscent)*.5;
    const cx=m.a*x+m.c*y+m.e,cy=m.b*x+m.d*y+m.f;
    if(cx+w/2<0||cx-w/2>W||cy+h/2<0||cy-h/2>H)return;
    if(clips.some(p=>!swatch.isPointInPath(p,cx,cy)))return;
    const [col,opacity]=color(stroke?c.strokeStyle:c.fillStyle,accent),alpha=opacity*c.globalAlpha;
    if(alpha<.01)return;
    const rec={text:str,x:cx,y:cy,width:w,size:h,color:col,alpha,bold:/\b(bold|[6-9]\d\d)\b/.test(c.font),italic:/italic/.test(c.font),angle:Math.atan2(m.b,m.a)*180/Math.PI};
    const dup=letters.findIndex(z=>z.text===str&&Math.abs(z.x-cx)<1.25&&Math.abs(z.y-cy)<1.25);
    if(dup<0){if(stroke)rec.stroke=col;letters.push(rec)}
    else if(stroke)letters[dup].stroke=col;
    else if(alpha>=.5||alpha>=letters[dup].alpha)letters[dup]={...rec,stroke:letters[dup].stroke};
  }
  c.fillText=(s,x,y,max)=>capture(s,x,y,max,false);
  c.strokeText=(s,x,y,max)=>capture(s,x,y,max,true);
  return letters;
}
function follow(letters,tracks,all,time,end){
  const next=[];
  for(const r of letters){
    let best=-1,dist=Infinity;
    for(let k=0;k<tracks.length;k++){
      const p=tracks[k]; if(!p||p.text!==r.text||p.color!==r.color||p.bold!==r.bold)continue;
      const f=p.frames.at(-1),d=Math.hypot(f.x-r.x,f.y-r.y);
      if(d<dist){best=k;dist=d}
    }
    let layer=tracks[best];
    if(!layer){
      layer={kind:'text',text:r.text,width:r.width,height:r.size*1.23,size:r.size,color:r.color,bold:r.bold,italic:r.italic,stroke:r.stroke,start:time,end,frames:[]};all.push(layer);
    }else tracks[best]=null;
    if(r.size>layer.size){layer.size=r.size;layer.height=r.size*1.23;layer.width=r.width}
    layer.end=end;
    layer.frames.push({time,x:r.x,y:r.y,scale:r.size,angle:r.angle,alpha:r.alpha});next.push(layer);
  }
  return next;
}
const isSame=(a,b)=>Math.abs(a.x-b.x)<.06&&Math.abs(a.y-b.y)<.06&&Math.abs(a.scale-b.scale)<.0004&&Math.abs(a.alpha-b.alpha)<.001&&Math.abs(a.angle-b.angle)<.01;
function simplify(text){
  const groups=[];
  for(const l of text){
    l.frames.forEach(f=>f.scale=f.scale/l.size);
    l.frames=l.frames.filter((f,i,a)=>i===0||i===a.length-1||!isSame(a[i-1],f)||!isSame(f,a[i+1]));
    if(l.frames.length===2&&isSame(...l.frames))l.frames.pop();
    let i=groups.findIndex(n=>n<=l.start+1e-7);if(i<0)i=groups.length;
    groups[i]=l.end;l.group='text'+i;
  }
  return groups.length;
}
function bounds(c,w,h){
  const data=c.getImageData(0,0,w,h).data;
  let left=w,right=-1,top=h,bottom=-1,hash=2166136261;
  const pixels=new Uint32Array(data.buffer);
  for(let y=0,k=0;y<h;y++){
    let last=-1;
    for(let x=0;x<w;x++,k++){
      const v=pixels[k];if(v===0)continue;
      if(x<left)left=x;
      last=x;hash=Math.imul(hash^v^k,16777619);
    }
    if(last>=0){if(y<top)top=y;bottom=y;if(last>right)right=last;hash=Math.imul(hash^last,16777619)}
  }
  if(right<0)return null;
  return {left,top,w:right-left+1,h:bottom-top+1,hash};
}
async function collect({item,o,width:W,height:H,seconds,transparent=false,fps=30,paint,sampleTimes},progress=()=>{},signal){
  const img=make(W,H),c=img.getContext('2d',{willReadFrequently:true});
  const letters=record(c,W,H,o.accent),crop=make(1,1);
  let tracks=[],prev=null,total=0,sampling=1;
  const graphics=[],text=[],base=[],n=sampleTimes?.length||Math.max(1,Math.round(seconds*fps));
  const frameBudget=Math.floor(158*1024*1024/n);
  let cover;
  if(!paint){
    const coverCanvas=make(Math.round(W*.4),Math.round(H*.4));
    render(coverCanvas,item,.78,o,W,H,false);
    cover=await encode(coverCanvas,'image/jpeg');
  }
  if(!transparent){
    const tile=make(W/3,H/3),tc=tile.getContext('2d');tc.fillStyle=o.paper;tc.fillRect(0,0,tile.width,tile.height);
    base.push({kind:'image',group:'paper',blob:await encode(tile),width:W,height:H,start:0,end:seconds,frames:[{time:0,x:W/2,y:H/2,scale:1,angle:0,alpha:1}]});
  }
  for(let j=0;j<n;j++){
    if(signal?.aborted)throw new DOMException('已取消','AbortError');
    const time=sampleTimes?.[j]??j*seconds/n,end=sampleTimes?.[j+1]??(j+1)*seconds/n;
    letters.length=0;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
    if(paint)paint(img,time);
    else draw(c,item,j/n,o,W,H);
    tracks=follow(letters,tracks,text,time,end);
    const b=bounds(c,W,H);
    if(b){
      const key=[b.left,b.top,b.w,b.h,b.hash].join(',');
      if(prev===key)graphics.at(-1).end=end;
      else{
        let blob;
        for(;;){
          crop.width=Math.max(1,Math.round(b.w*sampling));crop.height=Math.max(1,Math.round(b.h*sampling));
          const output=crop.getContext('2d');
          output.imageSmoothingQuality='high';
          output.drawImage(img,b.left,b.top,b.w,b.h,0,0,crop.width,crop.height);
          blob=await encode(crop);
          if(blob.size<=frameBudget||sampling<=.2)break;
          sampling=Math.max(.2,sampling*Math.min(.88,.94*Math.sqrt(frameBudget/blob.size)));
        }
        total+=blob.size;
        if(total>260*1024*1024)throw Error('图像帧超过 260 MB，请缩短时长或选择轻量模式。');
        graphics.push({kind:'image',group:'graphics',blob,width:b.w,height:b.h,start:time,end,
          frames:[{time,x:b.left+b.w/2,y:b.top+b.h/2,scale:1,angle:0,alpha:1}]});
      }
      prev=key;
    }else prev=null;
    if(j%4===0||j===n-1){progress((j+1)/n);await new Promise(resolve=>setTimeout(resolve,0))}
  }
  img.width=img.height=crop.width=crop.height=1;
  const textTracks=simplify(text);
  if(!text.length&&(!paint||!graphics.length))throw Error('本次没有采集到可编辑文字。请检查文案是否为空。');
  return {id:item.id,name:item.name,width:W,height:H,seconds,layers:[...base,...graphics,...text],cover,textTracks,graphicFrames:graphics.length,textCount:text.length,sampling};
}
window.StudioFrames={render,collect,record,draw};
})();
