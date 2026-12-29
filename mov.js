/* QuickTime movie with independent 32-bit PNG video samples.
   No real-time capture, network service or intermediate frame downloads. */
(() => {
  'use strict';
  const bytes=(...data)=>Uint8Array.of(...data);
  const word=n=>bytes(n>>>8,n);
  const uint=n=>bytes(n>>>24,n>>>16,n>>>8,n);
  const zeros=n=>new Uint8Array(n);
  const ascii=s=>new TextEncoder().encode(s);
  const cat=(...parts)=>{
    const b=zeros(parts.reduce((a,p)=>a+p.byteLength,0));
    let offset=0;
    for (const p of parts){b.set(p,offset);offset+=p.byteLength}
    return b;
  };
  const box=(name,...parts)=>cat(uint(parts.reduce((a,p)=>a+p.byteLength,8)),ascii(name),...parts);
  const full=(name,flags,...parts)=>box(name,uint(flags),...parts);
  const unit=cat(uint(0x10000),zeros(12),uint(0x10000),zeros(12),uint(0x40000000));
  const handler=(kind,type,name)=>full('hdlr',0,ascii(kind),ascii(type),zeros(12),bytes(name.length),ascii(name));
  function movie(w,h,frames,mediaSize){
    // Keep the index small, and leave each large sample as a separate Blob part.
    const ftyp=box('ftyp',ascii('qt  '),uint(0x200),ascii('qt  '));
    const n=frames.length,scale=uint(30000),duration=uint(n*1000);
    const mvhd=full('mvhd',0,zeros(8),scale,duration,uint(65536),word(256),zeros(10),unit,zeros(24),uint(2));
    const tkhd=full('tkhd',3,zeros(8),uint(1),uint(0),duration,zeros(16),unit,uint(w*65536),uint(h*65536));
    const mdhd=full('mdhd',0,zeros(8),scale,duration,word(0x7fff),word(0));
    const vmhd=full('vmhd',1,zeros(8));
    const dinf=box('dinf',full('dref',0,uint(1),full('url ',1)));
    const desc='PNG';
    const sample=box('png ',zeros(6),word(1),zeros(4),ascii('appl'),uint(512),uint(512),
      word(w),word(h),uint(72<<16),uint(72<<16),uint(0),word(1),
      bytes(desc.length),ascii(desc),zeros(31-desc.length),word(32),word(65535),
      box('fiel',bytes(1,0)),box('pasp',uint(1),uint(1)));
    const stsd=full('stsd',0,uint(1),sample);
    const stts=full('stts',0,uint(1),uint(n),uint(1000));
    const stsc=full('stsc',0,uint(1),uint(1),uint(n),uint(1));
    const stsz=full('stsz',0,uint(0),uint(n),...frames.map(f=>uint(f.size)));
    function moov(offset){
      const stco=full('stco',0,uint(1),uint(offset));
      const stbl=box('stbl',stsd,stts,stsc,stsz,stco);
      const minf=box('minf',vmhd,handler('dhlr','url ','DataHandler'),dinf,stbl);
      const mdia=box('mdia',mdhd,handler('mhlr','vide','VideoHandler'),minf);
      return box('moov',mvhd,box('trak',tkhd,mdia));
    }
    const wide=box('wide');
    const offset=ftyp.length+moov(0).length+wide.length+8;
    return new Blob([ftyp,moov(offset),wide,uint(mediaSize+8),ascii('mdat'),...frames],{type:'video/quicktime'});
  }
  const png=canvas=>new Promise((resolve,reject)=>{
    canvas.toBlob(b=>b&&b.size&&b.type==='image/png'?resolve(b):reject(Error('浏览器未生成透明图像帧，请在桌面浏览器重试。')),'image/png');
  });
  window.renderStudioMOV=async function({item,o,width,height,seconds,paint},progress=()=>{},signal){
    const frames=[],n=Math.round(seconds*30);
    if(!n||n<1||n>(paint?1800:450)||!width||!height)throw new Error('画幅或时长无效。');
    const stop=()=>{if(signal?.aborted)throw new DOMException('已取消','AbortError')};
    stop();
    const canvas=Object.assign(document.createElement('canvas'),{width,height});
    const ctx=canvas.getContext('2d',{alpha:true,willReadFrequently:true});
    if(!ctx)throw Error('暂时无法分配画布，请关闭其他视频任务后重试。');
    let total=0;
    try{
      for(let i=0;i<n;i++){
        stop();
        // Never copy the matte, the preview checkerboard or a live video frame.
        if(paint)await paint(canvas,i/30);else window.renderOverlay(canvas,item,i/n,o,width,height);
        const sample=await png(canvas);
        stop();
        total+=sample.size;
        if(total>0xfff00000)throw Error('文件超过单条 MOV 的大小限制，请缩短时长。');
        frames.push(sample);
        if(i%2===0||i===n-1)progress((i+1)/n,total);
        if(i%8===7)await new Promise(resolve=>setTimeout(resolve,0));
      }
      stop();
      return movie(width,height,frames,total);
    }finally{
      frames.length=0;
      canvas.width=canvas.height=1;
    }
  };
})();

/* Alpha-safe overlay layouts. Work in artwork coordinates, even for reduced previews. */
window.renderOverlay = function renderOverlay(canvas, item, t, options, width, height) {
  const {id} = item;
  const wide = width > height;
  const wipe = id === 'FX12';
  const ribbon = id === 'Z4' && wide;
  const compare = id === 'Z7' && !wide;
  if (wipe || ribbon || compare) {
    // Preserve the transition and its contrasting labels inside a floating banner or inset.
    const c = canvas.getContext('2d');
    c.save();
    try {
      c.setTransform(1,0,0,1,0,0);
      c.clearRect(0,0,canvas.width,canvas.height);
      c.translate(canvas.width/2,canvas.height/2);
      const s = wipe ? .89 : ribbon ? .82 : .91;
      c.scale(s*canvas.width/width,s*canvas.height/height);
      c.translate(-width/2,-height/2);
      const boxHeight = wipe ? Math.min(height*.63,width*.32) : height;
      c.beginPath();
      c.roundRect(0,(height-boxHeight)/2,width,boxHeight,
                  wipe ? boxHeight*.12 : Math.min(width,height)*.023);
      c.clip();
      StudioFrames.draw(c,item,t,options,width,height);
    } finally { c.restore() }
    return;
  }
  StudioFrames.render(canvas,item,t,options,width,height,true);
  if (id !== 'L3' && id !== 'X012') return;
  // Fade edge-to-edge glows into the speaker footage, leaving the central words untouched.
  const c=canvas.getContext('2d'), w=canvas.width,h=canvas.height;
  c.save();
  try {
    c.setTransform(1,0,0,1,0,0);
    c.globalCompositeOperation='destination-in';
    for (const horizontal of [true,false]) {
      const mask=c.createLinearGradient(0,0,horizontal?w:0,horizontal?0:h);
      const outer = horizontal ? .018 : .056;
      const inner = horizontal ? .097 : .23;
      mask.addColorStop(outer,'rgba(0,0,0,0)');
      mask.addColorStop(inner,'#000');
      mask.addColorStop(1-inner,'#000');
      mask.addColorStop(1-outer,'rgba(0,0,0,0)');
      c.fillStyle=mask;
      c.fillRect(0,0,w,h);
    }
  } finally { c.restore() }
};
