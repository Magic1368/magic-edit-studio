/* Magic 动效仓库 · 整片打包。按工作台同一时钟采样，所有轨道保存绝对入出点。 */
(() => {
  'use strict';
  const MB = 1024 * 1024;
  const check = (predicate, message) => { if (!predicate) throw Error(message); };
  const stop = signal => { if (signal?.aborted) throw new DOMException('已取消','AbortError'); };
  const wait = () => new Promise(resolve => setTimeout(resolve,0));

  // 用浏览器解码后的原声生成独立 PCM 轨。按块写入，避免持有整段交错采样的副本。
  async function pcm(buffer, seconds, signal) {
    const channels = Math.min(2, buffer.numberOfChannels), rate = buffer.sampleRate;
    const samples = Math.ceil(seconds*rate), step = 2*channels, size = samples*step;
    check(channels && size<=768*MB-44,'独立人声文件太大，请缩短视频。');
    const header = new DataView(new ArrayBuffer(44));
    const str = (at,s) => { for(let i=0;i<s.length;i++) header.setUint8(at+i,s.charCodeAt(i)); };
    str(0,'RIFF'); header.setUint32(4,36+size,true); str(8,'WAVEfmt ');
    header.setUint32(16,16,true); header.setUint16(20,1,true);
    header.setUint16(22,channels,true); header.setUint32(24,rate,true);
    header.setUint32(28,step*rate,true); header.setUint16(32,step,true);
    header.setUint16(34,16,true); str(36,'data'); header.setUint32(40,size,true);
    const parts = [header], length = Math.min(buffer.length, samples);
    const data = Array.from({length:channels},(_,k)=>buffer.getChannelData(k));
    for(let from=0;from<samples;from+=rate*10) {
      stop(signal);
      const until=Math.min(samples,from+rate*10);
      const block=new Int16Array((until-from)*channels);
      for(let i=from,j=0;i<until && i<length;i++) {
        for(let k=0;k<channels;k++) block[j++]=Math.min(32767,Math.max(-32768,Math.round(data[k][i]*32768)));
      }
      parts.push(new Blob([block]));
      if(parts.length%4===0) await wait();
    }
    return new Blob(parts,{type:'audio/wav'});
  }

  async function speech(video, seconds, audioBuffer, signal) {
    if (!audioBuffer) {
      try {
        const decoder = new OfflineAudioContext(2,1,48000);
        audioBuffer = await decoder.decodeAudioData(await video.arrayBuffer());
      } catch {
        // 无音轨或浏览器不支持解码时保留视频的原生音轨。
        return null;
      }
    }
    stop(signal);
    if (!audioBuffer.length || Math.abs(audioBuffer.duration-seconds)>.3) return null;
    return pcm(audioBuffer,seconds,signal);
  }

  function captions(cues, width, height, seconds) {
    const layers=[];
    for (const cue of cues) {
      const text=String(cue.text??'').replace(/\s*\n\s*/g,' ').trim();
      const start=Math.max(0,+cue.start), end=Math.min(seconds,+cue.end);
      if(!text||end<=start)continue;
      check(Number.isFinite(start+end),'字幕时间格式有误。');
      const n=Math.max(Array.from(text).length,1);
      layers.push({kind:'text',role:'caption',group:'caption',text,start,end,x:width/2,y:height*(width>height?.9:.865),
        bold:true,stroke:'#17171d',color:'#ffffff',size:Math.min(width*.059,height*(width>height?.051:.068),width*.83/n)});
    }
    return layers;
  }

  function samples(event, fps) {
    const span=event.end-event.start;
    // 以入出点、强调时刻、元素开关和位置关键帧分段采样，精确保留手调时码。
    const points=[event.at,event.at+event.tempo,...(event.kf||[]).map(k=>k.time)];
    for(const part of Object.values(event.parts||{}))points.push(part.in,part.out);
    const marks=[0], ticks=[];
    for(const t of points.filter(Number.isFinite).sort((a,b)=>a-b)){
      const dt=t-event.start;
      if(dt>marks.at(-1)+.000002 && dt<span-.000002)marks.push(dt);
    }
    marks.push(span);
    for(let i=1;i<marks.length;i++){
      const start=marks[i-1],length=marks[i]-start;
      const count=Math.max(1,Math.round(length*fps));
      for(let j=0;j<count;j++)ticks.push(start+j*length/count);
    }
    return ticks;
  }

  async function build(spec, progress=()=>{}, signal) {
    let {name,width,height,video,seconds,events=[],cues=[],sound,draw,cover,fps=15,audioBuffer,cuts=[]}=spec;
    check(globalThis.crypto?.subtle && crypto.randomUUID,'请使用 HTTPS 网页或桌面 Chrome / Edge 本机打开。');
    check(video instanceof Blob && video.size>0,'请先导入口播视频。');
    check(video.size<=768*MB,'源文件超过 768 MB，请先压缩或拆分视频。');
    check(Number.isFinite(seconds) && seconds>0 && seconds<=3600,'视频时长需在一小时内。');
    check([width,height].every(n=>Number.isInteger(n)&&n>0&&n<=8192),'画幅尺寸无效。');
    check([15,24,25,30,60].includes(+fps),'请选择有效的图形采样帧率。');
    check(!events.length || typeof draw==='function','缺少口播动效绘制函数。');
    const extension=(video.name||'').match(/\.(mp4|mov|m4v|webm|mkv)$/i)?.[1]?.toLowerCase()
      || ({'video/mp4':'mp4','video/quicktime':'mov','video/webm':'webm','video/x-matroska':'mkv'})[video.type];
    check(extension,'请使用 MP4、MOV、M4V、WebM 或 MKV 格式的本机视频。');
    const items=[...events].sort((a,b)=>a.start-b.start);
    let work=0;
    for(const e of items) {
      check(Number.isFinite(e.start)&&Number.isFinite(e.end)&&e.start>=0&&e.start<e.end&&e.end<=seconds+.00001,
        '动效时间超出影片，请检查 '+e.id+' 的入点和出点。');
      work+=e.end-e.start;
    }
    stop(signal);
    progress(.01,'正在准备人声轨…');
    const audio=await speech(video,seconds,audioBuffer,signal);
    stop(signal);
    const source={video,extension,audio,cuts,width:spec.sourceWidth||width,height:spec.sourceHeight||height,events:[]};
    const graphics=[],texts=[],sounds=[];
    let elapsed=0,totalBytes=0;
    for(const [index,e] of items.entries()) {
      stop(signal);
      const span=e.end-e.start;
      const msg='正在分层 '+(index+1)+' / '+items.length+' · '+e.id;
      let result;
      try {
        result=window.MagicNative?.collect(e)||await StudioFrames.collect({item:{id:e.id,name:e.id},o:e.options||{},width,height,seconds:span,
          transparent:true,fps:+fps,sampleTimes:samples(e,+fps),paint:(canvas,t)=>draw(canvas,e,e.start+t)},
          f=>progress(.055+.825*(elapsed+f*span)/work,msg),signal);
      } catch (err) {
        stop(signal);
        throw Error('第 '+(index+1)+' 个动效 '+e.id+' 分层失败。'+err.message);
      }
      elapsed+=span;
      for(const layer of result.layers){
        layer.start+=e.start;
        layer.end+=e.start;
        for(const frame of layer.frames) frame.time+=e.start;
        if(layer.kind==='image') { totalBytes+=layer.blob.size; graphics.push(layer); }
        else texts.push(layer);
      }
      check(totalBytes<1024*MB && graphics.length<60000,'图形数据过多，请降低采样帧率或缩短动效。');
      source.events.push({id:e.id,uid:e.uid,lane:e.lane,start:e.start,end:e.end,at:e.at,text_segments:result.textCount,
        graphic_frames:result.graphicFrames,sampling:result.sampling});
      const s=e.sfx!=='off' && sound?.(e);
      if(s) {
        check(s.blob instanceof Blob && s.blob.size>44 && Number.isFinite(s.start) && s.start>=0 &&
          Number.isFinite(s.duration) && s.duration>0,'提示音参数无效，请检查 '+e.id+'。');
        if(s.start<seconds) sounds.push({kind:'audio',group:'sfx',start:s.start,end:Math.min(seconds,s.start+s.duration),
          duration:s.duration,blob:s.blob});
      }
    }
    stop(signal);
    const subs=captions(cues,width,height,seconds);
    source.captions=subs.length;
    progress(.89,'正在创建视频、字幕和提示音轨道…');
    const blob=await JYExport.build({id:'口播精剪',name,width,height,seconds,source,cover,
      layers:[...graphics,...texts,...subs,...sounds],signal,
      progress:f=>progress(.9+f*.099,'正在校验并打包…')});
    stop(signal);
    progress(1,'工程已生成');
    return blob;
  }
  window.MagicExport=Object.freeze({build});
})();
