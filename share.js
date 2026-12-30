/* The public page never contains an upload credential. Each snapshot has its own key. */
(()=>{
'use strict';
const CHUNK=8*1024*1024,MAX=900000000;
const api=window.MAGIC_SHARE_API||'';
const $=id=>document.getElementById(id);
const el=(name,text,css,id)=>{
 const n=document.createElement(name);if(text!=null)n.textContent=text;if(css)n.className=css;if(id)n.id=id;return n;
};
const btn=(text,fn,css,id)=>{const b=el('button',text,css,id);b.type='button';b.onclick=fn;return b};
const msg=text=>el('p',text,'share-msg');
const size=n=>n>=1e9?(n/1e9).toFixed(2)+' GB':n>=1e6?(n/1e6).toFixed(1)+' MB':Math.ceil(n/1000)+' KB';
const date=ms=>new Date(ms).toLocaleString('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
const valid=id=>/^[0-9a-f]{32}$/.test(id);
function ensure(ok,m){if(!ok)throw Error(m)}
const fmtErr=e=>e?.name==='OperationError'?'链接不完整或文件校验失败，请向分享人索取完整链接。':e?.name==='TypeError'?'连接分享服务失败，请检查网络后重试。':e?.message||'未能完成操作。';
const b64=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
function readKey(s){
 const bytes=Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0));
 ensure(bytes.length===32&&b64(bytes)===s,'请复制完整的专属链接。');return bytes;
}
const projectKey=(raw,use)=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,[use]);
// Each upload uses a fresh 256-bit key and a unique 96-bit IV per chunk.
function params(id,bytes,n){
 const iv=new Uint8Array(12);new DataView(iv.buffer).setUint32(8,n);
 return {name:'AES-GCM',iv,tagLength:128,additionalData:new TextEncoder().encode(['magic42',id,bytes,n].join('/'))};
}
async function request(path,{method='GET',body,key,signal,binary=false}={}){
 ensure(api,'分享服务尚未启用。请联系工作台管理员。');
 const headers={};if(key)headers.Authorization='Bearer '+key;
 if(body!=null){
  if(body instanceof ArrayBuffer)headers['Content-Type']='application/octet-stream';
  else{headers['Content-Type']='application/json';body=JSON.stringify(body)}
 }
 const timeout=AbortSignal.timeout(180000);
 const r=await fetch(api+path,{method,headers,body,signal:signal?AbortSignal.any([signal,timeout]):timeout,
  cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
 if(!r.ok){
  const data=await r.json().catch(()=>null);
  throw Error(data?.error||'分享服务暂时不可用，请稍后重试。');
 }
 return binary?r.arrayBuffer():r.json();
}
function start(ui){
 const {dialog,close,content,say}=ui,modal=$('modal');
 const recent=new Map();
 const patchConfig=(id,iv)=>({name:'AES-GCM',iv,tagLength:128,additionalData:new TextEncoder().encode('magic42/changes/'+id)});
 const patchMax=CHUNK;
 let admin='',task=null,round=0;
 const ready=()=>api&&window.isSecureContext&&crypto.subtle&&AbortSignal.any;
 const show=title=>{
  dialog(title);content.classList.add('sharing');modal.scrollTop=0;
 };
 modal.addEventListener('close',()=>{
  if(modal.open)return;
  round++;task?.abort();task=null;
  if(content.classList.contains('sharing'))content.replaceChildren();
  content.classList.remove('sharing');
 });
 const row=(...items)=>{const r=el('div',null,'share-row');r.append(...items);return r};
 const header=(title,sub)=>{
  const h=el('div',null,'share-summary');
  h.append(el('strong',title),el('small',sub));content.append(h)
 };
 const guide=()=>{const a=el('a','查看分享说明 ↗');a.href='about.html#share';a.target='_blank';a.rel='noopener noreferrer';return a};
 function progress(title,desc){
  show(title);const bar=el('progress'),text=msg(desc);
  text.setAttribute('role','status');bar.max=1;bar.value=0;
  content.append(text,bar,btn('取消',close,'full pale'));
  return (done,total)=>{bar.value=done/total;text.textContent=desc+'　'+Math.round(done*100/total)+'% · '+size(done)+' / '+size(total)};
 }
 function entry(message){
  show('分享项目');
  if(!ready()){
   header(api?'请换用新版 Chrome 或 Edge':'云端分享尚未启用',api?'浏览器需要支持安全连接和文件加密。':'管理员完成 Cloudflare 授权并接通私有存储后，即可生成专属链接。');
   content.append(msg('现在可以继续本地编辑、保存和导出。没有上传任何项目。'),guide());return;
  }
  header(ui.title(),'链接有效期 7 天 · 对方可编辑独立副本');
  content.append(msg('仅管理员可创建分享。连接后先查看用量及文件大小，确认前不会上传草稿。'));
  const input=el('input',null,'key-input','ownerKey');
  input.type='password';input.autocomplete='off';input.placeholder='输入分享管理码';input.maxLength=180;
  input.setAttribute('aria-label','分享管理码');input.spellcheck=false;
  const warn=el('p',message||'管理码只在当前标签页内存中保留。接收人不需要管理码。',message?'share-error':'share-msg');
  const enter=btn('连接并查看用量',async()=>{
   const value=input.value.trim();if(!value){input.focus();return}
   enter.disabled=true;input.disabled=true;warn.textContent='正在读取分享配额…';
   await overview(value)
  },'primary full','unlockShare');
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();enter.click()}};
  content.append(input,enter,warn,guide());input.focus();
 }
 function meter(used,add){
  const d=el('div',null,'share-meter');
  const track=el('div',null,'cap-bar'),a=el('i'),next=el('i');
  a.style.width=Math.min(100,100*used.bytes/used.limit)+'%';next.style.width=Math.max(0,Math.min(100*add/used.limit,100-100*used.bytes/used.limit))+'%';
  track.append(a,next);
  d.append(row(el('strong','分享空间'),el('span',size(used.bytes)+' / 9 GB')),track,
   el('small','8 GB 提醒 · 9 GB 停止新增 · 本次预计增加 '+size(add)),
   el('small','近 32 天写入 '+used.a.toLocaleString()+' / 90 万次　读取 '+used.b.toLocaleString()+' / 900 万次'));
  content.append(d);
 }
 async function overview(code,manage=false){
  const stamp=++round;
  try{
   const u=await request('/usage',{key:code});if(stamp!==round||!modal.open)return;
   admin=code;
   if(manage){management(u);return}
   show('分享项目');
   const snapshot=ui.pack(),bytes=snapshot.size,count=Math.ceil(bytes/CHUNK),extra=bytes+count*16;
   header(ui.title(),size(bytes)+' · 7 天后自动失效并清理 · 对方可编辑副本');
   const prev=[...recent.entries()].reverse().find(([sid,info])=>info.session===ui.session()&&u.shares.some(r=>r.id===sid));
   meter(u,prev?0:extra);
   if(prev){
    const [sid,info]=prev;
    const prompt=el('div',null,'share-summary update-info');
    const payload=new TextEncoder().encode(JSON.stringify(ui.timeline()));
    const update=btn('确认更新原链接',()=>updateExisting(sid,info,payload),'primary full','updateShare');
    const canUpdate=payload.length+28<=patchMax&&u.a<u.aLimit&&u.b<u.bLimit;
    update.disabled=!canUpdate;
    prompt.append(el('strong','沿用上次分享的媒体'),el('small',canUpdate?
     '仅发送修改后的时间线（'+size(payload.length)+'）。原链接的所有接收人重新打开即可看到修改，仍于 '+date(info.expires)+' 到期。首次更新预留约 8.4 MB。':
     '更新数据或请求数超出限制，请先在本机保存。'),update);
    content.append(prompt,el('h3','另建独立链接 · 预计增加 '+size(extra)));
   }
   let problem='';
   if(bytes>MAX)problem='超过单个项目 900 MB 的限制。请缩短视频后重试。';
   else if(u.bytes+extra>u.limit)problem='本次上传将超过 9 GB，已暂停新增。请先撤销旧分享。';
   else if(u.a+count>u.aLimit||u.b+count>u.bLimit)problem='请求额度不足，已暂停新增分享。';
   else if(u.shares.length>=256)problem='已达到项目数量上限，请先清理旧分享。';
   if(problem)content.append(el('p',problem,'share-error'));
   else if(u.bytes+extra>=u.warn||u.a+count>=800000||u.b+count>=8000000)content.append(el('p','接近用量上限，建议清理不用的分享。','share-warn'));
   content.append(msg('确认后将在本机加密并上传当前项目，包括视频、声音、字幕及动效。持完整链接的人可以查看、修改和保存副本。修改不会回写原稿。'));
   const send=btn('确认上传并生成链接',()=>upload(snapshot,ui.title()),'full primary','confirmShare');
   if(prev)send.className='full pale';send.disabled=!!problem;
   content.append(send,row(btn('管理链接 · '+u.shares.length,()=>overview(admin,true),'text-button','manageShares'),
    btn('退出管理',()=>{admin='';recent.clear();close()},'text-button')),guide());
  }catch(e){if(stamp===round&&modal.open){admin='';entry(fmtErr(e))}}
 }
 function management(u){
  show('管理链接');content.append(msg('可提前撤销专属链接。已保存的副本不受影响。为保护链接，只有本次会话新建的分享可以重新复制。'));
  if(!u.shares.length)content.append(el('p','暂无有效分享','share-summary'));
  for(const item of u.shares){
   const info=recent.get(item.id),box=el('div',null,'share-item');
   const revoke=btn('撤销',async()=>{
    if(!confirm('撤销这条分享并清理云端副本？原稿不受影响。'))return;
    revoke.disabled=true;
    try{
     await request('/shares/'+item.id,{key:admin,method:'DELETE'});recent.delete(item.id);
     if(modal.open&&box.isConnected)await overview(admin,true);
    }catch(e){revoke.disabled=false;box.append(el('p',fmtErr(e),'share-error'))}
   },'revoke-share');
   const summary=el('div');summary.append(el('strong',info?.title||'分享 '+item.id.slice(0,8)),el('small',date(item.created)+' · '+size(item.bytes)),el('small',date(item.expires)+' 到期'));
   box.append(row(summary,revoke));
   if(info)box.append(btn('查看链接',()=>linkView(item.id,item.expires,info.link),'text-button'));
   content.append(box);
  }
  content.append(btn('返回分享项目',()=>overview(admin),'pale full'));
 }
 async function updateExisting(id,info,payload){
  if(task||ui.session()!==info.session)return;
  const ctl=task=new AbortController(),signal=ctl.signal;
  progress('更新原链接','正在加密时间线…');
  try{
   const raw=readKey(info.link.split('.').pop());
   const key=await projectKey(raw,'encrypt');
   const iv=crypto.getRandomValues(new Uint8Array(12));
   iv[0]|=128; // Distinct IV range from media chunks.
   const box=await crypto.subtle.encrypt(patchConfig(id,iv),key,payload);
   const body=await new Blob([iv,box]).arrayBuffer();
   await request('/shares/'+id+'/changes',{method:'PUT',body,key:admin,signal});
   signal.throwIfAborted();linkView(id,info.expires,info.link,true);
  }catch(e){
   if(!signal.aborted){show('未能更新');content.append(el('p',fmtErr(e),'share-error'),btn('返回',()=>overview(admin),'full pale'))}
  }finally{if(task===ctl)task=null}
 }
 function linkView(id,expires,link,updated=false){
  show(updated?'原链接已更新':'专属链接已生成');
  header('编辑副本 · '+id.slice(0,8),date(expires)+' 到期');
  content.append(msg('请把完整链接私发给接收人。链接含解密信息，请勿公开。关闭页面前请先复制链接。'));
  const box=el('input',null,'key-input','shareLink');box.type='text';box.value=link;box.readOnly=true;box.setAttribute('aria-label','专属链接');box.onclick=()=>box.select();
  content.append(box,btn('复制链接',async e=>{
   const b=e.currentTarget;
   try{await navigator.clipboard.writeText(link);b.textContent='链接已复制'}
   catch{box.focus();box.select();b.textContent='已选中，请手动复制'}
  },'primary full','copyShare'),row(btn('管理链接',()=>overview(admin,true),'text-button','manageShares'),btn('完成',close,'text-button')));
 }
 async function upload(snapshot,title){
  if(task)return;
  const ctl=task=new AbortController(),signal=ctl.signal,code=admin;
  const update=progress('生成专属链接','加密并上传');let id,done=false;
  try{
   const bytes=snapshot.size,raw=crypto.getRandomValues(new Uint8Array(32)),key=await projectKey(raw,'encrypt');
   const slot=await request('/shares',{method:'POST',key:code,body:{bytes},signal});
   ensure(valid(slot.id),'无法创建分享。');id=slot.id;
   for(let i=0,off=0;off<bytes;i++,off+=CHUNK){
    signal.throwIfAborted();
    const chunk=await snapshot.slice(off,off+CHUNK).arrayBuffer();
    const enc=await crypto.subtle.encrypt(params(id,bytes,i),key,chunk);
    await request('/shares/'+id+'/'+i,{method:'PUT',key:code,body:enc,signal});
    update(Math.min(bytes,off+CHUNK),bytes);
   }
   const saved=await request('/shares/'+id+'/complete',{method:'POST',key:code,body:{},signal});
   signal.throwIfAborted();
   const link=location.origin+location.pathname+'#share='+id+'.'+b64(raw);
   done=true;recent.set(id,{title,link,session:ui.session(),expires:saved.expires});linkView(id,saved.expires,link);
  }catch(e){
   if(!signal.aborted){show('未能分享');content.append(el('p',fmtErr(e),'share-error'),msg('本机项目未改变。未完成的上传会自动清理。'),btn('返回',()=>overview(admin),'full pale'))}
  }finally{
   if(task===ctl)task=null;
   if(id&&!done)request('/shares/'+id,{method:'DELETE',key:code}).catch(()=>{});
  }
 }
 async function receive(hash){
  ui.clearHash();
  const ctl=task=new AbortController(),signal=ctl.signal;
  const update=progress('正在打开分享副本','接收并解密');
  try{
   ensure(ready(),'分享服务尚未启用，或浏览器不支持安全连接。');
   const m=/^#share=([0-9a-f]{32})\.([A-Za-z0-9_-]{43})$/.exec(hash);
   ensure(m,'链接不完整，请让分享人重新复制完整链接。');
   const [,id,token]=m,key=await projectKey(readKey(token),'decrypt');
   const {bytes,expires,changes}=await request('/shares/'+id,{signal});
   ensure(Number.isSafeInteger(bytes)&&bytes>0&&bytes<=MAX&&Number.isFinite(expires),'分享文件大小无效。');
   let off=0,part=0;
   const stream=new ReadableStream({
    async pull(c){
     signal.throwIfAborted();
     const chunk=await request('/shares/'+id+'/'+part,{binary:true,signal});
     ensure(chunk.byteLength===Math.min(CHUNK,bytes-off)+16,'文件不完整，请重新打开链接。');
     const decrypted=await crypto.subtle.decrypt(params(id,bytes,part),key,chunk);
     signal.throwIfAborted();c.enqueue(new Uint8Array(decrypted));part++;off+=decrypted.byteLength;
     update(off,bytes);if(off===bytes)c.close();
    }
   });
   const data=await new Response(stream).blob();signal.throwIfAborted();
   ensure(data.size===bytes,'接收中断，请重新打开链接。');
   let edit=null;
   if(changes){
    const updated=await request('/shares/'+id+'/changes',{signal,binary:true});
    ensure(updated.byteLength>=29&&updated.byteLength<=patchMax,'时间线不完整。');
    const iv=new Uint8Array(updated,0,12);
    const plain=await crypto.subtle.decrypt(patchConfig(id,iv),key,new Uint8Array(updated,12));
    edit=JSON.parse(new TextDecoder().decode(plain));
   }
   signal.throwIfAborted();$('close').disabled=true;
   await ui.open(new File([data],'shared.magic'),edit);
   close();say('已打开分享副本 · 替换动效后请保存到本机');
  }catch(e){
   if(!signal.aborted){
    show('无法打开分享');content.append(el('p',fmtErr(e),'share-error','shareFailure'),msg('已撤销或到期的链接不能再次使用。请向分享人索取新链接。'),btn('返回工作台',close,'full pale'));
   }
  }finally{$('close').disabled=false;if(task===ctl)task=null}
 }
 $('share').onclick=()=>{
  if(!admin)entry();
  else{show('分享项目');content.append(msg('正在核对用量…'));overview(admin)}
 };
 if(ui.hash.startsWith('#share='))receive(ui.hash);
}
window.MagicShare={start};
})();
