/* 110 editorial templates, 8 teaching layouts. All artwork is drawn at runtime. */
(function(){
'use strict';
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp(x))**3,smooth=x=>clamp(x)**2*(3-2*clamp(x));
function paperBase(){} function windowLight(){}
const particleCache={};
function tint(hex,amount){
  const color=parseInt(hex.slice(1),16);
  const light=x=>Math.round(x+(255-x)*amount).toString(16).padStart(2,'0');
  return '#'+light(color>>16)+light(color>>8&255)+light(color&255);
}
const layouts={"B1":[1.04,540,960],"B10":[1.09,540,945],"B11":[1.05,540,960],"B12":[1.1966,540,960],"B13":[1.087,540,960],"B14":[1,540,960],"B2":[0.85,540,960],"B3":[1.6237,540,960],"B4":[1.3084,540,960],"B5":[0.95,540,960],"B6":[1.3333,540,960],"B7":[1.0448,540,960],"B8":[1.33,471,940],"B9":[1.13,540,960],"D1":[1.4583,540,960],"D10":[1.573,540,960],"D2":[1.0,540,960],"D3":[1.6237,540,960],"D4":[1.74,540,960],"D5":[0.98,540,960],"D6":[1.0,540,960],"D7":[1.2,540,960],"D8":[1.0,540,960],"D9":[1.12,540,960],"J1":[0.787,255,1025],"J2":[0.616,540,980],"J3":[0.822,540,984],"J4":[1.34,540,960],"J6":[0.885,540,960],"J7":[0.9,540,960],"K1":[1.09,540,945],"L2":[0.8,540,960],"L3":[1.7777777777777777,540.0,303.75],"M1":[0.979,540,960],"M10":[0.8235,540,960],"M11":[0.9032,540,960],"M12":[0.8333,540,960],"M2":[0.7977,540,960],"M20":[0.81,540,1044],"M21":[1.0853,540,960],"M3":[0.8917,540,960],"M4":[1.1024,540,960],"M5":[0.98,540,876],"M6":[1.09,540,960],"M7":[0.89,540,960],"M8":[0.91,540,960],"M9":[0.9722,540,960],"Q1":[0.915,540,960],"Q2":[0.9655,540,960],"Q3":[1.18,540,960],"Q5":[0.7865,540,960],"Q6":[0.74,540,960],"Q7":[0.74,540,960],"Q8":[1.3725,540,960],"R1":[1.7777777777777777,540,303.75],"R2":[1.7777777777777777,540,303.75],"R3":[1.7777777777777777,540,303.75],"R4":[1.7777777777777777,540,303.75],"T01":[1.46,540,960],"T02":[1.46,540,960],"T03":[1.67,540,960],"T05":[1.67,540,960],"T06":[1.67,540,960],"T07":[1.46,540,960],"T09":[1.67,540,960],"T10":[1.06,540,960],"T11":[1.67,540,960],"T12":[1.67,540,960],"T13":[1.67,540,960],"T14":[1.06,540,960],"T15":[1.1,540,960],"T16":[1.67,540,960],"T17":[1.36,540,960],"T18":[1.67,540,960],"T19":[1.67,540,960],"T20":[1.5385,540,960],"T21":[1.67,540,960],"T4":[1.09,540,945],"W8":[0.8974,540,960],"X011":[1.67,540,960],"X012":[1.46,540,960],"X014":[1.45,540,960],"X016":[1.67,540,960],"X022":[1.6778,540,960],"X028":[0.797,540,960],"X031":[0.9524,540,960],"X038":[1.0,540,960],"X041":[0.8092,540,960],"X043":[1.0,540,960],"X049":[1.0,540,960],"X052":[1.08,540,960],"X053":[0.8235,540,960],"X059":[1.67,540,960],"X062":[1.0,540,960],"X072":[1.17,540,960],"X075":[1.2963,540,960],"X092":[1.04,540,960],"X107":[0.98,540,960],"X109":[1.08,540,960],"Z1":[1.42,540,960],"Z10":[0.76,540,960],"Z11":[1.7777777777777777,540.0,303.75],"Z2":[1.7777777777777777,540.0,303.75],"Z3":[1.7777777777777777,540.0,303.75],"Z4":[1.7777777777777777,540.0,303.75],"Z5":[1.7777777777777777,540.0,303.75],"Z6":[1.7777777777777777,540.0,303.75],"Z7":[1.01,540,960],"Z8":[1.2389,540,960],"Z9":[0.84,540,960]};
/* Parameterised, inline line art for the eight lesson layouts. */
function glyph(ctx,key,x,y,w,h,p,o,reverse){
 if(!(p>0)) return;
 const id=key.split('/').pop().split('.')[0];
 const fg=reverse?o.paper:o.ink;
 const accent=o.accent, paper=o.paper,ink=o.ink;
 ctx.save();ctx.translate(x-w/2,y-h/2);ctx.scale(w/100,h/100);
 ctx.beginPath();ctx.rect(-4,-4,p>=1?108:104*p,108);ctx.clip();
 ctx.lineJoin='round';ctx.lineCap='round';
 const path=(d,col=fg,l=6,fill='')=>{
  const s=new Path2D(d);
  if(fill){ctx.fillStyle=fill;ctx.fill(s)}
  if(col&&l){ctx.strokeStyle=col;ctx.lineWidth=l;ctx.stroke(s)}
 };
 const rr=(left,top,width,height,r,col)=>{ctx.beginPath();ctx.roundRect(left,top,width,height,r);ctx.fillStyle=col;ctx.fill()};
 const dot=(a,b,r,col)=>{ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()};
 switch(id){
  case 'ear':
    path('M16 43C16 2 72 -3 77 31C80 49 63 53 57 64C50 77 52 93 34 93C23 93 18 87 18 77',fg,7);
    path('M30 42C28 21 58 15 61 36C63 46 55 54 47 59M29 42C49 44 51 64 34 67',fg,6);
    path('M86 23Q96 37 86 52',accent,6); dot(19,62,4,accent);break;
  case 'headset':
    path('M12 57V46C12 1 88 1 88 46V61M86 66Q86 88 58 88',fg,7);
    path('M16 43H24Q30 43 30 49V72Q30 78 24 78H16Q7 78 7 69V52Q7 43 16 43ZM84 43H76Q70 43 70 49V72Q70 78 76 78H84Q93 78 93 69V52Q93 43 84 43Z',fg,6,paper);
    rr(43,83,18,10,5,fg);path('M42 55V62M50 45V69M58 53V62',fg,4);break;
  case 'wave':
    [12,25,44,29,72,39,56,28,10].forEach((a,i)=>rr(7+i*10,50-a/2,6,a,3,fg));break;
  case 'pause':
    path('M91 50A41 41 0 1 0 9 50A41 41 0 1 0 91 50',fg,6);
    rr(33,32,12,36,3,fg);rr(55,32,12,36,3,fg);break;
  case 'checklist':case 'exam':
    path('M18 14H82V92H18Z',fg,6); rr(34,5,32,17,4,fg);
    for(let i=0;i<3;i++){
      const top=34+i*18;
      path('M28 '+(top+4)+'l5 5 8 -10 M50 '+(top+4)+'H71',fg,4.7);
    }break;
  case 'book':
    path('M50 24Q28 13 9 18V80Q32 75 50 85Q67 75 91 80V18Q69 13 50 24V83',fg,6);
    path('M20 32L38 36 M20 45L38 49 M62 36L81 32 M62 49L81 45',fg,4);break;
  case 'search':
    path('M66 66L89 89M74 42A32 32 0 1 1 10 42A32 32 0 1 1 74 42',fg,8);
    path('M25 43Q26 28 39 26',fg,4);break;
  case 'pen':
    path('M9 90L15 67L72 10Q78 4 88 13Q96 21 90 28L35 83Z',fg,6,accent);
    path('M9 90L15 67L35 83Z M66 18L82 33',fg,5,paper);
    path('M81 82L47 89',fg,5);break;
  case 'tick_green':case 'tick_dark':
    path('M10 54Q21 60 36 83Q66 32 92 13',id==='tick_green'?'#087355':fg,13);break;
  case 'oval_white':
    path('M77 9C63 5 45 6 30 10C-2 18 -7 80 26 91C58 99 94 92 97 56C100 20 78 4 54 5C32 5 15 11 9 21',paper,4);break;
  case 'notebook':
    ctx.save();ctx.shadowColor='#0e182e30';ctx.shadowBlur=12;ctx.shadowOffsetY=4;
    rr(3,5,94,94,2.2,ink);ctx.restore();rr(2,3,94,94,2.2,paper);
    for(let i=0;i<10;i++){let xx=11+8.5*i; dot(xx,7,1.45,ink);rr(xx-.55,.5,1.1,6.9,.55,ink)}
    rr(9,24.5,80,.6,.3,accent);
    for(let yy of [45.4,64,82.6])rr(10,yy,79,.2,.1,ink+'3d');
    path('M85 3V12L88 10L91 12V3Z',null,0,accent);break;
 }
 ctx.restore();
}

const normal={
B1: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
  scene(1300);txt(title,0,-536,59);const x=-383;
  const n=Math.min(items.length,4);
  for(let idx=0;idx<2;idx++)local(0,(1-e(.04*idx,.27+idx*.04))*40,()=>{
    const y=idx?66:-434;
    card(-438,y,774,428);left(idx?o.下表:o.上表,x,y+64,46,530);line(x,y+117,275,y+117,'#ddd9ce',2);
    for(let i=0;i<n;i++){
     const row=y+159+i*66,k=e(.18+.14*i,.37+.14*i),match=o.计划[i]===o.实际[i],col=match?mint:red;
     if(idx&&k)fade(.15*k,()=>rect(x-15,row-29,645,58,8,col));
     left(items[i],x,row,34,439,ink,500);txt((idx?o.实际:o.计划)[i],92,row,37,154,k>.65?col:ink);
     fade(k,()=>{if(!idx){dot(230,row,10,col)}else{dot(230,row,18,col);if(match)tick(230,row,10,1);else{line(223,row-7,237,row+7,white,4);line(223,row+7,237,row-7,white,4)}}})
    }
  });
  for(let i=0;i<n;i++){
   const f=e(.18+i*.14,.39+i*.14),col=o.计划[i]===o.实际[i]?mint:red;
   const a=-275+i*66,b=225+i*66,x=446-i*25;
   path([[240,a],[x-18,a],[x,a+18],[x,b-18],[x-18,b],[252,b]],f,col,4)
  }
},
B10: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const paper='line'==='paper',type='line'==='type'||'line'==='combo',mark='line'==='line'||'line'==='combo';
 paperBase();
 const k=Math.min(1,H/(paper?1215:1000));
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(k,k);
 if(paper)ctx.rotate(-.041+.024*smooth(t));
 const h=paper?943:756,y=-h/2;
 ctx.save();ctx.shadowColor='#68462640';ctx.shadowOffsetY=31*k;ctx.shadowBlur=53*k;rect(-444,y+5,888,h,15,'#d5c8ae');ctx.restore();
 rect(-444,y,888,h,15,'#fffcf3');
 let seed=4122;const rand=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296);
 for(let i=0;i<4100;i++)rect(-439+rand()*875,y+8+rand()*(h-16),1+rand()*3,1,0,'#8c624615');
 ctx.save();ctx.translate(0,y);ctx.rotate(-.091);rect(-144,-37,286,77,1,'#d9ae5b86');
 for(let i=0;i<95;i++)rect(-143+i*3,-37,1,77,0,'#f4dc990f');ctx.restore();
 if(paper){
  label(o.title,-370,y+148,87,754,o.ink,800,'left',o.font||'"SimSun","Songti SC",serif');
  rect(-365,y+233,735,3,0,'#b7aa96');
  // Original layered hills on a print, no external photos.
  ctx.save();ctx.beginPath();ctx.rect(-366,y+277,732,456);ctx.clip();
  const sky=ctx.createLinearGradient(0,y+285,0,y+640);sky.addColorStop(0,'#b5d4ce');sky.addColorStop(1,'#ffe6b7');
  ctx.fillStyle=sky;ctx.fillRect(-367,y+277,736,460);
  ctx.fillStyle='#c95e3e';ctx.beginPath();ctx.arc(144,y+407,71,0,7);ctx.fill();
  ['#95b6ad','#668c86','#355d5f','#163f49'].forEach((col,i)=>{
   ctx.beginPath();ctx.moveTo(-367,y+750);
   for(let x=-370;x<=370;x+=3)ctx.lineTo(x,y+470+i*74+55*Math.sin(i*2+x/172)+17*Math.sin(x/70+i)+rand()*5);
   ctx.lineTo(368,y+750);ctx.closePath();ctx.fillStyle=col;ctx.fill()
  });
  ctx.fillStyle='#ffefd459';for(let i=0;i<2400;i++)ctx.fillRect(-366+rand()*732,y+280+rand()*455,rand()*3,1.3);
  ctx.restore();label(o.subtitle,-365,y+827,47,733,o.ink,600,'left');
 }else{
  rect(-360,y+107,15,48,6,o.accent);
  label(o.title,-320,y+130,44,684,o.ink,650,'left');
  rect(-360,y+207,720,2,0,'#d7cbb6');
  const chars=Array.from(o.text||'');
  const key=Array.from(o.highlight||''),j=o.highlight?o.text.indexOf(o.highlight):-1;
  const a=j<0?-1:Array.from(o.text.slice(0,j)).length;
  let lines=[],size=80;
  for(;size>=22;size-=2){
   ctx.font='750 '+size+'px '+font;
   lines=[[]];let width=0;
   chars.forEach((ch,i)=>{
    const d=ctx.measureText(ch).width;
    if(ch==='\n'||width+d>726){lines.push([]);width=0}
    if(ch!=='\n'){lines.at(-1).push({ch,i,x:width,d});width+=d}
   });
   if(lines.length*size*1.53<415)break
  }
  const typed=type?Math.floor(clamp((t-.04)/(mark?.53:.7))*chars.length):chars.length;
  const pen=mark?ease((t-(type?.59:.16))/(type?.24:.46)):0;
  ctx.fillStyle=o.ink;ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.font='750 '+size+'px '+font;
  let cursor=[-360,99-(lines.length-1)*size*.765];
  lines.forEach((line,l)=>{
    const yLine=99+(l-(lines.length-1)/2)*size*1.53;
    for(const {ch,i,x,d} of line){
     if(i>=typed)break;
     ctx.fillText(ch,-360+x,yLine);cursor=[-360+x+d,yLine];
     if(mark&&a>=0&&i>=a&&i<a+key.length&&pen>0){
      const f=clamp(pen*key.length-(i-a));if(!f)continue;
      const py=q=>yLine+size*(.616-.046*Math.sin(Math.PI*(i-a+q)/key.length));
      ctx.lineCap='round';ctx.lineWidth=Math.max(4,size*.106);ctx.strokeStyle=o.accent;ctx.beginPath();
      ctx.moveTo(-360+x,py(0));ctx.lineTo(-360+x+d*f,py(f));ctx.stroke()
     }
    }
  });
  if(type&&(typed<chars.length||t<.86&&Math.sin(t*32)>0))rect(cursor[0]+6,cursor[1]-size*.47,5,size,1,o.accent);
 }
 ctx.restore();
 if(paper||'line'==='combo')windowLight(t,paper?1:.89*smooth((t-.67)/.26));
},
B11: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1100);
 card(-395,-440,790,711,27);left(title,-322,-330,57,689);
 const countRows=Math.min(items.length,4),idx=Math.min(Math.max(0,countRows-1),Math.max(0,Math.round(num(o.聚焦行,3))-1)),top=-179;
 const a=s(.07,.58),up=pop(.5,.75),focus=top+idx*114*a;
 local(0,focus,()=>{card(-352,-47,704,94,16,'#f6d775')},1+.15*up);
 for(let i=0;i<countRows;i++)local(0,top+i*114,()=>{
  left('0'+(i+1),-305,0,33,66,grey,500);left(items[i],-196,0,45,445);txt('›',301,0,51,47)
 },i===idx?1+.15*up:1);
 local(0,388,()=>{card(-323,-65,646,130,23);dot(-242,0,11,red);left(subtitle,-191,0,42,455)},pop(.57,.86),-.045)
},
B12: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(910);left(title,-405,-314,67,810);
 for(let i=0;i<3;i++){
    const k=e(.04+.12*i,.29+.12*i),y=-112+170*i;
    local(-197-80*(1-k),y,()=>{card(-216,-63,432,126,16);dot(-157,0,13,red);left(items[i],-106,0,45,288)},1,0,k)
 }
 const f=e(.39,.76);
 for(const sign of [-1,1]){c.save();c.translate(154,58);c.scale(1,sign);c.lineWidth=7;c.strokeStyle=ink;c.setLineDash([364*f,400]);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-105,0,-21,229,-99,229);c.stroke();c.restore()}
 local(301,58,()=>{rect(-127,7,254,37,5,'#f5c957a3');txt(result,0,0,53,243)},pop(.61,.84))
},
B13: function draw(ctx,t,o,env){
 const {font,W,H}=env;const rect=env.rect;
  ctx.save();
  const ink = o.ink || '#192e43', accent = o.accent || '#be502c', paper = o.paper || '#f4efdf';
  const clamp = x => Math.max(0, Math.min(1, x));
  const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const size = Math.min(1, H / 944);
  ctx.translate(W / 2, H / 2);
  ctx.scale(size, size);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  function label(line, x, y, width, px, color, alpha, halo) {
    if (!line || alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '800 ' + px + 'px ' + font;
    px *= Math.min(1, width / Math.max(1, ctx.measureText(line).width));
    ctx.font = '800 ' + px + 'px ' + font;
    ctx.fillStyle = color;
    ctx.fillText(line, x, y, width); ctx.restore();
  }
  const push = smooth((t - .38) / .32);
  const title = o.title;
  label(title, 0, -286 - push * 26, 880, 77, ink, 1);
  const zoom = .84 + push * .16;
  ctx.translate(0, title ? 82 : 0);
  ctx.scale(zoom, zoom);
  const r = 285, d = 192 - push * 25;
  const left = smooth((t + .026) / .316);
  const right = smooth((t - .135) / .325);
  const shade = smooth((t - .475) / .29);
  const full = Math.PI * 2;
  function lens(x) {
    ctx.beginPath(); ctx.arc(x, 0, r, 0, full); ctx.clip();
  }
  ctx.save();
  lens(-d); lens(d);
  ctx.globalAlpha = shade * .10;
  ctx.fillStyle = accent; ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.strokeStyle = accent; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
  ctx.globalAlpha = .68;
  for (let i = 0; i < 31; i++) {
    const write = clamp((shade - i / 36) * 6);
    if (!write) continue;
    const y = -310 + i * 21;
    ctx.beginPath(); ctx.moveTo(144, y - 144);
    ctx.lineTo(144 - 288 * write, y - 144 + 288 * write); ctx.stroke();
  }
  ctx.restore();
  function ring(x, progress, start) {
    if (progress <= 0) return;
    ctx.lineWidth = 6; ctx.strokeStyle = ink; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, 0, r, start, start + progress * full); ctx.stroke();
    if (progress < 1) {
      const a = start + progress * full;
      ctx.beginPath(); ctx.arc(x + r * Math.cos(a), r * Math.sin(a), 10, 0, full);
      ctx.fillStyle = accent; ctx.fill();
    }
  }
  ring(-d, left, -1.4); ring(d, right, -1.8);
  const items = o.items || [];
  label(items[0], -r, 0, 275, 58, ink, smooth((t - .09) / .16));
  label(items[1], r, 0, 275, 58, ink, smooth((t - .255) / .16));
  const result = smooth((t - .71) / .127);
  const pop = .86 + .14 * result + .084 * Math.sin(result * Math.PI);
  ctx.scale(pop, pop);
  label(o.result, 0, 0, 191, 65, accent, result, true);
  ctx.restore();
},
B14: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1250);txt(title,0,-504,63);
 const idx=Math.max(0,Math.min(15,Math.round(num(o.目标编号,11))-1)),scan=s(.09,.73)*15;
 for(let i=0;i<16;i++)if(i!==idx)tile(i);
 tile(idx);
 function tile(i){
  const y=-283+185*Math.floor(i/4),x=(i%4-1.5)*207,wave=clamp(1-Math.abs(i-scan)),hit=i===idx?s(.11+.42*idx/15,.36+.42*idx/15):0;
  const grow=pop(i*.011,i*.011+.22);
  local(x,y-13*hit,()=>{
   if(hit>.4)card(-93,-79,186,158,18,tint(o.accent,.65));else rect(-93,-79,186,158,18,white);
   const col=hit>.45?ink:'#92989c';
   path([[-24,-50],[7,-50],[27,-31],[27,12],[-24,12],[-24,-50]],1,col,4);
   path([[7,-49],[7,-30],[26,-30]],1,col,3);
   if(hit>.5)tick(0,-8,10,hit,mint);else line(-11,-9,14,-9,col,2);
   txt(o.文件前缀+String(i+1).padStart(2,'0'),0,46,29,153,col,600);
   if(wave>.01&&t<.73)stroke(-93,-79,186,158,18,gold,6*wave)
  },grow*(1+hit*.09),hit*.038)
 }
 local(0,467,()=>chip(subtitle+'  '+o.文件前缀+String(idx+1).padStart(2,'0'),0,0,529,88,ink,white,40),pop(.67,.92));
},
B2: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
  scene(1190);
  function print(){
   card(-413,-491,826,992,12);left(title,-340,-357,66,690);
   line(-340,-277,338,-277,ink,2);
   for(let i=0;i<4;i++)left(items[i],-339,-196+i*93,i%2?36:44,667,i%2?grey:ink,i%2?500:800);
   left(subtitle,-339,188,44,663);txt(o.重点,-243,278,48,165,ink);left(o.补充,-135,278,36,475,grey,500);
   line(-341,390,337,390,'#c7bfa8',2);ring(-242,280,99,48,s(.66,.9),red,5)
  }
  const k=e(.03,.24),x=178-418*s(.17,.57),y=-165+439*s(.1,.61),r=174+17*s(.53,.82);
  c.save();c.beginPath();c.rect(-550,-850,1100,1700);c.moveTo(x+k*r,y);c.arc(x,y,r*k,0,-tau,true);c.clip();print();c.restore();
  local(x,y,()=>{
   line(103,117,263,267,'#161921',53);line(142,143,254,249,'#50525a',11);
   c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip();c.scale(1.55,1.55);c.translate(-x,-y);print();c.restore();
   c.strokeStyle='#1e222d';c.lineWidth=15;c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
   c.strokeStyle='#cdd1d577';c.lineWidth=7;c.beginPath();c.arc(0,0,r-19,3.36,4.22);c.stroke()
  },k)
},
B3: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(800);const q=e(.02,.25);local(0,48*(1-q),()=>{
   card(-468,-199,936,398,33);left(title,-390,-99,44,792,grey,600);
   left(o.总数,-390,56,98,320);local(200,54,()=>{
    rect(-168,-59,336,118,62,'#ffe39c');txt(o.重点,0,0,46,300);ring(0,0,202,89,e(.37,.79),red,8);
    fade(.52,()=>ring(6,5,201,91,e(.68,.94)*.38,red,5))
   },pop(.18,.42));
 },.92+.08*q)
},
B4: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(900);card(-456,-322,912,491);
 left(title,-376,-219,61,780);line(-381,-131,379,-131,'#d4d0c5',3);
 for(let i=0;i<3;i++){const x=(i-1)*266;txt(items[i],x,-60,35,226,grey,500);fade(e(.03*i,.24+.03*i),()=>txt(o.内容[i],x,42,56,222))}
 const x=(Math.round(clamp((num(o.选中,2)-1)/2)*2)-1)*266;
 local(x,45,()=>{
  path([[-130,-60],[77,-65],[126,-61],[124,63],[-120,57],[-126,-75]],s(.2,.59),red,7);
  path([[17,56],[13,122],[38,143]],e(.55,.75),red,6)
 },1,-.02);
 local(Math.max(-164,Math.min(164,x)),257,()=>{txt(subtitle,0,0,46,575,red,700,'center','KaiTi, serif')},pop(.62,.88),-.04)
},
B5: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint=o.accent,grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1020);txt(title,0,-386,57);for(let i=0;i<2;i++){
  const u=e(i*.33,.28+i*.33),v=e(.17+.37*i,.44+.37*i);
  local(0,-130+344*i+44*(1-u),()=>{
   card(-441,-141,882,282,26);left(items[i],-361,-65,36,680,grey,600);left(o.句首[i],-360,44,54,341);
   if(i===0)line(8,62,342,52,o.accent+'5a',64,v);
   else{line(7,80,343,76,mint,6,v);line(31,93,292,89,mint,3,e(.68,.88))}
   left(o.重点词[i],7,44,60,345);
  },1,0,u)
 }
},
B6: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(850);const f=e(.35,.7);
 local(0,72-92*f,()=>{
  local(0,135+127*f,()=>{
   rect(-385,-76,770,150,28,tint(o.accent,.69));dot(-302,0,33,ink);if(f>.51){txt('!',-302,0,46,50,white);left(text,-233,0,43,574)}
  },1,0,f);
  card(-442,-248,884,428,38);
  left(title,-363,-147,55,741);line(-365,-65,364,-65,'#d6d1c6',2);
  left(subtitle,-361,51,40,304,grey);local(169,49,()=>txt(o.金额,0,0,91,384,ink,800),pop(.015,.35))
 })
},
B7: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint=o.accent,grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1130);const a=e(.02,.3);local(0,87*(1-a),()=>{
  card(-380,-370,760,761,6,grad(-380,-370,380,391,'#fff9c8','#f4e49f'));
  local(11,-366,()=>rect(-133,-33,266,66,2,'#cb9c5477'),1,.1);
  left(title,-295,-227,69,604,ink,750);
  line(-292,-148,294,-148,'#99753070',3);
  for(let i=0;i<3;i++){const b=s(.19+i*.21,.39+i*.21),y=-46+i*141;
    stroke(-295,y-31,62,62,10,b>.7?mint:'#837145',4);
    tick(-258,y-12,35,b,mint);left(items[i],-182,y,49,488,b>.91?mint:ink,600);
    if(i<2)line(-295,y+72,294,y+72,'#95783944',2)
  }
 },.89+.11*a,-.148+.108*a)
},
B8: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(905);left(title,-351,-283,61,786,ink,650);
 const k=s(.15,.38),f=pop(.46,.73);
 local(-353,29-k*160,()=>{
   left(o.旧值,0,0,218,727,k>.68?grey:ink,750);
   c.font='750 218px '+font;const wid=Math.min(727,c.measureText(o.旧值).width);
   line(-17,-10,wid+24,10,red,17,e(.29,.54))
 },1-.53*k);
 local(-354,169+62*(1-f),()=>left(o.新值,0,0,229,765,red,800),f,.003,s(.43,.59))
},
B9: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1260,true);
 for(let j=0;j<3;j++){
  const x=(j-1)*298,a=e(.02+.07*j,.44+.07*j);
  local(x,-394,()=>{rect(-134,-68,268,136,24,white);txt(items[j],0,1,46,225,ink)},.92+.08*a);
  const arr=Array.from({length:66},(_,i)=>[x*(1-smooth(i/65)),-325+197*i/65]);
  path(arr,a,'#edbf56c9',4);
  if(a>.02&&a<1){const [X,Y]=arr[Math.floor(65*a)];c.save();c.shadowBlur=25;c.shadowColor=gold;dot(X,Y,12,white);c.restore()}
 }
 const h=s(.27,.62);
 local(0,12,()=>{
   dot(0,0,151,'#ebba4615');dot(0,0,129,'#111a35');
   c.strokeStyle=gold;c.lineWidth=4;c.beginPath();c.arc(0,0,134,-Math.PI/2,-Math.PI/2+tau*h);c.stroke();
   txt(title,0,0,47,223,white,650)
 },.89+.11*pop(.28,.6));
 const z=e(.54,.76);line(0,157,0,313,gold,4,z);
 if(z>0)dot(0,157+156*z,9,gold);
 local(0,392,()=>{card(-310,-82,620,164,27);left(result,-244,2,55,387,ink);dot(211,0,39,mint);tick(211,0,22,s(.75,.93))},pop(.59,.83))
},
D1: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(880);
 txt(title,0,-245,69,895);
 const a=s(.38,.56);
 local(0,-13,()=>{
   const show=t<.48;
   roller(show?o.起始值:o.结束值,0,0,show?o.起始单位:o.结束单位,157,show?p(0,.32):p(.47,.88));
 },1-.07*Math.sin(a*Math.PI));
 line(-451,167,451,167,'#98887252',2);
 local(0,244,()=>chip(subtitle,0,0,713,91,black,white,42),pop(.42,.69));
},
D10: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=tint(o.accent,.4),blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(870,true);const a=e(.015,.84);const b=p(.04,.90);
 card(-449,-269,898,538,56,grad(-449,-269,449,269,o.ink,'#080e1b'));
 c.save();c.shadowBlur=24;c.shadowColor=gold;stroke(-446,-267,892,534,55,o.accent,3+.6*Math.sin(t*9));
 const angle=b*tau-1.57,x=446*Math.sign(Math.cos(angle))*Math.abs(Math.cos(angle))**.32,y=267*Math.sign(Math.sin(angle))*Math.abs(Math.sin(angle))**.32;
 fade(Math.sin(b*Math.PI),()=>{dot(x,y,15,'#ffd977');dot(x,y,8,white)});c.restore();
 left(title,-355,-173,43,520,white);txt(o.月份,291,-173,35,150,gold);
 left(subtitle,-354,-72,39,764,'#b0bfda',500);
 left(count(Math.round(num(o.数值)*a)),-362,38,105,514,gold,780);
 txt(o.单位,287,51,50,170,white);rect(-355,168,710,16,8,'#fff2');rect(-355,168,710*clamp(num(o.数值)*a/Math.max(1,o.目标)),16,8,gold)
},
D2: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1190);const v=values(items,9),n=v.length||1,max=Math.max(1,...v),w=780/n;
 txt(title,0,-474,60);
 const total=clamp((t-.08)/.74)*n,idx=Math.min(n-1,Math.floor(total));
 roller(Math.round(v[idx]||0),0,-302,o.单位,111,clamp(total-idx+.15)+.95*s(.77,.9));
 for(let i=0;i<5;i++){const y=381-i*107;line(-390,y,406,y,'#9f957d52',2);txt(count(max*i/4,1),-443,y,24,77,grey)}
 v.forEach((f,i)=>{
   const prog=e(.06+i*.49/n,.34+i*.49/n),h=428*f/max*prog,x=-390+w*(i+.5);
   if(h>.01){rect(x-w*.22,381-h,w*.44,h,4,grad(x-w*.22,0,x+w*.22,0,tint(o.accent,.04),gold,tint(o.accent,.29)));line(x-w*.18,382-h,x+w*.18,382-h,'#f9dc7d',3)}
   txt(o.横轴[i]||i+1,x,426,31,w*.88,ink,500);
   if(idx===i&&prog>.12){const x1=Math.max(-305,Math.min(x,305));line(x,376-h,x1,339-h,grey,2);card(x1-131,253-h,262,89,14);txt((o.横轴[i]||i+1)+'  '+f+o.单位,x1,298-h,36,232)}
 });
 line(-390,382,406,382,ink,3);
},
D3: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(770);const st=count(Math.abs(num(o.金额)),2),dx=Math.min(93,699/st.length),f=e(.02,.25);
 card(-469,-202+25*(1-f),938,406,32);
 left(title,-390,-104,47,784,ink);line(-388,-40,388,-40,'#d7d4ca',2);
 const tone=s(.72,.85);
 txt((o.金额<0?'−':'')+o.货币,-355,70,78,109,tone>.5?red:ink);
 st.split('').forEach((ch,i)=>{
  const x=-264+(i+.5)*dx,dy=dx*1.49;
  const z=(1-e(.03+i*.027,.59+i*.023))*(7+i%4),yz=z%1;
  const glyph=(d,Y,col)=>txt(d,x,Y,dx*1.16,dx*.94,col,750,'center','Consolas, monospace');
  c.save();c.beginPath();c.rect(x-dx*.5,70-dy*.5,dx,dy);c.clip();
  if(/\d/.test(ch)){for(let j=0;j<2;j++)glyph((+ch+Math.floor(z)+j)%10,70+(yz-j)*dy,ink)}else glyph(ch,70,ink);
  fade(tone,()=>glyph(ch,70,red));c.restore()
 });
},
D4: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(810);const a=s(.055,.77),b=s(.71,.88);
 left(title,-427,-170,42,835,grey,600);
 const z=count(Math.round(num(o.数值)*a));
 local(0,0,()=>{left(z,-436,4,192,693,ink,780);txt(o.单位,350,46,63,139,red)},1+.04*Math.sin(b*Math.PI));
 for(let i=0;i<=32;i++){const x=-421+842*i/32;line(x,209,x,209-(i%4?18:39),i/32<=a?ink:'#c3bdad',4)}
 line(-422,147,422,147,red,7,a);dot(-422+844*a,147,12,red);
},
D5: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1040);const v=100*clamp(num(o.完成百分比)/100),a=s(.02,.78);
 txt(title,0,-369,65);roller(Math.round(v*a),0,-165,'%',145,.65+.35*a);
 rect(-445,4,890,359,26,black);
 for(let i=0;i<10;i++){
  const x=-413+i%5*167,y=32+Math.floor(i/5)*162,k=clamp(v*a/10-i);
  rect(x,y,155,143,15,'#524f62');
  if(k>0){c.save();c.beginPath();c.roundRect(x,y,155,143,15);c.clip();rect(x,y+143-143*k,155,143*k,0,gold);c.restore()}
  if(k>=1)tick(x+77,y+73,33,1,black);else{line(x+61,y+55,x+95,y+89,'#a5a2aa',8);line(x+61,y+89,x+95,y+55,'#a5a2aa',8)}
 }
 txt(subtitle,0,420,37,780,grey,500)
},
D6: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white=o.ink,tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1080,true);txt(title,0,-405,68,840,white);
 const v=values(items,8),n=Math.max(2,v.length),max=Math.max(1,...v),step=826/(n-1);
 if(v.length<2)v.push(v[0]||0,0);
 const P=x=>{const a=x*(n-1),j=Math.min(n-2,Math.floor(a)),b=smooth(a-j);return [-413+x*826,301-514*((1-b)*v[j]+b*v[j+1])/max]};
 for(let i=0;i<37;i++)for(let j=0;j<17;j++){
  const x=i/36,[X,Y]=P(x),u=s(.04+x*.24,.47+x*.24);
  dot(X,(j-8)*36*(1-u)+Y*u,3+u*1.8,'rgba(233,211,151,'+(.61-.42*u)+')')
 }
 const pts=Array.from({length:121},(_,i)=>P(i/120)),prog=s(.27,.76);
 c.save();c.shadowBlur=19;c.shadowColor=gold;path(pts,prog,gold,7);c.restore();
 for(let j=0;j<n;j++){
  const [x,y]=P(j/(n-1)),k=pop(.3+j*.43/(n-1),.45+j*.43/(n-1));
  local(x,y,()=>{dot(0,0,13,gold);dot(0,0,6,ink);txt(v[j],0,-52,41,step*.86,white)},k)
 }
 line(-420,348,420,348,o.ink+'45',2);txt(o.单位,373,401,31,134,o.accent,600)
},
D7: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1040);const data=values(items,8),last=data.at(-1)||0,max=Math.max(1,...data,num(o.上周)),q=e(.1,.62);
 txt(title,0,-408,63);local(-248*q,-204*q,()=>{roller(last,0,0,o.单位,114,p(0,.45))},1.12-.49*q);
 local(116+280*(1-q),-56,()=>{
   line(-272,125,272,125,grey,5);
   data.forEach((v,i)=>{const step=514/data.length,h=308*v/max*e(.12+i*.052,.40+i*.052);rect(-257+(i+.24)*step,125-h,step*.52,h,4,gold)})
 },.86,0,q);
 const z=e(.42,.74);for(let j=0;j<2;j++)local(j?205:-205,270+150*(1-z),()=>{
    card(-173,-143,346,286,22);txt(o.对比项[j],0,-92,38,272);const val=[num(o.上周),last][j];
    const hh=104*Math.max(0,val)/max*e(.46+j*.09,.75+j*.09);
    rect(-128,86-hh,66,hh,5,j?gold:'#88909c');left(val+o.单位,-21,48,50,166,ink)
 },z)
},
D8: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1150);const a=values(o.第一组,4),b=values(o.第二组,4),n=Math.max(1,Math.min(a.length,b.length)),w=852/n,max=Math.max(1,...a,...b);
 txt(title,0,-462,65);for(let j=0;j<2;j++){dot(-262+310*j,-337,14,j?'#7d879d':gold);left(o.图例[j],-225+j*310,-337,34,226)}
 for(let k=0;k<=4;k++)line(-425,352-k*112,425,352-k*112,'#b6ad9659',2);
 for(let i=0;i<n;i++){
  const x=-426+w*(i+.5);
  for(let j=0;j<2;j++){
   const v=[a[i],b[i]][j]||0,k=e(.06+.09*i+j*.13,.38+.09*i+j*.13),h=v/max*435*k,mid=x+w*(j-.5)*.317;
   rect(mid-w*.13,352-h,w*.26,h,6,j?'#7d879d':gold);
   fade(k,()=>txt(v,mid,316-h,34,w*.31));
  }
  txt(o.环节[i],x,418,37,w*.85);
  local(x,-193,()=>chip('差 '+Math.abs((a[i]||0)-(b[i]||0))+o.单位,0,0,w*.84,61,ink,white,30),pop(.58+.048*i,.76+.048*i));
 }
},
D9: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1070);const vals=values(items,8),max=Math.max(1,...vals),idx=vals.indexOf(Math.max(...vals)),n=vals.length||1;
 const k=e(.01,.32);local(0,63*(1-k),()=>{
  card(-467,-377,934,754);left(title,-400,-282,56,831);line(-409,-200,409,-200,'#ddd8ce',3);
  for(let i=0;i<n;i++){
   const y=-126+346*i/n,z=s(.48,.75),peak=i===idx,mid=-47+430*(i+.5)/n;
   const h=262*(vals[i]||0)/max*e(.13,.54);
   if(peak)fade(z,()=>rect(-411,y-145/n,316,290/n,6,'#ffe3d7'));
   left(o.横轴[i]||i+1,-393,y,28,106);txt((vals[i]||0)+o.单位,-184,y,28,144,peak&&z>.4?red:ink);
   rect(mid-115/n,200-h,230/n,h,4,peak&&z>.45?red:'#586687');
   if(peak)local(mid,138-h,()=>chip(vals[i]+o.单位,0,0,147,64,red,white,34),pop(.53,.82));
  }
  line(-61,201,391,201,ink,3);
  if(idx>=0)fade(s(.57,.88),()=>txt('峰值在'+(o.横轴[idx]||idx+1),0,284,43,720,red));
 },.89+k*.11,(k-1)*.04)
},
J1: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,items=[]}=o,white='#fffdf6',gold='#fcc957',ash='#767373',tau=Math.PI*2;
 const p=(a,b)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b));
 const mix=(a,b,k)=>a+(b-a)*k,fit=h=>Math.min(1,H/h);
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const txt=(v,x,y,size,w,col=ink,weight=700,align='left',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(mix(x,X,a),mix(y,Y,a));c.stroke()};
 const dot=(x,y,r,col)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const ellipse=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill()};
 const shape=(pts,col)=>{c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fillStyle=col;c.fill()};
 const grad=(x1,y1,x2,y2,...cols)=>{const g=c.createLinearGradient(x1,y1,x2,y2);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
 const rad=(x,y,r,...cols)=>{const g=c.createRadialGradient(x,y,0,x,y,r);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
 const card=(x,y,w,h,r=22,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=31;c.shadowColor='#130e1b37';rect(x,y,w,h,r,col);c.restore()};
 const fill=col=>rect(-W/2,-H/2,W,H,0,col);
 const light=(x,y,r,...colors)=>fill(rad(x,y,r,...colors));
 const ruled=(x,y,w,n=7,gap=45,col='#717c8848')=>{for(let i=0;i<n;i++)line(x,y+i*gap,x+w,y+i*gap,col,2)};
 const seed=(n=321)=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
 const grain=(w,h,amount=1800,col='#69492912')=>{const rng=seed();c.fillStyle=col;for(let i=0;i<amount;i++)c.fillRect((rng()-.5)*w,(rng()-.5)*h,1+rng()*3,1.1)};
 const fade=(a,fn)=>local(0,0,fn,1,0,a);
 c.translate(W/2,H/2);c.lineJoin='round';c.lineCap='round';
 const a=s(.11,.77),k=fit(1130),pan=(1-a)*533;
 local(pan,-pan*.41,()=>{
   local(env.wide?-510:0,env.wide?263:520,()=>{
     card(-330,-185,660,370,4,'#ebceae');txt(subtitle,-256,-51,56,500);line(-251,31,246,31,'#6b493791',3);txt(o.编号,-252,97,40,450,ash,650)
   },env.wide?.94:.81,env.wide?-.35:-.088);
   local(0,0,()=>{
     card(-283,-380,566,760,3,paper);grain(547,744);
     for(let i=0;i<19;i++)dot(-270+i*30,381,8,'#412820');
     txt(title,-224,-270,63,430);line(-225,-190,220,-190,ink,3);
     for(let i=0;i<3;i++){
       const y=-113+102*i;
       txt('0'+(i+1),-223,y,31,57,ash);txt(items[i],-143,y,38,267);
       if(i<2){line(153,y,166,y+15,'#376957',7);line(166,y+15,194,y-18,'#376957',7)}
       else{
         txt(o.重点,169,y,29,120,red,800,'center');
         c.strokeStyle=red;c.lineWidth=5;c.beginPath();c.ellipse(167,y,79,39,-.13,-.8,-.8+tau*1.06*e(.59,.86));c.stroke()
       }
     }
     c.setLineDash([9,8]);line(-224,176,225,176,ash,2);c.setLineDash([]);
     const rnd=seed(163);for(let x=-221;x<-31;x+=6+rnd()*4)line(x,239,x,283,ink,rnd()*4+2);
     txt(o.编号,43,263,40,180,ink,600)
   },1,-.23+.155*a)
 },k*(.82+.3*a),.06*(1-a));
 const q=1-s(.65,1),X=97+125*Math.sin(9*t-2)*q,Y=24+148*Math.cos(11*t)*q;
 const r=k*(472+153*a),shade=rad(X*k,Y*k,r,'#fff6ce07','#ffcf771f','#5d381d4f','#0b0915b8','#0b091500');
 dot(X*k,Y*k,r,shade);
},
J2: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,items=[]}=o,white='#fffdf6',gold=tint(o.accent,.45),ash='#767373',tau=Math.PI*2;
 const p=(a,b)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b));
 const mix=(a,b,k)=>a+(b-a)*k,fit=h=>Math.min(1,H/h);
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const txt=(v,x,y,size,w,col=ink,weight=700,align='left',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(mix(x,X,a),mix(y,Y,a));c.stroke()};
 const dot=(x,y,r,col)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const ellipse=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill()};
 const shape=(pts,col)=>{c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fillStyle=col;c.fill()};
 const grad=(x1,y1,x2,y2,...cols)=>{const g=c.createLinearGradient(x1,y1,x2,y2);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
 const rad=(x,y,r,...cols)=>{const g=c.createRadialGradient(x,y,0,x,y,r);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
 const card=(x,y,w,h,r=22,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=31;c.shadowColor='#130e1b37';rect(x,y,w,h,r,col);c.restore()};
 const fill=col=>rect(-W/2,-H/2,W,H,0,col);
 const light=(x,y,r,...colors)=>fill(rad(x,y,r,...colors));
 const ruled=(x,y,w,n=7,gap=45,col='#717c8848')=>{for(let i=0;i<n;i++)line(x,y+i*gap,x+w,y+i*gap,col,2)};
 const seed=(n=321)=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
 const grain=(w,h,amount=1800,col='#69492912')=>{const rng=seed();c.fillStyle=col;for(let i=0;i<amount;i++)c.fillRect((rng()-.5)*w,(rng()-.5)*h,1+rng()*3,1.1)};
 const fade=(a,fn)=>local(0,0,fn,1,0,a);
 const pixel=typeof document!=='undefined'&&document.createElement;
 // Map a source image to a plane with perspective along its horizontal axis.
 function panel(width,height,paint,theta,x,y,k=1){
  const img=pixel?document.createElement('canvas'):null;
  if(!img)return;
  img.width=width;img.height=height;const g=img.getContext('2d');
  const words=[];const drawText=(v,u,vv,size,max,color,weight=700)=>{
   g.fillStyle=color;g.textBaseline='middle';g.font=weight+' '+size+'px '+font;
   words.push([v,u,vv,size,max,color,weight,g.getTransform()])
  };
  paint(g,drawText);
  const focal=1610,sin=Math.sin(theta),cos=Math.cos(theta);
  const xy=u=>{const xx=u-width/2,scale=k*focal/(focal+xx*sin);return [x+xx*cos*scale,y-height*.5*scale,height*scale]};
  c.save();c.imageSmoothingEnabled=true;
  for(let u=0;u<width;u+=4){
   const w=Math.min(4,width-u),a=xy(u),b=xy(u+w);
   c.drawImage(img,u,0,w,height,a[0],a[1],b[0]-a[0]+.8,a[2]);
  }
  c.restore();
  // Project the baseline and local tangent of each editable label onto this turn of the page.
  for(const [v,u,vv,size,max,color,weight,m] of words) {
   const project=(px,py)=>{
     const sx=m.a*px+m.c*py+m.e-width/2,sy=m.b*px+m.d*py+m.f-height/2;
     const f=k*focal/(focal+sx*sin);
     return [x+sx*cos*f,y+sy*f];
   };
   const [px,py]=project(u,vv),[ax,ay]=project(u+max,vv),[bx,by]=project(u,vv+1);
   c.save();c.transform((ax-px)/max,(ay-py)/max,bx-px,by-py,px,py);
   txt(v,0,0,size,max,color,weight);c.restore();
  }
 }
 c.translate(W/2,H/2);c.lineJoin='round';c.lineCap='round';
 const a=s(.01,.85),theta=-1.12*(1-a)+.08*a;
 local((a-1)*67,39*(1-a),()=>{
   c.save();c.shadowOffsetY=57;c.shadowOffsetX=56;c.shadowBlur=63;c.shadowColor='#423c3160';
   const side=u=>{const z=1610/(1610+u*Math.sin(theta));return [u*Math.cos(theta)*z,535*z]};
   const [left,lheight]=side(-355),[right,rheight]=side(355);
   const leaf=j=>[[left+j*4,-lheight+j*2],[right+j*4,-rheight+j*2],[right+j*4,rheight+j*2],[left+j*4,lheight+j*2]];
   shape(leaf(9),'#786d5a');c.restore();
   for(let j=10;j>0;j--)shape(leaf(j),j%2?'#d5cbb8':'#f9f5e6');
   panel(720,1080,(g,type)=>{
    const gl=g.createLinearGradient(0,0,720,1080);gl.addColorStop(0,ink);gl.addColorStop(1,'#273e68');g.fillStyle=gl;g.fillRect(0,0,720,1080);
    g.fillStyle='#ffffff24';g.fillRect(31,0,4,1080);g.fillStyle='#0002';g.fillRect(12,0,17,1080);
    type(o.册号,81,105,51,255,gold);
    g.strokeStyle='#d6b463';g.lineWidth=3;g.beginPath();g.moveTo(81,175);g.lineTo(645,175);g.stroke();
    type(title,76,325,130,565,white,800);type(subtitle,80,468,72,564,gold,700);
    for(let j=0;j<3;j++){
     g.save();g.translate(174+j*164,773+Math.cos(j*2)*38);g.rotate(-.3+j*.21);
     g.shadowColor='#0a122577';g.shadowBlur=16;g.shadowOffsetY=18;g.fillStyle=[white,'#d6dbc9','#f3c655'][j];g.fillRect(-111,-126,222,257);g.shadowBlur=0;g.shadowOffsetY=0;
     type(items[j]||'',-73,-52,47,143,ink,800);
     g.fillStyle='#20304965';for(let u=0;u<3;u++)g.fillRect(-71,5+24*u,150-u*21,5);g.restore()
    }
    const glow=g.createLinearGradient(a*1190-520,0,a*1190-120,0);glow.addColorStop(0,'#ffffff00');glow.addColorStop(.48,'#ffffff20');glow.addColorStop(1,'#ffffff00');g.fillStyle=glow;g.fillRect(0,0,720,1080)
   },theta,0,0,1)
 },fit(1370)*(.64+.48*a),-.26+.173*a);
},
J3: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,items=[]}=o,white='#fffdf6',gold='#fcc957',ash='#767373',tau=Math.PI*2;
 const p=(a,b)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b));
 const mix=(a,b,k)=>a+(b-a)*k,fit=h=>Math.min(1,H/h);
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const txt=(v,x,y,size,w,col=ink,weight=700,align='left',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(mix(x,X,a),mix(y,Y,a));c.stroke()};
 const dot=(x,y,r,col)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const ellipse=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill()};
 const shape=(pts,col)=>{c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fillStyle=col;c.fill()};
 const grad=(x1,y1,x2,y2,...cols)=>{const g=c.createLinearGradient(x1,y1,x2,y2);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
 const rad=(x,y,r,...cols)=>{const g=c.createRadialGradient(x,y,0,x,y,r);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
 const card=(x,y,w,h,r=22,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=31;c.shadowColor='#130e1b37';rect(x,y,w,h,r,col);c.restore()};
 const fill=col=>rect(-W/2,-H/2,W,H,0,col);
 const light=(x,y,r,...colors)=>fill(rad(x,y,r,...colors));
 const ruled=(x,y,w,n=7,gap=45,col='#717c8848')=>{for(let i=0;i<n;i++)line(x,y+i*gap,x+w,y+i*gap,col,2)};
 const seed=(n=321)=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
 const grain=(w,h,amount=1800,col='#69492912')=>{const rng=seed();c.fillStyle=col;for(let i=0;i<amount;i++)c.fillRect((rng()-.5)*w,(rng()-.5)*h,1+rng()*3,1.1)};
 const fade=(a,fn)=>local(0,0,fn,1,0,a);
 c.translate(W/2,H/2);c.lineJoin='round';c.lineCap='round';
 const a=s(.025,.84),k=fit(1000);
 local(k*(648-928*a),0,()=>{
   local(-679,0,()=>{
     card(-304,-413,608,826,7,white);grain(590,800);txt(subtitle,-245,-305,62,483);
     line(-246,-226,238,-226,ink,3);
     for(let i=0;i<3;i++){const y=-126+i*135;txt('0'+(i+1),-234,y,35,74,red);txt(items[i],-128,y,46,331);line(-239,y+65,243,y+65,'#ccc5b2',2)}
     txt(o.提醒,-238,310,34,464,ash,500)
   },1,-.06);
   local(-144,276,()=>{
    card(-151,-215,302,430,33,ink);rect(-124,-185,248,86,9,'#c6d0bf');txt('0',76,-140,49,65,ink,650);
    for(let i=0;i<16;i++){const x=-116+(i%4)*61,y=-73+Math.floor(i/4)*66;rect(x,y,51,55,9,i===15?gold:'#eceade');txt('789÷456×123−0.＋='.charAt(i),x+25,y+27,24,42,ink,700,'center')}
   },.95,-.24);
   local(305,0,()=>{
     card(-339,-418,678,836,8,white);grain(640,790);
     txt(title,-264,-308,56,522);
     ruled(-262,-227,523,9,65,'#8d96ac47');
     local(0,31,()=>{
      card(-227,-187,454,374,4,grad(0,-185,0,180,'#f6cd50','#ffe999'));grain(448,353,600);
      txt(o.便笺,0,-45,81,392,ink,700,'center','KaiTi,serif');line(-174,26,167,22,red,6,e(.47,.83));
      txt(o.提醒,0,102,37,318,ink,600,'center','KaiTi,serif');
     },1,.046);
     local(-137,-417,()=>{line(-36,-29,-36,103,'#8f8478',9);line(-36,-29,1,-29,'#8f8478',9);line(1,-29,1,55,'#b4a897',9)},1,-.078)
   },1,.067)
 },k*(1+.1*a),-.12+.16*a);
 local(723-1082*a,-169+358*a,()=>{
  card(-21,-314,42,642,4,grad(-22,0,20,0,'#ad6d16','#ffdb5a','#c68215'));rect(-21,-358,42,56,4,'#db866e');rect(-21,-330,42,42,4,'#a4a4a0');shape([[-21,328],[21,328],[0,419]],'#eac797');shape([[-6,390],[6,390],[0,419]],ink)
 },k*1.04,.25);
},
J4: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,items=[]}=o,white='#fffdf6',gold=tint(o.accent,.45),ash='#767373',tau=Math.PI*2;
 const p=(a,b)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b));
 const mix=(a,b,k)=>a+(b-a)*k,fit=h=>Math.min(1,H/h);
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const txt=(v,x,y,size,w,col=ink,weight=700,align='left',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(mix(x,X,a),mix(y,Y,a));c.stroke()};
 const dot=(x,y,r,col)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const ellipse=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill()};
 const shape=(pts,col)=>{c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fillStyle=col;c.fill()};
 const grad=(x1,y1,x2,y2,...cols)=>{const g=c.createLinearGradient(x1,y1,x2,y2);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
 const rad=(x,y,r,...cols)=>{const g=c.createRadialGradient(x,y,0,x,y,r);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
 const card=(x,y,w,h,r=22,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=31;c.shadowColor='#130e1b37';rect(x,y,w,h,r,col);c.restore()};
 const fill=col=>rect(-W/2,-H/2,W,H,0,col);
 const light=(x,y,r,...colors)=>fill(rad(x,y,r,...colors));
 const ruled=(x,y,w,n=7,gap=45,col='#717c8848')=>{for(let i=0;i<n;i++)line(x,y+i*gap,x+w,y+i*gap,col,2)};
 const seed=(n=321)=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
 const grain=(w,h,amount=1800,col='#69492912')=>{const rng=seed();c.fillStyle=col;for(let i=0;i<amount;i++)c.fillRect((rng()-.5)*w,(rng()-.5)*h,1+rng()*3,1.1)};
 const fade=(a,fn)=>local(0,0,fn,1,0,a);
 c.translate(W/2,H/2);c.lineJoin='round';c.lineCap='round';
 const k=fit(900),q=s(0,.85),focus=s(.32,.85);
 const rng=seed(19);
 for(let i=0;i<107;i++){
  const angle=rng()*tau,dis=130+((rng()+q*.4)%1)*997,x=Math.cos(angle)*dis,y=Math.sin(angle)*dis;
  line(x,y,x*(1+.045*(1-focus)),y*(1+.045*(1-focus)),'#fff7df21',rng()*2+.6)
 }
 const pile=[];
 for(let j=0;j<12;j++) {
   const a=tau*(j*.382+.053),z=.52+(j%5)*.33-q*2.14;
   if(z<.16)continue;
   const x=Math.cos(a)*631/z,y=Math.sin(a)*892/z;
   pile.push({x,y,j,z})
 }
 const central=()=>{
   local((1-focus)*112,72*(1-focus),()=>{
    card(-444,-276,888,552,37,grad(-434,-254,443,254,white,paper));grain(842,521);
    rect(-376,-198,379,66,32,'#edc052');txt(subtitle,-185,-165,31,349,ink,780,'center');
    txt(title,-373,-22,79,752,ink,800);txt(items.slice(0,4).join(' · '),-372,83,40,744,ash,600);
    const z=e(.59,.83);
    local(-247,184,()=>{rect(-124,-38,248,76,15,ink);txt(o.result,0,0,37,221,gold,700,'center')},.75+.25*z,0,z)
   },k*(.16+.84*focus),-.24*(1-focus),clamp(.52+focus))
 };
 central();
 for(const {x,y,z,j} of pile.sort((a,b)=>b.z-a.z)){
  local(x*k,y*k,()=>{
   const dark=j%4===1;card(-219,-142,438,284,23,dark?ink:j%4===2?gold:white);
   txt(items[j%Math.max(1,items.length)],-171,-57,52,327,dark?white:ink);
   line(-171,22,128,22,dark?'#fff5':'#282f4640',12);line(-171,68,47,68,dark?'#fff5':'#282f4640',12)
  },k*.95/z,.24*Math.sin(j*.8+q*2),1-s(.52,.71))
 }
},
J6: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,items=[]}=o,white='#fffdf6',gold='#fcc957',ash='#767373',tau=Math.PI*2;
 const p=(a,b)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b));
 const mix=(a,b,k)=>a+(b-a)*k,fit=h=>Math.min(1,H/h);
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const txt=(v,x,y,size,w,col=ink,weight=700,align='left',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(mix(x,X,a),mix(y,Y,a));c.stroke()};
 const dot=(x,y,r,col)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const ellipse=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill()};
 const shape=(pts,col)=>{c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fillStyle=col;c.fill()};
 const grad=(x1,y1,x2,y2,...cols)=>{const g=c.createLinearGradient(x1,y1,x2,y2);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
 const rad=(x,y,r,...cols)=>{const g=c.createRadialGradient(x,y,0,x,y,r);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
 const card=(x,y,w,h,r=22,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=31;c.shadowColor='#130e1b37';rect(x,y,w,h,r,col);c.restore()};
 const fill=col=>rect(-W/2,-H/2,W,H,0,col);
 const light=(x,y,r,...colors)=>fill(rad(x,y,r,...colors));
 const ruled=(x,y,w,n=7,gap=45,col='#717c8848')=>{for(let i=0;i<n;i++)line(x,y+i*gap,x+w,y+i*gap,col,2)};
 const seed=(n=321)=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
 const grain=(w,h,amount=1800,col='#69492912')=>{const rng=seed();c.fillStyle=col;for(let i=0;i<amount;i++)c.fillRect((rng()-.5)*w,(rng()-.5)*h,1+rng()*3,1.1)};
 const fade=(a,fn)=>local(0,0,fn,1,0,a);
 const pixel=typeof document!=='undefined'&&document.createElement;
 // Map a source image to a plane with perspective along its horizontal axis.
 function panel(width,height,paint,theta,x,y,k=1){
  const img=pixel?document.createElement('canvas'):null;
  if(!img)return;
  img.width=width;img.height=height;const g=img.getContext('2d');
  const words=[];const drawText=(v,u,vv,size,max,color,weight=700)=>{
   g.fillStyle=color;g.textBaseline='middle';g.font=weight+' '+size+'px '+font;
   words.push([v,u,vv,size,max,color,weight,g.getTransform()])
  };
  paint(g,drawText);
  const focal=1610,sin=Math.sin(theta),cos=Math.cos(theta);
  const xy=u=>{const xx=u-width/2,scale=k*focal/(focal+xx*sin);return [x+xx*cos*scale,y-height*.5*scale,height*scale]};
  c.save();c.imageSmoothingEnabled=true;
  for(let u=0;u<width;u+=4){
   const w=Math.min(4,width-u),a=xy(u),b=xy(u+w);
   c.drawImage(img,u,0,w,height,a[0],a[1],b[0]-a[0]+.8,a[2]);
  }
  c.restore();
  // Project the baseline and local tangent of each editable label onto this turn of the page.
  for(const [v,u,vv,size,max,color,weight,m] of words) {
   const project=(px,py)=>{
     const sx=m.a*px+m.c*py+m.e-width/2,sy=m.b*px+m.d*py+m.f-height/2;
     const f=k*focal/(focal+sx*sin);
     return [x+sx*cos*f,y+sy*f];
   };
   const [px,py]=project(u,vv),[ax,ay]=project(u+max,vv),[bx,by]=project(u,vv+1);
   c.save();c.transform((ax-px)/max,(ay-py)/max,bx-px,by-py,px,py);
   txt(v,0,0,size,max,color,weight);c.restore();
  }
 }
 c.translate(W/2,H/2);c.lineJoin='round';c.lineCap='round';
 const a=s(.11,.82),k=fit(1138);
 const hw=540,hinge=hw*(1-2*a);
 for(let j=0;j<2;j++){
   const u=j?1-a:a,x0=j?hinge:-hw-3,x1=j?hw+3:hinge;
   if(x1-x0<2)continue;
   const x=(x0+x1)/2,phi=(j?-1:1)*u*1.3;
   rect(x0,-537*k,x1-x0+2,1074*k,0,j?grad(x0,0,x1,0,'#ece5d8',paper):grad(x0,0,x1,0,'#272930','#101217'));
   c.save();c.beginPath();c.rect(x0,-H/2,x1-x0+1,H);c.clip();
   const face=j?ink:white;
   panel(874,969,(g,type)=>{
    g.fillStyle=j?paper:'#16171b';g.fillRect(0,0,874,969);
    g.fillStyle=j?red:gold;g.fillRect(55,96,105,9);
    type(j?subtitle:title,55,202,93,771,face,800);
    type(j?o.后页:o.前页,59,311,45,760,j?ash:'#dfcda4',600);
    g.fillStyle=white;g.fillRect(55,404,765,453);
    for(let i=0;i<3;i++){
     const yy=493+i*131,size=j?s(.50+.095*i,.68+.095*i):0;
     type(items[i]||'',118,yy,46,488,ink,600);
     if(i!==2){g.fillStyle='#d4d2cb';g.fillRect(115,yy+65,630,3)}
     g.beginPath();g.arc(707,yy,28,0,tau);g.fillStyle=size>.15?'#237965':'#d4d7de';g.fill();
     g.strokeStyle=white;g.lineWidth=6;g.lineJoin='round';g.lineCap='round';
     if(size>0){g.beginPath();g.moveTo(692,yy);g.lineTo(703,yy+10);g.lineTo(722,yy-11);g.stroke()}
    }
    const gl=g.createLinearGradient(0,0,874,0);gl.addColorStop(j?0:1,'rgba(12,13,21,'+(.42*u)+')');gl.addColorStop(j?1:0,'#151a2900');g.fillStyle=gl;g.fillRect(0,0,874,969)
   },phi,x,0,k*(1-.1*u));
   c.restore()
 }
 const blur=93*Math.sin(Math.PI*a);
 if(blur>0)rect(hinge-blur,-537*k,2*blur,1074*k,0,grad(hinge-blur,0,hinge+blur,0,'#11131a00','#11131a90','#11131a00'));
},
J7: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,items=[]}=o,white='#fffdf6',gold='#fcc957',ash='#767373',tau=Math.PI*2;
 const p=(a,b)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b));
 const mix=(a,b,k)=>a+(b-a)*k,fit=h=>Math.min(1,H/h);
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const txt=(v,x,y,size,w,col=ink,weight=700,align='left',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(mix(x,X,a),mix(y,Y,a));c.stroke()};
 const dot=(x,y,r,col)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const ellipse=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill()};
 const shape=(pts,col)=>{c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fillStyle=col;c.fill()};
 const grad=(x1,y1,x2,y2,...cols)=>{const g=c.createLinearGradient(x1,y1,x2,y2);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
 const rad=(x,y,r,...cols)=>{const g=c.createRadialGradient(x,y,0,x,y,r);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
 const card=(x,y,w,h,r=22,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=31;c.shadowColor='#130e1b37';rect(x,y,w,h,r,col);c.restore()};
 const fill=col=>rect(-W/2,-H/2,W,H,0,col);
 const light=(x,y,r,...colors)=>fill(rad(x,y,r,...colors));
 const ruled=(x,y,w,n=7,gap=45,col='#717c8848')=>{for(let i=0;i<n;i++)line(x,y+i*gap,x+w,y+i*gap,col,2)};
 const seed=(n=321)=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
 const grain=(w,h,amount=1800,col='#69492912')=>{const rng=seed();c.fillStyle=col;for(let i=0;i<amount;i++)c.fillRect((rng()-.5)*w,(rng()-.5)*h,1+rng()*3,1.1)};
 const fade=(a,fn)=>local(0,0,fn,1,0,a);
 c.translate(W/2,H/2);c.lineJoin='round';c.lineCap='round';
 const k=fit(1260),a=s(.04,.7),q=e(.48,.85);
 const d=H+740;
 local(0,-d*a,()=>{
   local(0,-17,()=>{
    card(-357,-325,714,650,7,white);txt(title,-286,-195,76,572);
    line(-286,-98,272,-98,ink,3);
    for(let i=0;i<3;i++){dot(-246,-13+i*93,9,red);txt(items[i],-197,-13+i*93,43,450)}
    line(-314,226,95,226,red,6)
   },k,-.089);
   rect(-580,H*.5+95,1160,400,0,grad(0,H*.5+95,0,H*.5+495,'#2b241f','#080a10','#090e1e'));
   rect(-570,H*.5+97,1140,11,0,'#66503c')
 });
 local(0,d*(1-a),()=>{
  const r=Math.round(2*clamp(((+o.重点行||2)-1)/2));
  local(0,124,()=>{
    c.transform(1,-.061,-.19,.92,0,0);
    rect(-413,161,445,109,12,'#b73725');txt(o.标记,-367,224,42,343,white);
    card(-431,-285,862,464,11,'#f6d5a5');grain(815,442,1513,'#73261719');
    txt(subtitle,-350,-195,66,700);line(-344,-127,346,-127,'#7e532952',3);
    for(let i=0;i<3;i++){
      const y=-62+83*i;
      txt('0'+(i+1),-340,y,33,93,ash);txt(items[i],-218,y,43,532);
      if(i===r)line(-224,y+25,185,y+17,red,8,e(.67,.9))
    }
  },.76+.24*q,-.04+.05*q);
  const z=-180+230*q,cy=77+24*q;
  rect(-1260,-1430,2520,2900,0,rad(z,cy,779,'#ffdd8a1c','#ffb8492e','#251e296b','#090e1e9e','#090e1e00'));
  local(105,-470,()=>{
   line(0,-1546,0,-112,'#171b26',13);
   rect(-40,-121,80,91,15,grad(-45,0,42,0,'#151823','#44464b','#090d13'));
   shape([[-45,-67],[-189,146],[190,146],[45,-67]],grad(-180,0,185,0,'#0a0f1d','#232834','#090e17','#040711'));
   ellipse(0,144,190,42,'#212332');ellipse(0,149,167,29,grad(-54,129,42,182,'#ae8962','#f6ce91'));
   ellipse(0,145,61,22,'#ffedbd')
  },1,.095-.16*q);
 },k*(.86+.14*q))
},
K1: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const paper='combo'==='paper',type='combo'==='type'||'combo'==='combo',mark='combo'==='line'||'combo'==='combo';
 paperBase();
 const k=Math.min(1,H/(paper?1215:1000));
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(k,k);
 if(paper)ctx.rotate(-.041+.024*smooth(t));
 const h=paper?943:756,y=-h/2;
 ctx.save();ctx.shadowColor='#68462640';ctx.shadowOffsetY=31*k;ctx.shadowBlur=53*k;rect(-444,y+5,888,h,15,'#d5c8ae');ctx.restore();
 rect(-444,y,888,h,15,'#fffcf3');
 let seed=4122;const rand=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296);
 for(let i=0;i<4100;i++)rect(-439+rand()*875,y+8+rand()*(h-16),1+rand()*3,1,0,'#8c624615');
 ctx.save();ctx.translate(0,y);ctx.rotate(-.091);rect(-144,-37,286,77,1,'#d9ae5b86');
 for(let i=0;i<95;i++)rect(-143+i*3,-37,1,77,0,'#f4dc990f');ctx.restore();
 if(paper){
  label(o.title,-370,y+148,87,754,o.ink,800,'left',o.font||'"SimSun","Songti SC",serif');
  rect(-365,y+233,735,3,0,'#b7aa96');
  // Original layered hills on a print, no external photos.
  ctx.save();ctx.beginPath();ctx.rect(-366,y+277,732,456);ctx.clip();
  const sky=ctx.createLinearGradient(0,y+285,0,y+640);sky.addColorStop(0,'#b5d4ce');sky.addColorStop(1,'#ffe6b7');
  ctx.fillStyle=sky;ctx.fillRect(-367,y+277,736,460);
  ctx.fillStyle='#c95e3e';ctx.beginPath();ctx.arc(144,y+407,71,0,7);ctx.fill();
  ['#95b6ad','#668c86','#355d5f','#163f49'].forEach((col,i)=>{
   ctx.beginPath();ctx.moveTo(-367,y+750);
   for(let x=-370;x<=370;x+=3)ctx.lineTo(x,y+470+i*74+55*Math.sin(i*2+x/172)+17*Math.sin(x/70+i)+rand()*5);
   ctx.lineTo(368,y+750);ctx.closePath();ctx.fillStyle=col;ctx.fill()
  });
  ctx.fillStyle='#ffefd459';for(let i=0;i<2400;i++)ctx.fillRect(-366+rand()*732,y+280+rand()*455,rand()*3,1.3);
  ctx.restore();label(o.subtitle,-365,y+827,47,733,o.ink,600,'left');
 }else{
  rect(-360,y+107,15,48,6,o.accent);
  label(o.title,-320,y+130,44,684,o.ink,650,'left');
  rect(-360,y+207,720,2,0,'#d7cbb6');
  const chars=Array.from(o.text||'');
  const key=Array.from(o.highlight||''),j=o.highlight?o.text.indexOf(o.highlight):-1;
  const a=j<0?-1:Array.from(o.text.slice(0,j)).length;
  let lines=[],size=80;
  for(;size>=22;size-=2){
   ctx.font='750 '+size+'px '+font;
   lines=[[]];let width=0;
   chars.forEach((ch,i)=>{
    const d=ctx.measureText(ch).width;
    if(ch==='\n'||width+d>726){lines.push([]);width=0}
    if(ch!=='\n'){lines.at(-1).push({ch,i,x:width,d});width+=d}
   });
   if(lines.length*size*1.53<415)break
  }
  const typed=type?Math.floor(clamp((t-.04)/(mark?.53:.7))*chars.length):chars.length;
  const pen=mark?ease((t-(type?.59:.16))/(type?.24:.46)):0;
  ctx.fillStyle=o.ink;ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.font='750 '+size+'px '+font;
  let cursor=[-360,99-(lines.length-1)*size*.765];
  lines.forEach((line,l)=>{
    const yLine=99+(l-(lines.length-1)/2)*size*1.53;
    for(const {ch,i,x,d} of line){
     if(i>=typed)break;
     ctx.fillText(ch,-360+x,yLine);cursor=[-360+x+d,yLine];
     if(mark&&a>=0&&i>=a&&i<a+key.length&&pen>0){
      const f=clamp(pen*key.length-(i-a));if(!f)continue;
      const py=q=>yLine+size*(.616-.046*Math.sin(Math.PI*(i-a+q)/key.length));
      ctx.lineCap='round';ctx.lineWidth=Math.max(4,size*.106);ctx.strokeStyle=o.accent;ctx.beginPath();
      ctx.moveTo(-360+x,py(0));ctx.lineTo(-360+x+d*f,py(f));ctx.stroke()
     }
    }
  });
  if(type&&(typed<chars.length||t<.86&&Math.sin(t*32)>0))rect(cursor[0]+6,cursor[1]-size*.47,5,size,1,o.accent);
 }
 ctx.restore();
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(k,k);
 if(paper)ctx.rotate(-.041+.024*smooth(t));
 ctx.beginPath();ctx.roundRect(-444,y,888,h,15);ctx.clip();ctx.rotate(-.39);
 const shift=-160+180*t+16*Math.sin(t*5),strength=paper?1:.89*smooth((t-.67)/.26);
 const g=ctx.createLinearGradient(-1300+shift,0,1300+shift,0);
 for(let i=0;i<13;i++)for(const [x,a] of [[0,0],[.13,.02],[.25,.13],[.42,.19],[.55,.17],[.74,.03],[.82,0],[1,0]])
   g.addColorStop((x+i)/13,'rgba(53,42,25,'+(strength*a)+')');
 ctx.fillStyle=g;ctx.fillRect(-1040,-1040,2080,2080);ctx.restore();
},
L2: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const paper='paper'==='paper',type='paper'==='type'||'paper'==='combo',mark='paper'==='line'||'paper'==='combo';
 paperBase();
 const k=Math.min(1,H/(paper?1215:1000));
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(k,k);
 if(paper)ctx.rotate(-.041+.024*smooth(t));
 const h=paper?943:756,y=-h/2;
 ctx.save();ctx.shadowColor='#68462640';ctx.shadowOffsetY=31*k;ctx.shadowBlur=53*k;rect(-444,y+5,888,h,15,'#d5c8ae');ctx.restore();
 rect(-444,y,888,h,15,'#fffcf3');
 let seed=4122;const rand=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296);
 for(let i=0;i<4100;i++)rect(-439+rand()*875,y+8+rand()*(h-16),1+rand()*3,1,0,'#8c624615');
 ctx.save();ctx.translate(0,y);ctx.rotate(-.091);rect(-144,-37,286,77,1,o.accent+'80');
 for(let i=0;i<95;i++)rect(-143+i*3,-37,1,77,0,'#f4dc990f');ctx.restore();
 if(paper){
  label(o.title,-370,y+148,87,754,o.ink,800,'left',o.font||'"SimSun","Songti SC",serif');
  rect(-365,y+233,735,3,0,'#b7aa96');
  // Original layered hills on a print, no external photos.
  ctx.save();ctx.beginPath();ctx.rect(-366,y+277,732,456);ctx.clip();
  const sky=ctx.createLinearGradient(0,y+285,0,y+640);sky.addColorStop(0,'#b5d4ce');sky.addColorStop(1,'#ffe6b7');
  ctx.fillStyle=sky;ctx.fillRect(-367,y+277,736,460);
  ctx.fillStyle=o.accent;ctx.beginPath();ctx.arc(144,y+407,71,0,7);ctx.fill();
  ['#95b6ad','#668c86','#355d5f','#163f49'].forEach((col,i)=>{
   ctx.beginPath();ctx.moveTo(-367,y+750);
   for(let x=-370;x<=370;x+=3)ctx.lineTo(x,y+470+i*74+55*Math.sin(i*2+x/172)+17*Math.sin(x/70+i)+rand()*5);
   ctx.lineTo(368,y+750);ctx.closePath();ctx.fillStyle=col;ctx.fill()
  });
  ctx.fillStyle='#ffefd459';for(let i=0;i<2400;i++)ctx.fillRect(-366+rand()*732,y+280+rand()*455,rand()*3,1.3);
  ctx.restore();label(o.subtitle,-365,y+827,47,733,o.ink,600,'left');
 }else{
  rect(-360,y+107,15,48,6,o.accent);
  label(o.title,-320,y+130,44,684,o.ink,650,'left');
  rect(-360,y+207,720,2,0,'#d7cbb6');
  const chars=Array.from(o.text||'');
  const key=Array.from(o.highlight||''),j=o.highlight?o.text.indexOf(o.highlight):-1;
  const a=j<0?-1:Array.from(o.text.slice(0,j)).length;
  let lines=[],size=80;
  for(;size>=22;size-=2){
   ctx.font='750 '+size+'px '+font;
   lines=[[]];let width=0;
   chars.forEach((ch,i)=>{
    const d=ctx.measureText(ch).width;
    if(ch==='\n'||width+d>726){lines.push([]);width=0}
    if(ch!=='\n'){lines.at(-1).push({ch,i,x:width,d});width+=d}
   });
   if(lines.length*size*1.53<415)break
  }
  const typed=type?Math.floor(clamp((t-.04)/(mark?.53:.7))*chars.length):chars.length;
  const pen=mark?ease((t-(type?.59:.16))/(type?.24:.46)):0;
  ctx.fillStyle=o.ink;ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.font='750 '+size+'px '+font;
  let cursor=[-360,99-(lines.length-1)*size*.765];
  lines.forEach((line,l)=>{
    const yLine=99+(l-(lines.length-1)/2)*size*1.53;
    for(const {ch,i,x,d} of line){
     if(i>=typed)break;
     ctx.fillText(ch,-360+x,yLine);cursor=[-360+x+d,yLine];
     if(mark&&a>=0&&i>=a&&i<a+key.length&&pen>0){
      const f=clamp(pen*key.length-(i-a));if(!f)continue;
      const py=q=>yLine+size*(.616-.046*Math.sin(Math.PI*(i-a+q)/key.length));
      ctx.lineCap='round';ctx.lineWidth=Math.max(4,size*.106);ctx.strokeStyle=o.accent;ctx.beginPath();
      ctx.moveTo(-360+x,py(0));ctx.lineTo(-360+x+d*f,py(f));ctx.stroke()
     }
    }
  });
  if(type&&(typed<chars.length||t<.86&&Math.sin(t*32)>0))rect(cursor[0]+6,cursor[1]-size*.47,5,size,1,o.accent);
 }
 ctx.restore();
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(k,k);
 if(paper)ctx.rotate(-.041+.024*smooth(t));
 ctx.beginPath();ctx.roundRect(-444,y,888,h,15);ctx.clip();ctx.rotate(-.39);
 const shift=-160+180*t+16*Math.sin(t*5),strength=paper?1:.89*smooth((t-.67)/.26);
 const g=ctx.createLinearGradient(-1300+shift,0,1300+shift,0);
 for(let i=0;i<13;i++)for(const [x,a] of [[0,0],[.13,.02],[.25,.13],[.42,.19],[.55,.17],[.74,.03],[.82,0],[1,0]])
   g.addColorStop((x+i)/13,'rgba(53,42,25,'+(strength*a)+')');
 ctx.fillStyle=g;ctx.fillRect(-1040,-1040,2080,2080);ctx.restore();
},
L3: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  ctx.save();
  const clamp = x => Math.min(1, Math.max(0, x));
  const ease = x => 1 - (1 - clamp(x)) ** 3;
  const clock = t < .65 ? t : .65 + .11 * ease((t - .65) / .33);
  const mid = H / 2, cx = W / 2;
  const pool = (x, y, r, tint, alpha, rim = 0) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const stop = (d, a) => g.addColorStop(d, 'rgba(' + tint + ',' + a * alpha + ')');
    if (rim) {
      stop(0, .5); stop(.61, .55); stop(.82, .67);
      stop(.9, rim); stop(.965, .14);
    } else {
      stop(0, 1); stop(.39, .46); stop(.75, .1);
    }
    stop(1, 0);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  ctx.globalCompositeOperation = 'lighter';
  pool(W - 160, H * .16, 728, '92,147,244', .17);
  pool(W + 24, H * .22, 410, '255,155,77', .21);
  pool(-74, H * .81, 480, '255,182,80', .22);
  // Disc positions, depths and phase stay deterministic when the timeline is scrubbed.
  const lights = [
    [.06,.09,105], [.22,.18,41], [.70,.087,85], [.88,.18,97],
    [.95,.24,49], [.66,.22,31], [1.04,.32,147], [.15,.27,68],
    [.04,.39,41], [.91,.56,18], [.83,.7,54], [.66,.81,96],
    [.9,.82,138], [.49,.93,56], [.29,.77,68], [.17,.72,30],
    [.08,.79,99], [-.04,.88,158], [.26,.93,42], [.76,.99,75]
  ];
  lights.forEach(([u,v,r], i) => {
    const phi = i * 4.71 + clock * 2.5;
    const x = u * W + .3 * r * Math.sin(phi);
    const y = v * H + (0.4 - clock) * r * .8 + 16 * Math.cos(phi);
    const color = i % 3 === 0 || i % 7 === 0 ? '133,185,255' : '255,188,100';
    const level = (.155 + .064 * Math.cos(phi)) * (r > 100 ? .65 : 1);
    pool(x, y, r * 1.65, color, level * .43);
    pool(x, y, r * (.96 + .07 * Math.sin(phi)), color, level, .93);
  });
  for (let i = 1; i <= 84; i++) {
    const x = ((i * .61803399) % 1) * W + 9 * Math.sin(i + clock * 2);
    const y = (((i * i * .14142 + 1 - .05 * clock) % 1)) * H;
    if (Math.abs(y - mid) < 158 && Math.abs(x - cx) < 456) continue;
    pool(x, y, 1.8 + (i % 6), '255,220,160', .35 + .28 * Math.cos(i * 11 + clock * 6));
  }
  ctx.globalCompositeOperation = 'source-over';
  pool(cx, mid, 574, '0,6,25', .64);
  ctx.translate(cx, mid);
  const fit = Math.min(1, H / 478);
  ctx.scale(fit, fit);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  function text(line, y, weight, size, width, delay, gold) {
    if (!line) return;
    const rise = ease((t - delay) / .35);
    ctx.save();
    ctx.translate(0, y + 32 * (1 - rise));
    ctx.globalAlpha = rise;
    ctx.font = weight + ' ' + size + 'px ' + font;
    size *= Math.min(1, width / Math.max(1, ctx.measureText(line).width));
    ctx.font = weight + ' ' + size + 'px ' + font;
    ctx.fillStyle = gold ? o.accent : o.ink;
    ctx.shadowColor = gold ? '#e89f3640' : '#000919';
    ctx.shadowBlur = gold ? 16 : 5;
    ctx.fillText(line, 0, 0, width);
    ctx.restore();
  }
  text(o.title, o.subtitle ? -60 : 0, 800, 116, 896, -.035, true);
  if (o.subtitle) {
    const mark = ease((t - .13) / .32);
    ctx.save();
    ctx.translate(0, 43);
    ctx.scale(mark, mark);
    const gold = ctx.createLinearGradient(-205, 0, 205, 0);
    gold.addColorStop(0, o.accent+'00'); gold.addColorStop(.5, o.accent); gold.addColorStop(1, o.accent+'00');
    ctx.fillStyle = gold;
    ctx.fillRect(-205, -1, 181, 2); ctx.fillRect(24, -1, 181, 2);
    ctx.beginPath();
    for (let i = 0; i < 4; ++i) {
      ctx.moveTo(0, 0); ctx.lineTo(-14, 0); ctx.quadraticCurveTo(-2, -2, 0, -14);
      ctx.lineTo(0, 0); ctx.rotate(Math.PI / 2);
    }
    ctx.fill();
    ctx.restore();
    text(o.subtitle, 112, 500, 45, 826, .21, false);
  }
  ctx.restore();
},
M1: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1150);
 scope(-223,-275,-.08,1,()=>{
  panel(0,0,418,259,4);txt(o.title,0,-29,40,368);line(-150,44,67,44,A,5);line(-150,79,119,79);
  ctr(-12,-120,160,55,1,'#d6af6988')
 });
 scope(277,-247,-.38,1,()=>{
  panel(0,0,254,254,127);ctr(125,0,85,66,24,V);ctr(132,0,46,39,18,'#cfc5b4');dot(0,0,111,'#cfc5b4');dot(0,0,107,V);dot(0,0,94,'#93673d');dot(0,0,86,'#452b1b');
  ctx.beginPath();ctx.arc(0,0,70,3,4.5);ctx.strokeStyle='#ffcda866';ctx.lineWidth=5;ctx.stroke()
 });
 for(let i=0;i<3;i++){
  let a=e(.04+.15*i),x=(i-1)*318;
  scope(x,27+84*(1-a),[.04,-.045,.05][i],.9+.1*a,()=>{
   panel(0,0,249,163,5);txt('0'+(i+1),-87,-45,24,52,A,'left');txt(it(i),0,13,54,218);
  },a);
  if(i<2)scope(x+159,30,0,e(.18+.15*i),()=>path([-12,-13,3,0,-12,13],A,5))
 }
 scope(259,281,.063,e(.55),()=>{panel(0,0,301,196,4,'#ffe286');txt(o.subtitle,0,-6,41,258);line(-90,41,94,41,I,3)});
 scope(-183,332-62*e(.48),-.054+(.4*(1-e(.48))),1,()=>{
  ctr(-7,0,412,32,6,lin(-16,32,'#ffd766','#d7991e'));ctr(-233,0,61,31,7,'#d48072');ctr(-203,0,31,33,2,gr);
  path([197,-16,245,0,197,16],'#dba772');path([231,-5,247,0,231,5],I)
 },e(.46))
},
M10: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1350);const k=u(.1,.47);
 panel(0,34,792,924,28,'#a88852');for(let z=3;z>=0;z--)panel(z*3,z*8+22,783,907,22,F,.17);
 if(k>.93)txt(o.title,-303,-289,68,611,I,'left');slab(-187,651);
 for(let i=0;i<3;i++){
  const p=e(.396+i*.123,.225);
  if(Math.cos(k*π*.5)*884>310+i*157)continue;scope(40-40*p,-69+i*157,0,1,()=>{
   dot(-278,0,40,i===0?A:I);txt(i+1,-278,-1,39,56,F);txt(it(i),-195,0,49,478,I,'left');slab(84,613)
  },p)
 }
 ctx.save();ctx.translate(0,-401);ctx.scale(1,Math.max(.001,Math.cos(k*π*.5)));
 ctr(0,431,782,906,20,N);rect(-293,160,83,8,4,G);txt(o.subtitle,-301,300,84,613,F,'left');
 for(let j=0;j<6;j++)rect(-303+j*43,683,20,45,1,j%2?G:V);ctx.restore();
 for(let j=0;j<7;j++){
  const x=-304+j*101;
  dot(x,-362,19,'#655741');ctr(x,-409,21,115,9,lin(-460,104,'#6b6459','#efe5cb',39))
 }
},
M11: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=[o.accent,tint(o.accent,.18),tint(o.accent,.32),'#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1180);const choose=o.入选||[];
 for(let i=0;i<2;i++){
  panel((i-.5)*465,0,439,925,31,i?N:F);
  txt(i?o.subtitle:o.title,(i-.5)*465,-354,51,359,i?V:I);
  for(let j=0;j<(i?3:5);j++)ctr((i-.5)*465,-172+j*125,363,103,16,i?'#ffffff16':'#e9e3d7')
 }
 for(let i=0;i<5;i++){
  const j=choose.indexOf(it(i)),p=j>=0&&j<3?u(.042+j*.19,.314):0;
  const q=Math.sin(p*π);
  scope(-232+465*p,-172+125*(i+(j-i)*p)-q*102,-q*.174,1+.083*q,()=>{
   panel(0,0,361,102,13,p>.94?tint(o.accent,.80):V,.45);ctr(-130,0,23,48,5,colors[i]);txt(it(i),-88,0,38,183,I,'left');
   if(j>=0&&j<3)check(128,0,u(.349+j*.19,.112))
  })
 }
},
M12: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=[o.accent,tint(o.accent,.18),tint(o.accent,.32),'#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1220);const a=u(.023,.302);
 ctx.translate(0,(a-1)*156);
 const kraft=lin(-352,701,'#e0c89c','#b08d5d',347);
 panel(0,201,755,414,15,kraft,1.05);ctr(-191,30,212,112,16,'#b59365');
 if(a>.5){
  ctx.save();ctx.scale(1,Math.max(.001,-Math.cos(π*a)));
  panel(0,-195,747,389,15,kraft,.52);
  scope(144,-250,-.067,1,()=>{
   panel(0,0,289,189,2,F,.52);txt(o.title,-109,-50,33,210,I,'left');
   for(let i=0;i<3;i++){ctr(-100,-4+i*32,18,18,1,colors[i]);txt(it(i),-72,-4+i*32,24,188,I,'left')}
  });ctx.restore()
 }
 const n=Math.min(16,words.length);
 for(let i=0;i<n;i++){
  const v=n===1?.5:i/(n-1),angle=(v-.5)*1.93*e(.244+(1-v)*.204,.379);
  scope(0,391-30*Math.sin(v*π),angle,1,()=>{
   panel(0,-174,248,388,4,'#fffef8',.29);ctr(0,-352,248,28,2,colors[i%4]);
   const name=Array.from(it(i));
   if(a>=.5&&(i===n-1||e(.244+(1-v)*.204,.379)>.75)){if(name.length<=4)name.forEach((z,j)=>txt(z,-87,-307+38*j,34,38));else if(i===n-1)txt(it(i),0,-287,34,207);else txt(it(i),-85,-308,29,44)}
   for(let j=0;j<4;j++)rect(-40,-231+39*j,j===3?92:122,5,1,'#d7d6d2');
   if(a>=.5&&i===n-1)txt('No. '+(i+1),85,-33,22,116,gr,'right')
  })
 }
 if(a<.5){
  ctx.save();ctx.scale(1,Math.max(.001,Math.cos(π*a)));panel(0,209,761,427,13,kraft);
  ctr(0,200,294,161,6,F);txt(o.title,0,201,58,255);ctx.restore()
 }
},
M2: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1250,true);
 const zoom=u(.61,.34);
 ctx.scale(1+.101*zoom,1+.101*zoom);ctx.translate(-9*zoom,-54*zoom);
 panel(0,0,942,942,29,'#926541');ctr(0,0,898,898,24,'#423d36');
 for(let j=0;j<32;j++)for(let i=0;i<32;i++)dot(i*27-416,j*27-416,1.7,'#d0b08b4d');
 txt(o.title,0,-337,55,770,F);
 const pts=[[-210,-108,-.12],[188,8,.09],[-78,262,-.045]];
 pts.forEach(([x,y,r],i)=>{
  const a=e(i*.17,.24),q=u(.09+i*.17,.22);
  scope(x,y+73*(1-a),r-.3*(1-a),.83+.17*a,()=>{
   panel(0,0,344,198,3, i===2?'#ffe29a':'#faf1dc');
   txt(it(i),0,8,47,306);line(-119,58,84,58,i===2?A:'#cfbd9a',4)
  },a);
  const [x0,y0]=pts[Math.max(0,i-1)];
  const pin=x+(i===1?-130:0),prev=x0+(i===2?-130:0);
  if(i)line(prev,y0-77,prev+(pin-prev)*q,y0-77+(y-y0)*q,'#e14536',6);
  shiny(pin,y-77,15*e(i*.17+.07,.11),'#fb573a')
 })
},
M20: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1030);const p=u(.026,.425),z=u(.355,.403);
 ctx.translate(0,-111+278*z);ctx.scale(.99+.08*z,.99+.08*z);
 scope(0,118,0,1,()=>{
  panel(0,124,870,301,27,'#b1b0ac');
  for(let j=0;j<4;j++)for(let i=0;i<13;i++)ctr((i-6)*61,j*36+13,56,29,4,'#eeeee9');
  ctr(0,195,316,108,13,'#c8c7c2')
 });
 ctx.save();ctx.translate(0,120);ctx.scale(1,.44+.56*p);
 ctx.scale(1,Math.max(.001,Math.abs(Math.cos(π*p))));
 if(p<.5){panel(0,290,915,624,29,'#c1c1bc');ctr(0,295,97,71,20,'#e6e4da')}
 else{
  panel(0,-324,913,657,31,'#22232a');ctr(0,-324,865,602,15,'#f8f7f4');dot(0,-640,5,gr);
  txt(o.title,-327,-523,52,667,I,'left');rect(-326,-478,89*e(.4),7,2,G);
  for(let j=0;j<3;j++){
   const k=e(.37+j*.145,.201);
   scope(0,-361+119*j+36*(1-k),0,1,()=>{
    if(j===1)ctr(0,0,761,112,20,G);
    panel(0,0,753,104,17,V,.4);tag(-264,0,157,o.标签?.[j],[A,G,'#80a9d4'][j],j===0?V:I);
    txt(it(j),-149,0,34,489,I,'left')
   },k)
  }
  cursor(317-102*u(.55,.242),-65-171*u(.55,.242),at(.77,.146))
 }ctx.restore()
},
M21: function draw(ctx,t,o,env){
 const {font,W,H}=env;
  ctx.save();
  const ink = o.ink || '#192e43', accent = o.accent || '#be502c';
  const items = (o.items || []).slice(0, 3);
  const unit = x => Math.max(0, Math.min(1, x));
  const smooth = x => unit(x) ** 2 * (3 - 2 * unit(x));
  const paper = o.paper || '#f4efdf';
  function rect(x, y, w, h, r, fill) {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  }
  function label(txt, x, y, maxWidth, px, weight, color) {
    if (!txt) return;
    ctx.font = weight + ' ' + px + 'px ' + font;
    px *= Math.min(1, maxWidth / Math.max(1, ctx.measureText(txt).width));
    ctx.font = weight + ' ' + px + 'px ' + font;
    ctx.fillStyle = color;
    ctx.fillText(txt, x, y, maxWidth);
  }
  const enter = 1 - (1 - unit(t / .24)) ** 4;
  const h = 278 + 160 * items.length, top = -h / 2;
  const fit = Math.min(1, H / (h + 148));
  ctx.translate(W / 2, H / 2 + 45 * fit * (1 - enter));
  ctx.scale(fit, fit);
  ctx.rotate((1 - enter) * -.028);
  ctx.save();
  ctx.shadowColor = '#472f1938'; ctx.shadowOffsetY = 23 * fit; ctx.shadowBlur = 49 * fit;
  rect(-449, top + 6, 898, h, 48, '#c8b99f');
  ctx.restore();
  const face = ctx.createLinearGradient(-450, top, 450, top + h);
  face.addColorStop(0, '#ffffff'); face.addColorStop(1, '#fffaf1');
  rect(-450, top, 900, h, 48, face);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const head = top + (o.subtitle ? 91 : 115);
  label(o.title, -373, head, 627, 71, 800, ink);
  label(o.subtitle, -371, top + 171, 735, 34, 500, '#655f56');
  // Header sliders mirror the state changes on the three rows.
  for (let i = 0; i < items.length; i++) {
    const p = (t - .16 - .20 * i) / .155;
    const on = smooth(p);
    const sy = head + (i - 1) * 23;
    rect(286, sy - 3, 84, 6, 3, '#ded7ca');
    rect(286, sy - 3, 15 + on * 52, 6, 3, accent);
    rect(292 + on * 52, sy - 9, 18, 18, 9, accent);
    const cy = top + 316 + 160 * i;
    ctx.fillStyle = i === 0 ? '#cfc8b8' : '#ebe5d9';
    ctx.fillRect(-373, cy - 80, 746, i === 0 ? 3 : 2);
    label(items[i], -370, cy, 523, 51, 650, ink);
    ctx.save();
    ctx.translate(285, cy);
    const pulse = Math.sin(unit(p) * Math.PI);
    ctx.scale(1 + .04 * pulse, 1 + .04 * pulse);
    rect(-84, -45, 168, 90, 45, '#dcdedc');
    ctx.globalAlpha = on;
    rect(-84, -45, 168, 90, 45, accent);
    ctx.globalAlpha = 1;
    const bevel = ctx.createLinearGradient(0, -45, 0, 45);
    bevel.addColorStop(0, '#0000002b'); bevel.addColorStop(.2, '#ffffff0b');
    bevel.addColorStop(1, '#00000009');
    rect(-84, -45, 168, 90, 45, bevel);
    ctx.translate(-39 + 78 * on, 0);
    ctx.save();
    ctx.shadowColor = '#35230657'; ctx.shadowOffsetY = 4 * fit; ctx.shadowBlur = 8 * fit;
    const pearl = ctx.createLinearGradient(0, -36, 0, 36);
    pearl.addColorStop(0, '#fff'); pearl.addColorStop(1, '#f7f4eb');
    rect(-36, -36, 72, 72, 36, pearl);
    ctx.restore();
    ctx.strokeStyle = accent; ctx.lineWidth = 6.5;
    ctx.setLineDash([55, 55]); ctx.lineDashOffset = 55 * (1 - smooth((p - .46) / .7));
    ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(-4, 11); ctx.lineTo(16, -12); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
},
M3: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=[o.accent,tint(o.accent,.18),tint(o.accent,.32),'#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1190); txt(o.title,0,-426,77,852);
 for(let i=2;i>=0;i--){
  const a=u(.15+i*.236,.341),side=i===0?-1:1;
  const f=i===2?0:a;
  const motion=1-u(.53,.24);
  scope(f*side*695,i*18*motion+84*Math.sin(f*π),i*.035*motion+side*.64*f,.97+.03*a,()=>{
   panel(0,0,642,630,37);
   ctr(0,-251,566,66,18,colors[i]);if(!i||u(.15+(i-1)*.236,.341)>.41){txt('0'+(i+1),0,-251,35,280,V);txt(it(i),0,-13,89,536)}slab(120,503);
   if(i!==2){for(let j=0;j<3;j++)dot(-17+17*j,209,5.5,gr)}
   else scope(0,213,0,e(.676),()=>{tag(0,0,248,o.subtitle,teal);check(165,0)})
  },1-u(.21+i*.236,.25)*(i===2?0:1))
 }
},
M4: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1050,true);
 const a=e(0,.537);
 scope(0,12,-.19*(1-a)-.028,1,()=>{
  ctx.transform(.88+.12*a,0,.11*(1-a),1,0,0);
  panel(0,0,926,598,42,lin(-299,596,'#7d8280','#b89f78'));
  ctr(0,0,903,579,32,o.ink);
  for(const x of [-415,415])for(const y of [-253,253])shiny(x,y,11,'#959894');
  txt(o.title,-352,-178,55,461,V,'left');
  const s=e(.67,.19);
  scope(262,-172,0,.94+.06*s,()=>tag(0,0,226,o.subtitle,'#123e2c',tint(o.accent,.5)),s);
  line(-365,-93,365,-93,'#ffffff28',3);
  for(let i=0;i<3;i++){
   const q=u(.13+i*.21,.129),x=(i-1)*246;
   txt(it(i),x,1,38,210,'#dce1e8');dot(x,133,55,'#464953');dot(x,133,49,'#070e13');dot(x,133,37,'#27433b');
   scope(x,133,0,1,()=>{glow(0,0,137,o.accent+'75');dot(0,0,37,o.accent);glow(0,0,39,'#edffbe')},q);dot(x-14,119,8,'#ffffff96')
  }
  ctr(0,327,486,71,13,lin(291,70,'#9f774f','#4e3527'))
 })
},
M5: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1270);
 const a=e(0,.36),r=.61*Math.exp(-3.5*t)*Math.cos(15*t);
 ctx.translate(0,-615-761*(1-a));ctx.rotate(r);
 line(0,-1600,0,235,'#866345',10);
 scope(0,490,0,1,()=>{
  ctx.save();ctx.shadowColor='#44300e43';ctx.shadowBlur=34;ctx.shadowOffsetY=27;
  path([-302,-204,-162,-345,162,-345,302,-204,302,371,-302,371],F);
  ctx.restore();
  dot(0,-257,40,'#c59e4c');dot(0,-257,29,'#564128');line(0,-357,0,-260,'#b5956d',9);
  txt(o.title,0,-94,77,534);txt(o.subtitle,0,-4,41,479,gr);
  for(let i=-12;i<13;i++)line(i*21-6,66,i*21+6,66,'#bcb3a1',3);
  scope(0,179,0,.85+.15*e(.37),()=>txt(o.result,0,0,107,530,A),e(.37));
  for(let i=0;i<48;i++)rect(i*8-190,274,2+(i*19)%6,37,0,I)
 })
},
M6: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1230);const vals=Array.from({length:3},(_,i)=>Math.max(0,Number(o.金额?.[i])||0));
 const money=n=>'¥ '+n.toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
 scope(0,113*(1-e(0)),.054*(1-e(0)),1,()=>{
  panel(0,0,789,956,8);for(let i=0;i<27;i++)path([i*29-392,477,i*29-377,496,i*29-362,477],F);
  txt(o.title,0,-352,70,675);slab(-250,646);
  for(let i=0;i<3;i++){
   const a=e(.09+.131*i,.21);
   scope(0,-148+128*i+27*(1-a),0,1,()=>{
    txt(it(i),-311,0,45,269,I,'left',600);txt(money(vals[i]),311,0,45,323,I,'right')},a)
  }
  for(let i=0;i<30;i++)line(-324+i*22,204,-311+i*22,204,'#a8a79e',3);
  const q=e(.49,.365);ctr(0,328,685,156,15,'#f7e6d3');txt('合计',-308,328,47,130,A,'left');
  txt(money(vals.reduce((s,x)=>s+x,0)*q),303,328,70,477,A,'right')
 })
},
M7: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1260); const z=u(.16,.53);
 scope(0,0,-.056,1,()=>{
  panel(0,0,740,970,6);txt(o.title,-306,-377,52,638,I,'left');
  for(let j=0;j<12;j++)rect(-295,-263+j*56,j%4===3?367:585,11,5,'#e2ded6')
 });
 const data=Array.from({length:7},(_,i)=>Math.max(0,Number(o.数值?.[i])||0)),max=Math.max(.01,...data);
 scope(0,113-148*z,-.056+.092*z,.651+.349*z,()=>{
  panel(0,0,906,563,15,F,.32+z*1.3);txt(o.subtitle,-398,-199,41,771,I,'left');
  for(let j=0;j<4;j++)line(-384,159-86*j,384,159-86*j,'#e9e4da');
  data.forEach((n,i)=>{
   const x=105*(i-3),h=240*n/max*e(.22+.056*i),c=n===max?A:N;
   ctr(x,159-h/2,54,h,6,c);txt(it(i),x,209,32,82,gr);txt(n,x,131-h,32,91,c)
  })
 })
},
M8: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1280);
 const src=o.原件||[],dst=o.摘要||[];
 const doc=(y,orig)=>{
  const a=e(orig?.053:0,.31);
  scope(0,y+(orig?-350:214)*(1-a),orig?-.025:.014,1,()=>{
   panel(0,0,832,472,23);txt(orig?o.title:'核对摘要',-347,-156,55,532,I,'left');
   if(orig){ctx.beginPath();ctx.roundRect(274,-281,39,159,20);ctx.strokeStyle='#97938c';ctx.lineWidth=7;ctx.stroke();txt('原件',152,-150,33,124,gr)}
   slab(-97,701);
   for(let i=0;i<3;i++){
    const p=e(.28+i*.184,.174),same=src[i]===dst[i],yy=i*91-34;
    scope(0,yy,0,1,()=>{
     if(orig)ctr(137,0,265,68,14,'#dfefe3');
     else{ctr(0,0,741,78,13,same?'#eaf4ee':'#f9dccb');if(same)check(310,0,1);else{dot(310,0,24,A);txt('!',310,0,34,30,V)}}
    },p);
    txt(it(i),-336,yy,39,325,I,'left');txt((orig?src:dst)[i],236,yy,40,208,I,'right')
   }
  },a)
 };
 doc(260,false);doc(-257,true)
},
M9: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1180);
 txt(o.title,0,404,67,878);
 for(const j of [0,2,1]){
  const p=e(j===0?0:j===2?.18:.345,.325),side=j-1;
  scope(side*246*p,(1-p)*-361+(j===1?14:-92),side*.258-.27*(1-p),j===1?.78+p*.22:.74,()=>{
   panel(0,0,618,548,5);
   ctx.save();ctx.beginPath();ctx.rect(-288,-253,576,393);ctx.clip();
   ctr(0,-50,580,412,1,lin(-250,373,['#7394a8','#7fbcbc','#ce7962'][j],['#e5daac','#f3e6b7','#ffd37a'][j]));
   dot(-112+114*j,-92,56,tint(o.accent,.66));
   for(let l=0;l<4;l++){
    const ps=[-312,171];for(let x=-312;x<=318;x+=10)ps.push(x,-31+43*l+Math.sin(x/78+l*2+j)*36+Math.cos(x/26+j)*6);
    ps.push(318,171);path(ps,['#99b2ac','#5b8c8b','#487980','#254557'][l])
   }
   ctx.restore();txt(it(j),side===1?268:-268,201,42,side?106:510,I,side===1?'right':'left')
  },p)
 }
 scope(0,-243,-.129,e(.69,.16),()=>ctr(0,0,251,71,2,o.accent+'92'))
},
Q1: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N=o.ink,G=tint(o.accent,.23),V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1240,true);const q=e(.03,.464);
 for(let i=3;i>=0;i--){
  const x=-106-126*q,y=(i-1.5)*(35+226*q),a=e(.21+i*.127,.225);
  scope(x,y,0,1,()=>{
   ctx.transform(.82,.309,-.67,.35,0,0);
   for(let h=20;h>=0;h-=4)ctr(h,h,355,269,26,h?(i?'#111938':'#c3c0bb'):[F,'#38497b','#1d2445','#303963'][i]);
   const block=(x,y,w,h,c,r=7)=>{ctr(x,y,w,h,r,c===G?'#9a6817':'#c9c4b7');ctr(x-11,y-11,w,h,r,c)};
   if(!i){
    for(let j=0;j<3;j++)dot(-143+21*j,-107,6,colors[j]);
    ctr(-43,-61,187,16,6,N);for(let j=0;j<3;j++)ctr(-19,-19+j*29,234,7,4,'#c7c3bc');block(85,81,122,47,G,23)
   }else if(i===1){line(-125,0,125,0,V,4);for(let j=-1;j<=1;j++)block(j*109,0,64,64,j?F:G,32)}
   else if(i===2){
    const l=e(.342,.219)*(1-u(.66,.33)*.67);
    for(let j=-2;j<=2;j++){line(-125,j*25,125,j*25,G,2);line(j*25,-93,j*25,93,G,2)}
    glow(0,0,197,'#f8b41777');scope(0,0,0,1,()=>glow(-11,-11,223,'#fdd266cc'),l);
    block(0,0,127,127,G,23);txt('✦',-11,-9,68,94,N)
   }else for(let j=0;j<12;j++)block(j%4*74-102,Math.floor(j/4)*76-69,60,60,F,12)
  });
  scope(0,y,0,1,()=>{
   dot(42,0,8,G);line(42,0,112,-20,G,4);ctr(286,-17,328,132,18,'#b9994e');ctr(286,-17,325,129,17,o.ink);
   ctr(143,-18,6,84,3,G);txt(it(i),165,-43,51,264,V,'left');txt(o.说明?.[i],165,9,27,270,'#cad4e3','left',500)
  },a)
 }
},
Q2: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=[o.accent,tint(o.accent,.18),tint(o.accent,.32),'#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1130);txt(o.title,0,-394,73,879);
 const a=u(.01,.83)*π*4/3;
 const layout=Array.from({length:6},(_,i)=>{const rot=i*π/3+a;return{i,x:Math.sin(rot),z:Math.cos(rot)}});
 layout.sort((a,b)=>a.z-b.z).forEach(({i,x,z})=>{
  scope(364*x,39+168*z,-x*.096,.823+.223*z,()=>{
   const c=colors[i];panel(0,0,293,361,23,V,1.28);
   ctx.save();ctx.beginPath();ctx.roundRect(-146,-180,292,360,23);ctx.clip();rect(-149,-187,302,205,0,c);
   txt(['◷','✎','▦','☰','+','▥'][i],0,-80,95,131,V);ctx.restore();
   if(z>-.02)txt(it(i),0,94,43,243)
  })
 })
},
Q3: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G=tint(o.accent,.23),V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1000,true);
 const a=e(0,.47),q=u(.15,.447);
 [[-295,-330,'#f9bc2b8b'],[391,-299,'#6b76ffb2'],[-348,273,'#22bc9c88'],[291,384,'#e26e43a1']].forEach(([x,y,c],i)=>glow(x+66*Math.cos(i+3*t),y,421,c));
 scope(0,0,-.216*(1-a),.75+.25*a,()=>{
  ctr(0,0,830,433,36,'#e4f0ff98');ctr(0,0,821,425,32,lin(-215,437,o.ink,'#132045',266));
  ctx.save();ctx.globalAlpha*=q;txt(o.title,-329,-117,38,625,'#bac6dc','left',550);
  txt(o.result,-336,-9,91,639,tint(o.accent,.44),'left');
  txt(o.subtitle,-326,112,36,416,V,'left',600);ctx.restore();
  for(let j=0;j<6;j++){const h=(j*16+20)*e(.31+j*.066,.224);rect(115+37*j,144-h,25,h,4,j<5?'#747da9':G)}
  scope(0,0,0,1,()=>{ctr(0,0,834,433,36,'#949dbe');glow(-145,-3,151,'#ebc983');glow(220,-38,203,'#fffce94f')},1-q);
  ctx.save();ctx.beginPath();ctx.roundRect(-414,-216,828,432,36);ctx.clip();ctx.translate(-562+1170*u(.35,.397),0);ctx.rotate(.45);ctr(0,0,77,811,3,'#ffffff49');ctr(63,0,24,811,3,'#ffffff22');ctx.restore()
 })
},
Q5: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G=tint(o.accent,.23),V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1350);txt(o.title,0,-491,78,872);txt(o.subtitle,0,-397,39,826,gr,'center',500);
 ctx.translate(0,105);
 const a=e(.04,.524),w=t*1.83;glow(0,0,523,'#fff9d4b3');
 for(let i=0;i<820;i++){
  const y=1-i/410,th=i*2.39996+w*.37,x=Math.cos(th)*Math.sqrt(1-y*y);
  dot(425*x*a,425*y*a,1.83,'#54514944')
 }
 for(let i=-1;i<=1;i++){
  ctx.beginPath();ctx.ellipse(0,0,421*a,133*a,i*.663,0,2*π);ctx.strokeStyle='#5b586522';ctx.lineWidth=2;ctx.stroke()
 }
 const positions=[];
 for(let j=0;j<12;j++){
  const r=j*1.571+w+(j%3)*.11,phi=(Math.floor(j/4)-1)*.663,x=425*Math.cos(r)*a,y=133*Math.sin(r)*a,z=1.2*Math.sin(r);
  positions.push({x:x*Math.cos(phi)-y*Math.sin(phi),y:x*Math.sin(phi)+y*Math.cos(phi),z,j})
 }
 positions.push({x:0,y:0,z:0,j:-1});
 positions.sort((a,b)=>a.z-b.z).forEach(({x,y,z,j})=>{
  if(j===-1){
   const g=ctx.createRadialGradient(-63,-74,2,0,0,181);
   g.addColorStop(0,'#ffffff');g.addColorStop(.07,'#7f8cab');g.addColorStop(.34,'#354678');g.addColorStop(.86,'#17254f');g.addColorStop(1,'#2b3971');dot(0,0,181,g);glow(0,0,105,'#ffbb3b9f');txt('✦',0,0,122,187,G);return
  }
  scope(x,y,0,(1+.271*z)*a,()=>{
   const c=colors[j%6];panel(0,0,110,110,27,c,.55);ctr(0,-19,105,61,21,'#ffffff11');
   if(j%4===0){
    ctx.strokeStyle=V;ctx.lineWidth=6;ctx.strokeRect(-29,-21,58,42);path([-29,-21,0,3,29,-21],V,6)
   }else if(j%4===1){for(let k=0;k<9;k++)ctr(k%3*21-21,Math.floor(k/3)*21-21,15,15,3,V)}
   else if(j%4===2){for(let k=0;k<3;k++){const h=25+17*k;ctr(k*23-23,27-h/2,14,h,3,V)}line(-33,27,33,27,V,4)}
   else {ctx.strokeStyle=V;ctx.lineWidth=5;ctx.strokeRect(-23,-29,46,58);for(let i=-1;i<=1;i++)line(-12,i*11,12,i*11,V,4)}
  })
 })
},
Q6: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1300);
 const p=e(0,.417);
 scope(0,107*(1-p),-.15*(1-p)+.047,.902+.09*p,()=>{
  device();txt(o.title,0,-422,42,355);path([-202,-440,-222,-423,-202,-406],I,5);
  line(-264,-371,264,-371);txt('09:40',0,-316,23,220,gr);
  for(let i=0;i<5;i++){
   const k=e(.072+.153*i,.189),s=i%2?1:-1;
   scope(s*204,-216+132*i,-.111*s*(1-k),.63+.37*k,()=>{
    ctr(0,0,78,78,19,i%2?'#7b8eae':o.accent);dot(0,-11,13,F);ctr(0,15,39,19,10,F);
    const w=Math.min(331,46+Array.from(it(i)).length*36),c=i%2?tint(o.accent,.67):V;
    ctr(-s*(66+w/2),0,w,86,15,c);
    path([-s*54,0,-s*71,-11,-s*71,12],c);
    txt(it(i),-s*(66+w/2),0,35,w-39,I,'center',550)
   },k)
  }
  ctr(0,417,401,75,31,V);dot(-152,417,9,'#b8b8bf');dot(-121,417,9,'#b8b8bf');dot(-90,417,9,'#b8b8bf')
 })
},
Q7: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1360);
 scope(0,165*(1-e(0)),.28-.15*e(.07),.94+.06*e(0),()=>{
  device();
  ctx.save();ctx.beginPath();ctx.roundRect(-269,-544,538,1088,66);ctx.clip();
  ctr(0,0,548,1100,0,lin(-550,1080,o.ink,'#233a5e',137));
  for(let j=0;j<7;j++)glow(151*Math.cos(j*4+t),245*Math.sin(j*7+t),133,'#e0a64734');
  const a=u(.13,.129);
  ctr(-157,-493,119,47,22,a>.5?o.accent:'#55565b');txt('00:0'+Math.floor(3.04*at(.19,.81)),-157,-494,27,94,V);
  ctr(0,-499,135,43,22,'#070912');
  const h=70-92*u(.15,.722);
  txt(o.title,0,h-272,61,453,F);
  for(let j=0;j<3;j++){
   const y=h-151+j*129,q=e(.18+j*.209);
   ctr(0,y,449,109,16,'#ffffff1c');txt(it(j),-108,y,35,301,V,'left',550);dot(-165,y,23,'#07152f');check(-165,y,q)
  }
  line(-209,294,209,294,'#ffffff62',7);line(-209,294,-209+418*at(.166,.812),294,V,7);
  dot(0,412,84,V);dot(0,412,78,'#13172b');const r=65-22*a;ctr(0,412,r*2,r*2,65-53*a,o.accent);ctr(0,512,179,9,4,F);
  ctx.restore()
 })
},
Q8: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G=tint(o.accent,.23),V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1200,true);
 const p=u(.07,.382);
 for(let j=0;j<4;j++){
  const sx=j%2===0?-1:1,sy=j<2?-1:1;
  scope(sx*(233+90*t)*(1-p),sy*(219+43*Math.sin(6*t+j))*(1-p),sx*(.15-.41*p),1-.46*p,()=>{
   panel(0,0,361,213,13,F);if(p<.56)txt(it(j),-132,-32,42,284,I,'left');rect(-131,34,224,10,5,'#b4bbc6');rect(-131,58,137,10,5,'#d5d8db')
  },1-p)
 }
 const q=e(.247,.288);
 scope(0,98*(1-q),.122*(1-q),.61+.39*q,()=>{
  panel(0,0,893,608,43,lin(-290,574,'#fffef9','#f3ebd7',216));
  tag(-209,-200,341,o.title,G,I);
  const chars=Array.from(o.text||'');
  txt('搜索　'+chars.slice(0,Math.ceil(chars.length*at(.41,.315))).join(''),-367,-46,69,742,I,'left');
  txt(words.slice(0,4).join(' · '),-367,49,36,741,gr,'left',500);
  scope(-236,194,0,.91+.09*e(.72,.18),()=>tag(0,0,264,o.result,N,tint(o.accent,.42)),e(.72,.18))
 },q)
},
R1: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const c=ctx,PI=Math.PI,tau=2*PI,wide=H<995;
  const {accent:hot,ink,paper,title='',subtitle='',result='',items=[]}=o;
  const k0=Math.min(1,H/1140);
  const spring=(a,b)=>{const q=clamp((t-a)/(b-a))-1;return 1+q*q*(2.4*q+1.4)};
  const e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a));
  function group(x,y,k,r,a,fn){
    if(k<=0||a<=0)return;
    c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function grad(x,y,u,v,...cols){
    const g=c.createLinearGradient(x,y,u,v);
    cols.forEach((color,i)=>g.addColorStop(i/(cols.length-1),color));return g
  }
  function path(d,fill,stroke,w=4){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineJoin='round';c.lineCap='round';c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  function orb(x,y,rx,ry,color,r=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,r,0,tau);c.fill()
  }
  function shade(x,y,w,h,r,col){
    c.save();c.shadowColor='#22150f40';c.shadowOffsetY=14*k0;c.shadowBlur=33*k0;rect(x,y,w,h,r,col);c.restore()
  }
  function txt(v,x,y,z,w,col=ink,bold=800){label(v,x,y,z,w,col,bold)}
  // Standalone editorial illustration. Logical box x=-414…414, y=0…1010.
  function presenter(x,scale,outline=false){
    group(x,H,scale,0,1,()=>{
      c.translate(0,-1010);
      const hair='#212438',deep='#171f35',skin='#f1ae85',blush='#cf715c',light='#ffe2b6';
      const body='M-414 1046 L-397 786 Q-389 610 -313 564 L-143 486 L-99 438 L95 438 L138 486 L313 564 Q384 605 393 788 L414 1046 Z';
      const head='M-151 204 Q-177 182 -164 127 Q-154 77 -116 69 Q-118 39 -63 18 C17 -11 105 32 136 5 L129 45 Q196 81 158 211 Q179 200 180 241 Q176 289 150 290 C143 350 109 390 76 402 L76 497 L-76 497 L-76 402 C-127 375 -144 323 -150 290 Q-177 284 -182 243 Q-180 204 -151 204Z';
      if(outline){
        c.save();c.shadowColor='#5334204f';c.shadowOffsetY=6;c.shadowBlur=19;
        path(head,'#fffdf9','#fffdf9',23);path(body,'#fffdf9','#fffdf9',23);c.restore()
      }
      // Navy work jacket, seams, ivory shirt and folded collar.
      path(body,grad(-390,540,380,990,'#526c83','#31485e','#29405a','#182839'));
      path('M-313 565 Q-234 637 -225 783 L-207 1040 L-417 1040 L-389 724 Q-379 608 -313 565Z',grad(-421,657,-252,850,'#648097','#334b61','#243b52'));
      path('M317 568 C257 605 236 743 236 824 L210 1040 L413 1040 L394 754 Q385 618 317 568Z',grad(404,600,248,763,'#495f77','#25384f'));
      path('M-313 582 C-231 661 -250 826 -233 947 M323 578 Q260 658 245 828',null,'#1c30486b',5);
      path('M-135 507 L-87 456 L87 456 L135 507 L48 1050 L-88 1050Z',grad(-43,530,112,943,'#fff9df','#f3eacf','#dacfb5'));
      path('M-83 343 L83 343 L90 500 Q0 570 -87 497Z',grad(0,360,0,522,'#9c5148','#dd876a','#f3ac81'));
      path('M-91 489 Q-10 561 91 489 L80 529 Q-2 584 -81 529Z','#f7e9c9');
      path('M-95 443 L-145 486 L-205 653 L-132 614 L-58 1050 L-27 1050 L-74 552Z','#263d55');
      path('M-95 443 L-145 486 L-202 635 L-122 601 L-74 682 L-78 552Z',grad(-174,469,-67,675,'#89a0af','#56728c','#344f68'));
      path('M96 443 L144 486 L202 650 L136 609 L74 1050 L29 1050 L79 542Z','#20344b');
      path('M95 443 L144 486 L197 634 L124 602 L75 680 L78 552Z',grad(80,471,166,671,'#8097aa','#536f88','#2c455e'));
      path('M-90 455 L-81 541 L-80 655 L-122 594 L-191 623 M92 455 L82 544 L81 650 L124 594 L185 623',null,'#d6e6e964',2.5);
      path('M-126 621 L-66 1050 M129 620 L58 1050',null,'#cdd7d747',2.6);
      path('M-304 762 L-144 751 L-136 924 Q-215 963 -289 928Z','#2c465e','#95abbd46',3);
      path('M-301 764 L-143 754 L-143 802 L-216 826 L-296 807Z','#48647e','#94a9ba70',3);
      orb(-218,799,9,9,'#172740');orb(-219,797,6,6,'#d2b784');
      // Ear details and soft jaw planes.
      for(const side of [-1,1]){
        orb(152*side,245,30,47,skin,side*.23);orb(153*side,246,15,29,blush,side*.23);
        orb(151*side,254,12,20,'#e69676',side*.23)
      }
      path('M-153 168 Q-137 51 -27 61 Q125 38 154 167 L138 291 C126 364 52 415 7 421 C-52 425 -128 364 -141 291Z',grad(-117,131,152,328,'#f9c299','#ffd3ac','#f3b98e','#eb9775'));
      path('M-148 157 Q-31 58 130 153 L149 224 L150 172 Q132 48 12 78 Q-90 72 -148 157Z','#c87e5a65');
      path('M-141 289 Q-64 400 28 395 Q83 390 123 334 Q73 414 7 421 Q-42 426 -98 373 Q-132 342 -141 289Z','#c4775e50');
      // Shaped forelock, sideburns and highlights.
      path('M-137 245 C-169 218 -183 120 -154 92 Q-142 62 -112 65 Q-122 34 -68 16 C-5 -10 83 37 137 5 L132 44 Q202 71 151 218 L138 240 L128 171 Q124 134 90 108 C70 136 -34 151 -77 126 Q-94 144 -123 148Z',grad(-117,24,62,231,'#344056','#232939','#161d2c'));
      path('M-118 97 Q-104 66 -56 57 Q-8 52 55 62 Q-35 47 -50 37 Q-82 27 -115 58 L-109 66 Q-138 68 -144 101Z','#59698171');
      path('M-76 104 C-17 125 97 94 122 55 Q108 104 31 117 Q-37 124 -76 104Z','#3d4c624f');
      path('M-90 61 C-57 30 -13 54 45 49 M-64 79 C-23 85 69 82 101 57',null,'#7280934f',4);
      // Brows, eyes, nose and smile, timed blink.
      const close=1-.92*Math.exp(-(((t-.46)/.022)**2));
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        path('M26 192 Q64 168 107 185 L111 194 Q69 186 34 202Z',hair);
        orb(71,233,29,15*close,'#fff9ed');
        orb(68,233,12,14*close,'#4e3026');orb(67,232,8,10*close,deep);orb(63,229,3.1,3.1*close,'#fdf7da');
        path('M42 234 Q67 '+(232-30*close)+' 99 234',null,deep,4.5);
        orb(91,277,29,12,'#ec826742',-.08);c.restore()
      }
      path('M3 230 Q5 256 -10 274 Q-15 285 9 285',null,'#cd745a',5);
      path('M-13 289 Q2 295 13 289',null,'#fff1ca',4);
      path('M-47 316 Q-4 329 43 314 Q9 362 -34 331Z','#973f3e');
      path('M-40 319 Q-4 330 36 317 Q9 333 -25 326Z','#fffcef');
      path('M-13 341 Q0 347 16 340',null,'#fa9478',4);
      // Tilted microphone, protective grille and fingers in front of its handle.
      c.save();c.translate(24,512);c.rotate(-.21);
      rect(-36,5,72,338,27,grad(-38,0,41,0,'#0c1827','#475363','#202b38','#0f1420'));
      orb(0,-10,58,64,grad(-52,-65,51,33,'#758495','#536170','#273644'));
      c.save();c.beginPath();c.ellipse(0,-10,54,59,0,0,tau);c.clip();
      for(let i=-18;i<=18;i++){
        path('M-62 '+(i*9-62)+' L62 '+(i*9+62),null,'#15252d8c',2.9);
        path('M-62 '+(i*9+62)+' L62 '+(i*9-62),null,'#ccd6d738',2.2)
      }
      c.restore();
      rect(-59,0,118,10,5,deep);rect(-42,36,84,16,6,'#1c2735');rect(-35,62,70,6,1,'#d9b16b');
      rect(-11,90,22,44,10,deep);orb(0,99,5,5,'#7dd4bc');
      path('M-22 130 Q88 88 102 175 L112 255 L162 309 L86 375 L28 311 Q-8 305 -32 262Z',grad(-31,164,126,298,'#f5b689','#e7946f','#c4735c'));
      path('M83 165 Q105 121 63 105 L21 76 Q-1 66 -10 86 Q-10 104 15 118 L48 139Z',skin,'#c27c62',2.8);
      for(let i=0;i<4;i++){
        c.save();c.translate(i===0?0:i*5,135+i*38);c.rotate((i-1.5)*.06);
        const len=122-i*6;
        rect(-51,-9,len,43,20,'#b76e58');
        rect(-51,-12,len,42,20,grad(-35,-13,-35,24,'#ffcc9f','#f4b283','#e99872'));
        rect(-43,-4,24,17,8,'#f8d3b1');c.restore()
      }
      c.restore();
      path('M139 807 L279 704 Q332 705 393 824 L415 1033 L300 1044 Q201 951 139 807Z',grad(199,749,380,1010,'#688098','#32506a','#20374e'));
      path('M132 820 L282 698 L321 756 L170 878Z','#4b6b82','#6d899f',4);
      path('M147 825 L285 714 M168 858 L303 749',null,'#c6d8db8c',3);
      orb(259,769,10,10,'#1d2d45');orb(258,767,6,6,'#d9be87')
    })
  }
  function caption(msg,progress){
    if(!msg)return;
    const k=Math.min(1,H/930),w=Math.min(929,Math.max(240,Array.from(msg).length*54+97));
    group(W*.5,H-Math.min(H*.133,162)+29*(1-progress),k,0,progress,()=>{
      rect(-w/2,-49,w,98,19,o.ink+'ee');txt(msg,0,-2,49,w-62,o.paper)
    })
  }
  const k=Math.min(1.34,H/1305),y=H-843*k;
  for(const dir of [-1,1]){
    const start=dir===-1?.045:.155,p=spring(start,start+.36);
    const x=W/2+dir*(244+65*k+129*(1-p));
    const sz=Math.min(163,100+51*k);
    group(x,y,Math.max(.23,p),dir*.044,s(start,start+.11),()=>{
      const phrase=dir===-1?title:result;
      c.shadowColor='#160f073d';c.shadowBlur=16;c.shadowOffsetY=6;
      const width=Math.min(363,360*k+140);
      txt(phrase,0,0,sz,width,'#fffdf7',900);
      c.shadowBlur=0;c.shadowOffsetY=0;c.globalAlpha*=s(.42,.66);
      txt(phrase,0,0,sz,width,hot,900)
    })
  }
  presenter(W/2,k);caption(subtitle,e(.48,.75))
},
R2: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const c=ctx,PI=Math.PI,tau=2*PI,wide=H<995;
  const {accent:hot,ink,paper,title='',subtitle='',result='',items=[]}=o;
  const k0=Math.min(1,H/1140);
  const spring=(a,b)=>{const q=clamp((t-a)/(b-a))-1;return 1+q*q*(2.4*q+1.4)};
  const e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a));
  function group(x,y,k,r,a,fn){
    if(k<=0||a<=0)return;
    c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function grad(x,y,u,v,...cols){
    const g=c.createLinearGradient(x,y,u,v);
    cols.forEach((color,i)=>g.addColorStop(i/(cols.length-1),color));return g
  }
  function path(d,fill,stroke,w=4){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineJoin='round';c.lineCap='round';c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  function orb(x,y,rx,ry,color,r=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,r,0,tau);c.fill()
  }
  function shade(x,y,w,h,r,col){
    c.save();c.shadowColor='#22150f40';c.shadowOffsetY=14*k0;c.shadowBlur=33*k0;rect(x,y,w,h,r,col);c.restore()
  }
  function txt(v,x,y,z,w,col=ink,bold=800){label(v,x,y,z,w,col,bold)}
  // Standalone editorial illustration. Logical box x=-414…414, y=0…1010.
  function presenter(x,scale,outline=false){
    group(x,H,scale,0,1,()=>{
      c.translate(0,-1010);
      const hair='#212438',deep='#171f35',skin='#f1ae85',blush='#cf715c',light='#ffe2b6';
      const body='M-414 1046 L-397 786 Q-389 610 -313 564 L-143 486 L-99 438 L95 438 L138 486 L313 564 Q384 605 393 788 L414 1046 Z';
      const head='M-151 204 Q-177 182 -164 127 Q-154 77 -116 69 Q-118 39 -63 18 C17 -11 105 32 136 5 L129 45 Q196 81 158 211 Q179 200 180 241 Q176 289 150 290 C143 350 109 390 76 402 L76 497 L-76 497 L-76 402 C-127 375 -144 323 -150 290 Q-177 284 -182 243 Q-180 204 -151 204Z';
      if(outline){
        c.save();c.shadowColor='#5334204f';c.shadowOffsetY=6;c.shadowBlur=19;
        path(head,'#fffdf9','#fffdf9',23);path(body,'#fffdf9','#fffdf9',23);c.restore()
      }
      // Navy work jacket, seams, ivory shirt and folded collar.
      path(body,grad(-390,540,380,990,'#526c83','#31485e','#29405a','#182839'));
      path('M-313 565 Q-234 637 -225 783 L-207 1040 L-417 1040 L-389 724 Q-379 608 -313 565Z',grad(-421,657,-252,850,'#648097','#334b61','#243b52'));
      path('M317 568 C257 605 236 743 236 824 L210 1040 L413 1040 L394 754 Q385 618 317 568Z',grad(404,600,248,763,'#495f77','#25384f'));
      path('M-313 582 C-231 661 -250 826 -233 947 M323 578 Q260 658 245 828',null,'#1c30486b',5);
      path('M-135 507 L-87 456 L87 456 L135 507 L48 1050 L-88 1050Z',grad(-43,530,112,943,'#fff9df','#f3eacf','#dacfb5'));
      path('M-83 343 L83 343 L90 500 Q0 570 -87 497Z',grad(0,360,0,522,'#9c5148','#dd876a','#f3ac81'));
      path('M-91 489 Q-10 561 91 489 L80 529 Q-2 584 -81 529Z','#f7e9c9');
      path('M-95 443 L-145 486 L-205 653 L-132 614 L-58 1050 L-27 1050 L-74 552Z','#263d55');
      path('M-95 443 L-145 486 L-202 635 L-122 601 L-74 682 L-78 552Z',grad(-174,469,-67,675,'#89a0af','#56728c','#344f68'));
      path('M96 443 L144 486 L202 650 L136 609 L74 1050 L29 1050 L79 542Z','#20344b');
      path('M95 443 L144 486 L197 634 L124 602 L75 680 L78 552Z',grad(80,471,166,671,'#8097aa','#536f88','#2c455e'));
      path('M-90 455 L-81 541 L-80 655 L-122 594 L-191 623 M92 455 L82 544 L81 650 L124 594 L185 623',null,'#d6e6e964',2.5);
      path('M-126 621 L-66 1050 M129 620 L58 1050',null,'#cdd7d747',2.6);
      path('M-304 762 L-144 751 L-136 924 Q-215 963 -289 928Z','#2c465e','#95abbd46',3);
      path('M-301 764 L-143 754 L-143 802 L-216 826 L-296 807Z','#48647e','#94a9ba70',3);
      orb(-218,799,9,9,'#172740');orb(-219,797,6,6,'#d2b784');
      // Ear details and soft jaw planes.
      for(const side of [-1,1]){
        orb(152*side,245,30,47,skin,side*.23);orb(153*side,246,15,29,blush,side*.23);
        orb(151*side,254,12,20,'#e69676',side*.23)
      }
      path('M-153 168 Q-137 51 -27 61 Q125 38 154 167 L138 291 C126 364 52 415 7 421 C-52 425 -128 364 -141 291Z',grad(-117,131,152,328,'#f9c299','#ffd3ac','#f3b98e','#eb9775'));
      path('M-148 157 Q-31 58 130 153 L149 224 L150 172 Q132 48 12 78 Q-90 72 -148 157Z','#c87e5a65');
      path('M-141 289 Q-64 400 28 395 Q83 390 123 334 Q73 414 7 421 Q-42 426 -98 373 Q-132 342 -141 289Z','#c4775e50');
      // Shaped forelock, sideburns and highlights.
      path('M-137 245 C-169 218 -183 120 -154 92 Q-142 62 -112 65 Q-122 34 -68 16 C-5 -10 83 37 137 5 L132 44 Q202 71 151 218 L138 240 L128 171 Q124 134 90 108 C70 136 -34 151 -77 126 Q-94 144 -123 148Z',grad(-117,24,62,231,'#344056','#232939','#161d2c'));
      path('M-118 97 Q-104 66 -56 57 Q-8 52 55 62 Q-35 47 -50 37 Q-82 27 -115 58 L-109 66 Q-138 68 -144 101Z','#59698171');
      path('M-76 104 C-17 125 97 94 122 55 Q108 104 31 117 Q-37 124 -76 104Z','#3d4c624f');
      path('M-90 61 C-57 30 -13 54 45 49 M-64 79 C-23 85 69 82 101 57',null,'#7280934f',4);
      // Brows, eyes, nose and smile, timed blink.
      const close=1-.92*Math.exp(-(((t-.46)/.022)**2));
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        path('M26 192 Q64 168 107 185 L111 194 Q69 186 34 202Z',hair);
        orb(71,233,29,15*close,'#fff9ed');
        orb(68,233,12,14*close,'#4e3026');orb(67,232,8,10*close,deep);orb(63,229,3.1,3.1*close,'#fdf7da');
        path('M42 234 Q67 '+(232-30*close)+' 99 234',null,deep,4.5);
        orb(91,277,29,12,'#ec826742',-.08);c.restore()
      }
      path('M3 230 Q5 256 -10 274 Q-15 285 9 285',null,'#cd745a',5);
      path('M-13 289 Q2 295 13 289',null,'#fff1ca',4);
      path('M-47 316 Q-4 329 43 314 Q9 362 -34 331Z','#973f3e');
      path('M-40 319 Q-4 330 36 317 Q9 333 -25 326Z','#fffcef');
      path('M-13 341 Q0 347 16 340',null,'#fa9478',4);
      // Tilted microphone, protective grille and fingers in front of its handle.
      c.save();c.translate(24,512);c.rotate(-.21);
      rect(-36,5,72,338,27,grad(-38,0,41,0,'#0c1827','#475363','#202b38','#0f1420'));
      orb(0,-10,58,64,grad(-52,-65,51,33,'#758495','#536170','#273644'));
      c.save();c.beginPath();c.ellipse(0,-10,54,59,0,0,tau);c.clip();
      for(let i=-18;i<=18;i++){
        path('M-62 '+(i*9-62)+' L62 '+(i*9+62),null,'#15252d8c',2.9);
        path('M-62 '+(i*9+62)+' L62 '+(i*9-62),null,'#ccd6d738',2.2)
      }
      c.restore();
      rect(-59,0,118,10,5,deep);rect(-42,36,84,16,6,'#1c2735');rect(-35,62,70,6,1,'#d9b16b');
      rect(-11,90,22,44,10,deep);orb(0,99,5,5,'#7dd4bc');
      path('M-22 130 Q88 88 102 175 L112 255 L162 309 L86 375 L28 311 Q-8 305 -32 262Z',grad(-31,164,126,298,'#f5b689','#e7946f','#c4735c'));
      path('M83 165 Q105 121 63 105 L21 76 Q-1 66 -10 86 Q-10 104 15 118 L48 139Z',skin,'#c27c62',2.8);
      for(let i=0;i<4;i++){
        c.save();c.translate(i===0?0:i*5,135+i*38);c.rotate((i-1.5)*.06);
        const len=122-i*6;
        rect(-51,-9,len,43,20,'#b76e58');
        rect(-51,-12,len,42,20,grad(-35,-13,-35,24,'#ffcc9f','#f4b283','#e99872'));
        rect(-43,-4,24,17,8,'#f8d3b1');c.restore()
      }
      c.restore();
      path('M139 807 L279 704 Q332 705 393 824 L415 1033 L300 1044 Q201 951 139 807Z',grad(199,749,380,1010,'#688098','#32506a','#20374e'));
      path('M132 820 L282 698 L321 756 L170 878Z','#4b6b82','#6d899f',4);
      path('M147 825 L285 714 M168 858 L303 749',null,'#c6d8db8c',3);
      orb(259,769,10,10,'#1d2d45');orb(258,767,6,6,'#d9be87')
    })
  }
  function caption(msg,progress){
    if(!msg)return;
    const k=Math.min(1,H/930),w=Math.min(929,Math.max(240,Array.from(msg).length*54+97));
    group(W*.5,H-Math.min(H*.133,162)+29*(1-progress),k,0,progress,()=>{
      rect(-w/2,-49,w,98,19,'#121e32ee');txt(msg,0,-2,49,w-62,'#fffdf4')
    })
  }
  const dim=s(.08,.29);
  c.save();c.globalAlpha=dim;
  const g=c.createRadialGradient(540,H*.53,0,540,H*.53,Math.min(H*.6,920));g.addColorStop(0,'#5b77b692');g.addColorStop(.6,'#07132be0');g.addColorStop(1,'#07132b00');rect(0,0,W,H,0,g);c.restore();
  const k=Math.min(1.211,H/1535),p=spring(.21,.51),q=spring(.43,.71);
  const cy=H-1010*k-Math.min(333,H*.157);
  const fit=Math.min(1,H/1220);
  group(W*.5-35,cy-152*(1-p),fit,-.021,s(.2,.35),()=>{
    shade(-316,-96,632,185,16,'#fffdf6');txt(title,0,-8,100,562,ink);
    group(178,103,Math.max(.02,q),.057,s(.43,.56),()=>{
      shade(-177,-48,354,96,8,hot);txt(result,0,0,58,312,'#fffdf9')
    })
  });
  presenter(W/2,k);caption(subtitle,e(.28,.58))
},
R3: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const c=ctx,PI=Math.PI,tau=2*PI,wide=H<995;
  const {accent:hot,ink,paper,title='',subtitle='',result='',items=[]}=o;
  const k0=Math.min(1,H/1140);
  const spring=(a,b)=>{const q=clamp((t-a)/(b-a))-1;return 1+q*q*(2.4*q+1.4)};
  const e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a));
  function group(x,y,k,r,a,fn){
    if(k<=0||a<=0)return;
    c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function grad(x,y,u,v,...cols){
    const g=c.createLinearGradient(x,y,u,v);
    cols.forEach((color,i)=>g.addColorStop(i/(cols.length-1),color));return g
  }
  function path(d,fill,stroke,w=4){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineJoin='round';c.lineCap='round';c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  function orb(x,y,rx,ry,color,r=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,r,0,tau);c.fill()
  }
  function shade(x,y,w,h,r,col){
    c.save();c.shadowColor='#22150f40';c.shadowOffsetY=14*k0;c.shadowBlur=33*k0;rect(x,y,w,h,r,col);c.restore()
  }
  function txt(v,x,y,z,w,col=ink,bold=800){label(v,x,y,z,w,col,bold)}
  // Standalone editorial illustration. Logical box x=-414…414, y=0…1010.
  function presenter(x,scale,outline=false){
    group(x,H,scale,0,1,()=>{
      c.translate(0,-1010);
      const hair='#212438',deep='#171f35',skin='#f1ae85',blush='#cf715c',light='#ffe2b6';
      const body='M-414 1046 L-397 786 Q-389 610 -313 564 L-143 486 L-99 438 L95 438 L138 486 L313 564 Q384 605 393 788 L414 1046 Z';
      const head='M-151 204 Q-177 182 -164 127 Q-154 77 -116 69 Q-118 39 -63 18 C17 -11 105 32 136 5 L129 45 Q196 81 158 211 Q179 200 180 241 Q176 289 150 290 C143 350 109 390 76 402 L76 497 L-76 497 L-76 402 C-127 375 -144 323 -150 290 Q-177 284 -182 243 Q-180 204 -151 204Z';
      if(outline){
        c.save();c.shadowColor='#5334204f';c.shadowOffsetY=6;c.shadowBlur=19;
        path(head,'#fffdf9','#fffdf9',23);path(body,'#fffdf9','#fffdf9',23);c.restore()
      }
      // Navy work jacket, seams, ivory shirt and folded collar.
      path(body,grad(-390,540,380,990,'#526c83','#31485e','#29405a','#182839'));
      path('M-313 565 Q-234 637 -225 783 L-207 1040 L-417 1040 L-389 724 Q-379 608 -313 565Z',grad(-421,657,-252,850,'#648097','#334b61','#243b52'));
      path('M317 568 C257 605 236 743 236 824 L210 1040 L413 1040 L394 754 Q385 618 317 568Z',grad(404,600,248,763,'#495f77','#25384f'));
      path('M-313 582 C-231 661 -250 826 -233 947 M323 578 Q260 658 245 828',null,'#1c30486b',5);
      path('M-135 507 L-87 456 L87 456 L135 507 L48 1050 L-88 1050Z',grad(-43,530,112,943,'#fff9df','#f3eacf','#dacfb5'));
      path('M-83 343 L83 343 L90 500 Q0 570 -87 497Z',grad(0,360,0,522,'#9c5148','#dd876a','#f3ac81'));
      path('M-91 489 Q-10 561 91 489 L80 529 Q-2 584 -81 529Z','#f7e9c9');
      path('M-95 443 L-145 486 L-205 653 L-132 614 L-58 1050 L-27 1050 L-74 552Z','#263d55');
      path('M-95 443 L-145 486 L-202 635 L-122 601 L-74 682 L-78 552Z',grad(-174,469,-67,675,'#89a0af','#56728c','#344f68'));
      path('M96 443 L144 486 L202 650 L136 609 L74 1050 L29 1050 L79 542Z','#20344b');
      path('M95 443 L144 486 L197 634 L124 602 L75 680 L78 552Z',grad(80,471,166,671,'#8097aa','#536f88','#2c455e'));
      path('M-90 455 L-81 541 L-80 655 L-122 594 L-191 623 M92 455 L82 544 L81 650 L124 594 L185 623',null,'#d6e6e964',2.5);
      path('M-126 621 L-66 1050 M129 620 L58 1050',null,'#cdd7d747',2.6);
      path('M-304 762 L-144 751 L-136 924 Q-215 963 -289 928Z','#2c465e','#95abbd46',3);
      path('M-301 764 L-143 754 L-143 802 L-216 826 L-296 807Z','#48647e','#94a9ba70',3);
      orb(-218,799,9,9,'#172740');orb(-219,797,6,6,'#d2b784');
      // Ear details and soft jaw planes.
      for(const side of [-1,1]){
        orb(152*side,245,30,47,skin,side*.23);orb(153*side,246,15,29,blush,side*.23);
        orb(151*side,254,12,20,'#e69676',side*.23)
      }
      path('M-153 168 Q-137 51 -27 61 Q125 38 154 167 L138 291 C126 364 52 415 7 421 C-52 425 -128 364 -141 291Z',grad(-117,131,152,328,'#f9c299','#ffd3ac','#f3b98e','#eb9775'));
      path('M-148 157 Q-31 58 130 153 L149 224 L150 172 Q132 48 12 78 Q-90 72 -148 157Z','#c87e5a65');
      path('M-141 289 Q-64 400 28 395 Q83 390 123 334 Q73 414 7 421 Q-42 426 -98 373 Q-132 342 -141 289Z','#c4775e50');
      // Shaped forelock, sideburns and highlights.
      path('M-137 245 C-169 218 -183 120 -154 92 Q-142 62 -112 65 Q-122 34 -68 16 C-5 -10 83 37 137 5 L132 44 Q202 71 151 218 L138 240 L128 171 Q124 134 90 108 C70 136 -34 151 -77 126 Q-94 144 -123 148Z',grad(-117,24,62,231,'#344056','#232939','#161d2c'));
      path('M-118 97 Q-104 66 -56 57 Q-8 52 55 62 Q-35 47 -50 37 Q-82 27 -115 58 L-109 66 Q-138 68 -144 101Z','#59698171');
      path('M-76 104 C-17 125 97 94 122 55 Q108 104 31 117 Q-37 124 -76 104Z','#3d4c624f');
      path('M-90 61 C-57 30 -13 54 45 49 M-64 79 C-23 85 69 82 101 57',null,'#7280934f',4);
      // Brows, eyes, nose and smile, timed blink.
      const close=1-.92*Math.exp(-(((t-.46)/.022)**2));
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        path('M26 192 Q64 168 107 185 L111 194 Q69 186 34 202Z',hair);
        orb(71,233,29,15*close,'#fff9ed');
        orb(68,233,12,14*close,'#4e3026');orb(67,232,8,10*close,deep);orb(63,229,3.1,3.1*close,'#fdf7da');
        path('M42 234 Q67 '+(232-30*close)+' 99 234',null,deep,4.5);
        orb(91,277,29,12,'#ec826742',-.08);c.restore()
      }
      path('M3 230 Q5 256 -10 274 Q-15 285 9 285',null,'#cd745a',5);
      path('M-13 289 Q2 295 13 289',null,'#fff1ca',4);
      path('M-47 316 Q-4 329 43 314 Q9 362 -34 331Z','#973f3e');
      path('M-40 319 Q-4 330 36 317 Q9 333 -25 326Z','#fffcef');
      path('M-13 341 Q0 347 16 340',null,'#fa9478',4);
      // Tilted microphone, protective grille and fingers in front of its handle.
      c.save();c.translate(24,512);c.rotate(-.21);
      rect(-36,5,72,338,27,grad(-38,0,41,0,'#0c1827','#475363','#202b38','#0f1420'));
      orb(0,-10,58,64,grad(-52,-65,51,33,'#758495','#536170','#273644'));
      c.save();c.beginPath();c.ellipse(0,-10,54,59,0,0,tau);c.clip();
      for(let i=-18;i<=18;i++){
        path('M-62 '+(i*9-62)+' L62 '+(i*9+62),null,'#15252d8c',2.9);
        path('M-62 '+(i*9+62)+' L62 '+(i*9-62),null,'#ccd6d738',2.2)
      }
      c.restore();
      rect(-59,0,118,10,5,deep);rect(-42,36,84,16,6,'#1c2735');rect(-35,62,70,6,1,'#d9b16b');
      rect(-11,90,22,44,10,deep);orb(0,99,5,5,'#7dd4bc');
      path('M-22 130 Q88 88 102 175 L112 255 L162 309 L86 375 L28 311 Q-8 305 -32 262Z',grad(-31,164,126,298,'#f5b689','#e7946f','#c4735c'));
      path('M83 165 Q105 121 63 105 L21 76 Q-1 66 -10 86 Q-10 104 15 118 L48 139Z',skin,'#c27c62',2.8);
      for(let i=0;i<4;i++){
        c.save();c.translate(i===0?0:i*5,135+i*38);c.rotate((i-1.5)*.06);
        const len=122-i*6;
        rect(-51,-9,len,43,20,'#b76e58');
        rect(-51,-12,len,42,20,grad(-35,-13,-35,24,'#ffcc9f','#f4b283','#e99872'));
        rect(-43,-4,24,17,8,'#f8d3b1');c.restore()
      }
      c.restore();
      path('M139 807 L279 704 Q332 705 393 824 L415 1033 L300 1044 Q201 951 139 807Z',grad(199,749,380,1010,'#688098','#32506a','#20374e'));
      path('M132 820 L282 698 L321 756 L170 878Z','#4b6b82','#6d899f',4);
      path('M147 825 L285 714 M168 858 L303 749',null,'#c6d8db8c',3);
      orb(259,769,10,10,'#1d2d45');orb(258,767,6,6,'#d9be87')
    })
  }
  function caption(msg,progress){
    if(!msg)return;
    const k=Math.min(1,H/930),w=Math.min(929,Math.max(240,Array.from(msg).length*54+97));
    group(W*.5,H-Math.min(H*.133,162)+29*(1-progress),k,0,progress,()=>{
      rect(-w/2,-49,w,98,19,o.ink+'ee');txt(msg,0,-2,49,w-62,o.paper)
    })
  }
  const p=s(.13,.76),k=Math.min(1.62,H/1175)*(.744+.256*p);
  presenter(540,k);caption(title,e(.06,.34));
    if(title){
     const l=Math.min(1,H/930),width=Math.min(929, Math.max(240,Array.from(title).length*54+97));
     group(W*.5,H-Math.min(H*.133,162)+29*(1-e(.06,.34)),l,0,e(.06,.34),()=>{
      rect(-width/2+24,36,(width-48)*e(.28,.69),5,2,o.accent)
     })
    }
},
R4: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const c=ctx,PI=Math.PI,tau=2*PI,wide=H<995;
  const {accent:hot,ink,paper,title='',subtitle='',result='',items=[]}=o;
  const k0=Math.min(1,H/1140);
  const spring=(a,b)=>{const q=clamp((t-a)/(b-a))-1;return 1+q*q*(2.4*q+1.4)};
  const e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a));
  function group(x,y,k,r,a,fn){
    if(k<=0||a<=0)return;
    c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function grad(x,y,u,v,...cols){
    const g=c.createLinearGradient(x,y,u,v);
    cols.forEach((color,i)=>g.addColorStop(i/(cols.length-1),color));return g
  }
  function path(d,fill,stroke,w=4){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineJoin='round';c.lineCap='round';c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  function orb(x,y,rx,ry,color,r=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,r,0,tau);c.fill()
  }
  function shade(x,y,w,h,r,col){
    c.save();c.shadowColor='#22150f40';c.shadowOffsetY=14*k0;c.shadowBlur=33*k0;rect(x,y,w,h,r,col);c.restore()
  }
  function txt(v,x,y,z,w,col=ink,bold=800){label(v,x,y,z,w,col,bold)}
  // Standalone editorial illustration. Logical box x=-414…414, y=0…1010.
  function presenter(x,scale,outline=false){
    group(x,H,scale,0,1,()=>{
      c.translate(0,-1010);
      const hair='#212438',deep='#171f35',skin='#f1ae85',blush='#cf715c',light='#ffe2b6';
      const body='M-414 1046 L-397 786 Q-389 610 -313 564 L-143 486 L-99 438 L95 438 L138 486 L313 564 Q384 605 393 788 L414 1046 Z';
      const head='M-151 204 Q-177 182 -164 127 Q-154 77 -116 69 Q-118 39 -63 18 C17 -11 105 32 136 5 L129 45 Q196 81 158 211 Q179 200 180 241 Q176 289 150 290 C143 350 109 390 76 402 L76 497 L-76 497 L-76 402 C-127 375 -144 323 -150 290 Q-177 284 -182 243 Q-180 204 -151 204Z';
      if(outline){
        c.save();c.shadowColor='#5334204f';c.shadowOffsetY=6;c.shadowBlur=19;
        path(head,'#fffdf9','#fffdf9',23);path(body,'#fffdf9','#fffdf9',23);c.restore()
      }
      // Navy work jacket, seams, ivory shirt and folded collar.
      path(body,grad(-390,540,380,990,'#526c83','#31485e','#29405a','#182839'));
      path('M-313 565 Q-234 637 -225 783 L-207 1040 L-417 1040 L-389 724 Q-379 608 -313 565Z',grad(-421,657,-252,850,'#648097','#334b61','#243b52'));
      path('M317 568 C257 605 236 743 236 824 L210 1040 L413 1040 L394 754 Q385 618 317 568Z',grad(404,600,248,763,'#495f77','#25384f'));
      path('M-313 582 C-231 661 -250 826 -233 947 M323 578 Q260 658 245 828',null,'#1c30486b',5);
      path('M-135 507 L-87 456 L87 456 L135 507 L48 1050 L-88 1050Z',grad(-43,530,112,943,'#fff9df','#f3eacf','#dacfb5'));
      path('M-83 343 L83 343 L90 500 Q0 570 -87 497Z',grad(0,360,0,522,'#9c5148','#dd876a','#f3ac81'));
      path('M-91 489 Q-10 561 91 489 L80 529 Q-2 584 -81 529Z','#f7e9c9');
      path('M-95 443 L-145 486 L-205 653 L-132 614 L-58 1050 L-27 1050 L-74 552Z','#263d55');
      path('M-95 443 L-145 486 L-202 635 L-122 601 L-74 682 L-78 552Z',grad(-174,469,-67,675,'#89a0af','#56728c','#344f68'));
      path('M96 443 L144 486 L202 650 L136 609 L74 1050 L29 1050 L79 542Z','#20344b');
      path('M95 443 L144 486 L197 634 L124 602 L75 680 L78 552Z',grad(80,471,166,671,'#8097aa','#536f88','#2c455e'));
      path('M-90 455 L-81 541 L-80 655 L-122 594 L-191 623 M92 455 L82 544 L81 650 L124 594 L185 623',null,'#d6e6e964',2.5);
      path('M-126 621 L-66 1050 M129 620 L58 1050',null,'#cdd7d747',2.6);
      path('M-304 762 L-144 751 L-136 924 Q-215 963 -289 928Z','#2c465e','#95abbd46',3);
      path('M-301 764 L-143 754 L-143 802 L-216 826 L-296 807Z','#48647e','#94a9ba70',3);
      orb(-218,799,9,9,'#172740');orb(-219,797,6,6,'#d2b784');
      // Ear details and soft jaw planes.
      for(const side of [-1,1]){
        orb(152*side,245,30,47,skin,side*.23);orb(153*side,246,15,29,blush,side*.23);
        orb(151*side,254,12,20,'#e69676',side*.23)
      }
      path('M-153 168 Q-137 51 -27 61 Q125 38 154 167 L138 291 C126 364 52 415 7 421 C-52 425 -128 364 -141 291Z',grad(-117,131,152,328,'#f9c299','#ffd3ac','#f3b98e','#eb9775'));
      path('M-148 157 Q-31 58 130 153 L149 224 L150 172 Q132 48 12 78 Q-90 72 -148 157Z','#c87e5a65');
      path('M-141 289 Q-64 400 28 395 Q83 390 123 334 Q73 414 7 421 Q-42 426 -98 373 Q-132 342 -141 289Z','#c4775e50');
      // Shaped forelock, sideburns and highlights.
      path('M-137 245 C-169 218 -183 120 -154 92 Q-142 62 -112 65 Q-122 34 -68 16 C-5 -10 83 37 137 5 L132 44 Q202 71 151 218 L138 240 L128 171 Q124 134 90 108 C70 136 -34 151 -77 126 Q-94 144 -123 148Z',grad(-117,24,62,231,'#344056','#232939','#161d2c'));
      path('M-118 97 Q-104 66 -56 57 Q-8 52 55 62 Q-35 47 -50 37 Q-82 27 -115 58 L-109 66 Q-138 68 -144 101Z','#59698171');
      path('M-76 104 C-17 125 97 94 122 55 Q108 104 31 117 Q-37 124 -76 104Z','#3d4c624f');
      path('M-90 61 C-57 30 -13 54 45 49 M-64 79 C-23 85 69 82 101 57',null,'#7280934f',4);
      // Brows, eyes, nose and smile, timed blink.
      const close=1-.92*Math.exp(-(((t-.46)/.022)**2));
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        path('M26 192 Q64 168 107 185 L111 194 Q69 186 34 202Z',hair);
        orb(71,233,29,15*close,'#fff9ed');
        orb(68,233,12,14*close,'#4e3026');orb(67,232,8,10*close,deep);orb(63,229,3.1,3.1*close,'#fdf7da');
        path('M42 234 Q67 '+(232-30*close)+' 99 234',null,deep,4.5);
        orb(91,277,29,12,'#ec826742',-.08);c.restore()
      }
      path('M3 230 Q5 256 -10 274 Q-15 285 9 285',null,'#cd745a',5);
      path('M-13 289 Q2 295 13 289',null,'#fff1ca',4);
      path('M-47 316 Q-4 329 43 314 Q9 362 -34 331Z','#973f3e');
      path('M-40 319 Q-4 330 36 317 Q9 333 -25 326Z','#fffcef');
      path('M-13 341 Q0 347 16 340',null,'#fa9478',4);
      // Tilted microphone, protective grille and fingers in front of its handle.
      c.save();c.translate(24,512);c.rotate(-.21);
      rect(-36,5,72,338,27,grad(-38,0,41,0,'#0c1827','#475363','#202b38','#0f1420'));
      orb(0,-10,58,64,grad(-52,-65,51,33,'#758495','#536170','#273644'));
      c.save();c.beginPath();c.ellipse(0,-10,54,59,0,0,tau);c.clip();
      for(let i=-18;i<=18;i++){
        path('M-62 '+(i*9-62)+' L62 '+(i*9+62),null,'#15252d8c',2.9);
        path('M-62 '+(i*9+62)+' L62 '+(i*9-62),null,'#ccd6d738',2.2)
      }
      c.restore();
      rect(-59,0,118,10,5,deep);rect(-42,36,84,16,6,'#1c2735');rect(-35,62,70,6,1,'#d9b16b');
      rect(-11,90,22,44,10,deep);orb(0,99,5,5,'#7dd4bc');
      path('M-22 130 Q88 88 102 175 L112 255 L162 309 L86 375 L28 311 Q-8 305 -32 262Z',grad(-31,164,126,298,'#f5b689','#e7946f','#c4735c'));
      path('M83 165 Q105 121 63 105 L21 76 Q-1 66 -10 86 Q-10 104 15 118 L48 139Z',skin,'#c27c62',2.8);
      for(let i=0;i<4;i++){
        c.save();c.translate(i===0?0:i*5,135+i*38);c.rotate((i-1.5)*.06);
        const len=122-i*6;
        rect(-51,-9,len,43,20,'#b76e58');
        rect(-51,-12,len,42,20,grad(-35,-13,-35,24,'#ffcc9f','#f4b283','#e99872'));
        rect(-43,-4,24,17,8,'#f8d3b1');c.restore()
      }
      c.restore();
      path('M139 807 L279 704 Q332 705 393 824 L415 1033 L300 1044 Q201 951 139 807Z',grad(199,749,380,1010,'#688098','#32506a','#20374e'));
      path('M132 820 L282 698 L321 756 L170 878Z','#4b6b82','#6d899f',4);
      path('M147 825 L285 714 M168 858 L303 749',null,'#c6d8db8c',3);
      orb(259,769,10,10,'#1d2d45');orb(258,767,6,6,'#d9be87')
    })
  }
  function caption(msg,progress){
    if(!msg)return;
    const k=Math.min(1,H/930),w=Math.min(929,Math.max(240,Array.from(msg).length*54+97));
    group(W*.5,H-Math.min(H*.133,162)+29*(1-progress),k,0,progress,()=>{
      rect(-w/2,-49,w,98,19,'#121e32ee');txt(msg,0,-2,49,w-62,'#fffdf4')
    })
  }
  paperBase();
  const mainK=Math.min(1,H/1420),a=e(.01,.36),b=s(.1,.46);
  const cy=wide?H*.18:H*.167;
  group(wide?W*.295:W*.47,cy+36*(1-a),wide?Math.min(.655,H/940):Math.min(1,H/1150),0,a,()=>{
    c.save();c.transform(1,0,-.11,1,0,0);label(result,-215,-10,176,314,hot,800,'center','Georgia,serif');c.restore();
    txt(title,131,-5,133,476,ink,850);
    if(b>0){const p=new Path2D();p.moveTo(-344,95);p.quadraticCurveTo(-344+114*b,95-21*b,-344+247*b,95-21*b+16*b*b);c.lineWidth=9;c.strokeStyle=hot;c.lineCap='round';c.stroke(p)}
  });
  const cardK=wide?Math.min(.615,H/1120):Math.min(1,H/1240);
  const cx=wide?W*.30:W*.434,mid=wide?H*.602:H*.481;
  group(cx,mid,cardK,0,1,()=>{
    const order=[[-215,120,-.166],[167,-156,.126],[-52,-3,.027]];
    order.forEach(([x,y,r],i)=>{
      const a=.135+i*.093,q=spring(a,a+.30);
      group(x+(1-q)*97,y+132*(1-q),Math.max(.08,q),r+(1-q)*.10,s(a,a+.13),()=>{
        shade(-194,-207,388,414,28,'#fffdf4');rect(-186,-199,372,398,21,i===2?'#1c305a':'#f1eee5');
        txt(items[[0,2,1][i]],0,-144,42,340,i===2?'#fffefa':ink);
        if(i===0){
          for(let j=0;j<7;j++){const y=(66+j*24)*e(.21,.73);rect(-143+j*44,140-y,27,y,3,'#ddaa3b')}
          rect(-156,142,314,6,3,ink)
        }else if(i===1){
          rect(-151,-88,302,245,17,ink);rect(-134,-72,268,210,8,'#fffbe8');
          const q=e(.32,.69);
          for(let j=-1;j<2;j++){const yy=31+j*57+12*(1-q);rect(-71,yy,142,16,8,j?'#9f9b94':hot)}
        }else{
          for(let j=3;j>=0;j--){
            const ay=-69+j*69,drop=(1-e(.30+j*.032,.65+j*.032))*71;
            group(-44,ay+drop,1,0,1,()=>{
              path('M-103 0 L-21 -35 L85 0 L10 35Z',['#fefcf4','#6684b9','#d7a543','#8ca5c0'][j]);
              path('M-103 0 L10 35 L85 0 L85 9 L10 44 L-103 9Z','#0e203d')
            });
            rect(70,ay-5,72,10,5,'#fffdef')
          }
        }
      })
    })
  });
  const p=e(.35,.76);
  group(98*(1-p),H*.35*(1-p),1,0,s(.34,.53),()=>{
    presenter(wide?W*.778:W*.695,wide?Math.min(.63,H/1180):Math.min(.811,mainK*.858),true)
  })
},
T01: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('night',1080);
 const list=words.length?words:[head];
 for(let j=-7;j<=7;j++){
   const off=(j+7)*131+(j%2===0?1:-1)*360*t;
   for(let i=-3;i<4;i++){
     const x=i*365+((off%365+365)%365)-154;
     const str=list[(j*7+i+list.length*180)%list.length];
     scope(x,j*99,1,-.075,(j%2===0?.27:.16)*(1-s(.16,.42)*(Math.abs(j)<2?1:0)),()=>line(str,0,0,44,309,ink))
   }
 }
 const p=bounce(u(.12,.51));
 scope(0,0,Math.max(.03,p),0,s(.12,.26),()=>{
  glow(0,0,540,'#ffca381c');rect(-427,-92,854,179,91,hot);
  line(head,0,-4,92,769,paper)
 });
 scope(0,168-25*e(.36,.74),1,0,s(.36,.67),()=>line(sub,0,0,42,820,ink,'center',600))
},
T02: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('noir',1050);
 c.rotate(-.052);
 const list=words.length?words:[head];
 for(let j=-4;j<=4;j++){
   const z=134,a=j*169-80,main=j===0||j===1;
   const offset=main?(j===0?-1:1)*1340*(1-e(j===0?.04:.16,j===0?.56:.71)):((j%2===0?1:-1)*462*t+j*183)%970;
   for(let i=-2;i<=2;i++){
     const x=i*985+offset;
     const str=main&&i===0?(j===0?head:sub):list[(i+j+list.length*12)%list.length];
     if(Math.abs(x)>1340)continue;
     if(!main&&Math.abs(j)%2===0){
       scope(x,a,1,0,.18,()=>line(str,0,0,z,910,ink));
     }else scope(x,a,1,0,main?1:.36,()=>line(str,0,0,z,912,j===0?hot:ink));
     disc(x+492,a,11,main?hot:'#fffffe60')
   }
 }
},
T03: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('day',630);
 const a=e(.04,.46),b=e(.23,.72);
 scope(-340-90*(1-a),-42,1,0,a,()=>{c.transform(1,0,-.13,1,0,0);label(result,0,0,142,212,hot,600,'center','Georgia,serif')});
 cut(-189,-155,625*b,222,()=>line(head,-178-60*(1-b),-40,117,601,ink,'left'));
 const d=s(.38,.74);stroke(-175,65,-175+d*267,65,4,hot);
 scope(112,111+30*(1-b),1,0,s(.45,.8),()=>line(sub,0,0,43,620,ink,'center',500))
},
T05: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('noir',700);
 const k=s(.41,.66),x=-431+862*k;
 cut(x,-155,510-x,335,()=>{
   scope(-63,0,1,0,.86+.14*Math.sin(24*t),()=>line(head,0,0,132,600,hot,'center',550));
   for(let i=0;i<3;i++)disc(275+i*42,39-17*Math.sin(22*t-i*.96),9,hot);
 });
 cut(-510,-160,510+x,340,()=>line(result,0,0,135,740,ink,'center',600));
 if(k>0&&k<1){glow(x,0,240,'#fff6e649');stroke(x,-96,x,96,3,ink)}
 const p=e(0,.67);rect(-325,159,650,5,2,'#ffffff1f');rect(-325,159,650*p,5,2,k>.91?ink:hot)
},
T06: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('night',670);
 scope(0,-143,1,0,e(.02,.28)*.72,()=>line(sub,0,0,36,759,ink,'center',500));
 letters(head,901,114,(ch,x,z,i,n)=>{
   const f=clamp((t-.05-.58*i/n)/.2);
   const h=Math.sin(f*PI);
   if(h>0)glow(x,0,155,'#ffc85f2b');
   scope(x,-14*h,1+.12*h,0,.22+.78*f,()=>line(ch,0,0,z,z,h>.2?hot:ink));
 });
 const p=s(.05,.78);stroke(-425,135,425,135,2,'#ffffff22');stroke(-425,135,-425+850*p,135,4,hot);
 disc(-425+850*p,135,7,hot)
},
T07: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('night',680);
 const p=s(.08,.73),x=-541+811*p,top=-Math.max(H*.5,410);
 c.save();
 const g=c.createLinearGradient(0,top,0,184);g.addColorStop(0,'#fffbe74d');g.addColorStop(.64,'#fff9dc13');g.addColorStop(1,'#ffedb100');
 c.fillStyle=g;c.beginPath();c.moveTo(60,top);c.lineTo(148,top);c.lineTo(x+212,179);c.lineTo(x-212,179);c.fill();c.restore();
 glow(x,0,294,'#ffea9b47');
 letters(head,491,105,(ch,dx,z)=>{const d=-185+dx;scope(d,0,1,0,.38+.62*clamp(1-Math.abs(x-d)/188),()=>line(ch,0,0,z,z))});
 scope(272,0,1+.065*Math.sin(PI*p),0,.28+.72*s(.28,.64),()=>line(result,0,0,115,380,p>.6?hot:ink))
},
T09: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('day',680);
 const p=e(.04,.34),q=s(.24,.79);
 scope(-241,22*(1-p),1,0,p,()=>line(head,0,0,99,423));
 disc(0,2,7,hot);
 if(p>0){
   const cursor=30+415*q;
   scope(0,0,1,0,p,()=>{stroke(30,82,cursor,82,5,hot);glow(cursor,82,49,'#facc62a6');disc(cursor,82,7,hot)})
 }
 const x=-165+798*q,g=c.createLinearGradient(x-181,40,x+117,-40);
 g.addColorStop(0,hot);g.addColorStop(.46,'#f1bc5c');g.addColorStop(.55,'#fff4b8');g.addColorStop(.68,hot);g.addColorStop(1,ink);
 scope(243,0,1+.026*Math.sin(q*PI),0,p,()=>line(result,0,0,109,447,t<.66?ink:hot))
},
T10: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('day',875);
 const lines=words.slice(0,4),p=e(0,.32);
 scope(0,18*(1-p),1,0,p,()=>{line(head,-415,-299,48,785,ink,'left');stroke(-415,-240,415,-240,2,'#16203a33')});
 lines.forEach((w,i)=>{
   const y=-152+i*93;const p=s(.05+i*.06,.25+i*.06),a=i===0?.22:.37;
   scope(0,y+16*(1-p),1,0,p,()=>{
     if(i===0||i===2){const width=824*e(a,a+.24);rect(-422,-13,width,51,6,'#ffda66b0')}
     line(w,-410,0,54,820,ink,'left',i===1?500:750)
   })
 });
 const q=bounce(u(.53,.86));
 scope(0,290+(1-q)*90,.95+.05*q,0,s(.53,.68),()=>{
  shadow(-430,-68,860,136,19,'#fffefa');rect(-404,-31,12,62,5,hot);line(result,-364,0,46,745,ink,'left')
 })
},
T11: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('day',645);
 const list=words.length?words:[head],n=list.length,k=clamp((t-.075)/.665)*(n-1),i=Math.floor(k),p=smooth(clamp((k-i-.39)/.61));
 line(head,-275,0,105,391);
 scope(193,0,1+.029*Math.sin(p*PI),0,1,()=>{
  rect(-260,-81,520,162,43,hot);
  cut(-252,-79,504,158,()=>{
   line(list[i],0,-165*p,96,454);
   if(i+1<n)line(list[i+1],0,165*(1-p),96,454)
  },40)
 })
},
T12: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('day',620);
 const a=s(.1,.43),p=bounce(u(.25,.61));
 line(head,-24-a*102,0,94,330,ink,'right');line(sub,24+a*102,0,94,332,ink,'left');
 scope(0,-174*(1-p),.77+.23*p,.24*(1-p),s(.25,.35),()=>line(result,0,0,133,191,hot));
 const d=s(.47,.85);
 if(d>0){c.strokeStyle=hot;c.lineWidth=3;c.globalAlpha=.65*(1-.6*d);c.beginPath();c.ellipse(0,0,110+16*d,93+12*d,-.2,.1,.1+d*PI*2);c.stroke()}
},
T13: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('noir',640);
 const p=e(.035,.32),q=e(.3,.72),length=660;
 cut(-330,-144,q*length,243,()=>line(head,0,-25,163,624,ink,'center',600));
 if(p>q){
   const g=c.createLinearGradient(-330+q*length,0,-330+p*length,0);g.addColorStop(0,hot);g.addColorStop(.51,'#ff9078');g.addColorStop(1,hot);
   rect(-330+length*q,-133,length*(p-q),209,8,g)
 }
 scope(0,154-19*e(.51,.82),1,0,s(.51,.79),()=>line(sub,0,0,42,731,ink,'center',500))
},
T14: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('day',845);
 function stamp(y,start,r,solid){
  const p=e(start,start+.24),j=u(start+.14,start+.34),shock=Math.sin(4*PI*j)*(1-j)*15;
  scope(0,y+shock,1+.77*(1-p),r+.21*(1-p),s(start,start+.105),()=>{
   const w=solid?662:840,h=solid?280:184;
   if(solid){rect(-w/2,-h/2,w,h,8,hot);line(head,0,-56,73,594,paper);line(sub,0,53,87,600,paper)}
   else{c.strokeStyle=hot;c.lineWidth=9;c.beginPath();c.roundRect(-w/2,-h/2,w,h,18);c.stroke();line(result,0,0,103,766,ink)}
   c.globalAlpha*=.32;c.fillStyle=paper;
   for(let i=1;i<250;i++)c.fillRect(Math.sin(i*56)*w*.49,Math.cos(i*1.54)*h*.48,i%5+1,2)
  })
 }
 stamp(-108,.04,-.081,true);stamp(181,.4,.058,false)
},
T15: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('night',940);
 const p=e(.01,.37);
 scope(-412-84*(1-p),-294,1,0,p,()=>line(head,0,0,89,837,ink,'left'));
 scope(-407,-179,1,0,e(.15,.47),()=>line(sub,0,0,42,825,hot,'left',600));
 words.slice(0,3).forEach((v,i)=>{
   const a=.26+i*.126,q=bounce(u(a,a+.25)),w=Math.min(804,Math.max(296,Array.from(v).length*67+96));
   scope(-411,-40+132*i,.9+.1*q,0,s(a,a+.1),()=>{
     cut(-3,-59,(w+12)*clamp(q),120,()=>{
       rect(0,-49,w,98,13,hot);line(v,w/2,0,61,w-63,paper)
     })
   })
 })
},
T16: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('day',665);
 const p=e(.06,.5),q=e(.27,.74);
 for(const d of [-1,1])stroke(-392*p,d*136*p,392*p,d*136*p,2,'#a48f6f70');
 scope(0,60*(1-p),1,-.033*(1-p),p,()=>{
   shadow(-458,-138,916,276,25,'#fffef9');
   cut(-430,-112,245,224,()=>line(result,-304,190*(1-q),146,207,hot));
   rect(-147,-81,3,162,1,'#d8d1c5');
   cut(-94,-111,507*q,222,()=>{line(head,-81,-40,77,480,ink,'left');line(sub,-81,59,40,480,ink,'left',500)})
 })
},
T17: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('day',900);
 const list=words.length?words:[head],k=clamp((t-.055)/.7)*(list.length-1),i=Math.floor(k),p=smooth((k-i-.49)/.51);
 line(sub,-412,-178,39,811,ink,'left',550);
 stroke(-414,-116,409,-116,2,'#65533960');stroke(-414,123,409,123,2,'#65533960');
 for(const j of [0,1]){
   if(!list[i+j])continue;
   cut(-423,-114,849,232,()=>line(list[i+j],-413,(j-p)*235,123,823,ink,'left'));
   scope(300,257,1,0,j===0?1-p:p,()=>line(String(i+j+1).padStart(2,'0'),0,0,179,288,hot,'center',500))
 }
},
T18: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('day',619);
 const a=e(.02,.43),p=e(.29,.71),q=e(.56,.85);
 scope(-235*a,-4,1,0,a,()=>line(head,0,0,83,430));
 disc(1,0,6*p,hot);
 rect(38,11,411*q,34,6,hot);
 for(let j=-3;j<=3;j++){
  const main=j===0;
  scope(237+(1-p)*50*j,0,1,0,main?p:.16*(1-p)*s(.25,.42),()=>line(sub,0,0,83,419,ink))
 }
},
T19: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('day',614);
 const q0=e(.01,.76),x0=-408+816*q0;
 if(q0>0){
   c.save();c.beginPath();c.moveTo(-408,101);
   for(let i=1;i<=70;i++){
     const xx=-408+816*q0*i/70;
     const yy=101-24*Math.sin(i*PI/70)*(1-q0)*Math.sin(i/7-13*t);
     c.lineTo(xx,yy)
   }
   c.lineCap='round';c.strokeStyle=hot;c.lineWidth=6;c.stroke();disc(x0,101,8,hot);c.restore()
 }
 letters(head,891,126,(ch,x,z,i,n)=>{
   const a=u(.018+i/n*.415,.37+i/n*.415),q=bounce(a),h=Math.sin(a*PI);
   const bend=(x/445)**2*131-54;
   scope(x,bend*(1-q)-h*86,1+.135*h,x/910*(1-q),.53+.47*q,()=>line(ch,0,0,z,z,h>.63?hot:ink))
 })
},
T20: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('night',871);
 const p=e(.05,.44),q=e(.31,.74);
 scope(-404,-249,1,0,p,()=>line(sub,0,0,39,793,hot,'left',500));
 cut(-413,-188,845,167,()=>line(head,-410,-109+(1-p)*171,119,816,ink,'left'));
 cut(-427*q,28,854*q,244,()=>{
   shadow(-426,62,852,166,20,ink);
   rect(-390,105,12,79,6,hot);
   line(text.replace(/\s+/g,' '),-344,145,51,717,paper,'left',650)
 })
},
T21: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('noir',635);
 const p=s(.24,.56),q=bounce(u(.47,.82));
 for(let i=-3;i<=3;i++){
   const main=i===0,a=main?1-p:.17*(1-p);
   scope(i*511*(1-p),0,1-p*.86,0,a,()=>line(head,0,0,146,469,ink,'center',600))
 }
 const burst=Math.sin(PI*u(.37,.76));
 if(burst>0)glow(0,0,360,'#ed3c2236');
 scope(0,0,Math.max(.01,q),.12*(q-1),s(.47,.61),()=>line(result,0,0,182,778,hot))
},
T4: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const paper='type'==='paper',type='type'==='type'||'type'==='combo',mark='type'==='line'||'type'==='combo';
 paperBase();
 const k=Math.min(1,H/(paper?1215:1000));
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(k,k);
 if(paper)ctx.rotate(-.041+.024*smooth(t));
 const h=paper?943:756,y=-h/2;
 ctx.save();ctx.shadowColor='#68462640';ctx.shadowOffsetY=31*k;ctx.shadowBlur=53*k;rect(-444,y+5,888,h,15,'#d5c8ae');ctx.restore();
 rect(-444,y,888,h,15,'#fffcf3');
 let seed=4122;const rand=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296);
 for(let i=0;i<4100;i++)rect(-439+rand()*875,y+8+rand()*(h-16),1+rand()*3,1,0,'#8c624615');
 ctx.save();ctx.translate(0,y);ctx.rotate(-.091);rect(-144,-37,286,77,1,'#d9ae5b86');
 for(let i=0;i<95;i++)rect(-143+i*3,-37,1,77,0,'#f4dc990f');ctx.restore();
 if(paper){
  label(o.title,-370,y+148,87,754,o.ink,800,'left',o.font||'"SimSun","Songti SC",serif');
  rect(-365,y+233,735,3,0,'#b7aa96');
  // Original layered hills on a print, no external photos.
  ctx.save();ctx.beginPath();ctx.rect(-366,y+277,732,456);ctx.clip();
  const sky=ctx.createLinearGradient(0,y+285,0,y+640);sky.addColorStop(0,'#b5d4ce');sky.addColorStop(1,'#ffe6b7');
  ctx.fillStyle=sky;ctx.fillRect(-367,y+277,736,460);
  ctx.fillStyle='#c95e3e';ctx.beginPath();ctx.arc(144,y+407,71,0,7);ctx.fill();
  ['#95b6ad','#668c86','#355d5f','#163f49'].forEach((col,i)=>{
   ctx.beginPath();ctx.moveTo(-367,y+750);
   for(let x=-370;x<=370;x+=3)ctx.lineTo(x,y+470+i*74+55*Math.sin(i*2+x/172)+17*Math.sin(x/70+i)+rand()*5);
   ctx.lineTo(368,y+750);ctx.closePath();ctx.fillStyle=col;ctx.fill()
  });
  ctx.fillStyle='#ffefd459';for(let i=0;i<2400;i++)ctx.fillRect(-366+rand()*732,y+280+rand()*455,rand()*3,1.3);
  ctx.restore();label(o.subtitle,-365,y+827,47,733,o.ink,600,'left');
 }else{
  rect(-360,y+107,15,48,6,o.accent);
  label(o.title,-320,y+130,44,684,o.ink,650,'left');
  rect(-360,y+207,720,2,0,'#d7cbb6');
  const chars=Array.from(o.text||'');
  const key=Array.from(o.highlight||''),j=o.highlight?o.text.indexOf(o.highlight):-1;
  const a=j<0?-1:Array.from(o.text.slice(0,j)).length;
  let lines=[],size=80;
  for(;size>=22;size-=2){
   ctx.font='750 '+size+'px '+font;
   lines=[[]];let width=0;
   chars.forEach((ch,i)=>{
    const d=ctx.measureText(ch).width;
    if(ch==='\n'||width+d>726){lines.push([]);width=0}
    if(ch!=='\n'){lines.at(-1).push({ch,i,x:width,d});width+=d}
   });
   if(lines.length*size*1.53<415)break
  }
  const typed=type?Math.floor(clamp((t-.04)/(mark?.53:.7))*chars.length):chars.length;
  const pen=mark?ease((t-(type?.59:.16))/(type?.24:.46)):0;
  ctx.fillStyle=o.ink;ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.font='750 '+size+'px '+font;
  let cursor=[-360,99-(lines.length-1)*size*.765];
  lines.forEach((line,l)=>{
    const yLine=99+(l-(lines.length-1)/2)*size*1.53;
    for(const {ch,i,x,d} of line){
     if(i>=typed)break;
     ctx.fillText(ch,-360+x,yLine);cursor=[-360+x+d,yLine];
     if(mark&&a>=0&&i>=a&&i<a+key.length&&pen>0){
      const f=clamp(pen*key.length-(i-a));if(!f)continue;
      const py=q=>yLine+size*(.616-.046*Math.sin(Math.PI*(i-a+q)/key.length));
      ctx.lineCap='round';ctx.lineWidth=Math.max(4,size*.106);ctx.strokeStyle=o.accent;ctx.beginPath();
      ctx.moveTo(-360+x,py(0));ctx.lineTo(-360+x+d*f,py(f));ctx.stroke()
     }
    }
  });
  if(type&&(typed<chars.length||t<.86&&Math.sin(t*32)>0))rect(cursor[0]+6,cursor[1]-size*.47,5,size,1,o.accent);
 }
 ctx.restore();
 if(paper||'type'==='combo')windowLight(t,paper?1:.89*smooth((t-.67)/.26));
},
W8: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 paperBase();windowLight(t,.32);
 const list=[...new Set((o.items||[]).filter(v=>v&&v!==o.result))],n=Math.max(1,list.length);
 const goal=n*Math.max(1,Math.ceil(8/n)),p=clamp((t-.04)/.745);
 const pos=goal*(1-(1-p)**1.74),snap=smooth((p-.76)/.24);
 const pitch=n>=5?114:n>=3?168:218;
 const yTitle=o.title?-412:0,k=Math.min(1,H/(o.title?1090:825));
 ctx.save();ctx.translate(W/2,H/2+(o.title?58*k:0));ctx.scale(k,k);
 if(o.title)label(o.title,0,yTitle,75,930,o.ink,800);
 ctx.save();ctx.shadowColor='#5436254a';ctx.shadowBlur=50*k;ctx.shadowOffsetY=38*k;
 rect(-460,-322,920,662,56,'#192034');ctx.restore();
 const shell=ctx.createLinearGradient(-404,-327,420,340);shell.addColorStop(0,'#435771');shell.addColorStop(.35,o.ink);shell.addColorStop(1,'#131e33');
 rect(-460,-334,920,662,56,shell);rect(-414,-286,828,572,18,'#0b1322');
 for(const x of [-421,421])for(const y of [-294,294]){
  rect(x-9,y-9,18,18,9,'#c6994a');rect(x-5,y-2,10,4,2,'#6e4829')
 }
 ctx.save();ctx.beginPath();ctx.roundRect(-402,-274,804,548,11);ctx.clip();
 rect(-406,-274,812,548,0,'#fffaf0');
 rect(-404,-57,808,114,0,'#f9e4bd');
 for(const y of [-58,55])rect(-405,y,810,3,1,'#c99137');
 for(let i=Math.floor(pos)-3;i<=Math.ceil(pos)+3;i++){
  const d=i-pos,mark=1-smooth(Math.abs(d)),idx=((i-(i>goal?1:0))%n+n)%n;
  const answer=i===goal;
  const edge=1-smooth((Math.abs(d*pitch)-(pitch===114?222:172))/(pitch===114?70:77));
  ctx.globalAlpha=(.37+.63*mark)*edge;
  const word=answer?(d>.82?'…':o.result||'？'):list[idx];
  label(word,0,pitch*d,48+19*mark+4*snap*mark,735,(answer&&snap>.05)?o.accent:o.ink,750);
 }
 ctx.globalAlpha=1;
 const shade=ctx.createLinearGradient(0,-274,0,274);
 for(const [q,c] of [[0,'#251b144f'],[.19,'#48362209'],[.4,'#fffdf000'],[.66,'#fffdf000'],[.85,'#352c2410'],[1,'#251b1447']])shade.addColorStop(q,c);
 ctx.fillStyle=shade;ctx.fillRect(-402,-274,804,548);ctx.restore();
 for(const sign of [-1,1]){
  ctx.fillStyle='#f4c46d';ctx.beginPath();ctx.moveTo(sign*416,0);ctx.lineTo(sign*444,-21);ctx.lineTo(sign*444,21);ctx.fill()
 }
 ctx.restore()
},
X011: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title,subtitle,text,result,items=[],ink,accent:gold,paper}=o;
 const pi=Math.PI,e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a)),bounce=(a,b)=>{const p=clamp((t-a)/(b-a))-1;return 1+2.6*p**3+1.6*p*p};
 function layer(x,y,k,r,a,fn){
   if(k<=0||a<=0)return;
   c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
 }
 function mask(x,y,w,h,r,fn){
   if(w<=0||h<=0)return;
   c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w*.5,h*.5,r));c.clip();fn();c.restore()
 }
 function art(h,plain=false){
   if(!plain)paperBase();
   const k=Math.min(1,H/h);c.translate(W/2,H/2);c.scale(k,k);c.lineJoin='round';c.lineCap='round';
   return k
 }
 function card(x,y,w,h,r,col='#fffcf7',shadow=28){
   c.save();c.shadowColor='#382c2433';c.shadowOffsetY=12;c.shadowBlur=shadow;
   rect(x,y,w,h,r,col);c.restore()
 }
 function path(d,fill,stroke,w=4){
   const p=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 }
 function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
 function word(v,x,y,z,w,color=ink,align='center',weight=780){label(v,x,y,z,w,color,weight,align)}
 art(530);
 const q=bounce(.015,.32),p=e(.15,.56),j=clamp((t-.23)/.54);
 layer(0,80*(1-q),Math.max(.05,q),0,s(.01,.14),()=>{
  const w=198+p*721,x=-w*.5;
  card(x,-109,w,218,45,'#fffeff');
  rect(x+27,-72,144,144,34,ink);
  layer(x+99,0,1,.21*Math.sin(j*6*pi)*(1-j),1,()=>{
    path('M-38 20 L-30 7 V-8 Q-29 -35 0 -35 Q29 -35 30 -8 V7 L38 20Z',null,paper,6);
    circle(0,-39,5,gold);path('M-11 31 Q0 46 11 31',null,gold,7)
  });
  mask(x+207,-92,w-239,193,3,()=>{
   word(title,x+216,-44,37,513,'#647086','left',600);
   const y=36+68*(1-e(.27,.56));
   word(subtitle,x+216,y,51,651,ink,'left');
   const k=bounce(.45,.74);circle(w*.5-53,-45,Math.max(.1,11*k),gold)
  })
 })
},
X012: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title,subtitle,text,result,items=[],ink,accent:gold,paper}=o;
 const pi=Math.PI,e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a)),bounce=(a,b)=>{const p=clamp((t-a)/(b-a))-1;return 1+2.6*p**3+1.6*p*p};
 function layer(x,y,k,r,a,fn){
   if(k<=0||a<=0)return;
   c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
 }
 function mask(x,y,w,h,r,fn){
   if(w<=0||h<=0)return;
   c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w*.5,h*.5,r));c.clip();fn();c.restore()
 }
 function art(h,plain=false){
   if(!plain)paperBase();
   const k=Math.min(1,H/h);c.translate(W/2,H/2);c.scale(k,k);c.lineJoin='round';c.lineCap='round';
   return k
 }
 function card(x,y,w,h,r,col='#fffcf7',shadow=28){
   c.save();c.shadowColor='#382c2433';c.shadowOffsetY=12;c.shadowBlur=shadow;
   rect(x,y,w,h,r,col);c.restore()
 }
 function path(d,fill,stroke,w=4){
   const p=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 }
 function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
 function word(v,x,y,z,w,color=ink,align='center',weight=780){label(v,x,y,z,w,color,weight,align)}
 const k=art(540,true),r=1010/k;
 const grad=c.createRadialGradient(0,0,1,0,0,r*.86);grad.addColorStop(0,'#4153687f');grad.addColorStop(1,'#41536800');rect(-r,-r*2,2*r,4*r,0,grad);
 const list=items.filter(v=>v!==result);
 if(!list.length)list.push('…');
 const progress=e(.04,.705),p=s(.56,.73),q=bounce(.55,.8);
 layer(0,0,Math.max(.03,q),0,p,()=>{rect(-209,-78,418,156,23,ink);rect(-38,102,76,7,4,gold)});
 for(let i=-list.length-3;i<=3;i++){
   const x=(i+(1-progress)*list.length)*472;
   if(Math.abs(x)>r)continue;
   const value=i===0?result:list[(i-(i>0?1:0)+8*list.length)%list.length];
   const f=Math.exp(-((x/318)**2));
   layer(x,0,.77+.23*f,0,.16+.84*f,()=>{
      word(value,0,0,74,367,i===0&&p>.25?paper:ink)
   })
 }
},
X014: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title,subtitle,text,result,items=[],ink,accent:gold,paper}=o;
 const pi=Math.PI,e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a)),bounce=(a,b)=>{const p=clamp((t-a)/(b-a))-1;return 1+2.6*p**3+1.6*p*p};
 function layer(x,y,k,r,a,fn){
   if(k<=0||a<=0)return;
   c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
 }
 function mask(x,y,w,h,r,fn){
   if(w<=0||h<=0)return;
   c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w*.5,h*.5,r));c.clip();fn();c.restore()
 }
 function art(h,plain=false){
   if(!plain)paperBase();
   const k=Math.min(1,H/h);c.translate(W/2,H/2);c.scale(k,k);c.lineJoin='round';c.lineCap='round';
   return k
 }
 function card(x,y,w,h,r,col='#fffcf7',shadow=28){
   c.save();c.shadowColor='#382c2433';c.shadowOffsetY=12;c.shadowBlur=shadow;
   rect(x,y,w,h,r,col);c.restore()
 }
 function path(d,fill,stroke,w=4){
   const p=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 }
 function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
 function word(v,x,y,z,w,color=ink,align='center',weight=780){label(v,x,y,z,w,color,weight,align)}
 art(774);
 const p=bounce(.025,.34),q=e(.24,.62);
 layer(411,-178+54*(1-p),p,0,s(.02,.16),()=>{
   card(-544,-67,545,137,39,gold,19);
   path('M-45 48 Q-16 78 16 78 Q-2 64 0 26Z',gold);
   word(text,-269,0,58,487)
 });
 layer(0,76+(1-q)*196,1,-.035*(1-q),q,()=>{
   card(-444,-111,817,292,13,'#dad4bd');
   card(-447,-119,817,288,13,'#fffdf7');
   const b=s(.49,.73),a=s(.67,.86);
   rect(-402,-75,170,53,14,'#1a936d');word(result,-317,-49,32,147,'#ffffff');
   rect(-397,77,225*a,30,4,gold);
   word(title,-399,57,89,222,ink,'left');
   word(subtitle,-152,55,42,491,ink,'left',560);
   rect(-401,123,b*703,2,1,'#d1c9ba');
   layer(295,-47,1,0,b,()=>{
      path('M-26 -19 H17 L29 -7 V20 H-26Z',null,'#789283',4);
      path('M-15 -7 H6 M-15 3 H13',null,'#789283',3)
   })
 })
},
X016: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title,subtitle,text,result,items=[],ink,accent:gold,paper}=o;
 const pi=Math.PI,e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a)),bounce=(a,b)=>{const p=clamp((t-a)/(b-a))-1;return 1+2.6*p**3+1.6*p*p};
 function layer(x,y,k,r,a,fn){
   if(k<=0||a<=0)return;
   c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
 }
 function mask(x,y,w,h,r,fn){
   if(w<=0||h<=0)return;
   c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w*.5,h*.5,r));c.clip();fn();c.restore()
 }
 function art(h,plain=false){
   if(!plain)paperBase();
   const k=Math.min(1,H/h);c.translate(W/2,H/2);c.scale(k,k);c.lineJoin='round';c.lineCap='round';
   return k
 }
 function card(x,y,w,h,r,col='#fffcf7',shadow=28){
   c.save();c.shadowColor='#382c2433';c.shadowOffsetY=12;c.shadowBlur=shadow;
   rect(x,y,w,h,r,col);c.restore()
 }
 function path(d,fill,stroke,w=4){
   const p=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 }
 function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
 function word(v,x,y,z,w,color=ink,align='center',weight=780){label(v,x,y,z,w,color,weight,align)}
 art(652);
 const p=s(.02,.29),q=bounce(.18,.55),b=e(.35,.76);
 const w=900*p,h=4+300*Math.max(0,q);
 card(-w*.5,-h*.5,w,h,25,'#fffefd');
 mask(-w/2,-h/2,w,h,25,()=>{
   layer(-361,-63,1,0,s(.25,.49),()=>{
    rect(-31,-28,64,56,12,gold);
    path('M-15 -10 L-6 0 L-15 10 M1 10 H15',null,'#ffffff',4.5);
    word(title,58,0,39,601,gold,'left',650)
   });
   mask(-394,-9,789,100,0,()=>word(text.replace(/\s+/g,' '),-390,45+107*(1-b),65,778,ink,'left'));
   rect(-389,107,779*s(.57,.83),4,2,gold+'70')
 })
},
X022: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title,subtitle,text,result,items=[],ink,accent:gold,paper}=o;
 const pi=Math.PI,e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a)),bounce=(a,b)=>{const p=clamp((t-a)/(b-a))-1;return 1+2.6*p**3+1.6*p*p};
 function layer(x,y,k,r,a,fn){
   if(k<=0||a<=0)return;
   c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
 }
 function mask(x,y,w,h,r,fn){
   if(w<=0||h<=0)return;
   c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w*.5,h*.5,r));c.clip();fn();c.restore()
 }
 function art(h,plain=false){
   if(!plain)paperBase();
   const k=Math.min(1,H/h);c.translate(W/2,H/2);c.scale(k,k);c.lineJoin='round';c.lineCap='round';
   return k
 }
 function card(x,y,w,h,r,col='#fffcf7',shadow=28){
   c.save();c.shadowColor='#382c2433';c.shadowOffsetY=12;c.shadowBlur=shadow;
   rect(x,y,w,h,r,col);c.restore()
 }
 function path(d,fill,stroke,w=4){
   const p=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 }
 function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
 function word(v,x,y,z,w,color=ink,align='center',weight=780){label(v,x,y,z,w,color,weight,align)}
 art(670);
 for(let i=0;i<2;i++){
  const p=e(.04+i*.14,.42+i*.14),q=s(.42,.72),x=(i-.5)*466;
  const sel=i===1?q:0;
  layer(x,(1-p)*135-34*sel,1+.029*sel,0,p,()=>{
   card(-211,-173,422,346,27,'#fffefa');
   mask(-211,-173,422,346,27,()=>circle(146,123,sel*500,ink));
   const live=sel>.59;
   circle(0,-53,73,live?'#ffffff12':ink);
   layer(0,-53,1+.135*Math.sin(q*pi),0,1,()=>{
     if(!i){
      path('M-34 -32 H34 V24 H-34Z M-16 37 H16 M0 24 V37 M-19 -15 L-7 -3 L-19 9 M1 9 H18',null,gold,5.5)
     }else path('M7 -44 L-34 6 H-6 L-15 44 L34 -10 H5 Z',gold);
   });
   word(items[i],0,84,57,355,live?paper:ink);
   if(i)layer(154,-124,bounce(.66,.9),0,s(.66,.79),()=>{
      circle(0,0,25,gold);path('M-11 0 L-3 8 L13 -9',null,ink,5)
   })
  })
 }
},
X028: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1310);
 for(let i=2;i>=0;i--){
  const p=e(.019+(2-i)*.143,.336),k=u(.5,.29);
  const d=i%2?-1:1;
  scope(d*(688*(1-p)+i*37),-417*(1-p)+i*25,(-1.21*(1-p)+.062*i)*d-.044*k,.86+.085*p,()=>{
   panel(0,0,737,941,8,V);
   const topSheet=i===0||t<.06+(3-i)*.143;
   if(topSheet){txt(o.title,0,-350,65,668);txt(o.subtitle,0,-267,34,608,gr)}
   line(-305,-189,305,-189,I,4);
   for(let j=0;j<4;j++){
    const y=-122+j*108;
    if(topSheet)txt(it(j),-292,y,44,334,I,'left',550);
    if(topSheet)txt(o.数量?.[j],277,y,41,206,I,'right');
    line(-303,y+50,299,y+50)
   }
   for(let j=0;j<3;j++)dot(-330,(j-1)*213,11,'#e1e1e0');
   for(let j=0;j<39;j++)rect(-282+j*6,344,1+j*7%4,42,0,I);
   if(i===0){
    const s=u(.71,.086);
    scope(188,318,-.155,1+.92*(1-s),()=>{
     const red=o.accent;ctx.strokeStyle=red;
     for(const r of [102,114]){ctx.beginPath();ctx.arc(0,0,r,0,π*2);ctx.lineWidth=r===102?3:6;ctx.stroke()}
     txt(o.result,0,0,43,179,red);line(-66,41,66,41,red);line(-66,-41,66,-41,red);
     for(let j=0;j<3;j++)dot((j-1)*24,-63,4,red)
    },s*.91)
   }
  },p)
 }
},
X031: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1130);
 const ind=Math.floor(clamp(((Number(o.选中行)||1)-1)/5)*5+.5);
 const blue=o.accent,p=e(.04,.535),on=u(.50,.18);
 txt(o.title,0,-401,67,802);
 panel(0,55,933,680,29,V);
 ctx.save();ctx.beginPath();ctx.rect(-448,-177,896,481);ctx.clip();
 const shift=ind<2?0:ind>3?2:1;
 for(let i=0;i<6;i++){
  const active=i===ind;
  const y=-116+118*i+395*(1-p)-118*p*shift;
  scope(0,y,0,1,()=>{
   if(active)scope(0,0,0,1,()=>{ctr(0,0,860,99,13,tint(o.accent,.86));ctr(-428,0,8,91,4,blue)},on);
   txt('0'+(i+1),-364,0,32,61,gr);
   txt(it(i),-284,0,39,269,active&&on>.5?blue:I,'left',active?750:500);
   txt(o.时长?.[i],102,0,35,152,gr);
   if(active&&on>.24)scope(313,0,0,1,()=>{ctr(0,0,163,60,15,blue);txt('已选中',0,0,29,135,V)},on);
   else ctr(311,0,32,32,7,'#e4e7ec');
   line(-412,59,412,59,'#e9eaf3',2)
  })
 }
 ctx.restore();
 ctr(0,-230,866,86,11,'#f3f6fa');
 txt('名称',-284,-230,34,174,gr,'left');txt('时长',102,-230,34,159,gr);txt('选择',310,-230,34,159,gr);
 const target=-116+118*(ind-shift);
 cursor(365-65*u(.296,.25),311+(target-311)*u(.296,.25),at(.49,.135));
},
X038: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title,subtitle,text,result,items=[],ink,accent:gold,paper}=o;
 const pi=Math.PI,e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a)),bounce=(a,b)=>{const p=clamp((t-a)/(b-a))-1;return 1+2.6*p**3+1.6*p*p};
 function layer(x,y,k,r,a,fn){
   if(k<=0||a<=0)return;
   c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
 }
 function mask(x,y,w,h,r,fn){
   if(w<=0||h<=0)return;
   c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w*.5,h*.5,r));c.clip();fn();c.restore()
 }
 function art(h,plain=false){
   if(!plain)paperBase();
   const k=Math.min(1,H/h);c.translate(W/2,H/2);c.scale(k,k);c.lineJoin='round';c.lineCap='round';
   return k
 }
 function card(x,y,w,h,r,col='#fffcf7',shadow=28){
   c.save();c.shadowColor='#382c2433';c.shadowOffsetY=12;c.shadowBlur=shadow;
   rect(x,y,w,h,r,col);c.restore()
 }
 function path(d,fill,stroke,w=4){
   const p=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 }
 function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
 function word(v,x,y,z,w,color=ink,align='center',weight=780){label(v,x,y,z,w,color,weight,align)}
 paperBase();
 const b=s(.26,.61),h=H*(1-.5*b),k=Math.min(1,H/819);
 rect(0,h,W,H-h,0,ink);
 for(let i=0;i<2;i++){
   const p=e(.04+i*.375,.37+i*.375);
   const y=i?h+Math.min(239,H*.245):h-Math.min(239,H*.245);
   const stepY=i?y:y-(1-b)*Math.max(0,H*.5-Math.min(239,H*.245));
   layer(W/2,stepY,k,0,p,()=>{
    const color=i?paper:ink;
    label(String(i+1),-338+69*(p-1),0,232,164,gold,700,'center','Georgia,serif');
    mask(-210,-126,p*651,248,0,()=>{
     word(items[i],-199,-36,84,606,color,'left');
     word(items[i+2],-195,70,44,591,color,'left',530)
    })
   })
 }
},
X041: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal=o.accent,colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1270);
 const n=Math.round(2*clamp(((+o.选中行||1)-1)/2)),a=u(.18,.129)-u(.53,.142),b=u(.53,.056),c=u(.81,.107);
 panel(0,0,762,1033,26,F,1.4);
 txt(o.title,-311,-399,67,653,I,'left');
 for(let j=0;j<3;j++){
  const y=-221+181*j;
  txt(it(j),-303,y-49,33,532,gr,'left',550);
  ctr(0,y+34,631,90,12,j===1&&a>0?G:'#d8d7d0');
  ctr(0,y+34,625,84,10,V);
  txt(j===1&&b>0?o.选项?.[n]:o.默认值?.[j],-269,y+34,36,464,j===1&&!b?gr:I,'left',600);
  if(j===1)path([219,24,238,40,257,24],I,4)
 }
 ctr(164,378,293,98,14,c>.38?teal:N);txt(c>.38?o.result:'保存',167,378,39,236,V);
 if(a>0)scope(0,136,0,1,()=>{
  panel(0,23,616,262,17,V);
  for(let j=0;j<3;j++){
   const y=j*79-57;
   if(j===n&&t>.392)ctr(0,y,587,76,9,tint(o.accent,.55));
   txt(o.选项?.[j],-248,y,37,483,I,'left')
  }
 },a);
 const x=-65+298*u(.016,.17)-183*u(.283,.179)+111*u(.629,.198),y=244-199*u(.016,.17)+(42+79*n)*u(.283,.179)+(303-79*n)*u(.629,.198);
 cursor(x,y,at(.159,.083)-at(.477,.074)+at(.793,.087))
},
X043: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(3,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1160);const v=values(items,12),n=v.length||1,top=Math.max(...v,1),w=738/n;
 txt(title,0,-465,53,777);roller(o.时间,0,-291,o.单位,121,p(.08,.8));
 const x0=-331,base=297;
 for(let j=0;j<5;j++){
  const y=base-101*j;line(x0,y,420,y,'#78654434',2.1);txt(Math.round(top*j/4*10)/10,-404,y,28,91,ashColor(),450)
 }
 function ashColor(){return '#766f64'}
 const back=s(.04,.78);
 for(let i=0;i<n;i++){
  const x=x0+w*(i+.5),r=i===0?1:1-smooth(back*n-(n-1-i)),h=404*v[i]/top*r;
  if(h>.1){rect(x-.235*w,base-h,.47*w,h,3,grad(x-.24*w,0,x+.24*w,0,'#bf8d24',gold,'#d8a234'));line(x-.18*w,base-h,x+.18*w,base-h,'#ffdf8f',3)}
  txt(i+1,x,343,23,w*.85,grey,500)
 }
 const head=x0+w*(n-.5-(n-1)*back);
 fade(1-s(.76,.85),()=>{c.setLineDash([5,10]);line(head,-130,head,base,'#9d7a4291',3);c.setLineDash([]);dot(head,base,9,ink)});
 line(x0,base,420,base,grey,4);
 const r=pop(.57,.79),x=x0+w*.5,y=base-404*(v[0]||0)/top;
 local(x+87,Math.max(-116,y-87),()=>{card(-104,-41,208,82,15);txt((v[0]||0)+o.读数单位,0,0,39,176)},r);
 local(0,448,()=>chip(o.底签,0,0,622,86,black,white,38),pop(.62,.83))
},
X049: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(3,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1180);const v=values(items,8),n=v.length||1,top=Math.max(1,Math.ceil(Math.max(...v,num(o.里程碑)))),w=718/n;
 const x0=-320,base=406,ceil=571;
 const center=v.map((val,i)=>i===n-1?x0+718-w*.24:x0+w*(i+.5)+Math.max(0,i-2)*.024*w);
 const natural=v.map((f,i)=>f*e(.06+.47*i/n,.34+.47*i/n));
 txt(title,0,-483,55);roller(Math.max(0,...natural).toFixed(1),0,-314,o.单位,122,.89);
 txt(o.顶部说明,0,-168,32,648,grey,550);
 for(let j=0;j<=4;j++){const y=base-j*ceil/4;line(x0,y,422,y,'#a2978142',2);txt((top*j/4).toFixed(1),-400,y,28,91,grey,500)}
 natural.forEach((f,i)=>{
  const x=center[i],h=ceil*f/top;
  if(h>0){
   const l=x-.22*w,wd=.44*w;rect(l,base-h,wd,h,3,grad(l,0,l+wd,0,'#b17d1c','#f0c152','#d5971e'));
   line(l+4,base-h,l+wd-3,base-h,'#fff0a4',3)
  }
  txt(String(i+1).padStart(2,'0'),x,451,29,w*.85,grey,500)
 });
 line(x0,base,420,base,grey,4);
 const f=s(.22,.66),k=s(.34,.71),r=clamp(num(o.里程碑)/top),y=base-ceil*r;
 const x=clamp((center[v.findIndex(z=>z>=num(o.里程碑))]??center.at(-1)??0)/900+.5)*900-450;
 c.setLineDash([8,7]);line(x0,y,418,y,black,3.5,f);c.setLineDash([]);
 local(-259+132*k,y-48,()=>{chip(o.标注+' · '+o.里程碑+o.单位,0,0,397,74,black,white,32)},k);
 local(x,y,()=>{dot(0,0,14,black);dot(0,0,6,white)},pop(.58,.8));
},
X052: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1330);
 const p=e(0,.33),s=u(.683,.11);
 scope(0,628*(1-p)+15*Math.sin(s*π),-.012,1,()=>{
  panel(0,0,658,1098,2,V);
  for(let j=0;j<24;j++)path([j*27-324,547,j*27-311,562,j*27-297,547],V);
  txt(o.title,0,-426,57,553);
  for(let j=0;j<22;j++)line(j*25-272,-340,j*25-259,-340,gr);
  let total=0;
  for(let j=0;j<5;j++){
   const v=Number(o.金额?.[j])||0,q=e(.062+j*.082,.169);
   total+=v;
   scope(0,-258+85*j,0,1,()=>{
    txt(it(j),-255,0,39,256,I,'left',500);txt(v.toFixed(2),255,0,38,219,I,'right',600)
   },q)
  }
  line(-267,146,267,146,I,4);
  txt('合计',-253,223,43,169,I,'left');
  txt('¥ '+total.toFixed(2),251,223,49,339,I,'right');
  scope(0,383,-.149,1+.83*(1-s),()=>{
   ctr(0,0,515,175,9,o.accent);ctr(0,0,493,153,7,F);ctr(0,0,483,143,4,o.accent);txt(o.result,0,0,80,446,V)
  },s*.965)
 })
},
X053: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1210);ctx.rotate(-.033);
 const hand=(s,x,y,w,p=1,c=I)=>{
  ctx.save();ctx.beginPath();ctx.rect(x,y-61,p*w,118);ctx.clip();label(s,x,y,53,w,c,650,'left','KaiTi,STKaiti,serif');ctx.restore()
 };
 panel(0,0,793,992,10,'#fffdf5');
 hand(o.title,-310,-359,622);const C='#234e8e';
 for(let j=0;j<23;j++)line(-382,-289+j*33,382,-289+j*33,'#eceae2',1);
 for(let j=0;j<5;j++)line(-307,-248+132*j,307,-249+132*j,'#a3a399',3);
 for(let j=0;j<3;j++) {hand(it(j),-274,-181+j*132,175);hand(o.内容?.[j],-49,-181+j*132,326,e(.056+j*.105,.17),C)}
 line(-307,-248,-309,279,gr);line(307,-249,305,279,gr);line(-90,-248,-89,145,gr);
 hand(o.选项?.[0],-231,214,176);hand(o.选项?.[1],74,214,176);
 const a=at(.429,.241);
 scope(-174,215,-.125,1,()=>{
  ctx.beginPath();ctx.ellipse(0,0,114,58,0,-1.2,-1.2+6.75*a);ctx.strokeStyle=C;ctx.lineWidth=5;ctx.stroke()
 });
 const p=u(.676,.142);
 line(28,383,28+24*clamp(p*2),383+21*clamp(p*2),A,7);
 if(p>.5)line(52,404,52+47*(p*2-1),404-70*(p*2-1),A,7);
 hand(o.subtitle,135,365,194,e(.737,.19),A)
},
X059: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title,subtitle,text,result,items=[],ink,accent:gold,paper}=o;
 const pi=Math.PI,e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a)),bounce=(a,b)=>{const p=clamp((t-a)/(b-a))-1;return 1+2.6*p**3+1.6*p*p};
 function layer(x,y,k,r,a,fn){
   if(k<=0||a<=0)return;
   c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
 }
 function mask(x,y,w,h,r,fn){
   if(w<=0||h<=0)return;
   c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w*.5,h*.5,r));c.clip();fn();c.restore()
 }
 function art(h,plain=false){
   if(!plain)paperBase();
   const k=Math.min(1,H/h);c.translate(W/2,H/2);c.scale(k,k);c.lineJoin='round';c.lineCap='round';
   return k
 }
 function card(x,y,w,h,r,col='#fffcf7',shadow=28){
   c.save();c.shadowColor='#382c2433';c.shadowOffsetY=12;c.shadowBlur=shadow;
   rect(x,y,w,h,r,col);c.restore()
 }
 function path(d,fill,stroke,w=4){
   const p=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 }
 function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
 function word(v,x,y,z,w,color=ink,align='center',weight=780){label(v,x,y,z,w,color,weight,align)}
 art(620);
 word(title,-445,-111,43,808,ink,'left',650);
 const list=Array.from(result),n=Math.max(1,list.length),dx=Math.min(102,881/n),x0=-440;
 const p=clamp((t-.05)/.687);
 list.forEach((ch,i)=>{
  const x=x0+(i+.5)*dx,done=(i+1)/n<=p,num=/\d/.test(ch);
  const v=done||!num?ch:String((i*3+Math.floor(t*37))%10);
  layer(x,0,1,0,done?1:.31,()=>label(v,0,0,dx*1.39,dx*.97,ink,700,'center','Consolas,monospace'));
 });
 const x=x0+n*dx*p;
 rect(x0,83,883,2,1,'#c7bfad');
 rect(x0,82,881*p,4,2,gold);
 layer(x,0,1,0,1-s(.736,.842),()=>rect(-2,-56,5,116,2,gold));
 layer(405,-115,bounce(.71,.93),0,s(.705,.85),()=>{
   circle(0,0,31,gold);path('M-14 1 L-5 10 L15 -12',null,'#fffdf8',6)
 })
},
X062: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(3,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1160);const v=values(items,9),n=v.length||1,top=Math.max(1,...v),w=746/n;
 const x0=-354,base=290,ceil=374;
 const dest=Math.max(0,Math.min(n-1,Math.floor(num(o.目标月,5))-1)),cursor=dest*s(.2,.8),current=Math.round(cursor);
 txt(title,0,-469,55);roller(current+1,0,-297,o.月份单位,122,1);
 for(let j=0;j<5;j++){const y=base-j*ceil/4;line(x0,y,421,y,'#a2978142',2);txt(Math.round(top*j/4*10)/10,-423,y,28,91,grey,500)}
 const xAt=i=>x0+(i+.5)*w;
 for(let i=0;i<n;i++){
   const x=xAt(i),h=ceil*(v[i]||0)/top,a=i?clamp(1+(cursor-i)*1.3):1;
   if(!i||i<=dest)local(x-(i?0:491*(1-e(.01,.24))),base,()=>{
    rect(-.195*w,-h*a,.39*w,h*a,3,grad(-.2*w,0,.2*w,0,'#c68e25',gold,'#ce9324'));
    if(i===current&&a>.4)line(-w*.14,-h*a,w*.14,-h*a,'#feeb96',4)
   },1,i?0:(1-s(.015,.25))*.16);
   txt((i+1)+o.月份单位,x,326,27,Math.min(102,w),i===current?ink:grey,i===current?790:500)
 }
 line(x0,base,413,base,grey,4);
 const x=xAt(cursor),start=xAt(0);
 rect(start-18,377,Math.max(36,xAt(n-1)-start+36),20,10,'#b6af9e');
 rect(start-18,377,Math.max(24,x-start+19),20,10,ink);
 dot(x,387,28,ink);dot(x,387,18,gold);
 const box=Math.max(-283,Math.min(283,x));
 local(box,474,()=>chip(o.标注+'  '+(v[current]||0)+o.数据单位,0,0,354,81,black,white,36),e(.11,.29));
},
X072: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title,subtitle,text,result,items=[],ink,accent:gold,paper}=o;
 const pi=Math.PI,e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a)),bounce=(a,b)=>{const p=clamp((t-a)/(b-a))-1;return 1+2.6*p**3+1.6*p*p};
 function layer(x,y,k,r,a,fn){
   if(k<=0||a<=0)return;
   c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
 }
 function mask(x,y,w,h,r,fn){
   if(w<=0||h<=0)return;
   c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w*.5,h*.5,r));c.clip();fn();c.restore()
 }
 function art(h,plain=false){
   if(!plain)paperBase();
   const k=Math.min(1,H/h);c.translate(W/2,H/2);c.scale(k,k);c.lineJoin='round';c.lineCap='round';
   return k
 }
 function card(x,y,w,h,r,col='#fffcf7',shadow=28){
   c.save();c.shadowColor='#382c2433';c.shadowOffsetY=12;c.shadowBlur=shadow;
   rect(x,y,w,h,r,col);c.restore()
 }
 function path(d,fill,stroke,w=4){
   const p=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 }
 function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
 function word(v,x,y,z,w,color=ink,align='center',weight=780){label(v,x,y,z,w,color,weight,align)}
 art(799);
 const nodes=[[-273,-120],[272,-120],[0,164]];
 function link(x1,y1,x2,y2,p){
   const x=x1+(x2-x1)*p,y=y1+(y2-y1)*p;
   path('M'+x1+' '+y1+' L'+x+' '+y,null,'#707d8b',5);
   if(p>0&&p<1){circle(x,y,13,gold);circle(x,y,5,ink)}
 }
 link(-109,-120,121,-120,s(.15,.43));
 link(271,-69,271,42,s(.43,.54));
 link(271,42,0,42,s(.54,.66));
 link(0,42,0,124,s(.66,.74));
 nodes.forEach(([x,y],i)=>{
  const a=[.02,.32,.66][i];
  layer(x,y,bounce(a,a+.245),0,s(a,a+.12),()=>{
   card(-193,-79,386,158,23,i?'#fffefb':ink);
   word(items[i],45,0,49,254,i?ink:paper);
   layer(-121,0,1,0,1,()=>{
     if(i===0)path('M-30 -22 H-6 L0 -12 H31 V24 H-30Z',null,gold,5);
     if(i===1)path('M-26 -7 L0 -23 L27 -7 L0 9Z M-26 8 L0 24 L27 8',null,gold,5);
     if(i===2)path('M-19 -26 H8 L24 -10 V26 H-19 Z M8 -26 V-10 H24 M-8 5 L0 14 L12 2',null,ink,4.5)
   })
  })
 })
},
X075: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(3,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(890);
 const pen=o.accent;
 local(0,(1-e(.01,.21))*28,()=>{
  card(-469,-282,938,318,28);
  left(o.标题栏,-404,-209,35,351,ink,650);
  left(o.金额栏,62,-209,35,322,ink,650);
  txt(o.状态,-230,-104,65,306);txt(o.金额,223,-102,88,315,ink,790);
  ring(219,-101,188,70,s(.08,.38),pen,6.6);
  path([[-421,-175],[-424,-32],[-93,-33],[-35,-35],[-31,-166],[-313,-164],[-431,-161]],s(.27,.59),pen,6);
  line(-32,-182,-35,-16,pen,5,e(.54,.64));
  local(213,-2,()=>txt(o.批注,0,0,44,317,pen,730,'center','KaiTi, serif'),pop(.38,.62),-.044);
 });
 local(-218,210+39*(1-e(.31,.55)),()=>{
  card(-250,-116,500,232,25);left(o.提示,-187,-59,35,376,grey,650);
  left(o.结论,-190,32,74,380,ink,800);
  c.font='800 74px '+font;const length=Math.min(380,c.measureText(o.结论).width);
  path([[-199,85],[-199+length*.31,77],[-199+length*.68,79],[-179+length,73]],s(.58,.87),pen,7)
 },1,0,e(.28,.56));
},
X092: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(3,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1450);const v=values(items,16),n=Math.max(1,v.length),gap=922/n;
 const limit=num(o.时长上限,30),rows=v.filter(i=>i>limit).length;
 card(-453,-650,906,1300,25);
 left(title,-387,-570,60,700);line(-387,-497,382,-497,ink,3);
 v.forEach((value,i)=>{
   const y=-476+gap*(i+.5),q=e(.016*i,.38+.016*i),f=s(.58+i*.014,.72+i*.014),hi=value>limit;
   if(i%2===0)rect(-402,y-gap*.48,804,gap*.96,6,'#ecece5');
   if(hi)fade(f,()=>rect(-402,y-gap*.48,804,gap*.96,5,'#ffdfd8'));
   const code=String(i+1).padStart(2,'0');
   left(o.编号+' '+code,-359,y,Math.min(36,gap*.6),257,ink,650);
   if(hi)local(80,y,()=>{dot(-55,-1,6,red);txt(o.提醒,21,0,31,127,red,800)},f,0,f);
   local(304+(1-q)*(i%2?-713:149),y+(1-q)*(Math.sin(i*5.93)*525),()=>{
     txt(value,0,0,Math.min(37,gap*.66),140,hi&&f>.6?red:ink,780,'center','Consolas, monospace')
   },.78+.22*q,(1-q)*(i%2?.44:-.58),q)
 });
 line(-384,466,382,466,ink,2);
 left(o.数值标题,-360,548,34,272,grey,500);
 local(233,546,()=>chip(o.提醒+'  '+rows+' 条',0,0,267,78,rows?red:mint,white,36),pop(.71,.94))
},
X107: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal=o.accent,colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1290);
 const p=e(.09,.292);
 panel(0,257,951,583,20,V);
 ctr(-389,257,174,584,13,'#243249');for(let i=0;i<4;i++)ctr(-389,97+67*i,98,15,5,i===1?G:'#ffffff55');
 txt(o.title,-243,64,43,560,I,'left');
 ctr(82,150,714,74,9,'#e9ecf1');['项目','分工','状态'].forEach((w,j)=>txt(w,-153+233*j,150,34,190,gr));
 scope(0,-275-205*(1-p),0,1,()=>{
  panel(0,0,694,374,22,V);ctr(0,-184,596,8,4,teal)
 },p);
 for(let i=0;i<3;i++){
  const y=244+96*i,b=u(.169+i*.168,.15),q=e(.281+i*.168,.202),c=i===2?'#b57416':teal;
  scope(0,y,0,1,()=>{
   ctr(83,0,715,89,9,'#ffefb9');ctr(-268,0,7,78,4,G)
  },b*(1-.77*q));
  [it(i),o.负责人?.[i],o.状态?.[i]].forEach((w,j)=>txt(w,-153+233*j,y,34,191,j===2?c:I));
  line(-274,y+48,440,y+48,'#d4d9db',2);
  const tgt=-383+107*i;
  scope(0,tgt,0,1,()=>{txt(it(i),-250,0,45,294,I,'left');tag(163,0,217,o.状态?.[i],i===2?'#fff3d2':tint(o.accent,.81),c)},q);
  dot(319+27*Math.sin(π*q),y+(tgt-y)*q,10*Math.sin(π*q),c)
 }
},
X109: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal=o.accent,colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1280);const p=u(.046,.549),q=e(.503,.362);
 panel(0,0,875,1125,20,V);ctx.save();ctx.beginPath();ctx.rect(-421,-545,842,1073);ctx.clip();
 ctx.translate(0,321*(1-p));
 txt(o.title,-348,-432,68,677,I,'left');line(-346,-344,346,-344);
 let total=0;
 for(let j=0;j<5;j++){
  const y=-275+j*99,val=Math.max(0,Number(o.完成数?.[j])||0);total+=val;
  txt(it(j),-339,y,39,313,I,'left');txt(val+' 条',98,y,38,171,gr,'right');tag(244,y,172,'已收录',tint(o.accent,.83),teal);
  line(-347,y+49,347,y+49,'#e9e9e9',2)
 }
 const goal=Math.max(1,Number(o.目标)||1),ratio=total/goal;
 txt('累计 '+total+' 条',-344,258,41,369,I,'left');txt(Math.round(100*q*ratio)+'%',342,258,61,260,teal,'right');
 ctr(0,359,684,38,20,'#e6eeeb');
 if(q>0)rect(-342,340,684*q*clamp(ratio),38,19,teal);
 scope(0,459,0,1,()=>tag(0,0,319,ratio>=1?'完成本月目标':'继续推进',teal),u(.745,.162));
 ctx.restore()
},
Z1: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title:a,subtitle:b,ink,accent:red,paper,items=[],result}=o,pi=Math.PI,tau=pi*2,gold=o.accent,white=o.ink;
 const p=(l,h)=>clamp((t-l)/(h-l)),s=(l,h)=>smooth(p(l,h)),e=(l,h)=>ease(p(l,h)),cx=540,cy=H/2;
 const local=(x,y,k,rot,f,alpha=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.globalAlpha*=clamp(alpha);f();c.restore()};
 const title=(v,y=0,size=105,col=ink,w=890,x=0)=>label(v,x,y,size,w,col,800);
 const fill=col=>{c.fillStyle=col;c.fillRect(0,0,W,H)};
 const dark=()=>{const g=c.createRadialGradient(430,cy,20,600,cy,Math.max(H*.62,800));g.addColorStop(0,'#263c65');g.addColorStop(.65,'#142444');g.addColorStop(1,'#081124');fill(g)};
 const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const mix=(x,y,k)=>x+(y-x)*k;
 const line=(x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const seed=i=>((Math.sin(i*71.183+19)*43758.541)%1+1)%1;
 const mid=(fn,alpha=1)=>local(cx,cy,Math.min(1,H/790),0,fn,alpha);
 const shadow=()=>{c.shadowColor='#17264632';c.shadowOffsetY=16;c.shadowBlur=40};
 const k=Math.min(1,H/900),m=s(.36,.84),q=e(0,.39);
 if(!particleCache.particles||particleCache.last!==a+font){
  const pad=document.createElement('canvas');pad.width=480;pad.height=140;
  const d=pad.getContext('2d',{willReadFrequently:true});d.textAlign='center';d.textBaseline='middle';
  d.fillStyle='white';d.font='900 91px '+font;d.fillText(a||'？',240,70,433);
  const buf=d.getImageData(0,0,480,140).data,points=[];
  for(let i=3;i<buf.length;i+=4)if(buf[i]>110)points.push([((i>>2)%480-240)*2,(Math.floor((i>>2)/480)-70)*2]);
  particleCache.particles=points;particleCache.last=a+font
 }
 const pts=particleCache.particles,N=4000;
 glow(cx,cy,465*k,'#e7b64924');glow(cx,cy,(90+180*(1-m))*k,'#ffc64b63');
 if(m<1)local(cx,cy,k,0,()=>{glow(0,0,82,'#ffe182');glow(0,0,29,'#ffffff');circle(0,0,9,white)},1-m);
 local(cx,cy,k,0,()=>{
  for(let i=0;i<N;i++){
   const z=(i+.5)/N*2-1,r=Math.sqrt(1-z*z),angle=i*2.399963+q*3+t*4.4,
    scale=315+Math.cos(t*10)*11+(1-q)*seed(i)*1040,
    x=Math.sin(angle)*r*scale,y=z*scale,h=Math.cos(angle)*r;
   const dest=pts[Math.floor(seed(i+1)*pts.length)]||[0,0],v=smooth((m-seed(i+72)*.16)/.84),arc=Math.sin(v*pi)*125;
   const dx=mix(x,dest[0],v)+arc*Math.sin(i),dy=mix(y,dest[1],v)+arc*Math.cos(i*.12);
   const radius=mix(1.2+1.22*(1+h),1.24+seed(i)*2.7,v);
   c.globalAlpha=clamp(mix(.48+h*.37,.8,v)+.12*Math.sin(i*7+t*23));c.fillStyle=i%7===0?white:i%6===0?'#dd8f32':gold;
   c.fillRect(dx,dy,radius,radius)
  }
  c.globalAlpha=s(.7,.93)*.7;title(a,0,182,gold,866)
 })
},
Z10: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title:a,subtitle:b,ink,accent:red,paper,items=[],result}=o,pi=Math.PI,tau=pi*2,gold='#f4c963',white='#fffdf6';
 const p=(l,h)=>clamp((t-l)/(h-l)),s=(l,h)=>smooth(p(l,h)),e=(l,h)=>ease(p(l,h)),cx=540,cy=H/2;
 const local=(x,y,k,rot,f,alpha=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.globalAlpha*=clamp(alpha);f();c.restore()};
 const title=(v,y=0,size=105,col=ink,w=890,x=0)=>label(v,x,y,size,w,col,800);
 const fill=col=>{c.fillStyle=col;c.fillRect(0,0,W,H)};
 const dark=()=>{const g=c.createRadialGradient(430,cy,20,600,cy,Math.max(H*.62,800));g.addColorStop(0,'#263c65');g.addColorStop(.65,'#142444');g.addColorStop(1,'#081124');fill(g)};
 const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const mix=(x,y,k)=>x+(y-x)*k;
 const line=(x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const seed=i=>((Math.sin(i*71.183+19)*43758.541)%1+1)%1;
 const mid=(fn,alpha=1)=>local(cx,cy,Math.min(1,H/790),0,fn,alpha);
 const shadow=()=>{c.shadowColor='#17264632';c.shadowOffsetY=16;c.shadowBlur=40};
 const q=e(.09,.81),k=Math.min(1,H/1300)*(.32+.68*q);
 local(cx,cy,k,.74*(1-q),()=>{
  c.save();shadow();rect(-414,-555,828,1110,5,paper);c.restore();
  for(let j=0;j<3;j++){const w=276,xx=-414+j*w;const gr=c.createLinearGradient(xx,0,xx+w,0);
   gr.addColorStop(0,'rgba(52,34,20,'+(.18-.15*q)+')');gr.addColorStop(1,'#fffdf413');rect(xx,-555,w,1110,0,gr)}
  for(let j=0;j<14;j++)line(-341,-313+j*58,341,-313+j*58,1.4,'#74726433');
  label(a,-319,-418,50,590,red,700,'left');title(b,-45,90,ink,676);
  line(-230,34,-230+460*e(.51,.86),31,8,red)
 })
},
Z11: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title:a,subtitle:b,ink,accent:red,paper,items=[],result}=o,pi=Math.PI,tau=pi*2,gold=o.accent,white='#fffdf6';
 const p=(l,h)=>clamp((t-l)/(h-l)),s=(l,h)=>smooth(p(l,h)),e=(l,h)=>ease(p(l,h)),cx=540,cy=H/2;
 const local=(x,y,k,rot,f,alpha=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.globalAlpha*=clamp(alpha);f();c.restore()};
 const title=(v,y=0,size=105,col=ink,w=890,x=0)=>label(v,x,y,size,w,col,800);
 const fill=col=>{c.fillStyle=col;c.fillRect(0,0,W,H)};
 const dark=()=>{const g=c.createRadialGradient(430,cy,20,600,cy,Math.max(H*.62,800));g.addColorStop(0,'#263c65');g.addColorStop(.65,'#142444');g.addColorStop(1,'#081124');fill(g)};
 const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const mix=(x,y,k)=>x+(y-x)*k;
 const line=(x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const seed=i=>((Math.sin(i*71.183+19)*43758.541)%1+1)%1;
 const mid=(fn,alpha=1)=>local(cx,cy,Math.min(1,H/790),0,fn,alpha);
 const shadow=()=>{c.shadowColor='#17264632';c.shadowOffsetY=16;c.shadowBlur=40};
 paperBase();mid(()=>title(a),1-s(.23,.43));
 const q=s(.14,.8),x=1040-500*q,rad=36+Math.hypot(H/2,W*.6)*q;
 c.beginPath();c.arc(x,cy,rad+12,0,tau);c.lineWidth=24;c.strokeStyle=gold;c.stroke();c.save();c.beginPath();c.arc(x,cy,rad,0,tau);c.clip();
 glow(cx,cy,549,'#556ae22b');mid(()=>{title(b,0,115,ink);rect(-60,-154,120,15,6,gold)},s(.45,.78));c.restore()
},
Z2: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title:a,subtitle:b,ink,accent:red,paper,items=[],result}=o,pi=Math.PI,tau=pi*2,gold=o.accent,white='#fffdf6';
 const p=(l,h)=>clamp((t-l)/(h-l)),s=(l,h)=>smooth(p(l,h)),e=(l,h)=>ease(p(l,h)),cx=540,cy=H/2;
 const local=(x,y,k,rot,f,alpha=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.globalAlpha*=clamp(alpha);f();c.restore()};
 const title=(v,y=0,size=105,col=ink,w=890,x=0)=>label(v,x,y,size,w,col,800);
 const fill=col=>{c.fillStyle=col;c.fillRect(0,0,W,H)};
 const dark=()=>{const g=c.createRadialGradient(430,cy,20,600,cy,Math.max(H*.62,800));g.addColorStop(0,'#263c65');g.addColorStop(.65,'#142444');g.addColorStop(1,'#081124');fill(g)};
 const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const mix=(x,y,k)=>x+(y-x)*k;
 const line=(x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const seed=i=>((Math.sin(i*71.183+19)*43758.541)%1+1)%1;
 const mid=(fn,alpha=1)=>local(cx,cy,Math.min(1,H/790),0,fn,alpha);
 const shadow=()=>{c.shadowColor='#17264632';c.shadowOffsetY=16;c.shadowBlur=40};
 paperBase();mid(()=>title(a),1-s(.27,.54));const prog=p(.09,.83);
 local(cx,cy,1,-.19,()=>{
  const n=Math.ceil(H/204)+2;
  for(let y=-n;y<=n;y++)for(let x=-9;x<=9;x++){
    const u=clamp((prog*1.52-.56*(x+9)/18-.52*(y+n)/(2*n))/.44);
    if(!u)continue;
    if(u>=1)continue;local(x*102,y*102,1,0,()=>{
     const k=Math.abs(Math.cos(u*pi)),g=Math.sin(pi*u);
     c.globalAlpha*=Math.sin(pi*u);rect(-52,-52,104,104,0,'#0f192b');c.scale(k,1);
     rect(-52+g,-52+g,104-2*g,104-2*g,1,u<.5?'#fff9ef':ink);
     if(g>.01)rect(-50,-50,100,100,1,'rgba(243,181,72,'+.5*g+')')
    })
  }
 });
 mid(()=>{title(b,0,120,ink);line(-78,113,-78+156*e(.71,.92),113,8,gold)},s(.63,.85))
},
Z3: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  ctx.save();
  const ink = o.ink || '#192e43', paper = o.paper || '#f4efdf';
  const clamp = x => Math.min(1, Math.max(0, x));
  const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  function caption(line, color, opacity, dy) {
    if (!line || opacity <= 0) return;
    ctx.save();
    ctx.globalAlpha = opacity;
    const size = Math.min(112, H * .18);
    ctx.font = '800 ' + size + 'px ' + font;
    const fit = Math.min(1, W * .80 / Math.max(1, ctx.measureText(line).width));
    ctx.font = '800 ' + size * fit + 'px ' + font;
    ctx.fillStyle = color;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(line, W / 2, H / 2 + dy, W * .8);
    ctx.restore();
  }
  const gold = ctx.createLinearGradient(0, H / 2 - 65, 0, H / 2 + 65);
  gold.addColorStop(0, '#fff6d6'); gold.addColorStop(.65, '#ffdc92'); gold.addColorStop(1, '#c69547');
  const fade = smooth((t - .405) / .125);
  caption(o.title, o.accent, 1 - fade, -fade * 30);
  const sweep = smooth((t - .255) / .49);
  const baseY = H * .78 - sweep * (H * .78 + 325);
  const amp = Math.min(1, H / 1020);
  const phase = 8 * t;
  // Each filament follows a related curve, converging and fanning out as it turns.
  function point(u, k) {
    const ripple = Math.sin(5.4 * u - phase + .46);
    const twist = Math.sin(4.1 * u - phase * .85 + 1.3);
    const width = 26 + 33 * twist * twist + 13 * Math.sin(8 * u + phase);
    const offset = width * k + 36 * Math.sin(k * 1.4 + phase * .66 + 5 * u) * k;
    const tail = 94 * Math.pow(Math.abs(k), 3) * Math.cos(5 * u - phase + k * 2);
    return baseY + amp * (ripple * 74 + 118 * (.5 - u) + offset + tail);
  }
  function trace(k, left, right, first) {
    for (let i = 0; i <= 80; i++) {
      const u = left + (right - left) * i / 80;
      if (first && !i) ctx.moveTo(W * u, point(u, k));
      else ctx.lineTo(W * u, point(u, k));
    }
  }
  if (t >= .255) {
    ctx.save();
    const unfold = smooth((t - .255) / .175);
    ctx.beginPath(); trace(0, -.02, 1.02, true);
    for (let i = 80; i >= 0; i--) {
      const u = -.02 + 1.04 * i / 80;
      ctx.lineTo(u * W, point(u, 0) * (1 - unfold) + (H + 8) * unfold);
    }
    ctx.closePath(); ctx.clip();
    const reveal = smooth((t - .48) / .255);
    caption(o.subtitle, ink, reveal, 34 * (1 - reveal));
    ctx.restore();
  }
  if (t < .745) {
    const tip = -.03 + 1.30 * smooth((t - .05) / .205);
    const sheen = ctx.createLinearGradient(0, 0, W, 0);
    const shift = .5 + .20 * Math.sin(phase * 1.35);
    sheen.addColorStop(0, '#b48841'); sheen.addColorStop(shift - .23, '#f9ce77');
    sheen.addColorStop(shift, '#fffbe2'); sheen.addColorStop(shift + .2, '#f8cd78');
    sheen.addColorStop(1, '#bf8836');
    ctx.save();
    ctx.beginPath(); trace(-.24, -.025, tip, true); trace(.22, tip, -.025, false);
    ctx.closePath(); ctx.fillStyle = sheen;
    ctx.shadowColor = '#f3bd6399'; ctx.shadowBlur = 20; ctx.fill();
    ctx.restore();
    ctx.lineCap = 'round';
    for (let i = -39; i <= 39; i++) {
      const k = i / 39, spread = Math.abs(k);
      ctx.globalAlpha = .11 + .59 * (1 - spread) ** 2;
      ctx.strokeStyle = i % 4 === 0 ? '#fffcea' : sheen;
      ctx.lineWidth = (i % 5 === 0 ? 2.8 : 1.4) * (1 - .45 * spread);
      ctx.beginPath(); trace(k, -.02, tip - spread * .23, true); ctx.stroke();
    }
  }
  ctx.restore();
},
Z4: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title:a,subtitle:b,ink,accent:red,paper,items=[],result}=o,pi=Math.PI,tau=pi*2,gold='#f4c963',white='#fffdf6';
 const p=(l,h)=>clamp((t-l)/(h-l)),s=(l,h)=>smooth(p(l,h)),e=(l,h)=>ease(p(l,h)),cx=540,cy=H/2;
 const local=(x,y,k,rot,f,alpha=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.globalAlpha*=clamp(alpha);f();c.restore()};
 const title=(v,y=0,size=105,col=ink,w=890,x=0)=>label(v,x,y,size,w,col,800);
 const fill=col=>{c.fillStyle=col;c.fillRect(0,0,W,H)};
 const dark=()=>{const g=c.createRadialGradient(430,cy,20,600,cy,Math.max(H*.62,800));g.addColorStop(0,'#263c65');g.addColorStop(.65,'#142444');g.addColorStop(1,'#081124');fill(g)};
 const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const mix=(x,y,k)=>x+(y-x)*k;
 const line=(x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const seed=i=>((Math.sin(i*71.183+19)*43758.541)%1+1)%1;
 const mid=(fn,alpha=1)=>local(cx,cy,Math.min(1,H/790),0,fn,alpha);
 const shadow=()=>{c.shadowColor='#17264632';c.shadowOffsetY=16;c.shadowBlur=40};
 paperBase();windowLight(t,.38);mid(()=>title(a,0,105,ink,850),1-s(.18,.33));
 const d=e(.16,.64),h=152+130*s(.32,.75);
 if(d>0)local(cx,cy,1,-.095,()=>{
  const tip=d*1500-810;
  for(let f=0;f<3;f++){
   c.beginPath();
   for(let i=0;i<=225;i++){
    const x=mix(-830,tip,i/225),y=-h+seed(i)*20+Math.sin(i*.24)*9;
    if(i===0)c.moveTo(x,y);else c.lineTo(x,y+f*8)
   }
   for(let j=0;j<17;j++)c.lineTo(tip+seed(j)*70-f*9,mix(-h,h,j/16));
   for(let i=225;i>=0;i--)c.lineTo(mix(-830,tip,i/225),h-seed(i+53)*23+Math.sin(i*.28)*11-f*8);
   c.closePath();c.fillStyle=['#b59d84','#ffffff',o.ink][f];c.fill()
  }
  c.save();c.clip();c.fillStyle='#ffffff0d';for(let i=0;i<3500;i++)c.fillRect(seed(i)*1280-640,seed(i+38)*580-290,seed(i)*6,2);
  local(50*(1-e(.39,.72)),0,1,0,()=>{title(b,0,108,white);line(-160,99,-160+320*e(.58,.88),95,9,o.accent)},s(.39,.67));c.restore()
 })
},
Z5: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title:a,subtitle:b,ink,accent:red,paper,items=[],result}=o,pi=Math.PI,tau=pi*2,gold=o.accent,white='#fffdf6';
 const p=(l,h)=>clamp((t-l)/(h-l)),s=(l,h)=>smooth(p(l,h)),e=(l,h)=>ease(p(l,h)),cx=540,cy=H/2;
 const local=(x,y,k,rot,f,alpha=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.globalAlpha*=clamp(alpha);f();c.restore()};
 const title=(v,y=0,size=105,col=ink,w=890,x=0)=>label(v,x,y,size,w,col,800);
 const fill=col=>{c.fillStyle=col;c.fillRect(0,0,W,H)};
 const dark=()=>{const g=c.createRadialGradient(430,cy,20,600,cy,Math.max(H*.62,800));g.addColorStop(0,'#263c65');g.addColorStop(.65,'#142444');g.addColorStop(1,'#081124');fill(g)};
 const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const mix=(x,y,k)=>x+(y-x)*k;
 const line=(x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const seed=i=>((Math.sin(i*71.183+19)*43758.541)%1+1)%1;
 const mid=(fn,alpha=1)=>local(cx,cy,Math.min(1,H/790),0,fn,alpha);
 const shadow=()=>{c.shadowColor='#17264632';c.shadowOffsetY=16;c.shadowBlur=40};
 mid(()=>{title(b,0,108,ink);circle(0,-129,14,gold)},s(.4,.68));
 const q=s(.16,.76),r=Math.min(155,H*.19)*(1+16*q**3);
 c.save();c.translate(cx,cy);
 c.beginPath();c.arc(0,0,r*.82,0,tau);c.strokeStyle=ink;c.lineWidth=.46*r;c.stroke();
 if(q<.66){c.globalAlpha=1-s(.18,.42);title(a,r+88,60,ink)}
 c.restore()
},
Z6: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title:a,subtitle:b,ink,accent:red,paper,items=[],result}=o,pi=Math.PI,tau=pi*2,gold='#f4c963',white='#fffdf6';
 const p=(l,h)=>clamp((t-l)/(h-l)),s=(l,h)=>smooth(p(l,h)),e=(l,h)=>ease(p(l,h)),cx=540,cy=H/2;
 const local=(x,y,k,rot,f,alpha=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.globalAlpha*=clamp(alpha);f();c.restore()};
 const title=(v,y=0,size=105,col=ink,w=890,x=0)=>label(v,x,y,size,w,col,800);
 const fill=col=>{c.fillStyle=col;c.fillRect(0,0,W,H)};
 const dark=()=>{const g=c.createRadialGradient(430,cy,20,600,cy,Math.max(H*.62,800));g.addColorStop(0,'#263c65');g.addColorStop(.65,'#142444');g.addColorStop(1,'#081124');fill(g)};
 const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const mix=(x,y,k)=>x+(y-x)*k;
 const line=(x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const seed=i=>((Math.sin(i*71.183+19)*43758.541)%1+1)%1;
 const mid=(fn,alpha=1)=>local(cx,cy,Math.min(1,H/790),0,fn,alpha);
 const shadow=()=>{c.shadowColor='#17264632';c.shadowOffsetY=16;c.shadowBlur=40};
 paperBase();mid(()=>{title(b,0,91);line(-370,99,-370+e(.57,.82)*108,99,9,red)},s(.5,.66));
 const w=45;
 for(let i=0;i<24;i++){
  const q=clamp((t-.185-.25*i/24-.07*seed(i))/.3);
  const x=i*w+W*1.32*q*q;
  if(x>W)continue;
  c.save();c.beginPath();c.rect(x,0,w+1.1,H);c.clip();c.translate(x-i*w,0);rect(0,cy-Math.min(330,.4*H),W,Math.min(660,.8*H),0,'#f4c333');
  c.restore();
  if(q>.05&&q<.9){c.fillStyle='rgba(238,173,25,'+(.53*(1-q))+')';c.fillRect(x-78,seed(i*8)*H,63,88)}
 }
 const travel=s(.21,.48);
 local(cx+660*travel,cy,Math.min(1,H/790),-.04*travel,()=>{
  label(result,-381,-77,211,749,ink,900,'left');label(a,-370,107,94,756,ink,850,'left')
 },1-travel)
},
Z7: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title:a,subtitle:b,ink,accent:red,paper,items=[],result}=o,pi=Math.PI,tau=pi*2,gold='#f4c963',white='#fffdf6';
 const p=(l,h)=>clamp((t-l)/(h-l)),s=(l,h)=>smooth(p(l,h)),e=(l,h)=>ease(p(l,h)),cx=540,cy=H/2;
 const local=(x,y,k,rot,f,alpha=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.globalAlpha*=clamp(alpha);f();c.restore()};
 const title=(v,y=0,size=105,col=ink,w=890,x=0)=>label(v,x,y,size,w,col,800);
 const fill=col=>{c.fillStyle=col;c.fillRect(0,0,W,H)};
 const dark=()=>{const g=c.createRadialGradient(430,cy,20,600,cy,Math.max(H*.62,800));g.addColorStop(0,'#263c65');g.addColorStop(.65,'#142444');g.addColorStop(1,'#081124');fill(g)};
 const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const mix=(x,y,k)=>x+(y-x)*k;
 const line=(x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const seed=i=>((Math.sin(i*71.183+19)*43758.541)%1+1)%1;
 const mid=(fn,alpha=1)=>local(cx,cy,Math.min(1,H/790),0,fn,alpha);
 const shadow=()=>{c.shadowColor='#17264632';c.shadowOffsetY=16;c.shadowBlur=40};
 paperBase();windowLight(t,.35);const q=e(.18,.82),k=Math.min(1,H/930);
 local(cx-250*k,cy+45*k,k*(1.1-.1*q),-.05*(1-q),()=>{
  c.save();shadow();rect(-193,-285,386,570,21,white);c.restore();
  for(let j=0;j<8;j++)local(0,(-3.5+j)*42,1,(seed(j)-.5)*.07,()=>rect(-135,-16,240+seed(j)*47,32,5,'#ece4d5'));
  rect(-162,-42,324,93,12,ink);c.globalAlpha=s(.29,.48);title(a,0,53,white,298);
  title(items[0],-370,60,ink,400)
 });
 local(cx+225*k*q,cy+45*k*q,mix(Math.min(2.34,H/680),k,q),.17*Math.sin(pi*q),()=>{
  c.save();shadow();rect(-216,-285,432,570,21,'#20325f');c.restore();
  rect(-186,-92,372,184,17,white);circle(-124,-29,19,ink);circle(-124,-29,13,white);line(-112,-17,-98,-3,7,ink);
  title(b,32,49,ink,320);c.globalAlpha=s(.55,.77);title(items[1],-370,67,red,395);
  line(-82,-328,-82+164*e(.67,.88),-331,8,gold)
 })
},
Z8: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title:a,subtitle:b,ink,accent:red,paper,items=[],result}=o,pi=Math.PI,tau=pi*2,gold='#f4c963',white='#fffdf6';
 const p=(l,h)=>clamp((t-l)/(h-l)),s=(l,h)=>smooth(p(l,h)),e=(l,h)=>ease(p(l,h)),cx=540,cy=H/2;
 const local=(x,y,k,rot,f,alpha=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.globalAlpha*=clamp(alpha);f();c.restore()};
 const title=(v,y=0,size=105,col=ink,w=890,x=0)=>label(v,x,y,size,w,col,800);
 const fill=col=>{c.fillStyle=col;c.fillRect(0,0,W,H)};
 const dark=()=>{const g=c.createRadialGradient(430,cy,20,600,cy,Math.max(H*.62,800));g.addColorStop(0,'#263c65');g.addColorStop(.65,'#142444');g.addColorStop(1,'#081124');fill(g)};
 const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const mix=(x,y,k)=>x+(y-x)*k;
 const line=(x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const seed=i=>((Math.sin(i*71.183+19)*43758.541)%1+1)%1;
 const mid=(fn,alpha=1)=>local(cx,cy,Math.min(1,H/790),0,fn,alpha);
 const shadow=()=>{c.shadowColor='#17264632';c.shadowOffsetY=16;c.shadowBlur=40};
 paperBase();windowLight(t,.44);const k=Math.min(1,H/920);
 for(let i=0;i<2;i++){
  const f=i?1-e(.34,.81):s(.18,.55),x=(i?1:-1)*1470*f;
  local(cx+x,cy+f*127,k,.36*f*(i?1:-1),()=>{
   c.save();shadow();rect(-381,-300,762,637,29,i?ink:white);c.restore();
   circle(-261,-191,37,i?gold:red);label('0'+(i+1),-261,-191,31,65,i?ink:white);
   label(items[i],-192,-192,45,475,i?gold:red,700,'left');
   line(-296,-94,295,-94,3,i?'#ffffff50':'#18223c44');
   title(i?b:a,37,93,i?white:ink,648);for(let j=0;j<3;j++)rect(-289,158+32*j,j===2?300:570,9,4,i?'#ffffff30':'#192e4322')
  })
 }
},
Z9: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title:a,subtitle:b,ink,accent:red,paper,items=[],result}=o,pi=Math.PI,tau=pi*2,gold='#f4c963',white='#fffdf6';
 const p=(l,h)=>clamp((t-l)/(h-l)),s=(l,h)=>smooth(p(l,h)),e=(l,h)=>ease(p(l,h)),cx=540,cy=H/2;
 const local=(x,y,k,rot,f,alpha=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.globalAlpha*=clamp(alpha);f();c.restore()};
 const title=(v,y=0,size=105,col=ink,w=890,x=0)=>label(v,x,y,size,w,col,800);
 const fill=col=>{c.fillStyle=col;c.fillRect(0,0,W,H)};
 const dark=()=>{const g=c.createRadialGradient(430,cy,20,600,cy,Math.max(H*.62,800));g.addColorStop(0,'#263c65');g.addColorStop(.65,'#142444');g.addColorStop(1,'#081124');fill(g)};
 const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const mix=(x,y,k)=>x+(y-x)*k;
 const line=(x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const seed=i=>((Math.sin(i*71.183+19)*43758.541)%1+1)%1;
 const mid=(fn,alpha=1)=>local(cx,cy,Math.min(1,H/790),0,fn,alpha);
 const shadow=()=>{c.shadowColor='#17264632';c.shadowOffsetY=16;c.shadowBlur=13*W/1080};
 paperBase();const k=Math.min(1,H/1220),idx=Math.max(0,Math.min(8,Math.round(o.选中)-1)),q=s(.32,.77);
 const at=(i,f)=>{const x=(i%3-1)*308,y=(Math.floor(i/3)-1)*310;
  local(cx+k*(x-(idx%3-1)*308*q)*(1+q*2.96),cy+k*(y-(Math.floor(idx/3)-1)*310*q)*(1+q*3.38),k*(1+q*(i===idx?1.57:1.65)),(q-1)*q*(i%2?-.46:.65),f)};
 const indices=[0,1,2,3,4,5,6,7,8].filter(i=>i!==idx).concat(idx);
 for(const i of indices)at(i,()=>{
   if(i!==idx)c.globalAlpha=1-s(.44,.72);
   c.save();shadow();rect(-141,-133,282,266,17,white);c.restore();
   if(i===idx){c.lineWidth=6;c.strokeStyle=red;c.globalAlpha=s(.1,.3);c.beginPath();c.roundRect(-141,-133,282,266,17);c.stroke();c.globalAlpha=1}
   rect(-124,-116,248,145,12,i%2?ink:'#e7e3d8');
   for(let j=0;j<5;j++){let h=15+seed(j*78+i)*74;rect(-78+j*34,3-h,23,h,3,j===2?red:i%2?gold:'#536582')}
   title(items[i],77,39,ink,232)
 });mid(()=>title(a,-432,59,red),s(.68,.89))
},
QF01: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const ink=o.ink,paper=o.paper,gold=o.accent,green='#146953',red='#B13A32',en='Georgia,"Times New Roman","Microsoft YaHei",serif';
 const E=(a,d=.18)=>ease((t-a)/d);
 const A=(a,d=.12)=>smooth((t-a)/d);
 const icon=(key,x,y,w,h=w,p=1)=>glyph(ctx,key,x,y,w,h,p,o,true);
 function card(x,y,w,h,color=paper,r=13){
  ctx.save();ctx.shadowColor='#15162130';ctx.shadowBlur=10;ctx.shadowOffsetY=5;rect(x-w/2,y-h/2,w,h,r,color);ctx.restore()
 }
 function tag(str,x,y,w,h=78){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.045);
  rect(-w/2,-h/2,w,h,2,gold);label(str,0,0,h*.60,w-40,ink,900);ctx.restore()
 }
 function step(a,x,y,f,d=.18,dx=-52,dy=0){
  if(t<=a)return;
  const p=E(a,d);ctx.save();ctx.translate(x+(1-p)*dx,y+(1-p)*dy);
  ctx.globalAlpha*=A(a,d*.55);f(p);ctx.restore()
 }
 function measure(s,px,fam=en,b=700){ctx.font=b+' '+px+'px '+fam;return ctx.measureText(s).width}
 const safe=Math.min(1,H/675);
 ctx.save();ctx.translate(W/2,H/2+18*(1-E(0,.15)));ctx.scale(safe,safe);
 card(0,0,900,430,ink,20);
 const str=String(o.text),end=o.highlight&&str.endsWith(o.highlight)?o.highlight:'',main=str.slice(0,str.length-end.length);
 const z=Math.min(156,700/Math.max(1,measure(main,1)+measure(end,1)*1.22)),w1=measure(main,z),w2=measure(end,z*1.22);
 icon('icons/ear.png',-354,-122,95);
 step(.01,0,-119,()=>tag(o.title,0,0,435,77));
 step(.07,-(w2+15)/2,56,()=>label(main,0,0,z,715,paper,700,'center',en));
 step(.28,(w1+15)/2,52,p=>{
  const k=.68+.32*p+.15*Math.sin(Math.PI*p);ctx.scale(k,k);
  label(end,0,0,z*1.22,715,gold,700,'center',en)
 },.22,0,34);
 if(end)icon('art/oval_white.png',(w1+15)/2,61,w2+89,Math.min(246,z*1.4+41),A(.47,.26));
 ctx.restore()
},
QF02: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const ink=o.ink,paper=o.paper,gold=o.accent,green='#146953',red='#B13A32',en='Georgia,"Times New Roman","Microsoft YaHei",serif';
 const E=(a,d=.18)=>ease((t-a)/d);
 const A=(a,d=.12)=>smooth((t-a)/d);
 const icon=(key,x,y,w,h=w,p=1)=>glyph(ctx,key,x,y,w,h,p,o,false);
 function card(x,y,w,h,color=paper,r=13){
  ctx.save();ctx.shadowColor='#15162130';ctx.shadowBlur=10;ctx.shadowOffsetY=5;rect(x-w/2,y-h/2,w,h,r,color);ctx.restore()
 }
 function tag(str,x,y,w,h=78){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.045);
  rect(-w/2,-h/2,w,h,2,gold);label(str,0,0,h*.60,w-40,ink,900);ctx.restore()
 }
 function step(a,x,y,f,d=.18,dx=-52,dy=0){
  if(t<=a)return;
  const p=E(a,d);ctx.save();ctx.translate(x+(1-p)*dx,y+(1-p)*dy);
  ctx.globalAlpha*=A(a,d*.55);f(p);ctx.restore()
 }
 function measure(s,px,fam=en,b=700){ctx.font=b+' '+px+'px '+fam;return ctx.measureText(s).width}
 const safe=Math.min(1,H/675);
 ctx.save();ctx.translate(W/2,H/2+18*(1-E(0,.15)));ctx.scale(safe,safe);
 tag(o.title,-209,-195,405,90);
 o.items.slice(0,2).forEach((str,i)=>{
  const a=.08+i*.29;
  step(a,0,-42+i*179,()=>{
   card(0,0,865,152);
   label(i?'误写':'原文',-320,0,45,147,ink,800);
   rect(-222,-42,2,84,1,'#D2CCBD');label(str,45,0,86,458,ink,700,'center',en);
   if(!i)icon('art/tick_green.png',350,0,84,73,A(.24,.16));
   else {
    const l=Math.min(481,measure(str,86)+16),p=A(.55,.21);
    ctx.save();ctx.translate(45,6);ctx.rotate(-.023);rect(-l/2,-4,l*p,8,3,red);ctx.restore();
    for(let j=0;j<2;j++){
     ctx.save();ctx.translate(350,0);ctx.rotate((j?1:-1)*.7854);
     rect(-42,-6,84*E(.65+j*.05,.12),12,4,red);ctx.restore()
    }
   }
  },.18,i?61:-61)
 });
 ctx.restore()
},
QF03: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const ink=o.ink,paper=o.paper,gold=o.accent,green='#146953',red='#B13A32',en='Georgia,"Times New Roman","Microsoft YaHei",serif';
 const E=(a,d=.18)=>ease((t-a)/d);
 const A=(a,d=.12)=>smooth((t-a)/d);
 const icon=(key,x,y,w,h=w,p=1)=>glyph(ctx,key,x,y,w,h,p,o,false);
 function card(x,y,w,h,color=paper,r=13){
  ctx.save();ctx.shadowColor='#15162130';ctx.shadowBlur=10;ctx.shadowOffsetY=5;rect(x-w/2,y-h/2,w,h,r,color);ctx.restore()
 }
 function tag(str,x,y,w,h=78){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.045);
  rect(-w/2,-h/2,w,h,2,gold);label(str,0,0,h*.60,w-40,ink,900);ctx.restore()
 }
 function step(a,x,y,f,d=.18,dx=-52,dy=0){
  if(t<=a)return;
  const p=E(a,d);ctx.save();ctx.translate(x+(1-p)*dx,y+(1-p)*dy);
  ctx.globalAlpha*=A(a,d*.55);f(p);ctx.restore()
 }
 function measure(s,px,fam=en,b=700){ctx.font=b+' '+px+'px '+fam;return ctx.measureText(s).width}
 const safe=Math.min(1,H/675);
 ctx.save();ctx.translate(W/2,H/2+18*(1-E(0,.15)));ctx.scale(safe,safe);
 card(0,0,932,465);
 tag(o.title,-213,-131,385,80);icon('icons/headset.png',352,-129,116);
 const txt=String(o.text).replace(/_{2,}/g,'____').trim(),m=txt.match(/____/);
 let lines=[txt];
 if(txt.length>30){
  const spaces=Array.from(txt.matchAll(/\s+/g),r=>r.index);
  if(spaces.length){
   const i=spaces.sort((x,y)=>Math.abs(x-txt.length*.54)-Math.abs(y-txt.length*.54))[0];
   lines=[txt.slice(0,i),txt.slice(i+1)]
  }
 }
 const fontSize=Math.min(61,790/Math.max(...lines.map(s=>measure(s.replaceAll('____','WWWW'),56)/56),1));
 lines.forEach((s,i)=>{
  const words=s.split('____'),blank=fontSize*3.95,len=words.map(v=>measure(v,fontSize)),total=len.reduce((a,b)=>a+b,0)+(words.length-1)*blank;
  let x=-total/2;
  step(.09+i*.12,0,(lines.length===1?67:17)+i*103,()=>{
   words.forEach((word,j)=>{
    if(word)label(word,x+len[j]/2,0,fontSize,len[j]+1,ink,700,'center',en);
    x+=len[j];if(j+1<words.length){
     rect(x,21,blank*A(.39,.26),5,2,ink);rect(x,26,blank*A(.51,.18),8,1,gold);x+=blank
    }
   })
  },.19,0,25)
 });
 ctx.restore()
},
QF04: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const ink=o.ink,paper=o.paper,gold=o.accent,green='#146953',red='#B13A32',en='Georgia,"Times New Roman","Microsoft YaHei",serif';
 const E=(a,d=.18)=>ease((t-a)/d);
 const A=(a,d=.12)=>smooth((t-a)/d);
 const icon=(key,x,y,w,h=w,p=1)=>glyph(ctx,key,x,y,w,h,p,o,false);
 function card(x,y,w,h,color=paper,r=13){
  ctx.save();ctx.shadowColor='#15162130';ctx.shadowBlur=10;ctx.shadowOffsetY=5;rect(x-w/2,y-h/2,w,h,r,color);ctx.restore()
 }
 function tag(str,x,y,w,h=78){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.045);
  rect(-w/2,-h/2,w,h,2,gold);label(str,0,0,h*.60,w-40,ink,900);ctx.restore()
 }
 function step(a,x,y,f,d=.18,dx=-52,dy=0){
  if(t<=a)return;
  const p=E(a,d);ctx.save();ctx.translate(x+(1-p)*dx,y+(1-p)*dy);
  ctx.globalAlpha*=A(a,d*.55);f(p);ctx.restore()
 }
 function measure(s,px,fam=en,b=700){ctx.font=b+' '+px+'px '+fam;return ctx.measureText(s).width}
 const safe=Math.min(1,H/675);
 ctx.save();ctx.translate(W/2,H/2+18*(1-E(0,.15)));ctx.scale(safe,safe);
 card(0,0,922,608,ink,21);
 label(o.title,0,-226,58,776,gold,900);
 const icons=['icons/ear.png','icons/wave.png','icons/headset.png'];
 o.items.slice(0,3).forEach((str,i)=>{
  const a=.075+.215*i,parts=String(str).trim().match(/^(\/[^/]+\/)\s*(.+)$/);
  step(a,0,-86+151*i,()=>{
   card(0,0,819,127,paper,8);
   ctx.save();ctx.globalAlpha*=A(a,.13)*(i===2?1:1-A(a+.215,.1));rect(-409.5,-63.5,819,127,8,gold);ctx.restore();
   icon(icons[i],-323,0,90);rect(-245,-40,2,80,1,'#C6BFAE');
   if(parts){label(parts[1],-136,0,65,166,ink,700,'center',en);label(parts[2],119,0,68,297,ink,700,'center',en)}
   else label(str,22,0,59,482,ink,700,'center',en);
   icon('art/tick_green.png',339,0,70,61,A(a+.13,.14))
  })
 });
 ctx.restore()
},
QF05: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const ink=o.ink,paper=o.paper,gold=o.accent,green='#146953',red='#B13A32',en='Georgia,"Times New Roman","Microsoft YaHei",serif';
 const E=(a,d=.18)=>ease((t-a)/d);
 const A=(a,d=.12)=>smooth((t-a)/d);
 const icon=(key,x,y,w,h=w,p=1)=>glyph(ctx,key,x,y,w,h,p,o,false);
 function card(x,y,w,h,color=paper,r=13){
  ctx.save();ctx.shadowColor='#15162130';ctx.shadowBlur=10;ctx.shadowOffsetY=5;rect(x-w/2,y-h/2,w,h,r,color);ctx.restore()
 }
 function tag(str,x,y,w,h=78){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.045);
  rect(-w/2,-h/2,w,h,2,gold);label(str,0,0,h*.60,w-40,ink,900);ctx.restore()
 }
 function step(a,x,y,f,d=.18,dx=-52,dy=0){
  if(t<=a)return;
  const p=E(a,d);ctx.save();ctx.translate(x+(1-p)*dx,y+(1-p)*dy);
  ctx.globalAlpha*=A(a,d*.55);f(p);ctx.restore()
 }
 function measure(s,px,fam=en,b=700){ctx.font=b+' '+px+'px '+fam;return ctx.measureText(s).width}
 const safe=Math.min(1,H/675);
 ctx.save();ctx.translate(W/2,H/2+18*(1-E(0,.15)));ctx.scale(safe,safe);
 card(0,0,951,383,paper,13);
 icon('icons/book.png',-373,-96,99);
 step(.01,-126,-92,()=>tag(o.title,0,0,331,74));
 const txt=String(o.text),key=String(o.highlight||''),i=key?txt.indexOf(key):-1;
 const size=Math.min(74,845/Math.max(measure(txt,60)/60,1));
 const w=measure(txt,size),x=-w/2+measure(txt.slice(0,i),size)-4,l=measure(key,size)+8;
 const p=A(.28,.35),y=38;
 if(i>=0){
  ctx.save();ctx.translate(x,y+size*.09);ctx.rotate(-.015);
  rect(0,0,l*p,size*.49,1,gold);rect(0,size*.58,l*A(.58,.16),3,1,'#B97920');ctx.restore()
 }
 step(.05,0,y,()=>label(txt,0,0,size,855,ink,700,'center',en),.2,0,15);
 if(i>=0&&p>0&&t<.80){
  ctx.save();ctx.globalAlpha*=A(.24,.11)*(1-A(.65,.14));
  icon('icons/pen.png',Math.min(406,x+l*p+28),y-45-50*A(.64,.14),87);ctx.restore()
 }
 ctx.restore()
},
QF06: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const ink=o.ink,paper=o.paper,gold=o.accent,green='#146953',red='#B13A32',en='Georgia,"Times New Roman","Microsoft YaHei",serif';
 const E=(a,d=.18)=>ease((t-a)/d);
 const A=(a,d=.12)=>smooth((t-a)/d);
 const icon=(key,x,y,w,h=w,p=1)=>glyph(ctx,key,x,y,w,h,p,o,false);
 function card(x,y,w,h,color=paper,r=13){
  ctx.save();ctx.shadowColor='#15162130';ctx.shadowBlur=10;ctx.shadowOffsetY=5;rect(x-w/2,y-h/2,w,h,r,color);ctx.restore()
 }
 function tag(str,x,y,w,h=78){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.045);
  rect(-w/2,-h/2,w,h,2,gold);label(str,0,0,h*.60,w-40,ink,900);ctx.restore()
 }
 function step(a,x,y,f,d=.18,dx=-52,dy=0){
  if(t<=a)return;
  const p=E(a,d);ctx.save();ctx.translate(x+(1-p)*dx,y+(1-p)*dy);
  ctx.globalAlpha*=A(a,d*.55);f(p);ctx.restore()
 }
 function measure(s,px,fam=en,b=700){ctx.font=b+' '+px+'px '+fam;return ctx.measureText(s).width}
 const safe=Math.min(1,H/675);
 ctx.save();ctx.translate(W/2,H/2+18*(1-E(0,.15)));ctx.scale(safe,safe);
 card(0,-229,732,114,ink,13);label(o.title,0,-229,60,664,gold,900);
 const ims=['icons/headset.png','icons/pause.png','icons/exam.png'];
 o.items.slice(0,3).forEach((str,i)=>{
  const a=o.row_times?o.row_times[i]:.05+.214*i;
  const next=o.row_times?(o.row_times[i+1]??1):a+.225;
  const pace=o.row_times?Math.min(o.row_beat??.18,(next-a)*.42):.18;
  step(a,-45+i*45,-81+i*151,()=>{
   card(0,0,802,128,paper,8);
   const q=E(a+pace/6,pace);
   ctx.save();ctx.globalAlpha*=i===2?1:1-A(next,pace*.83);rect(-401,-64,802*q,128,8,gold);ctx.restore();
   icon(ims[i],-318,0,92);label(str,8,0,54,495,ink,900);
   icon('art/tick_dark.png',316,0,76,67,A(a+pace*.84,pace*.81))
  },pace,-77,0)
 });
 ctx.restore()
},
QF07: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const ink=o.ink,paper=o.paper,gold=o.accent,green='#146953',red='#B13A32',en='Georgia,"Times New Roman","Microsoft YaHei",serif';
 const E=(a,d=.18)=>ease((t-a)/d);
 const A=(a,d=.12)=>smooth((t-a)/d);
 const icon=(key,x,y,w,h=w,p=1)=>glyph(ctx,key,x,y,w,h,p,o,true);
 function card(x,y,w,h,color=paper,r=13){
  ctx.save();ctx.shadowColor='#15162130';ctx.shadowBlur=10;ctx.shadowOffsetY=5;rect(x-w/2,y-h/2,w,h,r,color);ctx.restore()
 }
 function tag(str,x,y,w,h=78){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.045);
  rect(-w/2,-h/2,w,h,2,gold);label(str,0,0,h*.60,w-40,ink,900);ctx.restore()
 }
 function step(a,x,y,f,d=.18,dx=-52,dy=0){
  if(t<=a)return;
  const p=E(a,d);ctx.save();ctx.translate(x+(1-p)*dx,y+(1-p)*dy);
  ctx.globalAlpha*=A(a,d*.55);f(p);ctx.restore()
 }
 function measure(s,px,fam=en,b=700){ctx.font=b+' '+px+'px '+fam;return ctx.measureText(s).width}
 const safe=Math.min(1,H/675);
 ctx.save();ctx.translate(W/2,H/2+18*(1-E(0,.15)));ctx.scale(safe,safe);
 card(0,0,957,564,ink,17);icon('icons/checklist.png',-382,-190,106);
 label(o.title,59,-190,52,714,gold,900);
 o.items.slice(0,6).forEach((str,i)=>{
  const a=.05+.098*i;
  step(a,i%2?218:-218,-58+125*Math.floor(i/2),()=>{
   card(0,0,418,108,paper,6);label(str,-32,0,58,296,ink,700,'center',en);
   icon('art/tick_green.png',145,0,68,59,A(a+.12,.145))
  },.15,0,38)
 });
 ctx.restore()
},
QF08: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const ink=o.ink,paper=o.paper,gold=o.accent,green='#146953',red='#B13A32',en='Georgia,"Times New Roman","Microsoft YaHei",serif';
 const E=(a,d=.18)=>ease((t-a)/d);
 const A=(a,d=.12)=>smooth((t-a)/d);
 const icon=(key,x,y,w,h=w,p=1)=>glyph(ctx,key,x,y,w,h,p,o,false);
 function card(x,y,w,h,color=paper,r=13){
  ctx.save();ctx.shadowColor='#15162130';ctx.shadowBlur=10;ctx.shadowOffsetY=5;rect(x-w/2,y-h/2,w,h,r,color);ctx.restore()
 }
 function tag(str,x,y,w,h=78){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.045);
  rect(-w/2,-h/2,w,h,2,gold);label(str,0,0,h*.60,w-40,ink,900);ctx.restore()
 }
 function step(a,x,y,f,d=.18,dx=-52,dy=0){
  if(t<=a)return;
  const p=E(a,d);ctx.save();ctx.translate(x+(1-p)*dx,y+(1-p)*dy);
  ctx.globalAlpha*=A(a,d*.55);f(p);ctx.restore()
 }
 function measure(s,px,fam=en,b=700){ctx.font=b+' '+px+'px '+fam;return ctx.measureText(s).width}
 const safe=Math.min(1,H/744);
 ctx.save();ctx.translate(W/2,H/2+18*(1-E(0,.15)));ctx.scale(safe,safe);
 const k=E(0,.22);
 ctx.translate(0,(1-k)*8);ctx.rotate((1-k)*-.047);
 icon('art/notebook.png',0,0,823,666);
 label(o.title,0,-219,59,640,ink,900);
 const pics=['icons/ear.png','icons/pen.png','icons/search.png'];
 o.items.slice(0,3).forEach((str,i)=>{
  const a=.083+i*.189;
  step(a,0,-96+i*124,()=>{
   icon(pics[i],-286,0,87);
   const words=String(str).trim().match(/^(.{1,8}?)(?:\s{2,}|[：:])\s*(.+)$/);
   if(words){
    rect(-211,12,172*A(a+.12,.15),16,1,gold);
    label(words[1],-126,0,44,166,ink,900);
    label(words[2],154,0,44,347,ink,700,'center',en)
   }else{
    const w=Math.min(528,measure(str,48,font,800));rect(58-w/2,13,w*A(a+.12,.16),15,1,gold);
    label(str,58,0,48,528,ink,800)
   }
  },.18,0,17)
 });
 ctx.restore()
}
};
const horizontal={
B1: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
  scene(1000);txt(title,0,-328,65,1440);
  const n=Math.min(items.length,4);
  for(let idx=0;idx<2;idx++)local(idx?452:-452,43+66*(1-e(.04*idx,.27+idx*.04)),()=>{
    card(-356,-252,712,504);
    left(idx?o.下表:o.上表,-285,-179,44,560);line(-280,-118,280,-118,'#ddd9ce',2);
    for(let i=0;i<n;i++){
      const row=-67+i*82,k=e(.18+.14*i,.37+.14*i),same=o.计划[i]===o.实际[i],col=same?mint:red;
      if(idx&&k)fade(.16*k,()=>rect(-320,row-34,627,68,10,col));
      left(items[i],-249,row,38,347,ink,550);txt((idx?o.实际:o.计划)[i],191,row,41,141,k>.65?col:ink);
      fade(k,()=>{if(!idx)dot(309,row,9,col);else{dot(-307,row,20,col);if(same)tick(-307,row,11,1);else{line(-315,row-8,-299,row+8,white,4);line(-315,row+8,-299,row-8,white,4)}}})
    }
  });
  for(let i=0;i<n;i++){const f=e(.18+i*.14,.39+i*.14),col=o.计划[i]===o.实际[i]?mint:red,y=-24+i*82;
   path([[-135,y],[-68,y],[-45,y-10],[47,y-10],[70,y],[124,y]],f,col,4)
  }
},
B10: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const paper='line'==='paper',type='line'==='type'||'line'==='combo',mark='line'==='line'||'line'==='combo';
 paperBase();
 const k=Math.min(1,H/(paper?1215:1000));
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(k,k);
 if(paper)ctx.rotate(-.041+.024*smooth(t));
 const h=paper?943:756,y=-h/2;
 ctx.save();ctx.shadowColor='#68462640';ctx.shadowOffsetY=31*k;ctx.shadowBlur=53*k;rect(-670,y+5,1340,h,15,'#d5c8ae');ctx.restore();
 rect(-670,y,1340,h,15,'#fffcf3');
 let seed=4122;const rand=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296);
 for(let i=0;i<4100;i++)rect(-661+rand()*1322,y+8+rand()*(h-16),1+rand()*3,1,0,'#8c624615');
 ctx.save();ctx.translate(0,y);ctx.rotate(-.091);rect(-144,-37,286,77,1,'#d9ae5b86');
 for(let i=0;i<95;i++)rect(-143+i*3,-37,1,77,0,'#f4dc990f');ctx.restore();
 if(paper){
  label(o.title,-370,y+148,87,754,o.ink,800,'left',o.font||'"SimSun","Songti SC",serif');
  rect(-365,y+233,735,3,0,'#b7aa96');
  // Original layered hills on a print, no external photos.
  ctx.save();ctx.beginPath();ctx.rect(-366,y+277,732,456);ctx.clip();
  const sky=ctx.createLinearGradient(0,y+285,0,y+640);sky.addColorStop(0,'#b5d4ce');sky.addColorStop(1,'#ffe6b7');
  ctx.fillStyle=sky;ctx.fillRect(-367,y+277,736,460);
  ctx.fillStyle='#c95e3e';ctx.beginPath();ctx.arc(144,y+407,71,0,7);ctx.fill();
  ['#95b6ad','#668c86','#355d5f','#163f49'].forEach((col,i)=>{
   ctx.beginPath();ctx.moveTo(-367,y+750);
   for(let x=-370;x<=370;x+=3)ctx.lineTo(x,y+470+i*74+55*Math.sin(i*2+x/172)+17*Math.sin(x/70+i)+rand()*5);
   ctx.lineTo(368,y+750);ctx.closePath();ctx.fillStyle=col;ctx.fill()
  });
  ctx.fillStyle='#ffefd459';for(let i=0;i<2400;i++)ctx.fillRect(-366+rand()*732,y+280+rand()*455,rand()*3,1.3);
  ctx.restore();label(o.subtitle,-365,y+827,47,733,o.ink,600,'left');
 }else{
  rect(-561,y+107,15,48,6,o.accent);
  label(o.title,-513,y+130,50,1050,o.ink,650,'left');
  rect(-561,y+207,1122,2,0,'#d7cbb6');
  const chars=Array.from(o.text||'');
  const key=Array.from(o.highlight||''),j=o.highlight?o.text.indexOf(o.highlight):-1;
  const a=j<0?-1:Array.from(o.text.slice(0,j)).length;
  let lines=[],size=94;
  for(;size>=22;size-=2){
   ctx.font='750 '+size+'px '+font;
   lines=[[]];let width=0;
   chars.forEach((ch,i)=>{
    const d=ctx.measureText(ch).width;
    if(ch==='\n'||width+d>1120){lines.push([]);width=0}
    if(ch!=='\n'){lines.at(-1).push({ch,i,x:width,d});width+=d}
   });
   if(lines.length*size*1.53<415)break
  }
  const typed=type?Math.floor(clamp((t-.04)/(mark?.53:.7))*chars.length):chars.length;
  const pen=mark?ease((t-(type?.59:.16))/(type?.24:.46)):0;
  ctx.fillStyle=o.ink;ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.font='750 '+size+'px '+font;
  let cursor=[-561,99-(lines.length-1)*size*.765];
  lines.forEach((line,l)=>{
    const yLine=99+(l-(lines.length-1)/2)*size*1.53;
    for(const {ch,i,x,d} of line){
     if(i>=typed)break;
     ctx.fillText(ch,-561+x,yLine);cursor=[-561+x+d,yLine];
     if(mark&&a>=0&&i>=a&&i<a+key.length&&pen>0){
      const f=clamp(pen*key.length-(i-a));if(!f)continue;
      const py=q=>yLine+size*(.616-.046*Math.sin(Math.PI*(i-a+q)/key.length));
      ctx.lineCap='round';ctx.lineWidth=Math.max(4,size*.106);ctx.strokeStyle=o.accent;ctx.beginPath();
      ctx.moveTo(-561+x,py(0));ctx.lineTo(-561+x+d*f,py(f));ctx.stroke()
     }
    }
  });
  if(type&&(typed<chars.length||t<.86&&Math.sin(t*32)>0))rect(cursor[0]+6,cursor[1]-size*.47,5,size,1,o.accent);
 }
 ctx.restore();
 if(paper||'line'==='combo')windowLight(t,paper?1:.89*smooth((t-.67)/.26));
},
B11: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1100);ctx.translate(-354,86);
 card(-395,-440,790,711,27);left(title,-322,-330,57,689);
 const countRows=Math.min(items.length,4),idx=Math.min(Math.max(0,countRows-1),Math.max(0,Math.round(num(o.聚焦行,3))-1)),top=-179;
 const a=s(.07,.58),up=pop(.5,.75),focus=top+idx*114*a;
 local(0,focus,()=>{card(-352,-47,704,94,16,'#f6d775')},1+.15*up);
 for(let i=0;i<countRows;i++)local(0,top+i*114,()=>{
  left('0'+(i+1),-305,0,33,66,grey,500);left(items[i],-196,0,45,445);txt('›',301,0,51,47)
 },i===idx?1+.15*up:1);
 local(822,-70,()=>{card(-323,-65,646,130,23);dot(-242,0,11,red);left(subtitle,-191,0,42,455)},pop(.57,.86),-.045)
},
B14: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1250);txt(title,0,-349,70,1520);
 const idx=Math.max(0,Math.min(15,Math.round(num(o.目标编号,11))-1)),scan=s(.09,.73)*15;
 for(let i=0;i<16;i++)if(i!==idx)tile(i);
 tile(idx);
 function tile(i){
  const y=-109+207*Math.floor(i/8),x=(i%8-3.5)*217,wave=clamp(1-Math.abs(i-scan)),hit=i===idx?s(.11+.42*idx/15,.36+.42*idx/15):0;
  const grow=pop(i*.011,i*.011+.22);
  local(x,y-13*hit,()=>{
   if(hit>.4)card(-93,-79,186,158,18,tint(o.accent,.65));else rect(-93,-79,186,158,18,white);
   const col=hit>.45?ink:'#92989c';
   path([[-24,-50],[7,-50],[27,-31],[27,12],[-24,12],[-24,-50]],1,col,4);
   path([[7,-49],[7,-30],[26,-30]],1,col,3);
   if(hit>.5)tick(0,-8,10,hit,mint);else line(-11,-9,14,-9,col,2);
   txt(o.文件前缀+String(i+1).padStart(2,'0'),0,46,29,153,col,600);
   if(wave>.01&&t<.73)stroke(-93,-79,186,158,18,gold,6*wave)
  },grow*(1+hit*.09),hit*.038)
 }
 local(0,330,()=>chip(subtitle+'  '+o.文件前缀+String(idx+1).padStart(2,'0'),0,0,529,88,ink,white,40),pop(.67,.92));
},
B5: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint=o.accent,grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1020);txt(title,0,-270,79,1520);for(let i=0;i<2;i++){
  const u=e(i*.33,.28+i*.33),v=e(.17+.37*i,.44+.37*i);
  local(i?473:-473,52+66*(1-u),()=>{
   card(-441,-190,882,380,26);left(items[i],-361,-65,36,680,grey,600);left(o.句首[i],-360,44,54,341);
   if(i===0)line(8,62,342,52,o.accent+'5a',64,v);
   else{line(7,80,343,76,mint,6,v);line(31,93,292,89,mint,3,e(.68,.88))}
   left(o.重点词[i],7,44,60,345);
  },1,0,u)
 }
},
B9: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1260,true);
 for(let j=0;j<3;j++){
  const x=(j-1)*246,a=e(.02+.07*j,.44+.07*j);
  local(-543,x,()=>{rect(-134,-68,268,136,24,white);txt(items[j],0,1,46,225,ink)},.92+.08*a);
  const arr=Array.from({length:66},(_,i)=>[-408+283*i/65,x*(1-smooth(i/65))]);
  path(arr,a,'#edbf56c9',4);
  if(a>.02&&a<1){const [X,Y]=arr[Math.floor(65*a)];c.save();c.shadowBlur=25;c.shadowColor=gold;dot(X,Y,12,white);c.restore()}
 }
 const h=s(.27,.62);
 local(0,12,()=>{
   dot(0,0,151,'#ebba4615');dot(0,0,129,'#111a35');
   c.strokeStyle=gold;c.lineWidth=4;c.beginPath();c.arc(0,0,134,-Math.PI/2,-Math.PI/2+tau*h);c.stroke();
   txt(title,0,0,47,223,white,650)
 },.89+.11*pop(.28,.6));
 const z=e(.54,.76);line(141,12,236,12,gold,4,z);
 if(z>0)dot(141+95*z,12,9,gold);
 local(507,12,()=>{card(-310,-82,620,164,27);left(result,-244,2,55,387,ink);dot(211,0,39,mint);tick(211,0,22,s(.75,.93))},pop(.59,.83)*.83)
},
D2: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1190);const v=values(items,9),n=v.length||1,max=Math.max(1,...v),w=780/n;
 txt(title,-494,-155,61,711);
 const total=clamp((t-.08)/.74)*n,idx=Math.min(n-1,Math.floor(total));
 roller(Math.round(v[idx]||0),-494,48,o.单位,111,clamp(total-idx+.15)+.95*s(.77,.9));
 ctx.translate(388,-90);ctx.scale(1.13,1.13);for(let i=0;i<5;i++){const y=381-i*107;line(-390,y,406,y,'#9f957d52',2);txt(count(max*i/4,1),-443,y,24,77,grey)}
 v.forEach((f,i)=>{
   const prog=e(.06+i*.49/n,.34+i*.49/n),h=428*f/max*prog,x=-390+w*(i+.5);
   if(h>.01){rect(x-w*.22,381-h,w*.44,h,4,grad(x-w*.22,0,x+w*.22,0,tint(o.accent,.04),gold,tint(o.accent,.29)));line(x-w*.18,382-h,x+w*.18,382-h,'#f9dc7d',3)}
   txt(o.横轴[i]||i+1,x,426,31,w*.88,ink,500);
   if(idx===i&&prog>.12){const x1=Math.max(-305,Math.min(x,305));line(x,376-h,x1,339-h,grey,2);card(x1-131,253-h,262,89,14);txt((o.横轴[i]||i+1)+'  '+f+o.单位,x1,298-h,36,232)}
 });
 line(-390,382,406,382,ink,3);
},
D5: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1040);const v=100*clamp(num(o.完成百分比)/100),a=s(.02,.78);
 txt(title,-504,-143,65,695);roller(Math.round(v*a),-504,48,'%',145,.65+.35*a);
 ctx.translate(401,-196);rect(-445,4,890,359,26,black);
 for(let i=0;i<10;i++){
  const x=-413+i%5*167,y=32+Math.floor(i/5)*162,k=clamp(v*a/10-i);
  rect(x,y,155,143,15,'#524f62');
  if(k>0){c.save();c.beginPath();c.roundRect(x,y,155,143,15);c.clip();rect(x,y+143-143*k,155,143*k,0,gold);c.restore()}
  if(k>=1)tick(x+77,y+73,33,1,black);else{line(x+61,y+55,x+95,y+89,'#a5a2aa',8);line(x+61,y+89,x+95,y+55,'#a5a2aa',8)}
 }
 txt(subtitle,0,420,37,780,grey,500)
},
D6: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white=o.ink,tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1080,true);txt(title,0,-405,68,1410,white);
 const v=values(items,8),n=Math.max(2,v.length),max=Math.max(1,...v),step=1410/(n-1);
 if(v.length<2)v.push(v[0]||0,0);
 const P=x=>{const a=x*(n-1),j=Math.min(n-2,Math.floor(a)),b=smooth(a-j);return [-705+x*1410,301-514*((1-b)*v[j]+b*v[j+1])/max]};
 for(let i=0;i<37;i++)for(let j=0;j<17;j++){
  const x=i/36,[X,Y]=P(x),u=s(.04+x*.24,.47+x*.24);
  dot(X,(j-8)*36*(1-u)+Y*u,3+u*1.8,'rgba(233,211,151,'+(.61-.42*u)+')')
 }
 const pts=Array.from({length:121},(_,i)=>P(i/120)),prog=s(.27,.76);
 c.save();c.shadowBlur=19;c.shadowColor=gold;path(pts,prog,gold,7);c.restore();
 for(let j=0;j<n;j++){
  const [x,y]=P(j/(n-1)),k=pop(.3+j*.43/(n-1),.45+j*.43/(n-1));
  local(x,y,()=>{dot(0,0,13,gold);dot(0,0,6,ink);txt(v[j],0,-52,41,step*.86,white)},k)
 }
 line(-732,348,732,348,o.ink+'45',2);txt(o.单位,682,401,31,134,o.accent,600)
},
D7: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1040);const data=values(items,8),last=data.at(-1)||0,max=Math.max(1,...data,num(o.上周)),q=e(.1,.62);
 txt(title,-307,-292,63,759);local(-561*q,-17*q,()=>{roller(last,0,0,o.单位,114,p(0,.45))},1.12-.49*q);
 local(-198+183*(1-q),-5,()=>{
   line(-272,125,272,125,grey,5);
   data.forEach((v,i)=>{const step=514/data.length,h=308*v/max*e(.12+i*.052,.40+i*.052);rect(-257+(i+.24)*step,125-h,step*.52,h,4,gold)})
 },.86,0,q);
 const z=e(.42,.74);for(let j=0;j<2;j++)local(421,(j?153:-165)+90*(1-z),()=>{
    card(-173,-143,346,286,22);txt(o.对比项[j],0,-92,38,272);const val=[num(o.上周),last][j];
    const hh=104*Math.max(0,val)/max*e(.46+j*.09,.75+j*.09);
    rect(-128,86-hh,66,hh,5,j?gold:'#88909c');left(val+o.单位,-21,48,50,166,ink)
 },z)
},
D8: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(4,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1150);const a=values(o.第一组,4),b=values(o.第二组,4),n=Math.max(1,Math.min(a.length,b.length)),w=852/n,max=Math.max(1,...a,...b);
 txt(title,-541,-113,65,637);for(let j=0;j<2;j++){dot(-746,16+j*92,14,j?'#7d879d':gold);left(o.图例[j],-710,16+j*92,39,413)}
 ctx.translate(322,-104);ctx.scale(1.23,1.23);for(let k=0;k<=4;k++)line(-425,352-k*112,425,352-k*112,'#b6ad9659',2);
 for(let i=0;i<n;i++){
  const x=-426+w*(i+.5);
  for(let j=0;j<2;j++){
   const v=[a[i],b[i]][j]||0,k=e(.06+.09*i+j*.13,.38+.09*i+j*.13),h=v/max*435*k,mid=x+w*(j-.5)*.317;
   rect(mid-w*.13,352-h,w*.26,h,6,j?'#7d879d':gold);
   fade(k,()=>txt(v,mid,316-h,34,w*.31));
  }
  txt(o.环节[i],x,418,37,w*.85);
  local(x,-193,()=>chip('差 '+Math.abs((a[i]||0)-(b[i]||0))+o.单位,0,0,w*.84,61,ink,white,30),pop(.58+.048*i,.76+.048*i));
 }
},
J3: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,items=[]}=o,white='#fffdf6',gold='#fcc957',ash='#767373',tau=Math.PI*2;
 const p=(a,b)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b));
 const mix=(a,b,k)=>a+(b-a)*k,fit=h=>Math.min(1,H/h);
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const txt=(v,x,y,size,w,col=ink,weight=700,align='left',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(mix(x,X,a),mix(y,Y,a));c.stroke()};
 const dot=(x,y,r,col)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const ellipse=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill()};
 const shape=(pts,col)=>{c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fillStyle=col;c.fill()};
 const grad=(x1,y1,x2,y2,...cols)=>{const g=c.createLinearGradient(x1,y1,x2,y2);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
 const rad=(x,y,r,...cols)=>{const g=c.createRadialGradient(x,y,0,x,y,r);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
 const card=(x,y,w,h,r=22,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=31;c.shadowColor='#130e1b37';rect(x,y,w,h,r,col);c.restore()};
 const fill=col=>rect(-W/2,-H/2,W,H,0,col);
 const light=(x,y,r,...colors)=>fill(rad(x,y,r,...colors));
 const ruled=(x,y,w,n=7,gap=45,col='#717c8848')=>{for(let i=0;i<n;i++)line(x,y+i*gap,x+w,y+i*gap,col,2)};
 const seed=(n=321)=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
 const grain=(w,h,amount=1800,col='#69492912')=>{const rng=seed();c.fillStyle=col;for(let i=0;i<amount;i++)c.fillRect((rng()-.5)*w,(rng()-.5)*h,1+rng()*3,1.1)};
 const fade=(a,fn)=>local(0,0,fn,1,0,a);
 c.translate(W/2,H/2);c.lineJoin='round';c.lineCap='round';
 const a=s(.025,.84),k=fit(1000);
 local(k*(572-449*a),0,()=>{
   local(-679,0,()=>{
     card(-304,-413,608,826,7,white);grain(590,800);txt(subtitle,-245,-305,62,483);
     line(-246,-226,238,-226,ink,3);
     for(let i=0;i<3;i++){const y=-126+i*135;txt('0'+(i+1),-234,y,35,74,red);txt(items[i],-128,y,46,331);line(-239,y+65,243,y+65,'#ccc5b2',2)}
     txt(o.提醒,-238,310,34,464,ash,500)
   },1,-.06);
   local(-144,276,()=>{
    card(-151,-215,302,430,33,ink);rect(-124,-185,248,86,9,'#c6d0bf');txt('0',76,-140,49,65,ink,650);
    for(let i=0;i<16;i++){const x=-116+(i%4)*61,y=-73+Math.floor(i/4)*66;rect(x,y,51,55,9,i===15?gold:'#eceade');txt('789÷456×123−0.＋='.charAt(i),x+25,y+27,24,42,ink,700,'center')}
   },.95,-.24);
   local(305,0,()=>{
     card(-339,-418,678,836,8,white);grain(640,790);
     txt(title,-264,-308,56,522);
     ruled(-262,-227,523,9,65,'#8d96ac47');
     local(0,31,()=>{
      card(-227,-187,454,374,4,grad(0,-185,0,180,'#f6cd50','#ffe999'));grain(448,353,600);
      txt(o.便笺,0,-45,81,392,ink,700,'center','KaiTi,serif');line(-174,26,167,22,red,6,e(.47,.83));
      txt(o.提醒,0,102,37,318,ink,600,'center','KaiTi,serif');
     },1,.046);
     local(-137,-417,()=>{line(-36,-29,-36,103,'#8f8478',9);line(-36,-29,1,-29,'#8f8478',9);line(1,-29,1,55,'#b4a897',9)},1,-.078)
   },1,.067)
 },k*(1+.1*a),-.12+.16*a);
 local(723-982*a,-169+218*a,()=>{
  card(-21,-314,42,642,4,grad(-22,0,20,0,'#ad6d16','#ffdb5a','#c68215'));rect(-21,-358,42,56,4,'#db866e');rect(-21,-330,42,42,4,'#a4a4a0');shape([[-21,328],[21,328],[0,419]],'#eac797');shape([[-6,390],[6,390],[0,419]],ink)
 },k*1.04,.25);
},
K1: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const paper='combo'==='paper',type='combo'==='type'||'combo'==='combo',mark='combo'==='line'||'combo'==='combo';
 paperBase();
 const k=Math.min(1,H/(paper?1215:1000));
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(k,k);
 if(paper)ctx.rotate(-.041+.024*smooth(t));
 const h=paper?943:756,y=-h/2;
 ctx.save();ctx.shadowColor='#68462640';ctx.shadowOffsetY=31*k;ctx.shadowBlur=53*k;rect(-670,y+5,1340,h,15,'#d5c8ae');ctx.restore();
 rect(-670,y,1340,h,15,'#fffcf3');
 let seed=4122;const rand=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296);
 for(let i=0;i<4100;i++)rect(-661+rand()*1322,y+8+rand()*(h-16),1+rand()*3,1,0,'#8c624615');
 ctx.save();ctx.translate(0,y);ctx.rotate(-.091);rect(-144,-37,286,77,1,'#d9ae5b86');
 for(let i=0;i<95;i++)rect(-143+i*3,-37,1,77,0,'#f4dc990f');ctx.restore();
 if(paper){
  label(o.title,-370,y+148,87,754,o.ink,800,'left',o.font||'"SimSun","Songti SC",serif');
  rect(-365,y+233,735,3,0,'#b7aa96');
  // Original layered hills on a print, no external photos.
  ctx.save();ctx.beginPath();ctx.rect(-366,y+277,732,456);ctx.clip();
  const sky=ctx.createLinearGradient(0,y+285,0,y+640);sky.addColorStop(0,'#b5d4ce');sky.addColorStop(1,'#ffe6b7');
  ctx.fillStyle=sky;ctx.fillRect(-367,y+277,736,460);
  ctx.fillStyle='#c95e3e';ctx.beginPath();ctx.arc(144,y+407,71,0,7);ctx.fill();
  ['#95b6ad','#668c86','#355d5f','#163f49'].forEach((col,i)=>{
   ctx.beginPath();ctx.moveTo(-367,y+750);
   for(let x=-370;x<=370;x+=3)ctx.lineTo(x,y+470+i*74+55*Math.sin(i*2+x/172)+17*Math.sin(x/70+i)+rand()*5);
   ctx.lineTo(368,y+750);ctx.closePath();ctx.fillStyle=col;ctx.fill()
  });
  ctx.fillStyle='#ffefd459';for(let i=0;i<2400;i++)ctx.fillRect(-366+rand()*732,y+280+rand()*455,rand()*3,1.3);
  ctx.restore();label(o.subtitle,-365,y+827,47,733,o.ink,600,'left');
 }else{
  rect(-561,y+107,15,48,6,o.accent);
  label(o.title,-513,y+130,50,1050,o.ink,650,'left');
  rect(-561,y+207,1122,2,0,'#d7cbb6');
  const chars=Array.from(o.text||'');
  const key=Array.from(o.highlight||''),j=o.highlight?o.text.indexOf(o.highlight):-1;
  const a=j<0?-1:Array.from(o.text.slice(0,j)).length;
  let lines=[],size=94;
  for(;size>=22;size-=2){
   ctx.font='750 '+size+'px '+font;
   lines=[[]];let width=0;
   chars.forEach((ch,i)=>{
    const d=ctx.measureText(ch).width;
    if(ch==='\n'||width+d>1120){lines.push([]);width=0}
    if(ch!=='\n'){lines.at(-1).push({ch,i,x:width,d});width+=d}
   });
   if(lines.length*size*1.53<415)break
  }
  const typed=type?Math.floor(clamp((t-.04)/(mark?.53:.7))*chars.length):chars.length;
  const pen=mark?ease((t-(type?.59:.16))/(type?.24:.46)):0;
  ctx.fillStyle=o.ink;ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.font='750 '+size+'px '+font;
  let cursor=[-561,99-(lines.length-1)*size*.765];
  lines.forEach((line,l)=>{
    const yLine=99+(l-(lines.length-1)/2)*size*1.53;
    for(const {ch,i,x,d} of line){
     if(i>=typed)break;
     ctx.fillText(ch,-561+x,yLine);cursor=[-561+x+d,yLine];
     if(mark&&a>=0&&i>=a&&i<a+key.length&&pen>0){
      const f=clamp(pen*key.length-(i-a));if(!f)continue;
      const py=q=>yLine+size*(.616-.046*Math.sin(Math.PI*(i-a+q)/key.length));
      ctx.lineCap='round';ctx.lineWidth=Math.max(4,size*.106);ctx.strokeStyle=o.accent;ctx.beginPath();
      ctx.moveTo(-561+x,py(0));ctx.lineTo(-561+x+d*f,py(f));ctx.stroke()
     }
    }
  });
  if(type&&(typed<chars.length||t<.86&&Math.sin(t*32)>0))rect(cursor[0]+6,cursor[1]-size*.47,5,size,1,o.accent);
 }
 ctx.restore();
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(k,k);
 if(paper)ctx.rotate(-.041+.024*smooth(t));
 ctx.beginPath();ctx.roundRect(-670,y,1340,h,15);ctx.clip();ctx.rotate(-.39);
 const shift=-160+180*t+16*Math.sin(t*5),strength=paper?1:.89*smooth((t-.67)/.26);
 const g=ctx.createLinearGradient(-1300+shift,0,1300+shift,0);
 for(let i=0;i<13;i++)for(const [x,a] of [[0,0],[.13,.02],[.25,.13],[.42,.19],[.55,.17],[.74,.03],[.82,0],[1,0]])
   g.addColorStop((x+i)/13,'rgba(53,42,25,'+(strength*a)+')');
 ctx.fillStyle=g;ctx.fillRect(-1040,-1040,2080,2080);ctx.restore();
},
L3: function draw(ctx,t,o,env){
 const {font}=env;const label=env.label;const rect=env.rect;
 const W=1080,H=607.5;
  ctx.save();
  const clamp = x => Math.min(1, Math.max(0, x));
  const ease = x => 1 - (1 - clamp(x)) ** 3;
  const clock = t < .65 ? t : .65 + .11 * ease((t - .65) / .33);
  const mid = H / 2, cx = W / 2;
  const pool = (x, y, r, tint, alpha, rim = 0) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const stop = (d, a) => g.addColorStop(d, 'rgba(' + tint + ',' + a * alpha + ')');
    if (rim) {
      stop(0, .5); stop(.61, .55); stop(.82, .67);
      stop(.9, rim); stop(.965, .14);
    } else {
      stop(0, 1); stop(.39, .46); stop(.75, .1);
    }
    stop(1, 0);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  ctx.globalCompositeOperation = 'lighter';
  pool(W - 160, H * .16, 728, '92,147,244', .17);
  pool(W + 24, H * .22, 410, '255,155,77', .21);
  pool(-74, H * .81, 480, '255,182,80', .22);
  // Disc positions, depths and phase stay deterministic when the timeline is scrubbed.
  const lights = [
    [.06,.09,105], [.22,.18,41], [.70,.087,85], [.88,.18,97],
    [.95,.24,49], [.66,.22,31], [1.04,.32,147], [.15,.27,68],
    [.04,.39,41], [.91,.56,18], [.83,.7,54], [.66,.81,96],
    [.9,.82,138], [.49,.93,56], [.29,.77,68], [.17,.72,30],
    [.08,.79,99], [-.04,.88,158], [.26,.93,42], [.76,.99,75]
  ];
  lights.forEach(([u,v,r], i) => {
    const phi = i * 4.71 + clock * 2.5;
    const x = u * W + .3 * r * Math.sin(phi);
    const y = v * H + (0.4 - clock) * r * .8 + 16 * Math.cos(phi);
    const color = i % 3 === 0 || i % 7 === 0 ? '133,185,255' : '255,188,100';
    const level = (.155 + .064 * Math.cos(phi)) * (r > 100 ? .65 : 1);
    pool(x, y, r * 1.65, color, level * .43);
    pool(x, y, r * (.96 + .07 * Math.sin(phi)), color, level, .93);
  });
  for (let i = 1; i <= 84; i++) {
    const x = ((i * .61803399) % 1) * W + 9 * Math.sin(i + clock * 2);
    const y = (((i * i * .14142 + 1 - .05 * clock) % 1)) * H;
    if (Math.abs(y - mid) < 158 && Math.abs(x - cx) < 456) continue;
    pool(x, y, 1.8 + (i % 6), '255,220,160', .35 + .28 * Math.cos(i * 11 + clock * 6));
  }
  ctx.globalCompositeOperation = 'source-over';
  pool(cx, mid, 574, '0,6,25', .64);
  ctx.translate(cx, mid);
  const fit = Math.min(1, H / 478);
  ctx.scale(fit, fit);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  function text(line, y, weight, size, width, delay, gold) {
    if (!line) return;
    const rise = ease((t - delay) / .35);
    ctx.save();
    ctx.translate(0, y + 32 * (1 - rise));
    ctx.globalAlpha = rise;
    ctx.font = weight + ' ' + size + 'px ' + font;
    size *= Math.min(1, width / Math.max(1, ctx.measureText(line).width));
    ctx.font = weight + ' ' + size + 'px ' + font;
    ctx.fillStyle = gold ? o.accent : o.ink;
    ctx.shadowColor = gold ? '#e89f3640' : '#000919';
    ctx.shadowBlur = gold ? 16 : 5;
    ctx.fillText(line, 0, 0, width);
    ctx.restore();
  }
  text(o.title, o.subtitle ? -60 : 0, 800, 116, 896, -.035, true);
  if (o.subtitle) {
    const mark = ease((t - .13) / .32);
    ctx.save();
    ctx.translate(0, 43);
    ctx.scale(mark, mark);
    const gold = ctx.createLinearGradient(-205, 0, 205, 0);
    gold.addColorStop(0, o.accent+'00'); gold.addColorStop(.5, o.accent); gold.addColorStop(1, o.accent+'00');
    ctx.fillStyle = gold;
    ctx.fillRect(-205, -1, 181, 2); ctx.fillRect(24, -1, 181, 2);
    ctx.beginPath();
    for (let i = 0; i < 4; ++i) {
      ctx.moveTo(0, 0); ctx.lineTo(-14, 0); ctx.quadraticCurveTo(-2, -2, 0, -14);
      ctx.lineTo(0, 0); ctx.rotate(Math.PI / 2);
    }
    ctx.fill();
    ctx.restore();
    text(o.subtitle, 112, 500, 45, 826, .21, false);
  }
  ctx.restore();
},
M20: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1030);const p=u(.026,.425),z=u(.355,.403);
 ctx.translate(0,-80+178*z);ctx.scale(.99+.08*z,.99+.08*z);
 scope(0,118,0,1,()=>{
  panel(0,124,870,301,27,'#b1b0ac');
  for(let j=0;j<4;j++)for(let i=0;i<13;i++)ctr((i-6)*61,j*36+13,56,29,4,'#eeeee9');
  ctr(0,195,316,108,13,'#c8c7c2')
 });
 ctx.save();ctx.translate(0,120);ctx.scale(1,.44+.56*p);
 ctx.scale(1,Math.max(.001,Math.abs(Math.cos(π*p))));
 if(p<.5){panel(0,290,915,624,29,'#c1c1bc');ctr(0,295,97,71,20,'#e6e4da')}
 else{
  panel(0,-324,913,657,31,'#22232a');ctr(0,-324,865,602,15,'#f8f7f4');dot(0,-640,5,gr);
  txt(o.title,-327,-523,52,667,I,'left');rect(-326,-478,89*e(.4),7,2,G);
  for(let j=0;j<3;j++){
   const k=e(.37+j*.145,.201);
   scope(0,-361+119*j+36*(1-k),0,1,()=>{
    if(j===1)ctr(0,0,761,112,20,G);
    panel(0,0,753,104,17,V,.4);tag(-264,0,157,o.标签?.[j],[A,G,'#80a9d4'][j],j===0?V:I);
    txt(it(j),-149,0,34,489,I,'left')
   },k)
  }
  cursor(317-102*u(.55,.242),-65-171*u(.55,.242),at(.77,.146))
 }ctx.restore()
},
M6: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1230);const vals=Array.from({length:3},(_,i)=>Math.max(0,Number(o.金额?.[i])||0));
 const money=n=>'¥ '+n.toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
 scope(0,113*(1-e(0)),.054*(1-e(0)),1,()=>{
  panel(0,0,1463,680,8);for(let i=0;i<50;i++)path([i*29-725,339,i*29-710,358,i*29-695,339],F);
 ctx.translate(-343,111);
  txt(o.title,0,-352,70,675);slab(-250,646);
  for(let i=0;i<3;i++){
   const a=e(.09+.131*i,.21);
   scope(0,-148+128*i+27*(1-a),0,1,()=>{
    txt(it(i),-311,0,45,269,I,'left',600);txt(money(vals[i]),311,0,45,323,I,'right')},a)
  }
  ctx.translate(705,-111);for(let i=0;i<29;i++)line(-343,-317+i*22,-343,-304+i*22,'#a8a79e',3);
  const q=e(.49,.365);ctr(0,0,564,325,15,'#f7e6d3');txt('合计',0,-71,45,289,A,'center');
  txt(money(vals.reduce((s,x)=>s+x,0)*q),0,37,68,496,A,'center')
 })
},
M8: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1280);
 const src=o.原件||[],dst=o.摘要||[];
 const doc=(y,orig)=>{
  const a=e(orig?.053:0,.31);
  scope(orig?-465:465,y+(orig?-156:176)*(1-a),orig?-.025:.014,1,()=>{
   panel(0,0,832,472,23);txt(orig?o.title:'核对摘要',-347,-156,55,532,I,'left');
   if(orig){ctx.beginPath();ctx.roundRect(274,-281,39,159,20);ctx.strokeStyle='#97938c';ctx.lineWidth=7;ctx.stroke();txt('原件',152,-150,33,124,gr)}
   slab(-97,701);
   for(let i=0;i<3;i++){
    const p=e(.28+i*.184,.174),same=src[i]===dst[i],yy=i*91-34;
    scope(0,yy,0,1,()=>{
     if(orig)ctr(137,0,265,68,14,'#dfefe3');
     else{ctr(0,0,741,78,13,same?'#eaf4ee':'#f9dccb');if(same)check(310,0,1);else{dot(310,0,24,A);txt('!',310,0,34,30,V)}}
    },p);
    txt(it(i),-336,yy,39,325,I,'left');txt((orig?src:dst)[i],236,yy,40,208,I,'right')
   }
  },a)
 };
 doc(0,false);doc(0,true)
},
Q1: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N=o.ink,G=tint(o.accent,.23),V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function shiny(x,y,r,c){
 const g=ctx.createRadialGradient(x-r*.4,y-r*.4,r*.01,x,y,r);
 g.addColorStop(0,V);g.addColorStop(.22,c);g.addColorStop(1,'#362b2f');dot(x,y,r,g)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function device(){
 panel(0,0,574,1120,79,'#737579',1.8);ctr(0,0,568,1114,78,'#191a21');ctr(0,0,539,1087,66,'#f6f6f5');
 ctr(0,-507,141,37,21,'#121217');txt('09:41',-166,-502,24,94);ctr(168,-501,43,19,7,I);ctr(167,-501,32,10,2,F);ctr(0,509,185,10,8,'#191a21')
}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1240,true);const q=e(.03,.464);
 for(let i=3;i>=0;i--){
  const x=(i-1.5)*(15+426*q),y=-67-35*q,a=e(.21+i*.127,.225);
  scope(x,y,0,.88,()=>{
   ctx.transform(.82,.309,-.67,.35,0,0);
   for(let h=20;h>=0;h-=4)ctr(h,h,355,269,26,h?(i?'#111938':'#c3c0bb'):[F,'#38497b','#1d2445','#303963'][i]);
   const block=(x,y,w,h,c,r=7)=>{ctr(x,y,w,h,r,c===G?'#9a6817':'#c9c4b7');ctr(x-11,y-11,w,h,r,c)};
   if(!i){
    for(let j=0;j<3;j++)dot(-143+21*j,-107,6,colors[j]);
    ctr(-43,-61,187,16,6,N);for(let j=0;j<3;j++)ctr(-19,-19+j*29,234,7,4,'#c7c3bc');block(85,81,122,47,G,23)
   }else if(i===1){line(-125,0,125,0,V,4);for(let j=-1;j<=1;j++)block(j*109,0,64,64,j?F:G,32)}
   else if(i===2){
    const l=e(.342,.219)*(1-u(.66,.33)*.67);
    for(let j=-2;j<=2;j++){line(-125,j*25,125,j*25,G,2);line(j*25,-93,j*25,93,G,2)}
    glow(0,0,197,'#f8b41777');scope(0,0,0,1,()=>glow(-11,-11,223,'#fdd266cc'),l);
    block(0,0,127,127,G,23);txt('✦',-11,-9,68,94,N)
   }else for(let j=0;j<12;j++)block(j%4*74-102,Math.floor(j/4)*76-69,60,60,F,12)
  });
  scope(x-286,207,0,1,()=>{
   dot(286,-146,8,G);line(286,-146,286,-81,G,4);ctr(286,-17,328,132,18,'#b9994e');ctr(286,-17,325,129,17,o.ink);
   ctr(143,-18,6,84,3,G);txt(it(i),165,-43,51,264,V,'left');txt(o.说明?.[i],165,9,27,270,'#cad4e3','left',500)
  },a)
 }
},
R1: function draw(ctx,t,o,env){
 const {font}=env;const label=env.label;const rect=env.rect;
 const W=1080,H=607.5;
  const c=ctx,PI=Math.PI,tau=2*PI,wide=H<995;
  const {accent:hot,ink,paper,title='',subtitle='',result='',items=[]}=o;
  const k0=Math.min(1,H/1140);
  const spring=(a,b)=>{const q=clamp((t-a)/(b-a))-1;return 1+q*q*(2.4*q+1.4)};
  const e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a));
  function group(x,y,k,r,a,fn){
    if(k<=0||a<=0)return;
    c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function grad(x,y,u,v,...cols){
    const g=c.createLinearGradient(x,y,u,v);
    cols.forEach((color,i)=>g.addColorStop(i/(cols.length-1),color));return g
  }
  function path(d,fill,stroke,w=4){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineJoin='round';c.lineCap='round';c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  function orb(x,y,rx,ry,color,r=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,r,0,tau);c.fill()
  }
  function shade(x,y,w,h,r,col){
    c.save();c.shadowColor='#22150f40';c.shadowOffsetY=14*k0;c.shadowBlur=33*k0;rect(x,y,w,h,r,col);c.restore()
  }
  function txt(v,x,y,z,w,col=ink,bold=800){label(v,x,y,z,w,col,bold)}
  // Standalone editorial illustration. Logical box x=-414…414, y=0…1010.
  function presenter(x,scale,outline=false){
    group(x,H,scale,0,1,()=>{
      c.translate(0,-1010);
      const hair='#212438',deep='#171f35',skin='#f1ae85',blush='#cf715c',light='#ffe2b6';
      const body='M-414 1046 L-397 786 Q-389 610 -313 564 L-143 486 L-99 438 L95 438 L138 486 L313 564 Q384 605 393 788 L414 1046 Z';
      const head='M-151 204 Q-177 182 -164 127 Q-154 77 -116 69 Q-118 39 -63 18 C17 -11 105 32 136 5 L129 45 Q196 81 158 211 Q179 200 180 241 Q176 289 150 290 C143 350 109 390 76 402 L76 497 L-76 497 L-76 402 C-127 375 -144 323 -150 290 Q-177 284 -182 243 Q-180 204 -151 204Z';
      if(outline){
        c.save();c.shadowColor='#5334204f';c.shadowOffsetY=6;c.shadowBlur=19;
        path(head,'#fffdf9','#fffdf9',23);path(body,'#fffdf9','#fffdf9',23);c.restore()
      }
      // Navy work jacket, seams, ivory shirt and folded collar.
      path(body,grad(-390,540,380,990,'#526c83','#31485e','#29405a','#182839'));
      path('M-313 565 Q-234 637 -225 783 L-207 1040 L-417 1040 L-389 724 Q-379 608 -313 565Z',grad(-421,657,-252,850,'#648097','#334b61','#243b52'));
      path('M317 568 C257 605 236 743 236 824 L210 1040 L413 1040 L394 754 Q385 618 317 568Z',grad(404,600,248,763,'#495f77','#25384f'));
      path('M-313 582 C-231 661 -250 826 -233 947 M323 578 Q260 658 245 828',null,'#1c30486b',5);
      path('M-135 507 L-87 456 L87 456 L135 507 L48 1050 L-88 1050Z',grad(-43,530,112,943,'#fff9df','#f3eacf','#dacfb5'));
      path('M-83 343 L83 343 L90 500 Q0 570 -87 497Z',grad(0,360,0,522,'#9c5148','#dd876a','#f3ac81'));
      path('M-91 489 Q-10 561 91 489 L80 529 Q-2 584 -81 529Z','#f7e9c9');
      path('M-95 443 L-145 486 L-205 653 L-132 614 L-58 1050 L-27 1050 L-74 552Z','#263d55');
      path('M-95 443 L-145 486 L-202 635 L-122 601 L-74 682 L-78 552Z',grad(-174,469,-67,675,'#89a0af','#56728c','#344f68'));
      path('M96 443 L144 486 L202 650 L136 609 L74 1050 L29 1050 L79 542Z','#20344b');
      path('M95 443 L144 486 L197 634 L124 602 L75 680 L78 552Z',grad(80,471,166,671,'#8097aa','#536f88','#2c455e'));
      path('M-90 455 L-81 541 L-80 655 L-122 594 L-191 623 M92 455 L82 544 L81 650 L124 594 L185 623',null,'#d6e6e964',2.5);
      path('M-126 621 L-66 1050 M129 620 L58 1050',null,'#cdd7d747',2.6);
      path('M-304 762 L-144 751 L-136 924 Q-215 963 -289 928Z','#2c465e','#95abbd46',3);
      path('M-301 764 L-143 754 L-143 802 L-216 826 L-296 807Z','#48647e','#94a9ba70',3);
      orb(-218,799,9,9,'#172740');orb(-219,797,6,6,'#d2b784');
      // Ear details and soft jaw planes.
      for(const side of [-1,1]){
        orb(152*side,245,30,47,skin,side*.23);orb(153*side,246,15,29,blush,side*.23);
        orb(151*side,254,12,20,'#e69676',side*.23)
      }
      path('M-153 168 Q-137 51 -27 61 Q125 38 154 167 L138 291 C126 364 52 415 7 421 C-52 425 -128 364 -141 291Z',grad(-117,131,152,328,'#f9c299','#ffd3ac','#f3b98e','#eb9775'));
      path('M-148 157 Q-31 58 130 153 L149 224 L150 172 Q132 48 12 78 Q-90 72 -148 157Z','#c87e5a65');
      path('M-141 289 Q-64 400 28 395 Q83 390 123 334 Q73 414 7 421 Q-42 426 -98 373 Q-132 342 -141 289Z','#c4775e50');
      // Shaped forelock, sideburns and highlights.
      path('M-137 245 C-169 218 -183 120 -154 92 Q-142 62 -112 65 Q-122 34 -68 16 C-5 -10 83 37 137 5 L132 44 Q202 71 151 218 L138 240 L128 171 Q124 134 90 108 C70 136 -34 151 -77 126 Q-94 144 -123 148Z',grad(-117,24,62,231,'#344056','#232939','#161d2c'));
      path('M-118 97 Q-104 66 -56 57 Q-8 52 55 62 Q-35 47 -50 37 Q-82 27 -115 58 L-109 66 Q-138 68 -144 101Z','#59698171');
      path('M-76 104 C-17 125 97 94 122 55 Q108 104 31 117 Q-37 124 -76 104Z','#3d4c624f');
      path('M-90 61 C-57 30 -13 54 45 49 M-64 79 C-23 85 69 82 101 57',null,'#7280934f',4);
      // Brows, eyes, nose and smile, timed blink.
      const close=1-.92*Math.exp(-(((t-.46)/.022)**2));
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        path('M26 192 Q64 168 107 185 L111 194 Q69 186 34 202Z',hair);
        orb(71,233,29,15*close,'#fff9ed');
        orb(68,233,12,14*close,'#4e3026');orb(67,232,8,10*close,deep);orb(63,229,3.1,3.1*close,'#fdf7da');
        path('M42 234 Q67 '+(232-30*close)+' 99 234',null,deep,4.5);
        orb(91,277,29,12,'#ec826742',-.08);c.restore()
      }
      path('M3 230 Q5 256 -10 274 Q-15 285 9 285',null,'#cd745a',5);
      path('M-13 289 Q2 295 13 289',null,'#fff1ca',4);
      path('M-47 316 Q-4 329 43 314 Q9 362 -34 331Z','#973f3e');
      path('M-40 319 Q-4 330 36 317 Q9 333 -25 326Z','#fffcef');
      path('M-13 341 Q0 347 16 340',null,'#fa9478',4);
      // Tilted microphone, protective grille and fingers in front of its handle.
      c.save();c.translate(24,512);c.rotate(-.21);
      rect(-36,5,72,338,27,grad(-38,0,41,0,'#0c1827','#475363','#202b38','#0f1420'));
      orb(0,-10,58,64,grad(-52,-65,51,33,'#758495','#536170','#273644'));
      c.save();c.beginPath();c.ellipse(0,-10,54,59,0,0,tau);c.clip();
      for(let i=-18;i<=18;i++){
        path('M-62 '+(i*9-62)+' L62 '+(i*9+62),null,'#15252d8c',2.9);
        path('M-62 '+(i*9+62)+' L62 '+(i*9-62),null,'#ccd6d738',2.2)
      }
      c.restore();
      rect(-59,0,118,10,5,deep);rect(-42,36,84,16,6,'#1c2735');rect(-35,62,70,6,1,'#d9b16b');
      rect(-11,90,22,44,10,deep);orb(0,99,5,5,'#7dd4bc');
      path('M-22 130 Q88 88 102 175 L112 255 L162 309 L86 375 L28 311 Q-8 305 -32 262Z',grad(-31,164,126,298,'#f5b689','#e7946f','#c4735c'));
      path('M83 165 Q105 121 63 105 L21 76 Q-1 66 -10 86 Q-10 104 15 118 L48 139Z',skin,'#c27c62',2.8);
      for(let i=0;i<4;i++){
        c.save();c.translate(i===0?0:i*5,135+i*38);c.rotate((i-1.5)*.06);
        const len=122-i*6;
        rect(-51,-9,len,43,20,'#b76e58');
        rect(-51,-12,len,42,20,grad(-35,-13,-35,24,'#ffcc9f','#f4b283','#e99872'));
        rect(-43,-4,24,17,8,'#f8d3b1');c.restore()
      }
      c.restore();
      path('M139 807 L279 704 Q332 705 393 824 L415 1033 L300 1044 Q201 951 139 807Z',grad(199,749,380,1010,'#688098','#32506a','#20374e'));
      path('M132 820 L282 698 L321 756 L170 878Z','#4b6b82','#6d899f',4);
      path('M147 825 L285 714 M168 858 L303 749',null,'#c6d8db8c',3);
      orb(259,769,10,10,'#1d2d45');orb(258,767,6,6,'#d9be87')
    })
  }
  function caption(msg,progress){
    if(!msg)return;
    const k=Math.min(1,H/930),w=Math.min(929,Math.max(240,Array.from(msg).length*54+97));
    group(W*.5,H-Math.min(H*.133,162)+29*(1-progress),k,0,progress,()=>{
      rect(-w/2,-49,w,98,19,o.ink+'ee');txt(msg,0,-2,49,w-62,o.paper)
    })
  }
  const k=Math.min(1.34,H/1305),y=H-843*k;
  for(const dir of [-1,1]){
    const start=dir===-1?.045:.155,p=spring(start,start+.36);
    const x=W/2+dir*(318+65*k+79*(1-p));
    const sz=Math.min(163,100+51*k);
    group(x,y,Math.max(.23,p),dir*.044,s(start,start+.11),()=>{
      const phrase=dir===-1?title:result;
      c.shadowColor='#160f073d';c.shadowBlur=16;c.shadowOffsetY=6;
      const width=Math.min(267,360*k+98);
      txt(phrase,0,0,sz,width,'#fffdf7',900);
      c.shadowBlur=0;c.shadowOffsetY=0;c.globalAlpha*=s(.42,.66);
      txt(phrase,0,0,sz,width,hot,900)
    })
  }
  presenter(W/2,k);caption(subtitle,e(.48,.75))
},
R2: function draw(ctx,t,o,env){
 const {font}=env;const label=env.label;const rect=env.rect;
 const W=1080,H=607.5;
  const c=ctx,PI=Math.PI,tau=2*PI,wide=H<995;
  const {accent:hot,ink,paper,title='',subtitle='',result='',items=[]}=o;
  const k0=Math.min(1,H/1140);
  const spring=(a,b)=>{const q=clamp((t-a)/(b-a))-1;return 1+q*q*(2.4*q+1.4)};
  const e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a));
  function group(x,y,k,r,a,fn){
    if(k<=0||a<=0)return;
    c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function grad(x,y,u,v,...cols){
    const g=c.createLinearGradient(x,y,u,v);
    cols.forEach((color,i)=>g.addColorStop(i/(cols.length-1),color));return g
  }
  function path(d,fill,stroke,w=4){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineJoin='round';c.lineCap='round';c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  function orb(x,y,rx,ry,color,r=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,r,0,tau);c.fill()
  }
  function shade(x,y,w,h,r,col){
    c.save();c.shadowColor='#22150f40';c.shadowOffsetY=14*k0;c.shadowBlur=33*k0;rect(x,y,w,h,r,col);c.restore()
  }
  function txt(v,x,y,z,w,col=ink,bold=800){label(v,x,y,z,w,col,bold)}
  // Standalone editorial illustration. Logical box x=-414…414, y=0…1010.
  function presenter(x,scale,outline=false){
    group(x,H,scale,0,1,()=>{
      c.translate(0,-1010);
      const hair='#212438',deep='#171f35',skin='#f1ae85',blush='#cf715c',light='#ffe2b6';
      const body='M-414 1046 L-397 786 Q-389 610 -313 564 L-143 486 L-99 438 L95 438 L138 486 L313 564 Q384 605 393 788 L414 1046 Z';
      const head='M-151 204 Q-177 182 -164 127 Q-154 77 -116 69 Q-118 39 -63 18 C17 -11 105 32 136 5 L129 45 Q196 81 158 211 Q179 200 180 241 Q176 289 150 290 C143 350 109 390 76 402 L76 497 L-76 497 L-76 402 C-127 375 -144 323 -150 290 Q-177 284 -182 243 Q-180 204 -151 204Z';
      if(outline){
        c.save();c.shadowColor='#5334204f';c.shadowOffsetY=6;c.shadowBlur=19;
        path(head,'#fffdf9','#fffdf9',23);path(body,'#fffdf9','#fffdf9',23);c.restore()
      }
      // Navy work jacket, seams, ivory shirt and folded collar.
      path(body,grad(-390,540,380,990,'#526c83','#31485e','#29405a','#182839'));
      path('M-313 565 Q-234 637 -225 783 L-207 1040 L-417 1040 L-389 724 Q-379 608 -313 565Z',grad(-421,657,-252,850,'#648097','#334b61','#243b52'));
      path('M317 568 C257 605 236 743 236 824 L210 1040 L413 1040 L394 754 Q385 618 317 568Z',grad(404,600,248,763,'#495f77','#25384f'));
      path('M-313 582 C-231 661 -250 826 -233 947 M323 578 Q260 658 245 828',null,'#1c30486b',5);
      path('M-135 507 L-87 456 L87 456 L135 507 L48 1050 L-88 1050Z',grad(-43,530,112,943,'#fff9df','#f3eacf','#dacfb5'));
      path('M-83 343 L83 343 L90 500 Q0 570 -87 497Z',grad(0,360,0,522,'#9c5148','#dd876a','#f3ac81'));
      path('M-91 489 Q-10 561 91 489 L80 529 Q-2 584 -81 529Z','#f7e9c9');
      path('M-95 443 L-145 486 L-205 653 L-132 614 L-58 1050 L-27 1050 L-74 552Z','#263d55');
      path('M-95 443 L-145 486 L-202 635 L-122 601 L-74 682 L-78 552Z',grad(-174,469,-67,675,'#89a0af','#56728c','#344f68'));
      path('M96 443 L144 486 L202 650 L136 609 L74 1050 L29 1050 L79 542Z','#20344b');
      path('M95 443 L144 486 L197 634 L124 602 L75 680 L78 552Z',grad(80,471,166,671,'#8097aa','#536f88','#2c455e'));
      path('M-90 455 L-81 541 L-80 655 L-122 594 L-191 623 M92 455 L82 544 L81 650 L124 594 L185 623',null,'#d6e6e964',2.5);
      path('M-126 621 L-66 1050 M129 620 L58 1050',null,'#cdd7d747',2.6);
      path('M-304 762 L-144 751 L-136 924 Q-215 963 -289 928Z','#2c465e','#95abbd46',3);
      path('M-301 764 L-143 754 L-143 802 L-216 826 L-296 807Z','#48647e','#94a9ba70',3);
      orb(-218,799,9,9,'#172740');orb(-219,797,6,6,'#d2b784');
      // Ear details and soft jaw planes.
      for(const side of [-1,1]){
        orb(152*side,245,30,47,skin,side*.23);orb(153*side,246,15,29,blush,side*.23);
        orb(151*side,254,12,20,'#e69676',side*.23)
      }
      path('M-153 168 Q-137 51 -27 61 Q125 38 154 167 L138 291 C126 364 52 415 7 421 C-52 425 -128 364 -141 291Z',grad(-117,131,152,328,'#f9c299','#ffd3ac','#f3b98e','#eb9775'));
      path('M-148 157 Q-31 58 130 153 L149 224 L150 172 Q132 48 12 78 Q-90 72 -148 157Z','#c87e5a65');
      path('M-141 289 Q-64 400 28 395 Q83 390 123 334 Q73 414 7 421 Q-42 426 -98 373 Q-132 342 -141 289Z','#c4775e50');
      // Shaped forelock, sideburns and highlights.
      path('M-137 245 C-169 218 -183 120 -154 92 Q-142 62 -112 65 Q-122 34 -68 16 C-5 -10 83 37 137 5 L132 44 Q202 71 151 218 L138 240 L128 171 Q124 134 90 108 C70 136 -34 151 -77 126 Q-94 144 -123 148Z',grad(-117,24,62,231,'#344056','#232939','#161d2c'));
      path('M-118 97 Q-104 66 -56 57 Q-8 52 55 62 Q-35 47 -50 37 Q-82 27 -115 58 L-109 66 Q-138 68 -144 101Z','#59698171');
      path('M-76 104 C-17 125 97 94 122 55 Q108 104 31 117 Q-37 124 -76 104Z','#3d4c624f');
      path('M-90 61 C-57 30 -13 54 45 49 M-64 79 C-23 85 69 82 101 57',null,'#7280934f',4);
      // Brows, eyes, nose and smile, timed blink.
      const close=1-.92*Math.exp(-(((t-.46)/.022)**2));
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        path('M26 192 Q64 168 107 185 L111 194 Q69 186 34 202Z',hair);
        orb(71,233,29,15*close,'#fff9ed');
        orb(68,233,12,14*close,'#4e3026');orb(67,232,8,10*close,deep);orb(63,229,3.1,3.1*close,'#fdf7da');
        path('M42 234 Q67 '+(232-30*close)+' 99 234',null,deep,4.5);
        orb(91,277,29,12,'#ec826742',-.08);c.restore()
      }
      path('M3 230 Q5 256 -10 274 Q-15 285 9 285',null,'#cd745a',5);
      path('M-13 289 Q2 295 13 289',null,'#fff1ca',4);
      path('M-47 316 Q-4 329 43 314 Q9 362 -34 331Z','#973f3e');
      path('M-40 319 Q-4 330 36 317 Q9 333 -25 326Z','#fffcef');
      path('M-13 341 Q0 347 16 340',null,'#fa9478',4);
      // Tilted microphone, protective grille and fingers in front of its handle.
      c.save();c.translate(24,512);c.rotate(-.21);
      rect(-36,5,72,338,27,grad(-38,0,41,0,'#0c1827','#475363','#202b38','#0f1420'));
      orb(0,-10,58,64,grad(-52,-65,51,33,'#758495','#536170','#273644'));
      c.save();c.beginPath();c.ellipse(0,-10,54,59,0,0,tau);c.clip();
      for(let i=-18;i<=18;i++){
        path('M-62 '+(i*9-62)+' L62 '+(i*9+62),null,'#15252d8c',2.9);
        path('M-62 '+(i*9+62)+' L62 '+(i*9-62),null,'#ccd6d738',2.2)
      }
      c.restore();
      rect(-59,0,118,10,5,deep);rect(-42,36,84,16,6,'#1c2735');rect(-35,62,70,6,1,'#d9b16b');
      rect(-11,90,22,44,10,deep);orb(0,99,5,5,'#7dd4bc');
      path('M-22 130 Q88 88 102 175 L112 255 L162 309 L86 375 L28 311 Q-8 305 -32 262Z',grad(-31,164,126,298,'#f5b689','#e7946f','#c4735c'));
      path('M83 165 Q105 121 63 105 L21 76 Q-1 66 -10 86 Q-10 104 15 118 L48 139Z',skin,'#c27c62',2.8);
      for(let i=0;i<4;i++){
        c.save();c.translate(i===0?0:i*5,135+i*38);c.rotate((i-1.5)*.06);
        const len=122-i*6;
        rect(-51,-9,len,43,20,'#b76e58');
        rect(-51,-12,len,42,20,grad(-35,-13,-35,24,'#ffcc9f','#f4b283','#e99872'));
        rect(-43,-4,24,17,8,'#f8d3b1');c.restore()
      }
      c.restore();
      path('M139 807 L279 704 Q332 705 393 824 L415 1033 L300 1044 Q201 951 139 807Z',grad(199,749,380,1010,'#688098','#32506a','#20374e'));
      path('M132 820 L282 698 L321 756 L170 878Z','#4b6b82','#6d899f',4);
      path('M147 825 L285 714 M168 858 L303 749',null,'#c6d8db8c',3);
      orb(259,769,10,10,'#1d2d45');orb(258,767,6,6,'#d9be87')
    })
  }
  function caption(msg,progress){
    if(!msg)return;
    const k=Math.min(1,H/930),w=Math.min(929,Math.max(240,Array.from(msg).length*54+97));
    group(W*.5,H-Math.min(H*.133,162)+29*(1-progress),k,0,progress,()=>{
      rect(-w/2,-49,w,98,19,'#121e32ee');txt(msg,0,-2,49,w-62,'#fffdf4')
    })
  }
  const dim=s(.08,.29);
  c.save();c.globalAlpha=dim;
  const g=c.createRadialGradient(540,H*.53,0,540,H*.53,Math.min(H*.6,920));g.addColorStop(0,'#5b77b692');g.addColorStop(.6,'#07132be0');g.addColorStop(1,'#07132b00');rect(0,0,W,H,0,g);c.restore();
  const k=Math.min(1.211,H/1535),p=spring(.21,.51),q=spring(.43,.71);
  const cy=H-1010*k-Math.min(333,H*.157);
  const fit=Math.min(1,H/1220);
  group(W*.252,H*.45-94*(1-p),fit,-.021,s(.2,.35),()=>{
    shade(-316,-96,632,185,16,'#fffdf6');txt(title,0,-8,100,562,ink);
    group(178,103,Math.max(.02,q),.057,s(.43,.56),()=>{
      shade(-177,-48,354,96,8,hot);txt(result,0,0,58,312,'#fffdf9')
    })
  });
  presenter(W*.747,k);caption(subtitle,e(.28,.58))
},
R3: function draw(ctx,t,o,env){
 const {font}=env;const label=env.label;const rect=env.rect;
 const W=1080,H=607.5;
  const c=ctx,PI=Math.PI,tau=2*PI,wide=H<995;
  const {accent:hot,ink,paper,title='',subtitle='',result='',items=[]}=o;
  const k0=Math.min(1,H/1140);
  const spring=(a,b)=>{const q=clamp((t-a)/(b-a))-1;return 1+q*q*(2.4*q+1.4)};
  const e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a));
  function group(x,y,k,r,a,fn){
    if(k<=0||a<=0)return;
    c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function grad(x,y,u,v,...cols){
    const g=c.createLinearGradient(x,y,u,v);
    cols.forEach((color,i)=>g.addColorStop(i/(cols.length-1),color));return g
  }
  function path(d,fill,stroke,w=4){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineJoin='round';c.lineCap='round';c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  function orb(x,y,rx,ry,color,r=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,r,0,tau);c.fill()
  }
  function shade(x,y,w,h,r,col){
    c.save();c.shadowColor='#22150f40';c.shadowOffsetY=14*k0;c.shadowBlur=33*k0;rect(x,y,w,h,r,col);c.restore()
  }
  function txt(v,x,y,z,w,col=ink,bold=800){label(v,x,y,z,w,col,bold)}
  // Standalone editorial illustration. Logical box x=-414…414, y=0…1010.
  function presenter(x,scale,outline=false){
    group(x,H,scale,0,1,()=>{
      c.translate(0,-1010);
      const hair='#212438',deep='#171f35',skin='#f1ae85',blush='#cf715c',light='#ffe2b6';
      const body='M-414 1046 L-397 786 Q-389 610 -313 564 L-143 486 L-99 438 L95 438 L138 486 L313 564 Q384 605 393 788 L414 1046 Z';
      const head='M-151 204 Q-177 182 -164 127 Q-154 77 -116 69 Q-118 39 -63 18 C17 -11 105 32 136 5 L129 45 Q196 81 158 211 Q179 200 180 241 Q176 289 150 290 C143 350 109 390 76 402 L76 497 L-76 497 L-76 402 C-127 375 -144 323 -150 290 Q-177 284 -182 243 Q-180 204 -151 204Z';
      if(outline){
        c.save();c.shadowColor='#5334204f';c.shadowOffsetY=6;c.shadowBlur=19;
        path(head,'#fffdf9','#fffdf9',23);path(body,'#fffdf9','#fffdf9',23);c.restore()
      }
      // Navy work jacket, seams, ivory shirt and folded collar.
      path(body,grad(-390,540,380,990,'#526c83','#31485e','#29405a','#182839'));
      path('M-313 565 Q-234 637 -225 783 L-207 1040 L-417 1040 L-389 724 Q-379 608 -313 565Z',grad(-421,657,-252,850,'#648097','#334b61','#243b52'));
      path('M317 568 C257 605 236 743 236 824 L210 1040 L413 1040 L394 754 Q385 618 317 568Z',grad(404,600,248,763,'#495f77','#25384f'));
      path('M-313 582 C-231 661 -250 826 -233 947 M323 578 Q260 658 245 828',null,'#1c30486b',5);
      path('M-135 507 L-87 456 L87 456 L135 507 L48 1050 L-88 1050Z',grad(-43,530,112,943,'#fff9df','#f3eacf','#dacfb5'));
      path('M-83 343 L83 343 L90 500 Q0 570 -87 497Z',grad(0,360,0,522,'#9c5148','#dd876a','#f3ac81'));
      path('M-91 489 Q-10 561 91 489 L80 529 Q-2 584 -81 529Z','#f7e9c9');
      path('M-95 443 L-145 486 L-205 653 L-132 614 L-58 1050 L-27 1050 L-74 552Z','#263d55');
      path('M-95 443 L-145 486 L-202 635 L-122 601 L-74 682 L-78 552Z',grad(-174,469,-67,675,'#89a0af','#56728c','#344f68'));
      path('M96 443 L144 486 L202 650 L136 609 L74 1050 L29 1050 L79 542Z','#20344b');
      path('M95 443 L144 486 L197 634 L124 602 L75 680 L78 552Z',grad(80,471,166,671,'#8097aa','#536f88','#2c455e'));
      path('M-90 455 L-81 541 L-80 655 L-122 594 L-191 623 M92 455 L82 544 L81 650 L124 594 L185 623',null,'#d6e6e964',2.5);
      path('M-126 621 L-66 1050 M129 620 L58 1050',null,'#cdd7d747',2.6);
      path('M-304 762 L-144 751 L-136 924 Q-215 963 -289 928Z','#2c465e','#95abbd46',3);
      path('M-301 764 L-143 754 L-143 802 L-216 826 L-296 807Z','#48647e','#94a9ba70',3);
      orb(-218,799,9,9,'#172740');orb(-219,797,6,6,'#d2b784');
      // Ear details and soft jaw planes.
      for(const side of [-1,1]){
        orb(152*side,245,30,47,skin,side*.23);orb(153*side,246,15,29,blush,side*.23);
        orb(151*side,254,12,20,'#e69676',side*.23)
      }
      path('M-153 168 Q-137 51 -27 61 Q125 38 154 167 L138 291 C126 364 52 415 7 421 C-52 425 -128 364 -141 291Z',grad(-117,131,152,328,'#f9c299','#ffd3ac','#f3b98e','#eb9775'));
      path('M-148 157 Q-31 58 130 153 L149 224 L150 172 Q132 48 12 78 Q-90 72 -148 157Z','#c87e5a65');
      path('M-141 289 Q-64 400 28 395 Q83 390 123 334 Q73 414 7 421 Q-42 426 -98 373 Q-132 342 -141 289Z','#c4775e50');
      // Shaped forelock, sideburns and highlights.
      path('M-137 245 C-169 218 -183 120 -154 92 Q-142 62 -112 65 Q-122 34 -68 16 C-5 -10 83 37 137 5 L132 44 Q202 71 151 218 L138 240 L128 171 Q124 134 90 108 C70 136 -34 151 -77 126 Q-94 144 -123 148Z',grad(-117,24,62,231,'#344056','#232939','#161d2c'));
      path('M-118 97 Q-104 66 -56 57 Q-8 52 55 62 Q-35 47 -50 37 Q-82 27 -115 58 L-109 66 Q-138 68 -144 101Z','#59698171');
      path('M-76 104 C-17 125 97 94 122 55 Q108 104 31 117 Q-37 124 -76 104Z','#3d4c624f');
      path('M-90 61 C-57 30 -13 54 45 49 M-64 79 C-23 85 69 82 101 57',null,'#7280934f',4);
      // Brows, eyes, nose and smile, timed blink.
      const close=1-.92*Math.exp(-(((t-.46)/.022)**2));
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        path('M26 192 Q64 168 107 185 L111 194 Q69 186 34 202Z',hair);
        orb(71,233,29,15*close,'#fff9ed');
        orb(68,233,12,14*close,'#4e3026');orb(67,232,8,10*close,deep);orb(63,229,3.1,3.1*close,'#fdf7da');
        path('M42 234 Q67 '+(232-30*close)+' 99 234',null,deep,4.5);
        orb(91,277,29,12,'#ec826742',-.08);c.restore()
      }
      path('M3 230 Q5 256 -10 274 Q-15 285 9 285',null,'#cd745a',5);
      path('M-13 289 Q2 295 13 289',null,'#fff1ca',4);
      path('M-47 316 Q-4 329 43 314 Q9 362 -34 331Z','#973f3e');
      path('M-40 319 Q-4 330 36 317 Q9 333 -25 326Z','#fffcef');
      path('M-13 341 Q0 347 16 340',null,'#fa9478',4);
      // Tilted microphone, protective grille and fingers in front of its handle.
      c.save();c.translate(24,512);c.rotate(-.21);
      rect(-36,5,72,338,27,grad(-38,0,41,0,'#0c1827','#475363','#202b38','#0f1420'));
      orb(0,-10,58,64,grad(-52,-65,51,33,'#758495','#536170','#273644'));
      c.save();c.beginPath();c.ellipse(0,-10,54,59,0,0,tau);c.clip();
      for(let i=-18;i<=18;i++){
        path('M-62 '+(i*9-62)+' L62 '+(i*9+62),null,'#15252d8c',2.9);
        path('M-62 '+(i*9+62)+' L62 '+(i*9-62),null,'#ccd6d738',2.2)
      }
      c.restore();
      rect(-59,0,118,10,5,deep);rect(-42,36,84,16,6,'#1c2735');rect(-35,62,70,6,1,'#d9b16b');
      rect(-11,90,22,44,10,deep);orb(0,99,5,5,'#7dd4bc');
      path('M-22 130 Q88 88 102 175 L112 255 L162 309 L86 375 L28 311 Q-8 305 -32 262Z',grad(-31,164,126,298,'#f5b689','#e7946f','#c4735c'));
      path('M83 165 Q105 121 63 105 L21 76 Q-1 66 -10 86 Q-10 104 15 118 L48 139Z',skin,'#c27c62',2.8);
      for(let i=0;i<4;i++){
        c.save();c.translate(i===0?0:i*5,135+i*38);c.rotate((i-1.5)*.06);
        const len=122-i*6;
        rect(-51,-9,len,43,20,'#b76e58');
        rect(-51,-12,len,42,20,grad(-35,-13,-35,24,'#ffcc9f','#f4b283','#e99872'));
        rect(-43,-4,24,17,8,'#f8d3b1');c.restore()
      }
      c.restore();
      path('M139 807 L279 704 Q332 705 393 824 L415 1033 L300 1044 Q201 951 139 807Z',grad(199,749,380,1010,'#688098','#32506a','#20374e'));
      path('M132 820 L282 698 L321 756 L170 878Z','#4b6b82','#6d899f',4);
      path('M147 825 L285 714 M168 858 L303 749',null,'#c6d8db8c',3);
      orb(259,769,10,10,'#1d2d45');orb(258,767,6,6,'#d9be87')
    })
  }
  function caption(msg,progress){
    if(!msg)return;
    const k=Math.min(1,H/930),w=Math.min(929,Math.max(240,Array.from(msg).length*54+97));
    group(W*.5,H-Math.min(H*.133,162)+29*(1-progress),k,0,progress,()=>{
      rect(-w/2,-49,w,98,19,o.ink+'ee');txt(msg,0,-2,49,w-62,o.paper)
    })
  }
  const p=s(.13,.76),k=Math.min(1.62,H/1175)*(.744+.256*p);
  presenter(780,k);group(265,301,1,0,e(.06,.34),()=>{rect(-212,-63,424,126,18,o.ink+'ee');txt(title,0,-2,59,377,o.paper);rect(-149,40,298*e(.32,.75),6,3,o.accent)})
},
R4: function draw(ctx,t,o,env){
 const {font}=env;const label=env.label;const rect=env.rect;
 const W=1080,H=607.5;
  const c=ctx,PI=Math.PI,tau=2*PI,wide=H<995;
  const {accent:hot,ink,paper,title='',subtitle='',result='',items=[]}=o;
  const k0=Math.min(1,H/1140);
  const spring=(a,b)=>{const q=clamp((t-a)/(b-a))-1;return 1+q*q*(2.4*q+1.4)};
  const e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a));
  function group(x,y,k,r,a,fn){
    if(k<=0||a<=0)return;
    c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function grad(x,y,u,v,...cols){
    const g=c.createLinearGradient(x,y,u,v);
    cols.forEach((color,i)=>g.addColorStop(i/(cols.length-1),color));return g
  }
  function path(d,fill,stroke,w=4){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineJoin='round';c.lineCap='round';c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  function orb(x,y,rx,ry,color,r=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,r,0,tau);c.fill()
  }
  function shade(x,y,w,h,r,col){
    c.save();c.shadowColor='#22150f40';c.shadowOffsetY=14*k0;c.shadowBlur=33*k0;rect(x,y,w,h,r,col);c.restore()
  }
  function txt(v,x,y,z,w,col=ink,bold=800){label(v,x,y,z,w,col,bold)}
  // Standalone editorial illustration. Logical box x=-414…414, y=0…1010.
  function presenter(x,scale,outline=false){
    group(x,H,scale,0,1,()=>{
      c.translate(0,-1010);
      const hair='#212438',deep='#171f35',skin='#f1ae85',blush='#cf715c',light='#ffe2b6';
      const body='M-414 1046 L-397 786 Q-389 610 -313 564 L-143 486 L-99 438 L95 438 L138 486 L313 564 Q384 605 393 788 L414 1046 Z';
      const head='M-151 204 Q-177 182 -164 127 Q-154 77 -116 69 Q-118 39 -63 18 C17 -11 105 32 136 5 L129 45 Q196 81 158 211 Q179 200 180 241 Q176 289 150 290 C143 350 109 390 76 402 L76 497 L-76 497 L-76 402 C-127 375 -144 323 -150 290 Q-177 284 -182 243 Q-180 204 -151 204Z';
      if(outline){
        c.save();c.shadowColor='#5334204f';c.shadowOffsetY=6;c.shadowBlur=19;
        path(head,'#fffdf9','#fffdf9',23);path(body,'#fffdf9','#fffdf9',23);c.restore()
      }
      // Navy work jacket, seams, ivory shirt and folded collar.
      path(body,grad(-390,540,380,990,'#526c83','#31485e','#29405a','#182839'));
      path('M-313 565 Q-234 637 -225 783 L-207 1040 L-417 1040 L-389 724 Q-379 608 -313 565Z',grad(-421,657,-252,850,'#648097','#334b61','#243b52'));
      path('M317 568 C257 605 236 743 236 824 L210 1040 L413 1040 L394 754 Q385 618 317 568Z',grad(404,600,248,763,'#495f77','#25384f'));
      path('M-313 582 C-231 661 -250 826 -233 947 M323 578 Q260 658 245 828',null,'#1c30486b',5);
      path('M-135 507 L-87 456 L87 456 L135 507 L48 1050 L-88 1050Z',grad(-43,530,112,943,'#fff9df','#f3eacf','#dacfb5'));
      path('M-83 343 L83 343 L90 500 Q0 570 -87 497Z',grad(0,360,0,522,'#9c5148','#dd876a','#f3ac81'));
      path('M-91 489 Q-10 561 91 489 L80 529 Q-2 584 -81 529Z','#f7e9c9');
      path('M-95 443 L-145 486 L-205 653 L-132 614 L-58 1050 L-27 1050 L-74 552Z','#263d55');
      path('M-95 443 L-145 486 L-202 635 L-122 601 L-74 682 L-78 552Z',grad(-174,469,-67,675,'#89a0af','#56728c','#344f68'));
      path('M96 443 L144 486 L202 650 L136 609 L74 1050 L29 1050 L79 542Z','#20344b');
      path('M95 443 L144 486 L197 634 L124 602 L75 680 L78 552Z',grad(80,471,166,671,'#8097aa','#536f88','#2c455e'));
      path('M-90 455 L-81 541 L-80 655 L-122 594 L-191 623 M92 455 L82 544 L81 650 L124 594 L185 623',null,'#d6e6e964',2.5);
      path('M-126 621 L-66 1050 M129 620 L58 1050',null,'#cdd7d747',2.6);
      path('M-304 762 L-144 751 L-136 924 Q-215 963 -289 928Z','#2c465e','#95abbd46',3);
      path('M-301 764 L-143 754 L-143 802 L-216 826 L-296 807Z','#48647e','#94a9ba70',3);
      orb(-218,799,9,9,'#172740');orb(-219,797,6,6,'#d2b784');
      // Ear details and soft jaw planes.
      for(const side of [-1,1]){
        orb(152*side,245,30,47,skin,side*.23);orb(153*side,246,15,29,blush,side*.23);
        orb(151*side,254,12,20,'#e69676',side*.23)
      }
      path('M-153 168 Q-137 51 -27 61 Q125 38 154 167 L138 291 C126 364 52 415 7 421 C-52 425 -128 364 -141 291Z',grad(-117,131,152,328,'#f9c299','#ffd3ac','#f3b98e','#eb9775'));
      path('M-148 157 Q-31 58 130 153 L149 224 L150 172 Q132 48 12 78 Q-90 72 -148 157Z','#c87e5a65');
      path('M-141 289 Q-64 400 28 395 Q83 390 123 334 Q73 414 7 421 Q-42 426 -98 373 Q-132 342 -141 289Z','#c4775e50');
      // Shaped forelock, sideburns and highlights.
      path('M-137 245 C-169 218 -183 120 -154 92 Q-142 62 -112 65 Q-122 34 -68 16 C-5 -10 83 37 137 5 L132 44 Q202 71 151 218 L138 240 L128 171 Q124 134 90 108 C70 136 -34 151 -77 126 Q-94 144 -123 148Z',grad(-117,24,62,231,'#344056','#232939','#161d2c'));
      path('M-118 97 Q-104 66 -56 57 Q-8 52 55 62 Q-35 47 -50 37 Q-82 27 -115 58 L-109 66 Q-138 68 -144 101Z','#59698171');
      path('M-76 104 C-17 125 97 94 122 55 Q108 104 31 117 Q-37 124 -76 104Z','#3d4c624f');
      path('M-90 61 C-57 30 -13 54 45 49 M-64 79 C-23 85 69 82 101 57',null,'#7280934f',4);
      // Brows, eyes, nose and smile, timed blink.
      const close=1-.92*Math.exp(-(((t-.46)/.022)**2));
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        path('M26 192 Q64 168 107 185 L111 194 Q69 186 34 202Z',hair);
        orb(71,233,29,15*close,'#fff9ed');
        orb(68,233,12,14*close,'#4e3026');orb(67,232,8,10*close,deep);orb(63,229,3.1,3.1*close,'#fdf7da');
        path('M42 234 Q67 '+(232-30*close)+' 99 234',null,deep,4.5);
        orb(91,277,29,12,'#ec826742',-.08);c.restore()
      }
      path('M3 230 Q5 256 -10 274 Q-15 285 9 285',null,'#cd745a',5);
      path('M-13 289 Q2 295 13 289',null,'#fff1ca',4);
      path('M-47 316 Q-4 329 43 314 Q9 362 -34 331Z','#973f3e');
      path('M-40 319 Q-4 330 36 317 Q9 333 -25 326Z','#fffcef');
      path('M-13 341 Q0 347 16 340',null,'#fa9478',4);
      // Tilted microphone, protective grille and fingers in front of its handle.
      c.save();c.translate(24,512);c.rotate(-.21);
      rect(-36,5,72,338,27,grad(-38,0,41,0,'#0c1827','#475363','#202b38','#0f1420'));
      orb(0,-10,58,64,grad(-52,-65,51,33,'#758495','#536170','#273644'));
      c.save();c.beginPath();c.ellipse(0,-10,54,59,0,0,tau);c.clip();
      for(let i=-18;i<=18;i++){
        path('M-62 '+(i*9-62)+' L62 '+(i*9+62),null,'#15252d8c',2.9);
        path('M-62 '+(i*9+62)+' L62 '+(i*9-62),null,'#ccd6d738',2.2)
      }
      c.restore();
      rect(-59,0,118,10,5,deep);rect(-42,36,84,16,6,'#1c2735');rect(-35,62,70,6,1,'#d9b16b');
      rect(-11,90,22,44,10,deep);orb(0,99,5,5,'#7dd4bc');
      path('M-22 130 Q88 88 102 175 L112 255 L162 309 L86 375 L28 311 Q-8 305 -32 262Z',grad(-31,164,126,298,'#f5b689','#e7946f','#c4735c'));
      path('M83 165 Q105 121 63 105 L21 76 Q-1 66 -10 86 Q-10 104 15 118 L48 139Z',skin,'#c27c62',2.8);
      for(let i=0;i<4;i++){
        c.save();c.translate(i===0?0:i*5,135+i*38);c.rotate((i-1.5)*.06);
        const len=122-i*6;
        rect(-51,-9,len,43,20,'#b76e58');
        rect(-51,-12,len,42,20,grad(-35,-13,-35,24,'#ffcc9f','#f4b283','#e99872'));
        rect(-43,-4,24,17,8,'#f8d3b1');c.restore()
      }
      c.restore();
      path('M139 807 L279 704 Q332 705 393 824 L415 1033 L300 1044 Q201 951 139 807Z',grad(199,749,380,1010,'#688098','#32506a','#20374e'));
      path('M132 820 L282 698 L321 756 L170 878Z','#4b6b82','#6d899f',4);
      path('M147 825 L285 714 M168 858 L303 749',null,'#c6d8db8c',3);
      orb(259,769,10,10,'#1d2d45');orb(258,767,6,6,'#d9be87')
    })
  }
  function caption(msg,progress){
    if(!msg)return;
    const k=Math.min(1,H/930),w=Math.min(929,Math.max(240,Array.from(msg).length*54+97));
    group(W*.5,H-Math.min(H*.133,162)+29*(1-progress),k,0,progress,()=>{
      rect(-w/2,-49,w,98,19,'#121e32ee');txt(msg,0,-2,49,w-62,'#fffdf4')
    })
  }
  paperBase();
  const mainK=Math.min(1,H/1420),a=e(.01,.36),b=s(.1,.46);
  const cy=wide?H*.18:H*.167;
  group(wide?W*.295:W*.47,cy+36*(1-a),wide?Math.min(.655,H/940):Math.min(1,H/1150),0,a,()=>{
    c.save();c.transform(1,0,-.11,1,0,0);label(result,-215,-10,176,314,hot,800,'center','Georgia,serif');c.restore();
    txt(title,131,-5,133,476,ink,850);
    if(b>0){const p=new Path2D();p.moveTo(-344,95);p.quadraticCurveTo(-344+114*b,95-21*b,-344+247*b,95-21*b+16*b*b);c.lineWidth=9;c.strokeStyle=hot;c.lineCap='round';c.stroke(p)}
  });
  const cardK=wide?Math.min(.615,H/1120):Math.min(1,H/1240);
  const cx=wide?W*.30:W*.434,mid=wide?H*.602:H*.481;
  group(cx,mid,cardK,0,1,()=>{
    const order=[[-215,120,-.166],[167,-156,.126],[-52,-3,.027]];
    order.forEach(([x,y,r],i)=>{
      const a=.135+i*.093,q=spring(a,a+.30);
      group(x+(1-q)*97,y+132*(1-q),Math.max(.08,q),r+(1-q)*.10,s(a,a+.13),()=>{
        shade(-194,-207,388,414,28,'#fffdf4');rect(-186,-199,372,398,21,i===2?'#1c305a':'#f1eee5');
        txt(items[[0,2,1][i]],0,-144,42,340,i===2?'#fffefa':ink);
        if(i===0){
          for(let j=0;j<7;j++){const y=(66+j*24)*e(.21,.73);rect(-143+j*44,140-y,27,y,3,'#ddaa3b')}
          rect(-156,142,314,6,3,ink)
        }else if(i===1){
          rect(-151,-88,302,245,17,ink);rect(-134,-72,268,210,8,'#fffbe8');
          const q=e(.32,.69);
          for(let j=-1;j<2;j++){const yy=31+j*57+12*(1-q);rect(-71,yy,142,16,8,j?'#9f9b94':hot)}
        }else{
          for(let j=3;j>=0;j--){
            const ay=-69+j*69,drop=(1-e(.30+j*.032,.65+j*.032))*71;
            group(-44,ay+drop,1,0,1,()=>{
              path('M-103 0 L-21 -35 L85 0 L10 35Z',['#fefcf4','#6684b9','#d7a543','#8ca5c0'][j]);
              path('M-103 0 L10 35 L85 0 L85 9 L10 44 L-103 9Z','#0e203d')
            });
            rect(70,ay-5,72,10,5,'#fffdef')
          }
        }
      })
    })
  });
  const p=e(.35,.76);
  group(98*(1-p),H*.35*(1-p),1,0,s(.34,.53),()=>{
    presenter(wide?W*.778:W*.695,wide?Math.min(.63,H/1180):Math.min(.811,mainK*.858),true)
  })
},
T10: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('day',875);ctx.translate(-336,70);
 const lines=words.slice(0,4),p=e(0,.32);
 scope(0,18*(1-p),1,0,p,()=>{line(head,-415,-299,48,785,ink,'left');stroke(-415,-240,415,-240,2,'#16203a33')});
 lines.forEach((w,i)=>{
   const y=-152+i*93;const p=s(.05+i*.06,.25+i*.06),a=i===0?.22:.37;
   scope(0,y+16*(1-p),1,0,p,()=>{
     if(i===0||i===2){const width=824*e(a,a+.24);rect(-422,-13,width,51,6,'#ffda66b0')}
     line(w,-410,0,54,820,ink,'left',i===1?500:750)
   })
 });
 const q=bounce(u(.53,.86));
 scope(769,-70+(1-q)*75,.95+.05*q,0,s(.53,.68),()=>{
  shadow(-309,-114,618,228,19,'#fffefa');rect(-274,-31,12,62,5,hot);line(result,-229,0,49,475,ink,'left')
 })
},
T15: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
  const {title:head='',subtitle:sub='',ink,paper,accent:hot,text='',result='',items:words=[]}=o;
  const PI=Math.PI,c=ctx;
  const u=(a,b)=>clamp((t-a)/(b-a)),e=(a,b)=>ease(u(a,b)),s=(a,b)=>smooth(u(a,b));
  const bounce=p=>1+(p-1)**2*(2.62*(p-1)+1.62);
  function scope(x,y,k,r,a,fn){
    if(a<=0||k===0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.globalAlpha*=clamp(a);fn();c.restore()
  }
  function cut(x,y,w,h,fn,r=0){
    if(w<=0||h<=0)return;
    c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.clip();fn();c.restore()
  }
  function stroke(x,y,x2,y2,w,color){
    c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(0,r),0,PI*2);c.fill()}
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
  }
  function shadow(x,y,w,h,r,color,b=28){
    c.save();c.shadowColor='#38261834';c.shadowOffsetY=15;c.shadowBlur=b;rect(x,y,w,h,r,color);c.restore()
  }
  function line(str,x,y,z,max,col=ink,anchor='center',weight=850){
    label(str,x,y,z,max,col,weight,anchor);
  }
  function letters(str,max,z,fn){
    const a=Array.from(str),n=a.length,size=Math.min(max/Math.max(1,n),z);
    a.forEach((v,i)=>fn(v,(i-(n-1)/2)*size,size,i,n))
  }
  function field(type='day',span=750){
    const k=Math.min(1,H/span);c.translate(W*.5,H*.5);c.scale(k,k);
    c.textAlign='center';c.textBaseline='middle'
  }
 field('night',940);
 const p=e(.01,.37);
 scope(-742-84*(1-p),-69,1,0,p,()=>line(head,0,0,89,755,ink,'left'));
 scope(-741,54,1,0,e(.15,.47),()=>line(sub,0,0,42,709,hot,'left',600));
 words.slice(0,3).forEach((v,i)=>{
   const a=.26+i*.126,q=bounce(u(a,a+.25)),w=Math.min(695,Math.max(296,Array.from(v).length*67+96));
   scope(62,-147+151*i,.9+.1*q,0,s(a,a+.1),()=>{
     cut(-3,-59,(w+12)*clamp(q),120,()=>{
       rect(0,-49,w,98,13,hot);line(v,w/2,0,61,w-63,paper)
     })
   })
 })
},
T4: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const paper='type'==='paper',type='type'==='type'||'type'==='combo',mark='type'==='line'||'type'==='combo';
 paperBase();
 const k=Math.min(1,H/(paper?1215:1000));
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(k,k);
 if(paper)ctx.rotate(-.041+.024*smooth(t));
 const h=paper?943:756,y=-h/2;
 ctx.save();ctx.shadowColor='#68462640';ctx.shadowOffsetY=31*k;ctx.shadowBlur=53*k;rect(-670,y+5,1340,h,15,'#d5c8ae');ctx.restore();
 rect(-670,y,1340,h,15,'#fffcf3');
 let seed=4122;const rand=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296);
 for(let i=0;i<4100;i++)rect(-661+rand()*1322,y+8+rand()*(h-16),1+rand()*3,1,0,'#8c624615');
 ctx.save();ctx.translate(0,y);ctx.rotate(-.091);rect(-144,-37,286,77,1,'#d9ae5b86');
 for(let i=0;i<95;i++)rect(-143+i*3,-37,1,77,0,'#f4dc990f');ctx.restore();
 if(paper){
  label(o.title,-370,y+148,87,754,o.ink,800,'left',o.font||'"SimSun","Songti SC",serif');
  rect(-365,y+233,735,3,0,'#b7aa96');
  // Original layered hills on a print, no external photos.
  ctx.save();ctx.beginPath();ctx.rect(-366,y+277,732,456);ctx.clip();
  const sky=ctx.createLinearGradient(0,y+285,0,y+640);sky.addColorStop(0,'#b5d4ce');sky.addColorStop(1,'#ffe6b7');
  ctx.fillStyle=sky;ctx.fillRect(-367,y+277,736,460);
  ctx.fillStyle='#c95e3e';ctx.beginPath();ctx.arc(144,y+407,71,0,7);ctx.fill();
  ['#95b6ad','#668c86','#355d5f','#163f49'].forEach((col,i)=>{
   ctx.beginPath();ctx.moveTo(-367,y+750);
   for(let x=-370;x<=370;x+=3)ctx.lineTo(x,y+470+i*74+55*Math.sin(i*2+x/172)+17*Math.sin(x/70+i)+rand()*5);
   ctx.lineTo(368,y+750);ctx.closePath();ctx.fillStyle=col;ctx.fill()
  });
  ctx.fillStyle='#ffefd459';for(let i=0;i<2400;i++)ctx.fillRect(-366+rand()*732,y+280+rand()*455,rand()*3,1.3);
  ctx.restore();label(o.subtitle,-365,y+827,47,733,o.ink,600,'left');
 }else{
  rect(-561,y+107,15,48,6,o.accent);
  label(o.title,-513,y+130,50,1050,o.ink,650,'left');
  rect(-561,y+207,1122,2,0,'#d7cbb6');
  const chars=Array.from(o.text||'');
  const key=Array.from(o.highlight||''),j=o.highlight?o.text.indexOf(o.highlight):-1;
  const a=j<0?-1:Array.from(o.text.slice(0,j)).length;
  let lines=[],size=94;
  for(;size>=22;size-=2){
   ctx.font='750 '+size+'px '+font;
   lines=[[]];let width=0;
   chars.forEach((ch,i)=>{
    const d=ctx.measureText(ch).width;
    if(ch==='\n'||width+d>1120){lines.push([]);width=0}
    if(ch!=='\n'){lines.at(-1).push({ch,i,x:width,d});width+=d}
   });
   if(lines.length*size*1.53<415)break
  }
  const typed=type?Math.floor(clamp((t-.04)/(mark?.53:.7))*chars.length):chars.length;
  const pen=mark?ease((t-(type?.59:.16))/(type?.24:.46)):0;
  ctx.fillStyle=o.ink;ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.font='750 '+size+'px '+font;
  let cursor=[-561,99-(lines.length-1)*size*.765];
  lines.forEach((line,l)=>{
    const yLine=99+(l-(lines.length-1)/2)*size*1.53;
    for(const {ch,i,x,d} of line){
     if(i>=typed)break;
     ctx.fillText(ch,-561+x,yLine);cursor=[-561+x+d,yLine];
     if(mark&&a>=0&&i>=a&&i<a+key.length&&pen>0){
      const f=clamp(pen*key.length-(i-a));if(!f)continue;
      const py=q=>yLine+size*(.616-.046*Math.sin(Math.PI*(i-a+q)/key.length));
      ctx.lineCap='round';ctx.lineWidth=Math.max(4,size*.106);ctx.strokeStyle=o.accent;ctx.beginPath();
      ctx.moveTo(-561+x,py(0));ctx.lineTo(-561+x+d*f,py(f));ctx.stroke()
     }
    }
  });
  if(type&&(typed<chars.length||t<.86&&Math.sin(t*32)>0))rect(cursor[0]+6,cursor[1]-size*.47,5,size,1,o.accent);
 }
 ctx.restore();
 if(paper||'type'==='combo')windowLight(t,paper?1:.89*smooth((t-.67)/.26));
},
X038: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title,subtitle,text,result,items=[],ink,accent:gold,paper}=o;
 const pi=Math.PI,e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a)),bounce=(a,b)=>{const p=clamp((t-a)/(b-a))-1;return 1+2.6*p**3+1.6*p*p};
 function layer(x,y,k,r,a,fn){
   if(k<=0||a<=0)return;
   c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
 }
 function mask(x,y,w,h,r,fn){
   if(w<=0||h<=0)return;
   c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w*.5,h*.5,r));c.clip();fn();c.restore()
 }
 function art(h,plain=false){
   if(!plain)paperBase();
   const k=Math.min(1,H/h);c.translate(W/2,H/2);c.scale(k,k);c.lineJoin='round';c.lineCap='round';
   return k
 }
 function card(x,y,w,h,r,col='#fffcf7',shadow=28){
   c.save();c.shadowColor='#382c2433';c.shadowOffsetY=12;c.shadowBlur=shadow;
   rect(x,y,w,h,r,col);c.restore()
 }
 function path(d,fill,stroke,w=4){
   const p=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 }
 function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
 function word(v,x,y,z,w,color=ink,align='center',weight=780){label(v,x,y,z,w,color,weight,align)}
 paperBase();
 const b=smooth((t-.27)/.33),edge=1920-960*b;
 ctx.translate(-420,420);rect(edge,0,1920-edge,1080,0,ink);
 for(let i=0;i<2;i++){
  const p=e(.04+i*.375,.37+i*.375),x=i?1440:(960-480*b);
  layer(x,540,1,0,p,()=>{
    const color=i?paper:ink;
    label(String(i+1),-338+69*(p-1),0,232,164,gold,700,'center','Georgia,serif');
    mask(-210,-126,p*651,248,0,()=>{word(items[i],-199,-36,84,606,color,'left');word(items[i+2],-195,70,44,591,color,'left',530)})
  })
 }
},
X043: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(3,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1160);const v=values(items,12),n=v.length||1,top=Math.max(...v,1),w=738/n;
 txt(title,-489,-151,59,692);roller(o.时间,-489,39,o.单位,121,p(.08,.8));
 ctx.translate(390,-146);ctx.scale(1.13,1.13);const x0=-331,base=297;
 for(let j=0;j<5;j++){
  const y=base-101*j;line(x0,y,420,y,'#78654434',2.1);txt(Math.round(top*j/4*10)/10,-404,y,28,91,ashColor(),450)
 }
 function ashColor(){return '#766f64'}
 const back=s(.04,.78);
 for(let i=0;i<n;i++){
  const x=x0+w*(i+.5),r=i===0?1:1-smooth(back*n-(n-1-i)),h=404*v[i]/top*r;
  if(h>.1){rect(x-.235*w,base-h,.47*w,h,3,grad(x-.24*w,0,x+.24*w,0,'#bf8d24',gold,'#d8a234'));line(x-.18*w,base-h,x+.18*w,base-h,'#ffdf8f',3)}
  txt(i+1,x,343,23,w*.85,grey,500)
 }
 const head=x0+w*(n-.5-(n-1)*back);
 fade(1-s(.76,.85),()=>{c.setLineDash([5,10]);line(head,-130,head,base,'#9d7a4291',3);c.setLineDash([]);dot(head,base,9,ink)});
 line(x0,base,420,base,grey,4);
 const r=pop(.57,.79),x=x0+w*.5,y=base-404*(v[0]||0)/top;
 local(x+87,Math.max(-116,y-87),()=>{card(-104,-41,208,82,15);txt((v[0]||0)+o.读数单位,0,0,39,176)},r);
 local(0,448,()=>chip(o.底签,0,0,622,86,black,white,38),pop(.62,.83))
},
X049: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(3,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1180);const v=values(items,8),n=v.length||1,top=Math.max(1,Math.ceil(Math.max(...v,num(o.里程碑)))),w=718/n;
 const x0=-320,base=406,ceil=571;
 const center=v.map((val,i)=>i===n-1?x0+718-w*.24:x0+w*(i+.5)+Math.max(0,i-2)*.024*w);
 const natural=v.map((f,i)=>f*e(.06+.47*i/n,.34+.47*i/n));
 txt(title,-490,-185,60,716);roller(Math.max(0,...natural).toFixed(1),-490,22,o.单位,122,.89);
 txt(o.顶部说明,-490,183,32,648,grey,550);
 ctx.translate(415,-150);ctx.scale(1.13,1.13);for(let j=0;j<=4;j++){const y=base-j*ceil/4;line(x0,y,422,y,'#a2978142',2);txt((top*j/4).toFixed(1),-400,y,28,91,grey,500)}
 natural.forEach((f,i)=>{
  const x=center[i],h=ceil*f/top;
  if(h>0){
   const l=x-.22*w,wd=.44*w;rect(l,base-h,wd,h,3,grad(l,0,l+wd,0,'#b17d1c','#f0c152','#d5971e'));
   line(l+4,base-h,l+wd-3,base-h,'#fff0a4',3)
  }
  txt(String(i+1).padStart(2,'0'),x,451,29,w*.85,grey,500)
 });
 line(x0,base,420,base,grey,4);
 const f=s(.22,.66),k=s(.34,.71),r=clamp(num(o.里程碑)/top),y=base-ceil*r;
 const x=clamp((center[v.findIndex(z=>z>=num(o.里程碑))]??center.at(-1)??0)/900+.5)*900-450;
 c.setLineDash([8,7]);line(x0,y,418,y,black,3.5,f);c.setLineDash([]);
 local(-259+132*k,y-48,()=>{chip(o.标注+' · '+o.里程碑+o.单位,0,0,397,74,black,white,32)},k);
 local(x,y,()=>{dot(0,0,14,black);dot(0,0,6,white)},pop(.58,.8));
},
X052: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal='#268873',colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1330);
 const p=e(0,.33),s=u(.683,.11);
 scope(0,628*(1-p)+15*Math.sin(s*π),-.012,1,()=>{
  panel(0,0,1300,759,4,V);
   ctx.save();ctx.translate(-289,109);
  for(let j=0;j<48;j++)path([j*27-358,268,j*27-345,283,j*27-331,268],V);
  txt(o.title,0,-426,57,553);
  for(let j=0;j<22;j++)line(j*25-272,-340,j*25-259,-340,gr);
  let total=0;
  for(let j=0;j<5;j++){
   const v=Number(o.金额?.[j])||0,q=e(.062+j*.082,.169);
   total+=v;
   scope(0,-258+85*j,0,1,()=>{
    txt(it(j),-255,0,39,256,I,'left',500);txt(v.toFixed(2),255,0,38,219,I,'right',600)
   },q)
  }
  ctx.restore();ctx.save();ctx.translate(323,-355);line(-315,63,-315,653,'#d5d0c5',3);
  txt('合计',-253,223,43,169,I,'left');
  txt('¥ '+total.toFixed(2),251,223,49,339,I,'right');
  scope(0,451,-.149,1+.83*(1-s),()=>{
   ctr(0,0,515,175,9,o.accent);ctr(0,0,493,153,7,F);ctr(0,0,483,143,4,o.accent);txt(o.result,0,0,80,446,V)
  },s*.965);ctx.restore()
 })
},
X062: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold=o.accent,blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(3,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?tint(o.accent,.30):white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1160);const v=values(items,9),n=v.length||1,top=Math.max(1,...v),w=746/n;
 const x0=-354,base=290,ceil=374;
 const dest=Math.max(0,Math.min(n-1,Math.floor(num(o.目标月,5))-1)),cursor=dest*s(.2,.8),current=Math.round(cursor);
 txt(title,-489,-151,59,696);roller(current+1,-489,45,o.月份单位,122,1);
 ctx.translate(409,-206);ctx.scale(1.13,1.13);for(let j=0;j<5;j++){const y=base-j*ceil/4;line(x0,y,421,y,'#a2978142',2);txt(Math.round(top*j/4*10)/10,-423,y,28,91,grey,500)}
 const xAt=i=>x0+(i+.5)*w;
 for(let i=0;i<n;i++){
   const x=xAt(i),h=ceil*(v[i]||0)/top,a=i?clamp(1+(cursor-i)*1.3):1;
   if(!i||i<=dest)local(x-(i?0:491*(1-e(.01,.24))),base,()=>{
    rect(-.195*w,-h*a,.39*w,h*a,3,grad(-.2*w,0,.2*w,0,'#c68e25',gold,'#ce9324'));
    if(i===current&&a>.4)line(-w*.14,-h*a,w*.14,-h*a,'#feeb96',4)
   },1,i?0:(1-s(.015,.25))*.16);
   txt((i+1)+o.月份单位,x,326,27,Math.min(102,w),i===current?ink:grey,i===current?790:500)
 }
 line(x0,base,413,base,grey,4);
 const x=xAt(cursor),start=xAt(0);
 rect(start-18,377,Math.max(36,xAt(n-1)-start+36),20,10,'#b6af9e');
 rect(start-18,377,Math.max(24,x-start+19),20,10,ink);
 dot(x,387,28,ink);dot(x,387,18,gold);
 const box=Math.max(-283,Math.min(283,x));
 local(box,474,()=>chip(o.标注+'  '+(v[current]||0)+o.数据单位,0,0,354,81,black,white,36),e(.11,.29));
},
X072: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{title,subtitle,text,result,items=[],ink,accent:gold,paper}=o;
 const pi=Math.PI,e=(a,b)=>ease((t-a)/(b-a)),s=(a,b)=>smooth((t-a)/(b-a)),bounce=(a,b)=>{const p=clamp((t-a)/(b-a))-1;return 1+2.6*p**3+1.6*p*p};
 function layer(x,y,k,r,a,fn){
   if(k<=0||a<=0)return;
   c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=clamp(a);fn();c.restore()
 }
 function mask(x,y,w,h,r,fn){
   if(w<=0||h<=0)return;
   c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(w*.5,h*.5,r));c.clip();fn();c.restore()
 }
 function art(h,plain=false){
   if(!plain)paperBase();
   const k=Math.min(1,H/h);c.translate(W/2,H/2);c.scale(k,k);c.lineJoin='round';c.lineCap='round';
   return k
 }
 function card(x,y,w,h,r,col='#fffcf7',shadow=28){
   c.save();c.shadowColor='#382c2433';c.shadowOffsetY=12;c.shadowBlur=shadow;
   rect(x,y,w,h,r,col);c.restore()
 }
 function path(d,fill,stroke,w=4){
   const p=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 }
 function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
 function word(v,x,y,z,w,color=ink,align='center',weight=780){label(v,x,y,z,w,color,weight,align)}
 art(799);
 const nodes=[[-532,0],[0,0],[532,0]];
 function link(x1,y1,x2,y2,p){
   const x=x1+(x2-x1)*p,y=y1+(y2-y1)*p;
   path('M'+x1+' '+y1+' L'+x+' '+y,null,'#707d8b',5);
   if(p>0&&p<1){circle(x,y,13,gold);circle(x,y,5,ink)}
 }
 link(-343,0,-185,0,s(.15,.43));
 link(184,0,343,0,s(.48,.71));
 nodes.forEach(([x,y],i)=>{
  const a=[.02,.32,.66][i];
  layer(x,y,bounce(a,a+.245),0,s(a,a+.12),()=>{
   card(-193,-79,386,158,23,i?'#fffefb':ink);
   word(items[i],45,0,49,254,i?ink:paper);
   layer(-121,0,1,0,1,()=>{
     if(i===0)path('M-30 -22 H-6 L0 -12 H31 V24 H-30Z',null,gold,5);
     if(i===1)path('M-26 -7 L0 -23 L27 -7 L0 9Z M-26 8 L0 24 L27 8',null,gold,5);
     if(i===2)path('M-19 -26 H8 L24 -10 V26 H-19 Z M8 -26 V-10 H24 M-8 5 L0 14 L12 2',null,ink,4.5)
   })
  })
 })
},
X092: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
 const c=ctx,{ink,accent:red,paper,title,subtitle,text,result,items=[]}=o,black='#191b31',gold='#ebba46',blue='#182852',mint='#277d73',grey='#71747d',white='#fffeFA',tau=2*Math.PI;
 const p=(a=0,b=1)=>clamp((t-a)/(b-a)),s=(a,b)=>smooth(p(a,b)),e=(a,b)=>ease(p(a,b)),pop=(a,b)=>{const z=p(a,b)-1;return 1+2.3*z*z*z+1.3*z*z};
 const local=(x,y,fn,k=1,angle=0,alpha=1)=>{if(k<=.001||alpha<=.001)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=clamp(alpha);fn();c.restore()};
 const fade=(v,fn)=>local(0,0,fn,1,0,v);
 const txt=(v,x,y,size=48,w=810,col=ink,weight=700,align='center',face=font)=>label(v==null?'':String(v),x,y,size,w,col,weight,align,face);
 const left=(v,x,y,size,w,col,weight)=>txt(v,x,y,size,w,col,weight,'left');
 const line=(x,y,X,Y,col=ink,width=3,a=1)=>{if(a<=0)return;c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+(X-x)*a,y+(Y-y)*a);c.stroke()};
 const dot=(x,y,r,col=ink)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(x,y,w,h,r,col=ink,n=3)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
 const grad=(x1,y1,x2,y2,...colors)=>{const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const card=(x,y,w,h,r=27,col=white)=>{c.save();c.shadowOffsetY=15;c.shadowBlur=32;c.shadowColor='#25242426';rect(x,y,w,h,r,col);c.restore();stroke(x,y,w,h,r,'#4a322212',1.6)};
 const chip=(v,x,y,w,h,bg=ink,col=white,size=35)=>{rect(x-w/2,y-h/2,w,h,Math.min(h*.35,15),bg);txt(v,x,y,size,w-22,col,700)};
 const path=(points,a=1,col=red,width=6)=>{if(a<=0)return;const len=(points.length-1)*clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<=Math.floor(len);i++)c.lineTo(...points[i]);const j=Math.floor(len),f=len-j;if(f>0){const [x,y]=points[j],[X,Y]=points[j+1];c.lineTo(x+(X-x)*f,y+(Y-y)*f)}c.stroke()};
 const ring=(x,y,rx,ry,a,col=red,width=7)=>path(Array.from({length:101},(_,i)=>{const q=(i*.0107-.18)*tau;return [x+rx*Math.cos(q)+Math.sin(q*2)*2,y+ry*Math.sin(q)-Math.cos(q)*9-3*Math.sin(q*3)+i*.04]}),a,col,width);
 const tick=(x,y,k,a,col=white)=>path([[x-k,y],[x-k*.25,y+k*.7],[x+k,y-k*.8]],a,col,k*.31);
 const num=(v,defaultValue=0)=>Number.isFinite(+v)?+v:defaultValue;
 const values=(arr,n=8)=>arr.slice(0,n).map(v=>Math.max(0,num(v)));
 const count=(v,digits=0)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const scene=(h=980,night=false)=>{
  c.translate(W/2,H/2);const k=Math.min(.99,H/h);c.scale(k,k);c.lineJoin='round';c.lineCap='round'
 };
 const roller=(v,x,y,unit='',w=116,phase=0)=>{
  const str=(''+v).padStart(3,' ')+unit;
  const sc=Math.min(1,898/(str.length*w));
  local(x,y,()=>{
   const start=-str.length*w/2;
   rect(start-12,-w*.795,str.length*w+24,w*1.59,15,'#23223a');
   Array.from(str).forEach((ch,i)=>{
    const l=start+i*w+3,u=i>=str.length-unit.length,bg=grad(0,-w*.72,0,w*.72,'#464561','#332f4b','#292943');
    rect(l,-w*.72,w-6,w*1.44,7,bg);
    const f=clamp((phase-Math.min(.05*i,.29))/.56),z=f<1?(1-f)**1.4*9:0,flip=z%1;
    c.save();c.beginPath();c.rect(l,-w*.71,w-6,w*1.42);c.clip();
    const glyph=(val,y)=>txt(val,l+(w-6)/2,y,w*(u?.74:.87),w-10,u?gold:white,650);
    if(/\d/.test(ch)){
      glyph((+ch+Math.floor(z))%10,-flip*w*1.47);
      if(flip>0)glyph((+ch+Math.floor(z)+1)%10,(1-flip)*w*1.47)
    }else if(ch.trim())glyph(ch,0);
    c.restore();
    line(l,1,l+w-6,1,'#08091486',2.6);line(l,4,l+w-6,4,'#ffffff26',1);
    if(flip>.12)rect(l,-w*.72,w-6,w*.72,5,'#090a211d')
   })
  },sc)
 };
 scene(1450);const v=values(items,16),n=Math.max(1,v.length),cols=n>7?2:1,per=Math.ceil(n/cols),gap=558/per;
 const limit=num(o.时长上限,30),rows=v.filter(i=>i>limit).length;
 card(-832,-408,1664,816,25);
 left(title,-739,-327,55,941);line(-747,-267,747,-267,ink,3);
 v.forEach((value,i)=>{
   ctx.save();ctx.translate(cols===1?0:(i<per?-395:395),0);ctx.scale(.94,1);const y=-247+gap*(i%per+.5),q=e(.016*i,.38+.016*i),f=s(.58+i*.014,.72+i*.014),hi=value>limit;
   if(i%2===0)rect(-402,y-gap*.48,804,gap*.96,6,'#ecece5');
   if(hi)fade(f,()=>rect(-402,y-gap*.48,804,gap*.96,5,'#ffdfd8'));
   const code=String(i+1).padStart(2,'0');
   left(o.编号+' '+code,-359,y,Math.min(36,gap*.6),257,ink,650);
   if(hi)local(80,y,()=>{dot(-55,-1,6,red);txt(o.提醒,21,0,31,127,red,800)},f,0,f);
   local(304+(1-q)*(i%2?-713:149),y+(1-q)*(Math.sin(i*5.93)*525),()=>{
     txt(value,0,0,Math.min(37,gap*.66),140,hi&&f>.6?red:ink,780,'center','Consolas, monospace')
   },.78+.22*q,(1-q)*(i%2?.44:-.58),q);ctx.restore()
 });
 line(-743,330,743,330,ink,2);
 left(o.数值标题,-730,369,29,803,grey,500);
 local(568,-333,()=>chip(o.提醒+'  '+rows+' 条',0,0,267,78,rows?red:mint,white,36),pop(.71,.94))
},
X107: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal=o.accent,colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1290);
 const p=e(.09,.292);
 ctx.translate(-396,-257);panel(0,257,951,583,20,V);
 ctr(-389,257,174,584,13,'#243249');for(let i=0;i<4;i++)ctr(-389,97+67*i,98,15,5,i===1?G:'#ffffff55');
 txt(o.title,-243,64,43,560,I,'left');
 ctr(82,150,714,74,9,'#e9ecf1');['项目','分工','状态'].forEach((w,j)=>txt(w,-153+233*j,150,34,190,gr));
 scope(900,257-146*(1-p),0,1,()=>{
  panel(0,0,694,374,22,V);ctr(0,-184,596,8,4,teal)
 },p);
 for(let i=0;i<3;i++){
  const y=244+96*i,b=u(.169+i*.168,.15),q=e(.281+i*.168,.202),c=i===2?'#b57416':teal;
  scope(0,y,0,1,()=>{
   ctr(83,0,715,89,9,'#ffefb9');ctr(-268,0,7,78,4,G)
  },b*(1-.77*q));
  [it(i),o.负责人?.[i],o.状态?.[i]].forEach((w,j)=>txt(w,-153+233*j,y,34,191,j===2?c:I));
  line(-274,y+48,440,y+48,'#d4d9db',2);
  const tgt=151+107*i;
  scope(900,tgt,0,1,()=>{txt(it(i),-250,0,45,294,I,'left');tag(163,0,217,o.状态?.[i],i===2?'#fff3d2':tint(o.accent,.81),c)},q);
  dot(319+354*q,y+(tgt-y)*q,10*Math.sin(π*q),c)
 }
},
X109: function draw(ctx,t,o,env){
 const {font,W,H}=env;const label=env.label;const rect=env.rect;
const I=o.ink,A=o.accent,P=o.paper,N='#11224a',G='#e6b238',V='#ffffff',F='#fffcf5',gr='#707880',teal=o.accent,colors=['#395699','#d3664a','#e2ad39','#449c87','#9474aa','#2c758b'],π=Math.PI;
const words=Array.isArray(o.items)?o.items:[],it=i=>String(words[i]??''),at=(start,d=.28)=>clamp((t-start)/d),e=(s,d)=>ease(at(s,d)),u=(s,d)=>smooth(at(s,d));
const txt=(s,x,y,z=48,w=800,col=I,a='center',b=750)=>label(String(s??''),x,y,z,w,col,b,a);
const ctr=(x,y,w,h,r=8,c=V)=>rect(x-w/2,y-h/2,w,h,r,c);
function scope(x,y,rot,k,fn,alpha=1){
 if(k<=.00001||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()
}
function path(points,c,sw=0){
 ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 if(sw){ctx.strokeStyle=c;ctx.lineWidth=sw;ctx.stroke()}else {ctx.fillStyle=c;ctx.closePath();ctx.fill()}
}
function line(x,y,a,b,c='#dcd7ce',sw=3){path([x,y,a,b],c,sw)}
function dot(x,y,r,c){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,π*2);ctx.fillStyle=c;ctx.fill()}
function lin(y,h,a,b,x=0){const g=ctx.createLinearGradient(0,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function panel(x,y,w,h,r=13,c=F,sh=1){
 ctx.save();ctx.shadowColor='#2f220b35';ctx.shadowBlur=24*sh;ctx.shadowOffsetY=15*sh;
 ctr(x,y,w,h,r,c);ctx.restore()
}
function check(x,y,p=1,c=teal){if(p<=0)return;scope(x,y,0,p,()=>{dot(0,0,24,c);path([-12,0,-3,9,12,-10],V,5)})}
function slab(y,w=760){rect(-w/2,y,w,3,1,'#dfd9cc')}
function base(height=1090,dark=false){
 ctx.lineCap=ctx.lineJoin='round';
 if(!dark)paperBase();
 const k=Math.min(1,H/height);ctx.translate(W/2,H/2);ctx.scale(k,k)
}
function tag(x,y,w,s,c=I,fg=V){ctr(x,y,w,62,28,c);txt(s,x,y,33,w-30,fg)}
function cursor(x,y,p){scope(x,y,0,1-.22*Math.sin(p*π),()=>{path([0,0,13,64,25,46,41,71,51,64,35,40,59,36,0,0],V,9);path([0,0,13,64,25,46,41,71,51,64,35,40,59,36],I)})}
 base(1280);const p=u(.046,.549),q=e(.503,.362);
 panel(0,0,1505,737,25,V);ctx.save();ctx.beginPath();ctx.rect(-738,-357,1476,714);ctx.clip();ctx.translate(-336,178);
 ctx.translate(0,321*(1-p));
 txt(o.title,-348,-432,68,677,I,'left');line(-346,-344,346,-344);
 let total=0;
 for(let j=0;j<5;j++){
  const y=-275+j*99,val=Math.max(0,Number(o.完成数?.[j])||0);total+=val;
  txt(it(j),-339,y,39,313,I,'left');txt(val+' 条',98,y,38,171,gr,'right');tag(244,y,172,'已收录',tint(o.accent,.83),teal);
  line(-347,y+49,347,y+49,'#e9e9e9',2)
 }
 ctx.translate(726,-519);ctx.scale(.87,.87);const goal=Math.max(1,Number(o.目标)||1),ratio=total/goal;
 line(-417,37,-417,664,'#e9e9e9',3);txt('累计 '+total+' 条',-344,258,41,369,I,'left');txt(Math.round(100*q*ratio)+'%',342,258,61,260,teal,'right');
 ctr(0,359,684,38,20,'#e6eeeb');
 if(q>0)rect(-342,340,684*q*clamp(ratio),38,19,teal);
 scope(0,459,0,1,()=>tag(0,0,319,ratio>=1?'完成本月目标':'继续推进',teal),u(.745,.162));
 ctx.restore()
},
Z11: function draw(ctx,t,o,env){
 const {font}=env;const label=env.label;const rect=env.rect;
 const W=1080,H=607.5;
 const c=ctx,{title:a,subtitle:b,ink,accent:red,paper,items=[],result}=o,pi=Math.PI,tau=pi*2,gold=o.accent,white='#fffdf6';
 const p=(l,h)=>clamp((t-l)/(h-l)),s=(l,h)=>smooth(p(l,h)),e=(l,h)=>ease(p(l,h)),cx=540,cy=H/2;
 const local=(x,y,k,rot,f,alpha=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.globalAlpha*=clamp(alpha);f();c.restore()};
 const title=(v,y=0,size=105,col=ink,w=890,x=0)=>label(v,x,y,size,w,col,800);
 const fill=col=>{c.fillStyle=col;c.fillRect(0,0,W,H)};
 const dark=()=>{const g=c.createRadialGradient(430,cy,20,600,cy,Math.max(H*.62,800));g.addColorStop(0,'#263c65');g.addColorStop(.65,'#142444');g.addColorStop(1,'#081124');fill(g)};
 const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const mix=(x,y,k)=>x+(y-x)*k;
 const line=(x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const seed=i=>((Math.sin(i*71.183+19)*43758.541)%1+1)%1;
 const mid=(fn,alpha=1)=>local(cx,cy,Math.min(1,H/790),0,fn,alpha);
 const shadow=()=>{c.shadowColor='#17264632';c.shadowOffsetY=16;c.shadowBlur=40};
 paperBase();mid(()=>title(a),1-s(.23,.43));
 const q=s(.14,.8),x=1040-500*q,rad=36+Math.hypot(H/2,W*.6)*q;
 c.beginPath();c.arc(x,cy,rad+12,0,tau);c.lineWidth=24;c.strokeStyle=gold;c.stroke();c.save();c.beginPath();c.arc(x,cy,rad,0,tau);c.clip();
 glow(cx,cy,549,'#556ae22b');mid(()=>{title(b,0,115,ink);rect(-60,-154,120,15,6,gold)},s(.45,.78));c.restore()
},
Z2: function draw(ctx,t,o,env){
 const {font}=env;const label=env.label;const rect=env.rect;
 const W=1080,H=607.5;
 const c=ctx,{title:a,subtitle:b,ink,accent:red,paper,items=[],result}=o,pi=Math.PI,tau=pi*2,gold=o.accent,white='#fffdf6';
 const p=(l,h)=>clamp((t-l)/(h-l)),s=(l,h)=>smooth(p(l,h)),e=(l,h)=>ease(p(l,h)),cx=540,cy=H/2;
 const local=(x,y,k,rot,f,alpha=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.globalAlpha*=clamp(alpha);f();c.restore()};
 const title=(v,y=0,size=105,col=ink,w=890,x=0)=>label(v,x,y,size,w,col,800);
 const fill=col=>{c.fillStyle=col;c.fillRect(0,0,W,H)};
 const dark=()=>{const g=c.createRadialGradient(430,cy,20,600,cy,Math.max(H*.62,800));g.addColorStop(0,'#263c65');g.addColorStop(.65,'#142444');g.addColorStop(1,'#081124');fill(g)};
 const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const mix=(x,y,k)=>x+(y-x)*k;
 const line=(x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const seed=i=>((Math.sin(i*71.183+19)*43758.541)%1+1)%1;
 const mid=(fn,alpha=1)=>local(cx,cy,Math.min(1,H/790),0,fn,alpha);
 const shadow=()=>{c.shadowColor='#17264632';c.shadowOffsetY=16;c.shadowBlur=40};
 paperBase();mid(()=>title(a),1-s(.27,.54));const prog=p(.09,.83);
 local(cx,cy,1,-.19,()=>{
  const n=Math.ceil(H/204)+2;
  for(let y=-n;y<=n;y++)for(let x=-9;x<=9;x++){
    const u=clamp((prog*1.52-.56*(x+9)/18-.52*(y+n)/(2*n))/.44);
    if(!u)continue;
    if(u>=1)continue;local(x*102,y*102,1,0,()=>{
     const k=Math.abs(Math.cos(u*pi)),g=Math.sin(pi*u);
     c.globalAlpha*=Math.sin(pi*u);rect(-52,-52,104,104,0,'#0f192b');c.scale(k,1);
     rect(-52+g,-52+g,104-2*g,104-2*g,1,u<.5?'#fff9ef':ink);
     if(g>.01)rect(-50,-50,100,100,1,'rgba(243,181,72,'+.5*g+')')
    })
  }
 });
 mid(()=>{title(b,0,120,ink);line(-78,113,-78+156*e(.71,.92),113,8,gold)},s(.63,.85))
},
Z3: function draw(ctx,t,o,env){
 const {font}=env;const label=env.label;const rect=env.rect;
 const W=1080,H=607.5;
  ctx.save();
  const ink = o.ink || '#192e43', paper = o.paper || '#f4efdf';
  const clamp = x => Math.min(1, Math.max(0, x));
  const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  function caption(line, color, opacity, dy) {
    if (!line || opacity <= 0) return;
    ctx.save();
    ctx.globalAlpha = opacity;
    const size = Math.min(112, H * .18);
    ctx.font = '800 ' + size + 'px ' + font;
    const fit = Math.min(1, W * .80 / Math.max(1, ctx.measureText(line).width));
    ctx.font = '800 ' + size * fit + 'px ' + font;
    ctx.fillStyle = color;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(line, W / 2, H / 2 + dy, W * .8);
    ctx.restore();
  }
  const gold = ctx.createLinearGradient(0, H / 2 - 65, 0, H / 2 + 65);
  gold.addColorStop(0, '#fff6d6'); gold.addColorStop(.65, '#ffdc92'); gold.addColorStop(1, '#c69547');
  const fade = smooth((t - .405) / .125);
  caption(o.title, o.accent, 1 - fade, -fade * 30);
  const sweep = smooth((t - .255) / .49);
  const baseY = H * .78 - sweep * (H * .78 + 325);
  const amp = Math.min(1, H / 1020);
  const phase = 8 * t;
  // Each filament follows a related curve, converging and fanning out as it turns.
  function point(u, k) {
    const ripple = Math.sin(5.4 * u - phase + .46);
    const twist = Math.sin(4.1 * u - phase * .85 + 1.3);
    const width = 26 + 33 * twist * twist + 13 * Math.sin(8 * u + phase);
    const offset = width * k + 36 * Math.sin(k * 1.4 + phase * .66 + 5 * u) * k;
    const tail = 94 * Math.pow(Math.abs(k), 3) * Math.cos(5 * u - phase + k * 2);
    return baseY + amp * (ripple * 74 + 118 * (.5 - u) + offset + tail);
  }
  function trace(k, left, right, first) {
    for (let i = 0; i <= 80; i++) {
      const u = left + (right - left) * i / 80;
      if (first && !i) ctx.moveTo(W * u, point(u, k));
      else ctx.lineTo(W * u, point(u, k));
    }
  }
  if (t >= .255) {
    ctx.save();
    const unfold = smooth((t - .255) / .175);
    ctx.beginPath(); trace(0, -.02, 1.02, true);
    for (let i = 80; i >= 0; i--) {
      const u = -.02 + 1.04 * i / 80;
      ctx.lineTo(u * W, point(u, 0) * (1 - unfold) + (H + 8) * unfold);
    }
    ctx.closePath(); ctx.clip();
    const reveal = smooth((t - .48) / .255);
    caption(o.subtitle, ink, reveal, 34 * (1 - reveal));
    ctx.restore();
  }
  if (t < .745) {
    const tip = -.03 + 1.30 * smooth((t - .05) / .205);
    const sheen = ctx.createLinearGradient(0, 0, W, 0);
    const shift = .5 + .20 * Math.sin(phase * 1.35);
    sheen.addColorStop(0, '#b48841'); sheen.addColorStop(shift - .23, '#f9ce77');
    sheen.addColorStop(shift, '#fffbe2'); sheen.addColorStop(shift + .2, '#f8cd78');
    sheen.addColorStop(1, '#bf8836');
    ctx.save();
    ctx.beginPath(); trace(-.24, -.025, tip, true); trace(.22, tip, -.025, false);
    ctx.closePath(); ctx.fillStyle = sheen;
    ctx.shadowColor = '#f3bd6399'; ctx.shadowBlur = 20; ctx.fill();
    ctx.restore();
    ctx.lineCap = 'round';
    for (let i = -39; i <= 39; i++) {
      const k = i / 39, spread = Math.abs(k);
      ctx.globalAlpha = .11 + .59 * (1 - spread) ** 2;
      ctx.strokeStyle = i % 4 === 0 ? '#fffcea' : sheen;
      ctx.lineWidth = (i % 5 === 0 ? 2.8 : 1.4) * (1 - .45 * spread);
      ctx.beginPath(); trace(k, -.02, tip - spread * .23, true); ctx.stroke();
    }
  }
  ctx.restore();
},
Z4: function draw(ctx,t,o,env){
 const {font}=env;const label=env.label;const rect=env.rect;
 const W=1080,H=607.5;
 const c=ctx,{title:a,subtitle:b,ink,accent:red,paper,items=[],result}=o,pi=Math.PI,tau=pi*2,gold='#f4c963',white='#fffdf6';
 const p=(l,h)=>clamp((t-l)/(h-l)),s=(l,h)=>smooth(p(l,h)),e=(l,h)=>ease(p(l,h)),cx=540,cy=H/2;
 const local=(x,y,k,rot,f,alpha=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.globalAlpha*=clamp(alpha);f();c.restore()};
 const title=(v,y=0,size=105,col=ink,w=890,x=0)=>label(v,x,y,size,w,col,800);
 const fill=col=>{c.fillStyle=col;c.fillRect(0,0,W,H)};
 const dark=()=>{const g=c.createRadialGradient(430,cy,20,600,cy,Math.max(H*.62,800));g.addColorStop(0,'#263c65');g.addColorStop(.65,'#142444');g.addColorStop(1,'#081124');fill(g)};
 const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const mix=(x,y,k)=>x+(y-x)*k;
 const line=(x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const seed=i=>((Math.sin(i*71.183+19)*43758.541)%1+1)%1;
 const mid=(fn,alpha=1)=>local(cx,cy,Math.min(1,H/790),0,fn,alpha);
 const shadow=()=>{c.shadowColor='#17264632';c.shadowOffsetY=16;c.shadowBlur=40};
 paperBase();windowLight(t,.38);mid(()=>title(a,0,105,ink,850),1-s(.18,.33));
 const d=e(.16,.64),h=152+130*s(.32,.75);
 if(d>0)local(cx,cy,1,-.095,()=>{
  const tip=d*1500-810;
  for(let f=0;f<3;f++){
   c.beginPath();
   for(let i=0;i<=225;i++){
    const x=mix(-830,tip,i/225),y=-h+seed(i)*20+Math.sin(i*.24)*9;
    if(i===0)c.moveTo(x,y);else c.lineTo(x,y+f*8)
   }
   for(let j=0;j<17;j++)c.lineTo(tip+seed(j)*70-f*9,mix(-h,h,j/16));
   for(let i=225;i>=0;i--)c.lineTo(mix(-830,tip,i/225),h-seed(i+53)*23+Math.sin(i*.28)*11-f*8);
   c.closePath();c.fillStyle=['#b59d84','#ffffff',o.ink][f];c.fill()
  }
  c.save();c.clip();c.fillStyle='#ffffff0d';for(let i=0;i<3500;i++)c.fillRect(seed(i)*1280-640,seed(i+38)*580-290,seed(i)*6,2);
  local(50*(1-e(.39,.72)),0,1,0,()=>{title(b,0,108,white);line(-160,99,-160+320*e(.58,.88),95,9,o.accent)},s(.39,.67));c.restore()
 })
},
Z5: function draw(ctx,t,o,env){
 const {font}=env;const label=env.label;const rect=env.rect;
 const W=1080,H=607.5;
 const c=ctx,{title:a,subtitle:b,ink,accent:red,paper,items=[],result}=o,pi=Math.PI,tau=pi*2,gold=o.accent,white='#fffdf6';
 const p=(l,h)=>clamp((t-l)/(h-l)),s=(l,h)=>smooth(p(l,h)),e=(l,h)=>ease(p(l,h)),cx=540,cy=H/2;
 const local=(x,y,k,rot,f,alpha=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.globalAlpha*=clamp(alpha);f();c.restore()};
 const title=(v,y=0,size=105,col=ink,w=890,x=0)=>label(v,x,y,size,w,col,800);
 const fill=col=>{c.fillStyle=col;c.fillRect(0,0,W,H)};
 const dark=()=>{const g=c.createRadialGradient(430,cy,20,600,cy,Math.max(H*.62,800));g.addColorStop(0,'#263c65');g.addColorStop(.65,'#142444');g.addColorStop(1,'#081124');fill(g)};
 const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const mix=(x,y,k)=>x+(y-x)*k;
 const line=(x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const seed=i=>((Math.sin(i*71.183+19)*43758.541)%1+1)%1;
 const mid=(fn,alpha=1)=>local(cx,cy,Math.min(1,H/790),0,fn,alpha);
 const shadow=()=>{c.shadowColor='#17264632';c.shadowOffsetY=16;c.shadowBlur=40};
 mid(()=>{title(b,0,108,ink);circle(0,-129,14,gold)},s(.4,.68));
 const q=s(.16,.76),r=Math.min(155,H*.19)*(1+16*q**3);
 c.save();c.translate(cx,cy);
 c.beginPath();c.arc(0,0,r*.82,0,tau);c.strokeStyle=ink;c.lineWidth=.46*r;c.stroke();
 if(q<.66){c.globalAlpha=1-s(.18,.42);title(a,r+88,60,ink)}
 c.restore()
},
Z6: function draw(ctx,t,o,env){
 const {font}=env;const label=env.label;const rect=env.rect;
 const W=1080,H=607.5;
 const c=ctx,{title:a,subtitle:b,ink,accent:red,paper,items=[],result}=o,pi=Math.PI,tau=pi*2,gold='#f4c963',white='#fffdf6';
 const p=(l,h)=>clamp((t-l)/(h-l)),s=(l,h)=>smooth(p(l,h)),e=(l,h)=>ease(p(l,h)),cx=540,cy=H/2;
 const local=(x,y,k,rot,f,alpha=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.globalAlpha*=clamp(alpha);f();c.restore()};
 const title=(v,y=0,size=105,col=ink,w=890,x=0)=>label(v,x,y,size,w,col,800);
 const fill=col=>{c.fillStyle=col;c.fillRect(0,0,W,H)};
 const dark=()=>{const g=c.createRadialGradient(430,cy,20,600,cy,Math.max(H*.62,800));g.addColorStop(0,'#263c65');g.addColorStop(.65,'#142444');g.addColorStop(1,'#081124');fill(g)};
 const glow=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const mix=(x,y,k)=>x+(y-x)*k;
 const line=(x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const seed=i=>((Math.sin(i*71.183+19)*43758.541)%1+1)%1;
 const mid=(fn,alpha=1)=>local(cx,cy,Math.min(1,H/790),0,fn,alpha);
 const shadow=()=>{c.shadowColor='#17264632';c.shadowOffsetY=16;c.shadowBlur=40};
 paperBase();mid(()=>{title(b,0,91);line(-370,99,-370+e(.57,.82)*108,99,9,red)},s(.5,.66));
 const w=45;
 for(let i=0;i<24;i++){
  const q=clamp((t-.185-.25*i/24-.07*seed(i))/.3);
  const x=i*w+W*1.32*q*q;
  if(x>W)continue;
  c.save();c.beginPath();c.rect(x,0,w+1.1,H);c.clip();c.translate(x-i*w,0);rect(0,cy-Math.min(330,.4*H),W,Math.min(660,.8*H),0,'#f4c333');
  c.restore();
  if(q>.05&&q<.9){c.fillStyle='rgba(238,173,25,'+(.53*(1-q))+')';c.fillRect(x-78,seed(i*8)*H,63,88)}
 }
 const travel=s(.21,.48);
 local(cx+660*travel,cy,Math.min(1,H/790),-.04*travel,()=>{
  label(result,-381,-77,211,749,ink,900,'left');label(a,-370,107,94,756,ink,850,'left')
 },1-travel)
}
};

window.motion118=function(ctx,item,t,o,outputWidth,outputHeight){
 const id=item.id,wide=outputWidth>outputHeight,teaching=id.startsWith('QF');
 const square=outputWidth===outputHeight&&!teaching,portrait=/^R\d/.test(id);
 const W=1080,H=teaching||(square&&portrait)?W*outputHeight/outputWidth:1920;
 const font='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC","Noto Sans SC",sans-serif';
 function rect(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
 function label(txt,x,y,px,maxWidth,color,weight=700,align='center',family=font){
   if(txt===undefined||txt===null||txt==='')return;
   const s=String(txt);
   ctx.fillStyle=typeof color==='string'?color:o.ink;
   ctx.textAlign=align;ctx.textBaseline='middle';
   ctx.font=weight+' '+px+'px '+family;
   const k=Math.min(1,maxWidth/Math.max(1,ctx.measureText(s).width));
   ctx.font=weight+' '+px*k+'px '+family;
   ctx.fillText(s,x,y,maxWidth);
 }
 const draw=(wide&&horizontal[id])||normal[id];
 if(!draw)throw Error('未找到模板 '+id);
 ctx.save();
 try{
   ctx.translate(outputWidth/2,outputHeight/2);
   if(wide&&!teaching){
     const [zoom,cx,cy]=layouts[id],z=zoom*Math.min(outputWidth/1920,outputHeight/1080);
     ctx.scale(z,z);ctx.translate(-cx,-cy);
   }else{
     const size=({J1:1670,J2:1620,J6:1310,R1:1100,R2:1100,R3:1080,R4:1180})[id]||1350;
     const z=square?outputWidth/size:Math.min(outputWidth/W,outputHeight/H);
     ctx.scale(z,z);ctx.translate(-W/2,-H/2);
   }
   draw(ctx,clamp(t),o,{wide,font,W,H,rect,label});
 }finally{ctx.restore()}
};
})();
