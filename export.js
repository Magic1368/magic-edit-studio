/* 本地生成明文剪映草稿及 portable-1 迁移包。无网络请求、外部库或本机素材依赖。 */
(() => {
  'use strict';
  const encoder = new TextEncoder();
  const json = value => encoder.encode(JSON.stringify(value));
  const finite = (value, fallback) => Number.isFinite(+value) ? +value : fallback;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const us = t => Math.round(t * 1e6);
  const uuid = () => crypto.randomUUID().toUpperCase();
  const key = () => uuid().replaceAll('-', '').toLowerCase();
  const keyNames = ['draft_content.json', 'draft_meta_info.json', 'edit-check.json'];
  const built = new WeakMap();
  const hex = bytes => Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('');
  const clearPixel = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg=='), c => c.charCodeAt(0));
  const safeName = (value, fallback) => String(value || fallback)
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').trim().slice(0, 52).replace(/[\s.]+$/, '') || fallback;
  function assert(ok, why) { if (!ok) throw new Error(why); }
  function pngSize(bytes) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    assert(bytes.length > 32 && view.getUint32(0) === 0x89504e47 && view.getUint32(4) === 0x0d0a1a0a &&
      view.getUint32(12) === 0x49484452, '图形层需要有效的 PNG 图片。');
    const w = view.getUint32(16), h = view.getUint32(20);
    assert(w && h && Math.max(w, h) <= 16384, '图形层尺寸无效。');
    return [w, h];
  }

  // 打包时只压缩 JSON。PNG 和封面已压缩，直接写入 ZIP 可保持图像字节不变。
  const crcTable = Uint32Array.from({length: 256}, (_, n) => {
    for (let i = 0; i < 8; i++) n = (n >>> 1) ^ ((n & 1) ? 0xedb88320 : 0);
    return n >>> 0;
  });
  function crc(bytes) {
    let n = -1;
    for (let i = 0; i < bytes.length; i++) n = crcTable[(n ^ bytes[i]) & 255] ^ (n >>> 8);
    return (n ^ -1) >>> 0;
  }
  const header = (len, signature) => {
    const v = new DataView(new ArrayBuffer(len));
    v.setUint32(0, signature, true);
    return v;
  };
  async function deflate(bytes) {
    if (bytes.length < 600 || typeof CompressionStream === 'undefined') return bytes;
    try {
      const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      const compressed = new Uint8Array(await new Response(stream).arrayBuffer());
      if (compressed.length < bytes.length) return compressed;
    } catch { /* 老版本浏览器可用 ZIP 存储模式。 */ }
    return bytes;
  }
  async function zip(files, signal, progress) {
    const checksums = Object.create(null);
    const chunks = [], directory = [];
    const date = new Date();
    const d = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
    const t = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
    let offset = 0, directoryLength = 0;
    async function append(name, data, source) {
      const path = encoder.encode(name);
      const payload = name.endsWith('.json') ? await deflate(data) : data;
      const method = data === payload ? 0 : 8;
      const hash = crc(data);
      const local = header(30, 0x04034b50), central = header(46, 0x02014b50);
      for (const [view, begin] of [[local, 4], [central, 6]]) {
        view.setUint16(begin, 20, true);
        view.setUint16(begin + 2, 0x800, true);
        view.setUint16(begin + 4, method, true);
        view.setUint16(begin + 6, t, true);
        view.setUint16(begin + 8, d, true);
        view.setUint32(begin + 10, hash, true);
        view.setUint32(begin + 14, payload.length, true);
        view.setUint32(begin + 18, data.length, true);
        view.setUint16(begin + 22, path.length, true);
      }
      central.setUint16(4, 20, true);
      central.setUint32(42, offset, true);
      chunks.push(local, path, source || payload);
      directory.push(central, path);
      directoryLength += central.byteLength + path.length;
      offset += local.byteLength + path.length + payload.length;
      assert(offset + directoryLength < 0xffffffff, '工程包超过 4 GB，请缩短时长。');
    }
    assert(files.size < 65534, '工程文件数量超出限制，请缩短时长。');
    // 图片和视频保留 Blob 引用。每次只展开一个文件来校验。
    let done = 0;
    for (const [name, file] of files) {
      if (signal?.aborted) throw new DOMException('已取消','AbortError');
      const source = file instanceof Blob ? file : null;
      const data = source ? new Uint8Array(await source.arrayBuffer()) : file;
      checksums[name] = hex(new Uint8Array(await crypto.subtle.digest('SHA-256', data)));
      await append(name, data, source);
      done++;
      if (done%10===0 || done===files.size) progress?.(done/files.size);
    }
    await append('portable.json', json({format: 'english-exam-edit/portable-1', sha256: checksums}));
    const end = header(22, 0x06054b50);
    end.setUint16(8, files.size + 1, true);
    end.setUint16(10, files.size + 1, true);
    end.setUint32(12, directoryLength, true);
    end.setUint32(16, offset, true);
    return new Blob([...chunks, ...directory, end], {type:'application/zip'});
  }

  function shell(name, width, height, duration, cover) {
    const id = uuid(), now = Date.now();
    const platform = {app_id:3704, app_source:'lv', app_version:'5.9.0', os:'windows'};
    const config = {
      adjust_max_index:1, attachment_info:[], combination_max_index:1, export_range:null,
      extract_audio_last_index:1, lyrics_recognition_id:'', lyrics_sync:true, lyrics_taskinfo:[],
      maintrack_adsorb:false, material_save_mode:0, multi_language_current:'none', multi_language_list:[],
      multi_language_main:'none', multi_language_mode:'none', original_sound_last_index:1,
      record_audio_last_index:1, sticker_max_index:1, subtitle_keywords_config:null,
      subtitle_recognition_id:'', subtitle_sync:true, subtitle_taskinfo:[], system_font_list:[],
      video_mute:false, zoom_info_params:null
    };
    const materials = Object.fromEntries(('ai_translates audio_balances audio_effects audio_fades ' +
      'audio_track_indexes audios beats canvases chromas common_mask color_curves digital_humans drafts ' +
      'effects flowers green_screens handwrites hsl images log_color_wheels loudnesses manual_deformations ' +
      'masks material_animations material_colors multi_language_refs placeholders plugin_effects primary_color_wheels ' +
      'realtime_denoises shapes smart_crops smart_relights sound_channel_mappings speeds stickers tail_leaders ' +
      'text_templates texts time_marks transitions video_effects video_trackings videos vocal_beautifys vocal_separations')
      .split(' ').map(type => [type, []]));
    const draft = {
      id, name, duration, canvas_config:{width, height, ratio:'original'}, fps:30, config, materials, tracks:[],
      platform, last_modified_platform:platform, color_space:0, cover:null, create_time:Math.floor(now / 1000),
      update_time:Math.floor(now / 1000), extra_info:null, free_render_index_mode_on:false, group_container:null,
      keyframe_graph_list:[], keyframes:{adjusts:[],audios:[],effects:[],filters:[],handwrites:[],stickers:[],texts:[],videos:[]},
      mutable_config:null, new_version:'110.0.0', relationships:[],render_index_track_mode_on:false,
      retouch_cover:null,source:'default',static_cover_image_path:cover,time_marks:null,version:360000
    };
    const meta = {
      draft_id:id,draft_name:name,draft_cover:cover,draft_root_path:'..',draft_fold_path:'.',
      draft_json_file:'draft_content.json',draft_timeline_materials_size:0,tm_duration:duration,
      tm_draft_create:now * 1000,tm_draft_modified:now * 1000,tm_draft_removed:0,cloud_package_completed_time:'',
      draft_cloud_capcut_purchase_info:'',draft_cloud_last_action_download:false,draft_cloud_materials:[],
      draft_cloud_purchase_info:'',draft_cloud_template_id:'',draft_cloud_tutorial_info:'',draft_cloud_videocut_purchase_info:'',
      draft_deeplink_url:'',draft_enterprise_info:{draft_enterprise_extra:'',draft_enterprise_id:'',draft_enterprise_name:'',enterprise_material:[]},
      draft_is_ai_packaging_used:false,draft_is_ai_shorts:false,draft_is_ai_translate:false,draft_is_article_video_draft:false,
      draft_is_from_deeplink:'false',draft_is_invisible:false,draft_materials:[0,1,2,3,6,7,8].map(type => ({type,value:[]})),
      draft_materials_copied_info:[],draft_new_version:'',draft_removable_storage_device:'',draft_segment_extra_info:[],
      draft_type:'',tm_draft_cloud_completed:'',tm_draft_cloud_modified:0
    };
    return {draft, meta};
  }

  function solid(input) {
    let color = String(input || '#ffffff').replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(color)) color = color.split('').map(c => c+c).join('');
    if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(color)) color = 'ffffff';
    return {render_type:'solid',solid:{alpha:color.length === 8 ? parseInt(color.slice(6),16)/255 : 1,
      color:[0,2,4].map(i => parseInt(color.slice(i,i+2),16)/255)}};
  }
  function textMaterial(layer, width) {
    const text = String(layer.text);
    const style = {
      range:[0, Array.from(text).length], fill:{alpha:1,content:solid(layer.color)},
      size:+clamp(finite(layer.size, 48) * 1920 / width / 11, 0.1, 600).toFixed(6),
      bold:!!layer.bold,italic:!!layer.italic,underline:false,
      strokes:layer.stroke ? [{content:solid(layer.stroke),width:0.048}] : [],
      font:{path:layer.bold ? 'msyhbd.ttc' : 'msyh.ttc',id:''}
    };
    return {
      id:key(),type:'text',content:JSON.stringify({styles:[style],text}),typesetting:0,alignment:1,
      letter_spacing:0,line_spacing:0.02,line_feed:1,line_max_width:1,force_apply_line_max_width:false,
      check_flag:layer.stroke ? 39 : 7,global_alpha:1,recognize_task_id:'',text_to_audio_ids:[]
    };
  }
  function imageMaterial(path, width, height) {
    const id = key();
    return {
      id,material_id:id,local_material_id:'',type:'photo',path,width,height,material_name:path.split('/').pop(),
      audio_fade:null,category_id:'',category_name:'local',check_flag:63487,duration:10800000000,media_path:'',
      crop_ratio:'free',crop_scale:1,crop:{upper_left_x:0,upper_left_y:0,upper_right_x:1,upper_right_y:0,
        lower_left_x:0,lower_left_y:1,lower_right_x:1,lower_right_y:1}
    };
  }
  function audioMaterial(path, duration) {
    const id=key();
    return {id,path,duration,app_id:0,category_id:'',category_name:'local',source_platform:0,check_flag:3,
      copyright_limit_type:'none',effect_id:'',formula_id:'',local_material_id:id,music_id:id,
      name:path.split('/').pop(),type:'extract_music',wave_points:[]};
  }

  // 压缩线性关键帧，保留弯折点及变化前后的停顿。
  function reduceFrames(points, field, tolerance) {
    const last = points.length - 1;
    if (last < 1 || points.every(p => Math.abs(p[field] - points[0][field]) <= tolerance)) return [];
    const keep = new Set([0, last]), stack = [[0,last]];
    while (stack.length) {
      const [a,b] = stack.pop(), start = points[a], end = points[b];
      let distance = tolerance, selected = -1;
      for (let i = a+1; i < b; i++) {
        const f = (points[i].t-start.t)/(end.t-start.t);
        const e = Math.abs(points[i][field] - (start[field]*(1-f) + end[field]*f));
        if (e > distance) { distance = e; selected = i; }
      }
      if (selected > a) {
        keep.add(selected);
        stack.push([a,selected],[selected,b]);
      }
    }
    return points.filter((_,i) => keep.has(i));
  }
  function motion(layer, width, height, start, end, scale) {
    const at = new Map();
    let p = {x:finite(layer.x,width/2),y:finite(layer.y,height/2),angle:0,scale:1,alpha:1};
    const frames = layer.frames?.length ? layer.frames.slice().sort((a,b) => a.time-b.time) : [{}];
    for (const frame of frames) {
      const t = clamp(us(finite(frame.time,start/1e6))-start, 0, end-start);
      for (const field of ['x','y','scale','angle','alpha']) p[field] = finite(frame[field],p[field]);
      at.set(t,{t,x:2*p.x/width-1,y:1-2*p.y/height,scale:clamp(p.scale*scale,0.00001,100),
        angle:p.angle,alpha:clamp(p.alpha,0,1)});
    }
    const sorted = [...at.values()].sort((a,b) => a.t-b.t);
    const first = sorted[0];
    if (first.t > 0) sorted.unshift({...first,t:0});
    const clip = {alpha:first.alpha,flip:{horizontal:false,vertical:false},rotation:first.angle,
      scale:{x:first.scale,y:first.scale},transform:{x:first.x,y:first.y}};
    const common_keyframes = [];
    for (const [field,type,tolerance] of [['x','PositionX',0.25/width],['y','PositionY',0.25/height],
      ['scale','ScaleX',0.0005],['angle','Rotation',0.04],['alpha','Alpha',0.002]]) {
      const samples = reduceFrames(sorted,field,tolerance);
      if (!samples.length) continue;
      common_keyframes.push({id:key(),material_id:'',property_type:'KFType'+type,
        keyframe_list:samples.map(sample => ({id:key(),curveType:'Line',graphID:'',
          time_offset:sample.t,left_control:{x:0,y:0},right_control:{x:0,y:0},values:[+sample[field].toFixed(8)]}))});
    }
    return {clip, common_keyframes};
  }
  function segmentData(draft, layer, material, start, end, level, scale) {
    const isText = layer.kind === 'text', isAudio = layer.kind === 'audio';
    const {width,height} = draft.canvas_config;
    const segment = {
      id:key(),material_id:material.id,target_timerange:{start,duration:end-start},render_index:level,
      enable_adjust:true,enable_color_correct_adjust:false,enable_color_curves:true,enable_color_match_adjust:false,
      enable_color_wheels:true,enable_lut:true,enable_smart_color_adjust:false,last_nonzero_volume:1,reverse:false,
      track_attribute:0,track_render_index:0,visible:true,keyframe_refs:[],speed:1,is_tone_modify:false,
      source_timerange:isText ? null : {start:layer.offset||0,duration:end-start},volume:isText || isAudio ? 1 : 0,extra_material_refs:[],
      uniform_scale:{on:true,value:1},...motion(layer,width,height,start,end,scale)
    };
    if (!isText) {
      const speed = {curve_speed:null,id:key(),mode:0,speed:1,type:'speed'};
      draft.materials.speeds.push(speed);
      segment.extra_material_refs.push(speed.id);
      segment.hdr_settings = isAudio ? null : {intensity:1,mode:1,nits:1000};
      if(isAudio){segment.clip=null;delete segment.uniform_scale}
    }
    draft.materials[isText ? 'texts' : isAudio ? 'audios' : 'videos'].push(material);
    return segment;
  }
  async function blank(width, height) {
    if (typeof OffscreenCanvas !== 'undefined') {
      try {
        const canvas = new OffscreenCanvas(width, height);
        canvas.getContext('2d').clearRect(0, 0, width, height);
        const png = await canvas.convertToBlob({type:'image/png'});
        return new Uint8Array(await png.arrayBuffer());
      } catch { /* 无离屏画布时，单像素透明素材也可覆盖整个时间线。 */ }
    }
    return clearPixel;
  }
  async function build({id, name, width, height, seconds, layers, cover, source, signal, progress}) {
    assert(globalThis.crypto?.subtle && crypto.randomUUID, '请在 HTTPS、本机 localhost 或桌面 Chrome / Edge 打开的本地网页上导出。');
    assert([width,height].every(n => Number.isInteger(n) && n > 0 && n <= 8192), '画幅尺寸无效。');
    assert(Array.isArray(layers) && (source || layers.length) && Number.isFinite(seconds) && seconds > 0 && seconds <= 3600,
      '没有可导出的图层，或时长无效。');
    const duration = us(seconds), files = new Map(), groups = new Map();
    const title = safeName(name, '口播动效') + ' ' + safeName(id, '模板');
    const coverPath = cover?.size && cover.type === 'image/jpeg' ? 'draft_cover.jpg' : '';
    const {draft,meta} = shell(title,width,height,duration,coverPath);
    const counts = {text:0,video:0,caption:0,audio:0};
    const sounds = [];
    function newTrack(kind, base) {
      const type = kind === 'text' || kind === 'caption' ? 'text' : kind === 'audio' ? 'audio' : 'video';
      const label = kind === 'caption' ? '40 字幕 ' : type === 'audio' ? '50 动效提示音 ' : type === 'text' ? '30 动效文字 ' : '05 图件 动效图形 ';
      const track = {id:key(),attribute:0,flag:0,is_default_name:false,type,segments:[],
        name:base || label + (++counts[kind==='caption' ? kind : type])};
      const level = draft.tracks.length;
      draft.tracks.push(track);
      return {track,level};
    }
    let baseCount=1;
    if (source) {
      const {video,extension,audio,cuts} = source;
      assert(video instanceof Blob && video.size && /^(mp4|m4v|mov|webm|mkv)$/.test(extension),'视频文件或扩展名无效。');
      const path='Materials/source.'+extension, wav='Materials/voice.wav';
      files.set(path,video);
      const base=newTrack('image',audio ? '01 原始口播' : '01 视频原声');
      const voice=audio && newTrack('audio','02 人声');
      if (voice) files.set(wav,audio);
      const marks=[0,...new Set((cuts||[]).map(c=>us(c?.start??c)).filter(t=>t>0&&t<duration)),duration].sort((a,b)=>a-b);
      baseCount=marks.length-1;
      for(let i=0;i<baseCount;i++){
        const start=marks[i], end=marks[i+1];
        const m={...imageMaterial(path,source.width||width,source.height||height),type:'video',duration};
        const seg=segmentData(draft,{kind:'image',offset:start},m,start,end,base.level,1);
        if (!voice) seg.volume=1;
        base.track.segments.push(seg);
        if (voice) voice.track.segments.push(segmentData(draft,{kind:'audio',offset:start},audioMaterial(wav,duration),start,end,voice.level,1));
      }
    } else {
      const clear = await blank(width,height);
      const basePath = 'Materials/blank_alpha.png';
      files.set(basePath,clear);
      const base = newTrack('image','01 动画底板');
      base.track.segments.push(segmentData(draft,{kind:'image'},imageMaterial(basePath,...pngSize(clear)),0,duration,0,1));
    }
    for (const [index,layer] of layers.entries()) {
      assert(layer.kind === 'text' || layer.kind === 'image' || (source && layer.kind==='audio'),'不支持的图层类型。');
      if (layer.kind === 'text' && !String(layer.text ?? '').trim()) continue;
      const start = clamp(us(finite(layer.start,0)),0,duration);
      const end = clamp(us(finite(layer.end,seconds)),0,duration);
      if (end <= start) continue;
      const group = layer.group == null ? 'single-'+index : 'group-'+String(layer.group);
      const trackId = layer.kind+'-'+group;
      if (!groups.has(trackId)) groups.set(trackId,[]);
      groups.get(trackId).push({layer,start,end,index});
    }
    assert(source || groups.size, '预览中没有有效文字或图形，请先添加文字。');
    const bitmaps = new WeakMap();
    let imageIndex = 0, soundIndex = 0;
    for (const sources of groups.values()) {
      const lanes = [];
      sources.sort((a,b) => a.start-b.start || a.index-b.index);
      for (const {layer,start,end} of sources) {
        if (signal?.aborted) throw new DOMException('已取消','AbortError');
        let lane = lanes.find(candidate => candidate.end <= start);
        if (!lane) { lane = newTrack(layer.role==='caption' ? 'caption' : layer.kind); lanes.push(lane); }
        lane.end = end;
        let material, scale = 1;
        if (layer.kind === 'text') {
          material = textMaterial(layer,width);
        } else if (layer.kind==='audio') {
          assert(layer.blob instanceof Blob && layer.blob.size>44, '动效提示音文件为空。');
          const path='Materials/sound_'+String(++soundIndex).padStart(5,'0')+'.wav';
          files.set(path,layer.blob);
          material=audioMaterial(path,Math.max(end-start,us(layer.duration)));
          const seg=segmentData(draft,layer,material,start,end,lane.level,1);
          lane.track.segments.push(seg);
          sounds.push({segment_id:seg.id,track:lane.track.name,start:start/1e6,end:end/1e6,file:path});
          continue;
        } else {
          const blob = layer.blob;
          assert(blob && typeof blob.arrayBuffer === 'function' && blob.size > 0, '图形层为空，请重试。');
          let bitmap = bitmaps.get(blob);
          if (!bitmap) {
            const bytes = new Uint8Array(await blob.slice(0,40).arrayBuffer());
            const [w,h] = pngSize(bytes);
            const path = 'Materials/layer_'+String(++imageIndex).padStart(5,'0')+'.png';
            bitmap = {path,w,h};
            bitmaps.set(blob,bitmap);
            files.set(path,blob);
          }
          const {path,w,h} = bitmap;
          material = imageMaterial(path,w,h);
          scale = Math.max(finite(layer.width,w)/width,finite(layer.height,h)/height);
        }
        lane.track.segments.push(segmentData(draft,layer,material,start,end,lane.level,scale));
      }
    }
    const report = {
      template:safeName(id,'模板'),width,height,duration_us:duration,
      track_count:draft.tracks.length,text_segments:draft.materials.texts.length,
      graphics_segments:draft.materials.videos.length - baseCount,app_verified:false,
      manual_review:['请在剪映中确认文字位置、字体与时间线。'],strokes:[],sounds,visual_fx:[],decorations:[]
    };
    meta.draft_timeline_materials_size = [...files.values()].reduce((sum,b) => sum + (b.size ?? b.byteLength),0);
    if (coverPath) files.set(coverPath,new Uint8Array(await cover.arrayBuffer()));
    if(source) Object.assign(report,{split_audio:!!source.audio,events:source.events,caption_segments:source.captions});
    const docs = [draft,meta,report];
    keyNames.forEach((path,i) => files.set(path,json(docs[i])));
    const blob = await zip(files,signal,progress);
    built.set(blob,{files,docs});
    return blob;
  }

  // 仅接受当前页面本次创建的包。目录由用户选取，只在全新子目录中创建文件。
  async function writeFolder(blob, directoryHandle, rootPath) {
    const item = built.get(blob);
    assert(item, '请重新生成工程，再写入剪映草稿目录。');
    assert(directoryHandle?.kind === 'directory','请选择剪映的草稿根目录。');
    const root = String(rootPath || '').trim().replace(/^"(.*)"$/,'$1').replaceAll('\\','/').replace(/\/+$/,'');
    const parts = root.split('/');
    assert(/^[A-Za-z]:\/.+/.test(root) && parts.slice(1).every(s => s && !/[\\<>:"|?*\x00-\x1f]|[. ]$/.test(s)),
      '请填写完整的本机草稿根目录路径，包含盘符和文件夹名。');
    assert(directoryHandle.name.normalize().toLowerCase() === parts.at(-1).normalize().toLowerCase(),
      '填写的路径末级文件夹名与选择的目录不一致。');
    // Probe only known project markers. A matching folder or file is sufficient.
    const markers = ["draft_content.json", "draft_info.json", "draft_meta_info.json", "draft_settings", "draft_virtual_store.json", "timeline_layout.json", "draft_agency_config.json", "Timelines"];
    const wrongFolder = '选中的是已有剪映项目或项目内部目录，未写入文件。请返回剪映设置中指定的草稿根目录，与已有项目同级新建草稿。若要在原项目的「素材」里使用，请下载 MP4 并在原项目中导入。';
    if (parts.some(name => /^Timelines$/i.test(name)) ||
        /^(Materials|Resources|subdraft|\.backup|smart_crop|common_attachment)$/i.test(parts.at(-1))) {
      throw new Error(wrongFolder);
    }
    for (const marker of markers) {
      try {
        await directoryHandle.getDirectoryHandle(marker,{create:false});
      } catch (error) {
        if (error.name === 'NotFoundError') continue;
        if (error.name !== 'TypeMismatchError') throw error;
      }
      throw new Error(wrongFolder);
    }
    const {files} = item;
    const [draft,meta,report] = item.docs.map(v => JSON.parse(JSON.stringify(v)));
    const now = Date.now(), uid = uuid(), title = draft.name.slice(0,48).trim();
    const name = title+'-'+uid.slice(0,10);
    const folder = root+'/'+name;
    const path = value => value ? folder+'/'+value : '';
    Object.assign(draft,{id:uid,name,create_time:Math.floor(now/1000),update_time:Math.floor(now/1000),
      static_cover_image_path:path(draft.static_cover_image_path)});
    for (const item of [...draft.materials.videos,...draft.materials.audios]) item.path = path(item.path);
    for (const material of draft.materials.texts) {
      const payload = JSON.parse(material.content);
      for (const style of payload.styles) delete style.font;
      material.content = JSON.stringify(payload);
    }
    Object.assign(meta,{draft_id:uid,draft_root_path:root,draft_fold_path:folder,draft_name:name,
      draft_cover:path(meta.draft_cover),draft_json_file:path('draft_content.json'),tm_draft_create:now*1000,tm_draft_modified:now*1000});
    try {
      await directoryHandle.getDirectoryHandle(name);
      throw new Error('存在同名草稿，请重新点击生成新名称。');
    } catch (error) {
      if (error.name !== 'NotFoundError') throw error;
    }
    const target = await directoryHandle.getDirectoryHandle(name,{create:true});
    const media = await target.getDirectoryHandle('Materials',{create:true});
    async function save(dir, leaf, value) {
      const file = await dir.getFileHandle(leaf,{create:true});
      const stream = await file.createWritable();
      try {
        await stream.write(value);
        await stream.close();
      } catch (error) {
        try { await stream.abort(); } catch {}
        throw error;
      }
    }
    try {
      for (const [file,data] of files) {
        if (file.startsWith('Materials/')) await save(media,file.slice(10),data);
        if (file === 'draft_cover.jpg') await save(target,file,data);
      }
      await save(target,keyNames[2],json(report));
      await save(target,keyNames[0],json(draft));
      await save(target,keyNames[1],json(meta));
    } catch (error) {
      throw new Error('写入未完成，文件夹“'+name+'”可能仅含部分文件。'+error.message);
    }
    return name;
  }
  window.JYExport = Object.freeze({build,writeFolder});
})();
