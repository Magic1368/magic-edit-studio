/* Independent, dependency-free canvas scenes for the motion studio. */
(function(){
'use strict';
const PI=Math.PI,TAU=PI*2,cos=Math.cos,sin=Math.sin,clamp=x=>Math.min(1,Math.max(0,x));
const chars=s=>Array.from(String(s??''));
const hash=i=>{const u=sin(i*125.241+574.881)*6173.89;return u-Math.floor(u)};
const hex=(s,d)=>/^#?[0-9a-f]{6}$/i.test(s)?'#'+s.replace('#',''):d;
const blend=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
function luminance(c){
  let lin=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).map(v=>v<.04045?v/12.92:((v+.055)/1.055)**2.4);
  return .05+lin[0]*.2126+lin[1]*.7152+lin[2]*.0722;
}
function render(c,item,t,o,W,H){
 const id=item.id,wide=W/H>1.25,tall=W/H<.8,uw=wide?1200:tall?960:1000,u=W/uw,uh=H/u,
  A=hex(o.accent,'#E94A2B'),I=hex(o.ink,'#16243C'),P=hex(o.paper,'#FBF7EF'),
  L=blend(I,P,.84),M=blend(I,P,.33),B=blend(A,P,.82),F=blend(I,P,.95),D=blend(I,A,.48),
  C=luminance(A)**2>luminance(I)*luminance(P)?(luminance(P)>luminance(I)?I:P):(luminance(P)>luminance(I)?P:I),
  T=String(o.title??''),S=String(o.text??''),U=String(o.unit??''),V=Number(o.value)||0,
  list=Array.isArray(o.items)?o.items.map(String):[], N=list.length, vals=Array.isArray(o.values)?o.values.map(v=>Number(v)||0):[],
  serif='Georgia,"Songti SC",SimSun,serif',sans='"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif',mono='Consolas,"Microsoft YaHei",monospace',
  aW=uw-126,spread=tall?1.52:wide?1:1.2,
  p=(b=0,d=.32)=>clamp((t-b)/d),e=(b=0,d=.32)=>1-(1-p(b,d))**3,
  sm=(b=0,d=.32)=>{let z=p(b,d);return z*z*(3-2*z)},
  pop=(b=0,d=.25)=>{let z=p(b,d)-1;return 1+2.37*z**3+1.37*z*z},
  by=(i,n=N,delay=.37)=>delay*i/Math.max(1,n-1),
  phase=t*TAU,wave=(1-cos(phase))/2,rad=Math.min(aW/2,uh*.4);
 function at(x,y,fn,k=1,opacity=1,angle=0){
  if(opacity<.001||k<=.001)return;
  c.save();c.translate(x,y);if(angle)c.rotate(angle);
  if(k!==1)c.scale(k,k);c.globalAlpha*=clamp(opacity);fn();c.restore()
 }
 function font(size,weight=750,family=sans){ c.font=weight+' '+size+'px '+family }
 function tx(s,x=0,y=0,sz=86,col=I,max=aW,weight=750,family=sans){
  s=String(s??'');if(!s||c.globalAlpha<=.001)return;
  font(sz,weight,family);const ratio=Math.min(1,Math.max(1,max)/Math.max(1,c.measureText(s).width));
  if(ratio<1)font(sz*ratio,weight,family);
  c.fillStyle=col;c.fillText(s,x,y);
 }
 function style(fill,stroke,width){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke&&width>0){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 function box(x,y,w,h,r=12,col=I,stroke=null,sw=2){
  if(w<=0||h<=0)return;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,Math.min(w/2,h/2,r));style(col,stroke,sw);
 }
 function dot(x,y,r,col=A,stroke=null,sw=2){if(r>0){c.beginPath();c.arc(x,y,r,0,TAU);style(col,stroke,sw)}}
 function arc(x,y,r,a,b,col=A,sw=6){if(b>a&&sw>0){c.beginPath();c.arc(x,y,r,a,b);style(null,col,sw)}}
 function path(points,col=A,sw=5,fill=null,closed=false){
  if(!points.length)return;c.beginPath();for(let i=0;i<points.length;i++)c[i?'lineTo':'moveTo'](...points[i]);if(closed)c.closePath();style(fill,col,sw)
 }
 function ln(x0,y0,x1,y1,col=I,sw=4){path([[x0,y0],[x1,y1]],col,sw)}
 function ray(x,y,r,q){return [x+cos(q)*r,y+sin(q)*r]}
 function star(x,y,r,n=4,col=A,a=0,k=.28){path(Array.from({length:n*2},(_,j)=>ray(x,y,r*(j%2?k:1),j*PI/n+a)),null,0,col,true)}
 function burst(x,y,r,b=0,n=18){
  let h=e(b,.52),f=1-p(b+.2,.42);
  at(x,y,()=>{for(let i=0;i<n;i++){
    const angle=i*TAU/n+hash(i)*.16, R=h*r*(.7+hash(i*2+15)*.64), color=[A,D,I,A][i%4];
    at(...ray(0,0,R,angle),()=>{if(i%3===0)star(0,0,20,5,color);else if(i%3===1)dot(0,0,6,color);else box(0,0,14,35,3,color)},(.42+hash(i+41))*(.44+h*.6),1,angle+h*2);
  }},1,h*f)
 }
 function check(x,y,r,g=1,col=A){
  if(g<.001)return;
  const k=clamp(g*2),j=clamp(g*2-1);
  path([[x-r*.86,y-r*.04],[x+r*(-.86+.6*k),y+r*(-.04+.6*k)],[x+r*(-.26+1.18*j),y+r*(.56-1.3*j)]],col,r*.26)
 }
 function arrow(x,y,x1,y1,col=A,sw=4){
  let a=Math.atan2(y1-y,x1-x);ln(x,y,x1,y1,col,sw);path([ray(x1,y1,sw*3.7,a+2.48),[x1,y1],ray(x1,y1,sw*3.7,a-2.48)],col,sw)
 }
 function tag(s,x,y,w=200,h=68,bg=A,color=C,sz=36,r=h/2){
  box(x,y,w,h,r,bg);tx(s,x,y,sz,color,w*.84)
 }
 function appear(y,fn,b=.02,dy=30){let z=e(b,.3);at(0,y+(1-z)*dy,fn,1,z)}
 function top(title=T,y=-225){
  appear(y,()=>{tx(title,0,0,48,I,aW*.88);box(0,44,64*e(.09),6,3,A)})
 }
 function card(w,h,r=32,fill=P){
  box(8,11,w,h,r,L);box(0,0,w,h,r,fill,I,3)
 }
 function lines(str,limit=8){
  let a=chars(str);if(a.length<=limit)return [str];
  let i=a.findIndex((v,k)=>k>=a.length*.26&&k<=a.length*.72&&'，。！、,. '.includes(v));
  const half=i<0?Math.ceil(a.length/2):i+1;
  return [a.slice(0,half).join(''),a.slice(half).join('')]
 }
 function eMark(x,y,w,h,q=1,col=A,seed=13){
  let ps=[];for(let i=0;i<=Math.round(q*90);i++){
   const a=TAU*1.07*i/90+1.9,dr=1+sin(a*7)*.013+hash(i+seed)*.018;
   ps.push([x+cos(a)*w*.5*dr,y+sin(a)*h*.5*dr]);
  } path(ps,col,6);
 }
 function corner(w,h,sz=32,col=A){
  for(let j of [-1,1])for(let k of [-1,1])path([[j*w/2,k*(h/2-sz)],[j*w/2,k*h/2],[j*(w/2-sz),k*h/2]],col,6);
 }
 function sequence(str,fn,maxSz=132,limit=820,gap=.07){
  let letters=chars(str);if(letters.length>30){const step=Math.ceil(letters.length/22);letters=letters.reduce((a,v,i)=>{if(i%step===0)a.push('');a[a.length-1]+=v;return a},[])}
  const n=letters.length;font(100);let widths=letters.map(v=>c.measureText(v).width/100),length=widths.reduce((a,b)=>a+b,0)+Math.max(0,n-1)*gap;
  let sz=Math.min(maxSz,limit/Math.max(.1,length)),x=-length*sz/2;
  letters.forEach((v,i)=>{let w=widths[i]*sz;fn(v,i,n,x+w/2,sz,w);x+=w+gap*sz})
 }
 function serial(val,step=.55){
  if(t>=step+.04)return val;
  const places=Math.min(4,(String(val).split('.')[1]||'').length);
  return Number((val*e(.04,step)).toFixed(places))
 }
 function timeIndex(n=N,k=.78,b=.03){return Math.max(0,Math.min(n-1,Math.floor((t-b)/k*n)))}
 function stagger(i,n=N,span=.35){return e(.04+by(i,n,span),.27)}
 function renderAll(){
  if(id.startsWith('FX'))return effects();
  if(id.startsWith('HC_'))return captions();
  if(id.startsWith('H9_'))return hat();
  if(id.startsWith('NT_'))return data();
  if(id.startsWith('OS_'))return panels();
 }
 c.save();c.translate(W/2,H/2);c.scale(u,u);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineCap='round';
 try {renderAll()}finally{c.restore()}

 function effects(){
  switch(id){
   case 'FX01': {
    let y=-uh*.23;
    at(0,y+80*(1-e()),()=>{tx(S,0,0,255,A,aW,900);box(0,143,Math.min(550,aW)*e(.18),6,0,I)},.75+.25*pop(0,.45),e());
    break
   }
   case 'FX02': {
    let h=uh*.85,w=uw*.87;
    box(0,0,w,h,0,null,I,3);
    at(0,-h/2+105,()=>tx(S,0,0,162,A,w*.91,800,serif),e(),e());
    for(let j=0;j<4;j++)box(-w*.39,h*.29+j*14,(j===3?66:120)*e(.1+j*.05),4,1,I);
    for(let j=0;j<24;j++)box(w*.33+j*4,h*.392,1+hash(j)*2,52*e(.1+j*.013),0,I);
    at(w*.36,30,()=>{star(0,0,72,17,A,.3,.9);star(0,0,54,4,C)},pop(.22),1,phase*.12);
    break
   }
   case 'FX03': {
    const rX=aW*.36,rY=uh*.28;
    c.beginPath();c.ellipse(0,0,rX,rY,0,0,TAU);style(null,L,2);
    list.forEach((s,i)=>{const ang=i*TAU/N-.58+t*(Number(o.speed)||42)*PI/50,z=(1+sin(ang))*.5;
     at(rX*cos(ang),rY*sin(ang),()=>{box(6,9,212,116,20,L);box(0,0,212,116,20,z>.68?A:P,I,3);tx(s,0,0,48,z>.68?C:I,183)},(.72+z*.42)*pop(i*.044),1,.14*cos(ang))
    });break
   }
   case 'FX04': {
    let cols=tall?2:3,rows=Math.ceil(N/cols),w=aW/cols,h=Math.min(w*.66,uh*.78/rows);
    list.forEach((s,i)=>{let r=Math.floor(i/cols),g=pop(by(i,N,.47)),len=Math.min(cols,N-r*cols);
     at((i%cols-(len-1)/2)*w,(r-(rows-1)/2)*h,()=>{
      let ww=w*.92,hh=h*.92;card(ww,hh,10);box(0,-hh*.26,ww*.8,hh*.25,5,B);
      for(let j=0;j<3;j++)dot(-ww*.33+j*13,-hh*.26,4,j?M:A);
      tx(s,0,hh*.1,40,I,ww*.8);box(0,hh*.33,ww*.48,5,3,L)
     },g,1,(hash(i)-.5)*.14)
    });break
   }
   case 'FX05': {
    let labels=(o.labels||[]).map(String),n=vals.length,width=aW*.86,step=width/Math.max(1,n),base=uh*.24,range=Number(o.range?.[1])||Math.max(100,...vals);
    ln(-width/2,base,width/2,base,M,3);
    vals.forEach((v,i)=>{let x=(i-(n-1)/2)*step,h=uh*.48*clamp(v/range)*stagger(i,n);
     box(x,base-h/2,step*.55,h,9,i===n-1?A:blend(P,A,.35+i/n*.36));
     tx(labels[i]||v,x,base+34,26,I,step*.95);
     if(i===n-1)tx(o.label,x,base-h-44,48,A,step*1.6)
    });break
   }
   case 'FX06': {
    at(0,0,()=>{
     let w=aW*.85,h=uh*.64;card(w,h);
     ln(-w/2,-h/2+68,w/2,-h/2+68,I,2);
     for(let j=0;j<3;j++)dot(-w/2+42+j*25,-h/2+34,8,j===0?A:L);
     list.forEach((s,i)=>{let z=stagger(i),dy=(h-118)/N,y=(i-(N-1)/2)*dy+34;at(0,y,()=>{
      box(0,0,w*.86,dy*.8,18,i===timeIndex()?B:F);dot(-w*.36,0,14,A);tx(s,0,0,53,I,w*.55);arrow(w*.3,0,w*.37,0,I)
     },z,z)})
    },.54+.46*e(0,.6)+.06*t,e());
    break
   }
   case 'FX07': {
    at(0,0,()=>{
     box(0,0,334,620,50,I);box(0,0,308,594,39,P);box(0,-271,95,25,16,I);
     at(0,-63,()=>{corner(232,278);dot(0,0,78,B);star(0,0,53,4,A,.2+t*.6)});
     tx(T,0,140,41,I,266);dot(0,225,35,null,I,3);dot(0,225,27,A)
    },(wide?.92:tall?1.78:1.32)*(.72+.28*pop()),e(),-.15+.15*e(.06,.6));
    break
   }
   case 'FX08':return checks('simple');
   case 'FX09': {
    let titles=(o.titles||[]).map(String),n=titles.length,cols=tall?2:3,dy=uh*.78/Math.ceil(n/cols),dx=aW/cols;
    titles.forEach((s,i)=>{let row=Math.floor(i/cols),on=i%3===1;
     at((i%cols-(Math.min(cols,n-row*cols)-1)/2)*dx,(row-(Math.ceil(n/cols)-1)/2)*dy,()=>{
      box(0,0,dx*.9,dy*.76,4,on?A:i%2===1?I:B);tx(s,0,0,68,on?C:i%2===1?P:I,dx*.8,900,serif)
     },pop(by(i,n,.55)),1,(hash(i+3)-.5)*.15)
    });break
   }
   case 'FX10': {
    let j=Math.floor(t*14);
    at(0,0,()=>{tx(T,0,0,126,I,640);eMark(0,0,760+hash(j)*14,252,e(.06,.47),A,j);
     for(let i=0;i<6;i++){const a=i*.21-.94;path([ray(250,-76,125,a),ray(250,-76,125+e(.23+i*.022)*64,a)],I,5)}
    },1+.008*hash(j),e(),-.062);break
   }
   case 'FX11': {
    let n=Math.min(42,+o.flakes||18);for(let i=0;i<n;i++){let x=(hash(i)-.5)*aW,y=(((hash(i+42)+t*.6)%1)-.5)*uh*.83;
     star(x,y,9+14*hash(i+1),6,i%3?L:B,phase*.3+i,.25)}
    at(0,18,()=>{for(let i=-1;i<=1;i++)at(i*10,i*24,()=>box(0,0,685,167,1,i===1?P:i?I:A),1,1,i*.094);
     tx(T,0,16,96,I,575,800,serif);star(322,-86,61,7,A,.22,.56)
    },pop(.025,.42),1,-.08);break
   }
   case 'FX12': {
    const d=sm(Number(o.at)||.26,.31);
    box(0,0,uw,uh,0,I);box(-uw/2+d*uw/2,0,uw*d,uh,0,A);
    if(d>0&&d<1)box(-uw/2+d*uw,0,12,uh,0,P);
    at((1-d)*-40,0,()=>tx(T,0,0,132,d>.52?C:P,aW),1+.08*sin(d*PI),e());break
   }
  }
 }


 function captions(){
  let k=id.slice(11),keywords=Array.isArray(o.keywords)?o.keywords.map(String).filter(Boolean):[],parts=[];
  function chunk(s){
   let arr=s.match(/[a-zA-Z0-9][a-zA-Z0-9'-]*\s*|[^\x00-\x7f]{1,2}|./gu)||[];
   if(arr.length>12){let n=Math.ceil(arr.length/10);arr=arr.reduce((out,p,i)=>{if(i%n===0)out.push('');out[out.length-1]+=p;return out},[])}
   parts.push(...arr)
  }
  let j=0;while(j<S.length){
   let found=keywords.map(word=>({word,index:S.indexOf(word,j)})).filter(v=>v.index>=0).sort((a,b)=>a.index-b.index)[0];
   if(!found){chunk(S.slice(j));break}
   chunk(S.slice(j,found.index));parts.push(found.word);j=found.index+found.word.length
  }
  const n=parts.length,focus=timeIndex(n,.72),neon=k.startsWith('NEON'),par=k==='PARALLAX-LAYERS',camera=k==='CAMERA-FOLLOW',edit=k==='EDITORIAL-EMPHASIS';
  font(100,800);let widths=parts.map(q=>c.measureText(q).width/100),gap=.16,size=Math.min(159,aW*.88/(widths.reduce((x,y)=>x+y,0)+gap*(n-1))),cursor=-size*(widths.reduce((x,y)=>x+y,0)+gap*(n-1))/2;
  let positions=widths.map(w=>{const x=cursor+w*size/2;cursor+=(w+gap)*size;return x});
  if(neon)box(0,0,aW*1.05,size*2.3,38,I);
  if(par)at(0,-154+28*wave,()=>tx(S,0,0,202,L,aW),.91+.09*t,e());
  if(edit){
   box(0,-size*.92,aW*.92*e(0,.4),3,0,I);box(0,size*.95,aW*.92*e(.14),3,0,I);
   star(-aW*.38,-size*.92,26,4,A,.26)
  }
  if(camera){const x=positions[focus]||0,w=(widths[focus]||1)*size+28;at(x,0,()=>corner(w,size*1.55,19,A))}
  parts.forEach((q,i)=>{
   const hot=i===focus,key=keywords.includes(q),x=positions[i],w=widths[i]*size,b=by(i,n,.61),h=e(b,.15),z=pop(b,.17),hit=sin(p(b,.16)*PI);
   let color=key||hot?A:I,dy=0,dx=0,kz=1,a=1,weight=800,angle=0,label=q;
   switch(k){
    case 'HIGHLIGHT':
     if(hot||key)box(x-w*(1-h)/2,size*.26,w*h+14,size*.54,2,blend(A,P,.68));
     color=hot?A:I;dy=-hit*9;break;
    case 'PILL-KARAOKE':
     if(hot){box(x,0,w+size*.23,size*1.28,size*.62,A);color=C}else color=i<focus?I:M;
     kz=hot?1.03:1;break;
    case 'CLIP-WIPE':
     a=h;dx=(1-h)*-w*.3;if(h<1&&h>0)box(x-w/2+h*w,0,5,size*1.16,3,A);
     break;
    case 'KINETIC-SLAM':a=h;kz=1+.7*(1-z);dy=-(1-h)*120+hit*13;angle=(i%2?1:-1)*(1-h)*.12;break;
    case 'GRADIENT-FILL':{
     sequence(q,(v,j,m,x2,sz)=>{let prog=clamp((t-.65*(i+j/m)/n)*4);
      tx(v,x+x2,0,sz,blend(I,A,prog*(.42+.58*(j+1)/m)),w,800)
     },size,w,0);box(x-w*(1-h)/2,size*.72,w*h,6,3,A);return
    }
    case 'PARTICLE-BURST':burst(x,0,size*1.22,b,14);kz=.72+z*.28;a=.24+.76*h;break;
    case 'WEIGHT-SHIFT':weight=hot?900:i<focus?570:320;kz=hot?1.08:.93;dy=hot?-6:0;break;
    case 'GLITCH-RGB': {
     let j=Math.floor(t*25),shift=(hot?1:0)*hash(j)*19;
     dy=hot?(hash(j+8)-.5)*14:0;
     if(shift>2){at(x-shift,dy,()=>tx(q,0,0,size,A,w),1,.54);at(x+shift,-dy,()=>tx(q,0,0,size,D,w),1,.48)}
     color=I;break
    }
    case 'NEON-ACCENT':case 'NEON-GLOW':
     color=hot||k==='NEON-GLOW'||key?blend(A,P,.26):P;
     if(color!==P){
      const glow=c.createRadialGradient(x,0,1,x,0,size*1.4);glow.addColorStop(0,A+'a0');glow.addColorStop(1,A+'00');
      dot(x,0,size*1.4,glow)
     }
     a=.84+.16*sin(t*21+i);if(t<.18&&hash(Math.floor(t*34)+i)<.35)a=.2;break;
    case 'MATRIX-DECODE':
     if(h<.88){label=chars(q).map((v,j)=>String.fromCharCode(65+Math.floor(hash(i*24+j+Math.floor(t*19))*26))).join('');color=M;dy=25*(1-h)}
     if(hot)box(x,size*.68,w*.9,4,0,A);break;
    case 'EMOJI-POP':if(hot)at(x,-size*.98,()=>{
     dot(0,0,40,A);dot(-14,-8,5,C);dot(14,-8,5,C);arc(0,1,21,.2,PI-.2,C,4);star(40,-32,20,4,I)
    },.68+.32*z,1,-.17+.11*wave);dy=hot?hit*10:0;break;
    case 'EDITORIAL-EMPHASIS':if(key||hot)eMark(x,0,w*1.16,size*1.49,h,A);
     color=I;weight=key?900:500;break;
    case 'PARALLAX-LAYERS':dx=(1-h)*55;dy=(1-h)*100-10*t;a=h;break;
    case 'CAMERA-FOLLOW':kz=hot?1.05:.9;a=hot?1:.52;break;
    case 'TEXTURE': {
     box(x,0,w+size*.13,size*1.23,10,hot?A:I);
     for(let j=0;j<18;j++){
      let ux=x-w*.48+hash(i*70+j)*w*.92,uy=(hash(j*22+i)-.5)*size;
      ln(ux,uy,ux+9,uy-12,hot?blend(A,C,.35):M,2+hash(j+4)*4)
     }
     color=hot?C:P;dy=2*sin(phase+i);break
    }
   }
   at(x+dx,dy,()=>{
    if(neon){c.shadowColor=A;c.shadowBlur=(14+10*wave)*u}
    tx(label,0,0,size,color,w*1.04,weight,edit?serif:sans)
   },kz,a*e(0,.12),angle)
  })
 }
 function hat(){
  let k=id.slice(3);
  switch(k){
   case 'BURST':
    burst(0,0,252,0,32);burst(0,0,245,.5,14);
    at(0,0,()=>{tx(S,0,0,148,I,aW*.72,900);box(0,105,344*e(.12),10,5,A)},pop(0,.36));break;
   case 'STOMP':case 'BLACK_SLAM':case 'STACK_BUILD': {
    let heavy=k==='BLACK_SLAM',stack=k==='STACK_BUILD',row=129*spread;
    if(heavy){box(0,0,aW,uh*.79,12,I);tag(T,0,-uh*.3,211,58,A,C,31)}
    if(stack)top(T,-uh*.337);
    if(heavy||!stack){
     const ix=timeIndex(N+1,.66),last=ix===N,beat=p(.03+ix*.66/(N+1),.13);
     at(0,-22,()=>tx(last?S:list[ix],0,0,last?151:131,heavy?P:I,aW*.88,900),1+.45*(1-beat),e(0,.08),.04*(ix%2?1:-1)*(1-beat));
     list.forEach((s,i)=>at((i-(N-1)/2)*aW*.25,uh*.21,()=>tag(s,0,0,aW*.22,67,i===ix?A:heavy?M:L,i===ix?C:heavy?P:I),1,.54+.46*(i<=ix)));
     if(heavy)burst(0,0,260,.49,15);
    }else{
     list.forEach((s,i)=>{let z=pop(by(i));at((1-z)*(i%2?-222:222),(i-(N-1)/2)*row*.79,()=>{box(0,0,667,91,9,i===N-1?A:I);tx(s,0,0,54,i===N-1?C:P,602)},1,z)});
     appear(uh*.322,()=>tx(S,0,0,38,M,664),.38)
    }break
   }
   case 'MASK_UP': {
    [T,S].forEach((s,i)=>{let y=(i-.5)*143,g=e(.08+i*.16,.45);
     at(0,y,()=>{c.beginPath();c.rect(-aW/2,-70,aW,140);c.clip();tx(s,0,(1-g)*133,i?115:82,i?I:A,aW*.86)},1,g)});
    box(0,0,aW*.84*e(),4,2,I);break
   }
   case 'CARTOON': {
    at(0,0,()=>{
     star(8,12,295,15,I,-.1,.64);star(0,0,295,15,A,-.1,.64);
     tx(S,0,0,114,C,378,900)
    },pop(0,.29)*(.98+.04*wave),1,-.093);burst(0,0,350,.12,16);break
   }
   case 'APPLE_BLUR':case 'FLIP3D':case 'TRACKING':case 'POP':case 'SLICE_TEXT':case 'KARAOKE_FILL':
   case 'WORD_RIDE':case 'EMPHASIS_CAM':case 'SPLIT_FLAP':case 'SCRAMBLE':case 'TYPEWRITER': {
    if(T)appear(-140,()=>tag(T,0,0,267,65,B,I,36));
    sequence(S,(v,i,n,x,sz,w)=>{
     const b=by(i,n,.55),g=e(b,.25),h=pop(b,.25),active=timeIndex(n)===i;
     let y=T?35:0,sx=1,sy=1,alpha=1,col=I,label=v;
     switch(k){
      case 'APPLE_BLUR':alpha=g;y+=48*(1-g);break;
      case 'TRACKING':x*=1+.58*(1-e(0,.56));alpha=e(0,.45);break;
      case 'FLIP3D':sy=Math.abs(cos((1-g)*PI*.52));alpha=g;y-=(1-g)*36;col=i%2?A:I;break;
      case 'POP':sx=sy=h;y+=(1-h)*72;col=i===n-1?A:I;break;
      case 'SLICE_TEXT':y+=(1-g)*132*(i%2?-1:1);alpha=g;col=i%2?A:I;break;
      case 'KARAOKE_FILL':col=t>b?A:I;box(x,y+sz*.64,w*g,7,3,A);break;
      case 'WORD_RIDE':y+=(i%2?1:-1)*sz*.19;sx=sy=active?1.12:.91;col=active?A:I;if(active)dot(x,y-sz*.82,9,A);break;
      case 'EMPHASIS_CAM':sx=sy=active?1.03:.89;if(active)at(x,y,()=>corner(w+12,sz*1.44,14));col=active?A:I;alpha=active?1:.58;break;
      case 'SPLIT_FLAP':{
       let R=w+sz*.06,len=sz*1.37;
       box(x,y,R,len,9,active?A:I);box(x,y,R,4,0,active?D:M);
       sy=Math.abs(cos(p(b,.23)*PI));col=active?C:P;alpha=g;break
      }
      case 'SCRAMBLE':if(g<.92){label=String.fromCharCode(35+Math.floor(hash(i+Math.floor(t*19))*53));col=A}break;
      case 'TYPEWRITER':if(t<b)return;
       if((i===n-1&&Math.floor(t*9)%2===0)||(i<n-1&&t<by(i+1,n,.55)))box(x+w/2+12,y,7,sz,3,A);
       break
     }
     at(x,y,()=>{if(k==='APPLE_BLUR'&&g<.985)c.filter='blur('+(1-g)*18*u+'px)';
      c.scale(Math.max(.012,sx),Math.max(.012,sy));tx(label,0,0,sz,col,Math.max(1,w)*1.12,850)
     },1,alpha)
    },146,Math.min(873,aW*.91),k==='SPLIT_FLAP'?.16:.1);break
   }
   case 'SHINE':case 'EMBOSS_FOIL': {
    let foil=k==='EMBOSS_FOIL',x=(p(.08,.7)-.5)*aW;
    if(foil){box(0,0,aW,415,5,I);box(0,0,aW-40,375,0,null,A,2);tx(T,0,-105,38,P)}
    at(0,foil?23:0,()=>{
     let line=foil?A:I;sequence(S,(v,i,n,dx,sz,w)=>{
      let q=clamp(1-Math.abs(dx-x)/170);
      if(foil)tx(v,dx+3,4,sz,D,w*1.04,800,serif);
      tx(v,dx,0,sz,blend(foil?blend(A,P,.18):line,foil?P:A,q),w*1.04,850,foil?serif:sans)
     },149,aW*.82,.08);
     star(x,-76,24+sin(t*PI)*16,4,foil?P:A,t*PI)
    },1,e());break
   }
   case 'NEON': {
    box(0,0,aW,312,40,I);
    at(0,0,()=>{c.shadowColor=A;c.shadowBlur=28*u;tx(S,0,0,133,A,aW*.84);box(0,105,aW*.46,5,3,A)},1,t<.28?(hash(Math.floor(t*29))>.5?1:.32):.88+.12*wave);
    break
   }
   case 'NOTIFY': {
    let dy=117*spread;at(0,0,()=>{
     list.forEach((s,i)=>{let g=e(.03+by(i));at(0,dy*(i-(N-1)/2)+59-(1-g)*122,()=>{
      box(0,0,696,104,28,F,I,2);box(-286,0,60,60,17,i===N-1?A:I);check(-286,0,16,1,i===N-1?C:P);
      tx(s,0,0,43,I,466);dot(293,0,8,A)
     },1,g)});
     tx(T,-141,-dy*1.45,48,I,350);tx(S,182,-dy*1.45,33,A,275)
    },.98,e());break
   }
   case 'LOWER3': {
    at(-uw*.15,uh*.273,()=>{
     let w=aW*.6;box(0,0,w,162,3,P);box(-w/2,0,14,162,2,A);
     at((e() - 1)*145,0,()=>tx(T,0,-32,62,I,w*.86),1,e());
     appear(38,()=>tx(S,0,0,34,M,w*.86),.18)
    },1,e());break
   }
   case 'GLITCH':case 'IMPACT': {
    let j=Math.floor(t*33),gl=k==='GLITCH',f=gl?.16+.84*Math.max(1-p(0,.4),sin(t*13)**12):1-e(0,.46),dy=(hash(j)-.5)*63*f;
    at((hash(j+4)-.5)*64*f,dy,()=>{
     if(gl){tx(S,21*f,3,146,A,aW*.83,900);tx(S,-18*f,0,146,blend(I,A,.45),aW*.83,900)}
     else{box(0,98,aW*.48,12,5,A);burst(0,0,285,0,16)}
     tx(S,0,0,146,I,aW*.83,900)
    },1+f*.15,e(0,.09),dy*.002);break
   }
   case 'GHOST_TYPE': {
    at(-85+155*t,-75,()=>tx(T,0,0,313,L,aW*.9,900),1,e());
    at(52-62*t,42,()=>tx(S,0,0,134,I,aW*.8),1,e(.15));
    dot(0,181,11,A);break
   }
   case 'LOCKUP': {
    tx(T,0,-72,45,A,aW*.48);tx(S,0,23,103,I,aW*.55);
    list.forEach((s,i)=>{let dir=i%2?1:-1,y=i<2?-1:1,g=stagger(i);
     at(0,0,()=>{path([[dir*185,y*49],[dir*268,y*172],[dir*358,y*172]],M,3);dot(dir*185,y*49,7,A);tx(s,dir*321,y*219,37,I,164)},1,g)
    });break
   }
   case 'DIFFUSE': {
    for(let j=0;j<3;j++){
     let x=cos(phase*.36+TAU*j/3)*133,y=sin(phase*.36+TAU*j/3)*73;
     let g=c.createRadialGradient(x,y,0,x,y,257);g.addColorStop(0,(j===2?D:A)+'7f');g.addColorStop(1,A+'00');dot(x,y,257,g)
    }tx(T,0,-94,39,I);appear(25,()=>tx(S,0,0,139,I,aW*.75));break
   }
   case 'ODOMETER':case 'DONUT':case 'GLASS':case 'DROP_STACK':case 'POUR_FILL':case 'ORBIT_NUMBER':case 'CUBE_NUMBER':case 'GLASS_NUMBER':case 'KEY_CARD':case 'DIAL':return metric(k);
   case 'CITE_QUOTE':case 'SHARE_CARD':return quotes(k);
   case 'LIST_STACK':case 'POLL_CARD':case 'HANDWRITE':return checks(k);
   case 'STEPS':case 'CHAPTER_BAR':case 'WIRE_RESOLVE':return flow(k);
   case 'TERM_CARD':case 'QUESTION_CARD':return terms(k);
   case 'WORD_SWAP':case 'SUSPENSE':case 'BLANK_FILL':case 'COUNTDOWN': {
    let ix=timeIndex(N,.61),s=k==='WORD_SWAP'?t>.76?S:list[ix]:k==='SUSPENSE'&&t<.52?'…':k==='COUNTDOWN'&&t<.63?String(3-Math.floor(t/.21)):k==='BLANK_FILL'?S.replace(/_+/,t<.48?'____':list[0]||''):S;
    top(T,-166);
    if(k==='COUNTDOWN')arc(0,49,157,-PI/2,-PI/2+TAU*p(0,.64),A,8);
    let hit=k==='COUNTDOWN'?Math.min(.63,Math.floor(t/.21)*.21):k==='WORD_SWAP'?t>.76?.76:ix*.61/N:k==='SUSPENSE'?.52:.48;
    at(0,47,()=>tx(s,0,0,k==='COUNTDOWN'?118:135,I,k==='COUNTDOWN'?254:aW*.89,900),.86+.14*pop(hit,.19),e());
    if(k==='BLANK_FILL'&&t>.48)box(110,142,216*e(.48,.2),8,4,A);
    if(k==='WORD_SWAP')list.forEach((s,i)=>dot((i-1)*31,174,7,ix===i?A:L));
    if(k==='SUSPENSE'||k==='COUNTDOWN')burst(0,30,208,hit,18);
    break
   }
   case 'TEXT_PAGES': {
    let arr=lines(S,1);
    arr.forEach((s,i)=>{let g=e(.03+i*.3,.34),y=(i-(arr.length-1)/2)*161*spread;
     at((i?1:-1)*(1-g)*188,y,()=>{box(0,0,aW*.92,148,6,i?A:I);tx(s,0,0,91,i?C:P,aW*.83)},1,g)
    });break
   }
   case 'VERTICAL_TITLE': {
    let arr=chars(S),step=Math.min(136,uh*.7/Math.max(1,arr.length));
    arr.forEach((s,i)=>at(42,(i-(arr.length-1)/2)*step,()=>tx(s,0,0,step*.84,I,170,700,serif),1,stagger(i,arr.length,.51)));
    box(-76,0,3,step*arr.length,0,A);let a=chars(T),h=Math.min(42,uh*.56/a.length);
    a.forEach((s,i)=>tx(s,-138,(i-(a.length-1)/2)*h,h*.9,A,65,600,serif));break
   }
   case 'FLYING_WORDS':
    list.forEach((s,i)=>{let q=p(by(i,N,.48),.47);at((q-.5)*aW*1.08,(i%2?1:-1)*(116+i*19),()=>tx(s,0,0,80,i%2?M:A,256),.48+q*1.31,sin(q*PI),-.18+q*.22)});
    at(0,0,()=>tx(S,0,0,120,I,aW*.82),.77+.23*pop(.22),e(.14));break;
   case 'SCRIBBLE':
    tx(T,0,-153,46,A);tx(S,0,-7,114,I,aW*.82);
    path([[-284,82],[207*e() - 200*(1-e()),67],[312*e(),83]],A,7);
    list.forEach((s,i)=>at(145+i*156,166,()=>{eMark(0,0,218,98,e(.26),A);tx(s,0,0,43,I,188)},1,e(.22),-.12));break;
   case 'SEARCH_BOX': {
    box(0,-95,736,128,64,P,I,4);dot(-299,-101,21,null,A,6);ln(-284,-86,-265,-67,A,6);
    let s=chars(S),n=Math.ceil(s.length*p(0,.52));tx(s.slice(0,n).join(''),17,-95,54,I,551);
    list.forEach((s,i)=>at(0,39+i*83,()=>{tx(s,0,0,39,M,550);arrow(250,13,281,-15,A,3);box(0,39,597,2,0,L)},1,e(.25+i*.13)));
    break
   }
   case 'OPENER':case 'NEXT_TEASER':
    at(0,-112,()=>tag(T,0,0,357,84,A,C,45),pop());
    appear(15,()=>tx(S,0,0,105,I,aW*.91),.11);
    if(N)list.forEach((s,i)=>at((i-(N-1)/2)*224,158,()=>tag(s,0,0,196,74,B,I,38),pop(.26+i*.074)));
    else box(0,147,642*e(.19,.52),5,2,A);
    break;
   case 'TOPPLE': {
    top(T);list.forEach((s,i)=>{
     let x=(i-(N-1)/2)*181-45,g=sm(.08+i*.16,.24);
     at(x,104,()=>{box(0,-104,96,208,15,i===N-1?A:I);dot(0,-162,13,i===N-1?C:P)},1,1,.92*g);
     tx(s,x+29,158,37,I,178)
    });appear(239,()=>tx(S,0,0,39,A),.48);break
   }
   case 'RACK_FOCUS':case 'VERSUS_SLAM':case 'MYTH_BUST':case 'STRIKE_FIX':return duo(k);
   case 'WEIGHT_BREATH':
    top(T,-152);at(0,12,()=>tx(S,0,0,122,I,aW*.72,Math.round(320+580*wave)),.93+.17*wave);
    box(0,155,317+239*wave,8,4,A);break;
   case 'STAMP_PRESS':
    tx(T,0,-153,54,I);at(0,34,()=>{box(0,0,493,185,22,null,A,11);box(0,0,454,149,10,null,A,3);tx(S,0,0,96,A,418)},1+.72*(1-pop(.07,.23)),e(.07,.16),-.16);burst(0,30,217,.18,14);break;
   case 'INK_REVEAL':
    tx(T,0,-163,44,I,aW,600,serif);
    for(let i=0;i<41;i++){let x=-345+i*17,y=37+(hash(i)-.5)*45,r=(62+hash(i+24)*56)*e(i*.012,.17);
     dot(x,y,r,I);dot(x,y-127+hash(i+10)*248,r*hash(i+8)*.09,A)}
    appear(32,()=>tx(S,0,0,114,P,582,700,serif),.32);break;
   case 'SPOTLIGHT_STAGE': {
    box(0,0,aW,491,13,I);let reach=264*e();
    path([[-45,-244],[45,-244],[reach,243],[-reach,243]],null,0,M,true);
    tx(T,0,-147,43,P,410);appear(-13,()=>tx(S,0,0,84,P,479),.15);
    list.forEach((s,i)=>at((i-(N-1)/2)*219,153,()=>tag(s,0,0,188,70,B,I),1,stagger(i)));break
   }
   case 'STACK_SLAM':case 'ECHO_WORDS': {
    let sl=k==='STACK_SLAM',arr=sl?lines(S,1):[S,S,S,S,S];
    arr.forEach((s,i)=>{let y=(i-(arr.length-1)/2)*(sl?137:84)*spread,f=stagger(i,arr.length);
     at(sl?0:(i-2)*20*wave,y-(1-f)*105,()=>tx(s,0,0,sl?112:83,sl?i?A:I:i===2?I:A,aW*.86,900),sl?1+(1-f)*.45:1,f*(sl?1:1-.38*Math.abs(i-2)))
    });break
   }
   case 'BLUR_FOCUS':
    at(0,0,()=>{let blur=1-e(0,.57);if(blur>.005)c.filter='blur('+(25*u*blur)+'px)';tx(S,0,0,131,I,aW*.83)},1+.24*(1-e(0,.61)),e());
    at(0,0,()=>corner(aW*.9,261,45,A),1+.14*(1-e()));break
  }
 }


 function metric(k){
  let percent=clamp(Math.abs(V)/100),f=e(.04,.64),amount=V+U,show=serial(V)+U;
  switch(k){
   case 'ODOMETER':case 'FLIP': {
    let bank=k==='FLIP';top(T,-177);
    sequence(amount,(s,i,n,x,sz,w)=>{
     let d=by(i,n,.27),g=e(d,.4),size=w+sz*.18;
     box(x,18,size,sz*1.43,13,bank?I:i===n-1?A:B);
     if(bank)box(x,18,size,4,0,M);
     let label=/\d/.test(s)&&g<1?(+s+Math.floor((1-g)*19))%10:s;
     at(x,18,()=>{if(bank)c.scale(1,.28+.72*Math.abs(cos(g*PI*4)));
      tx(label,0,bank?0:(1-g)*sin(t*39)*42,sz*.87,bank?P:i===n-1?C:I,size*.82,850,mono)},1,e(d,.19))
    },127,aW*.82,.29);break
   }
   case 'DONUT':case 'RING':case 'DONUT-PROGRESS': {
    let ring=k==='RING',single=k==='DONUT',x=single||tall?0:-193,y=tall?-70:0;
    at(x,y,()=>{
     arc(0,0,163,0,TAU,L,ring?18:38);arc(0,0,163,-PI/2,-PI/2+TAU*percent*f,A,ring?18:38);
     if(ring){dot(...ray(0,0,163,-PI/2+TAU*percent*f),14,A);for(let j=0;j<60;j++)ln(...ray(0,0,191,j*TAU/60),...ray(0,0,199,j*TAU/60),M,2)}
     tx(show,0,single?-23:0,87,I,251);if(single)tx(T,0,55,32,M,221)
    },.92+.08*pop());
    if(!single)at(tall?0:222,tall?237:0,()=>{tx(T,0,S?-39:0,59,I,356);tx(S,0,47,35,M,355);box(0,S?109:79,103*e(),6,3,A)},1,e(.1));
    break
   }
   case 'GLASS':case 'GLASS_NUMBER': {
    let slab=k==='GLASS';dot(-194,-86,101+12*wave,B);dot(171,48,132-21*wave,A);
    at(0,0,()=>{
     let g=c.createLinearGradient(-283,-175,300,190);g.addColorStop(0,P+'db');g.addColorStop(.5,B+'af');g.addColorStop(1,F+'e4');
     box(0,0,658,375,44,g,I,2);ln(-264,-164,129,-164,P,4);
     tx(T,0,-101,42,I,534);tx(slab?show:amount,0,21,122,I,568,850);
     if(slab){box(0,129,502,16,8,P);box(-251+251*percent*f,129,502*percent*f,16,8,A)}
     else star(-259+505*f,-49,27,4,A,.19)
    },.79+.21*pop(0,.42),e());break
   }
   case 'DROP_STACK': {
    let n=Math.min(28,Math.max(1,Math.round(Math.abs(V)))),cols=Math.min(7,n),rows=Math.ceil(n/cols);
    top(T,-236);tx(show,0,-104,88,I,527);
    for(let i=0;i<n;i++){
     let g=pop(by(i,n,.57),.24),y=(rows/2-Math.floor(i/cols))*54+68;at(((i%cols)-(cols-1)/2)*89,y-275*(1-g),()=>box(0,0,80,46,6,i%3?A:D),1,g)
    }ln(-332,205,332,205,I);break
   }
   case 'POUR_FILL': {
    top(T,-245);let v=percent*f,d=197-307*v;
    box(0,44,353,311,24,null,I,5);c.save();c.beginPath();c.roundRect(-169,-104,338,295,17);c.clip();
    let pts=[[-169,206]];for(let j=0;j<=52;j++)pts.push([-169+j*338/52,d+sin(j*.18+phase*2)*7]);
    pts.push([169,206]);path(pts,null,0,A,true);c.restore();
    tag(show,0,43,278,103,I,P,66);break
   }
   case 'ORBIT_NUMBER': {
    tx(T,0,-59,41,I,352);tx(amount,0,46,112,A,386);
    c.beginPath();c.ellipse(0,0,289,195,0,0,TAU);style(null,L,3);
    list.forEach((s,i)=>{let a=TAU*i/N+phase*.33;at(cos(a)*289,sin(a)*195,()=>tag(s,0,0,168,69,i%2?I:A,i%2?P:C,34),pop(i*.048))});break
   }
   case 'CUBE_NUMBER': {
    top(T,-186);sequence(amount,(s,i,n,x,sz,w)=>{
     let z=pop(by(i,n,.32),.31),h=sz*1.25,w1=w+18;at(x,31-(1-z)*288,()=>{
      box(13,16,w1,h,12,I);box(0,0,w1,h,12,i%2?P:A,I,3);tx(s,0,0,sz*.92,i%2?I:C,w)
     },1,z,(1-z)*.22)
    },144,aW*.88,.32);break
   }
   case 'KEY_CARD':
    at(0,0,()=>{card(668,356);tag(T,0,-96,418,76,I,P,40);tx(amount,0,47,147,A,556);star(289,-135,32,4,A,t*PI)},pop(0,.34));break;
   case 'DIAL': {
    tx(T,0,210,44,I,476);let a=PI+p(.03,.64)*PI*percent;
    arc(0,86,233,PI,TAU,L,24);arc(0,86,233,PI,a,A,24);
    for(let i=0;i<=20;i++)ln(...ray(0,86,i%5===0?183:195,PI+PI*i/20),...ray(0,86,208,PI+PI*i/20),I,i%5===0?4:2);
    ln(0,86,...ray(0,86,154,a),A,10);dot(0,86,18,I);tx(show,0,-224,70,I,581);break
   }
   case 'NUMBER-COUNTER':case 'METRIC-PULSE':case 'COMPACT-NUMBER-CALLOUT':case 'BIG-NUMBER-CARD':
   case 'SOURCE-CITATION-CARD':case 'NUMBER-IMPACT':case 'STAT-PROOF': {
    let pulse=k==='METRIC-PULSE',carded=['BIG-NUMBER-CARD','SOURCE-CITATION-CARD','STAT-PROOF'].includes(k),scale=k==='NUMBER-IMPACT',compact=k==='COMPACT-NUMBER-CALLOUT',proof=k==='STAT-PROOF';
    at(0,0,()=>{
     if(carded){card(747,465,20);box(-336,-175,12,54,4,A)}
     if(compact)burst(0,0,269,.09,21);
     if(pulse)path([[-351,0],[-219,0],[-148,-58],[-104,42],[-64,-102],[15,55],[62,-19],[156,0],[351,0]],B,11);
     tx(T,0,-161,49,I,596);
     if(o.date)tx(o.date,275,-162,31,A,107);
     at(0,scale?-39:0,()=>tx(compact||carded?amount:show,0,0,compact?203:147,A,656,900),pulse?1+.04*sin(phase*3):.9+.1*pop(),e());
     if(scale){
      for(let j=0;j<=40;j++)box(-316+j*15.8,83,6,j%5?26:47,3,j/40<=percent*f?A:L);
      dot(-316+632*percent*f,40,8,I)
     }
     if(proof){box(0,143,440*e(.14),4,2,L);dot(197,143,33,A);check(197,143,18,p(.28,.24),C)}
     else tx(S,0,scale?177:152,41,I,668,550)
    },carded?.92+.08*pop():1,e());break
   }
  }
 }
 function quotes(k){
  let share=k==='SHARE_CARD',quote=k==='QUOTE-CARD',lock=k==='QUOTE-LOCKUP',color=share?P:I;
  at(0,0,()=>{
   if(share)box(0,0,769,480,28,I);
   else if(quote)card(784,476,13);
   if(lock){box(-373,0,11,276*e(),4,A);box(373,0,11,276*e(),4,A)}
   tx('\u201c',-304,-93,155,A,111,800,serif);
   if(!lock)tx(T,45,-138,39,share?B:M,514);
   let arr=lines(S,8);arr.forEach((s,i)=>appear((i-(arr.length-1)/2)*78,()=>tx(s,0,0,67,color,661,720,serif),.075+i*.16));
   if(o.author)appear(157,()=>{ln(-173,0,-97,0,A,4);tx(o.author,52,0,36,M,255)},.28);
   else{box(0,147,211*e(.14),6,3,A);if(share)star(286,157,31,4,B)}
  },.92+.08*pop(),e())
 }


 function checks(k){
  let hand=k==='HANDWRITE',poll=k==='POLL_CARD',pin=k==='PIN-BOARD',listMode=k==='LIST_STACK',basic=k==='simple',tick=k==='CHECKLIST',z=uh*.7/(N+1),dy=Math.min(z,115*spread),b=basic?0:S?0:42;
  at(0,0,()=>{
   if(hand){card(681,552,8);for(let j=0;j<10;j++)box(0,-222+j*50,609,2,0,L)}
   if(T)tx(T,0,hand?-201:-dy*(N+1)*.5+b,49,I,639,760,hand?serif:sans);
   list.forEach((s,i)=>{
    let g=stagger(i),h=sm(.12+by(i),.18),y=(i-(N-1)/2)*(hand?97:dy)+b;
    at((1-g)*(i%2?114:-114),y,()=>{
     if(hand){tx(s,0,0,50,I,516,700,serif);path([[-136,39],[h*259-136,34]],A,4);return}
     if(pin){box(0,7,654,89,5,L);box(0,0,654,89,5,i%2?P:B,I,2);dot(-279,-22,10,A)}
     else if(poll){box(0,0,654,90,45,L);let w=647*h*(.72-i*.17);box(-324+w/2,0,w,84,42,B);dot(-278,0,15,i===0?A:P,I,2)}
     else if(listMode){box(0,0,664,91,15,i===N-1?A:I);tx(String(i+1).padStart(2,'0'),-269,0,35,i===N-1?C:B,72)}
     else {
      if(!basic)box(0,0,675,93,tick?44:12,F,L,2);
      box(-263,0,52,52,tick?26:11,h>.4?A:P,A,3);check(-263,0,17,h,C)
     }
     tx(s,25,0,46,listMode?i===N-1?C:P:I,501)
    },1,g,pin?(i%2?.035:-.028):0)
   });
   if(S)appear(hand?202:dy*(N+1)*.5,()=>tag(S,0,0,275,58,A,C,32),.39)
  },hand&&wide?1:hand?1.07:1,e(),hand?-.05:0)
 }
 function flow(k){
  let chapter=k==='CHAPTER_BAR'||k==='CHAPTER-BAR',wire=k==='WIRE_RESOLVE',timeline=k==='TIMELINE-SCAN'||k==='STEP-TIMELINE',cause=k==='CAUSE-CHAIN',iteration=k==='ITERATION-LOOP',vertical=tall&&!chapter&&!iteration,
   y0=chapter?uh*.324:0,dx=Math.min(aW*.89/Math.max(1,N),311),dy=200;
  if(iteration){
   top(T,-249);tx(S,0,1,34,I,315);
   list.forEach((s,i)=>{let a=TAU*i/N-PI/2,b=a+TAU/N,pt=g=>[cos(g)*270,sin(g)*143];
    let g=stagger(i),a1=a+.31,a2=a1+(b-.32-a1)*g;
    path(Array.from({length:20},(_,j)=>pt(a1+(a2-a1)*j/19)),A,4);
    if(g>.9)arrow(...pt(a2-.08),...pt(a2),A,4);
    at(...pt(a),()=>tag(s,0,0,175,66,i%2?B:I,i%2?I:P,35),g)
   });return
  }
  if(chapter){
   if(T){tx(T,-173,y0-112,47,I,331);tx(S,154,y0-112,38,A,273)}
   const len=dx*N;box(0,y0,len,8,4,L);box(-len/2+t*len/2,y0,len*t,8,4,A);
   list.forEach((s,i)=>{let x=(i-(N-1)/2)*dx,active=i===timeIndex(N,.93,0);
    tx(s,x,y0-44,active?42:36,active?A:I,dx*.85);dot(x,y0,active?9:5,active?A:M)
   });return
  }
  let headline=vertical?-dy*(N+1)/2-36:-215;
  if(T)top(T,headline);
  if(timeline){
   let span=(N-1)*(vertical?dy:dx);
   if(vertical){ln(-139,-span/2,-139,span/2,L,6);ln(-139,-span/2,-139,-span/2+span*e(.05,.71),A,6)}
   else {ln(-span/2,1,span/2,1,L,6);ln(-span/2,1,-span/2+span*e(.05,.71),1,A,6)}
  }
  list.forEach((s,i)=>{
   let [v,h]=s.split('|'),g=stagger(i),x=vertical?0:(i-(N-1)/2)*dx,y=vertical?(i-(N-1)/2)*dy:0;
   at(x,y,()=>{
    if(timeline){dot(vertical?-139:0,0,16,A);dot(vertical?-139:0,0,7,P);
     tx(v,vertical?68:0,h?-48:vertical?0:66,40,I,vertical?355:dx*.88);if(h)tx(h,vertical?68:0,54,33,M,vertical?355:dx*.88);return
    }
    let w=vertical?428:dx*.81;
    box(0,0,w,129,wire?0:cause?64:19,wire?null:i===N-1?A:B,wire?I:null,3);
    if(wire)for(let j of [-1,1])for(let k of [-1,1])box(j*w/2,k*64,12,12,0,A);
    tx(v,0,h?-24:0,43,wire?I:i===N-1?C:I,w*.83);
    if(h)tx(h,0,27,26,i===N-1?C:M,w*.9,530);
    if(i<N-1){if(vertical)arrow(0,79,0,116,A);else arrow(w/2+8,0,dx-w/2-9,0,A)}
   },.86+.14*g,g)
  });
  if(S)appear(-headline-5,()=>tx(S,0,0,42,A,611),.41)
 }
 function terms(k){
  let question=k==='QUESTION_CARD',spot=k==='CONCEPT-SPOTLIGHT',mark=k==='KEY-POINT-MARKER',term=k==='TERM-CARD';
  at(0,0,()=>{
   if(!mark)card(762,417,question?44:15);
   if(question)tx('?',-292,-75,116,A,90,900,serif);
   if(spot)at(0,-82,()=>eMark(0,0,425,135,e(.08),A));
   tx(T,question?46:0,-87,question?58:64,term?A:I,question?555:661);
   if(!spot&&!mark)box(0,-13,631*e(.05),3,1,term?A:L);
   if(k==='TERM_CARD')box(0,-13,158*e(.09),7,3,A);
   if(mark)box(0,73,651*e(.14),47,4,B);
   appear(54,()=>tx(S,0,0,mark?76:50,I,665),.16);
   list.forEach((v,i)=>appear(139+i*31,()=>tx(v,0,0,31,M,570),.26));
   if(term)path([[-323,-163],[-323,-91],[-286,-117],[-253,-91],[-253,-163]],null,0,A,true)
  },.92+.08*pop(),e())
 }



 function duo(k){
  let vs=k==='VERSUS_SLAM'||k==='VERSUS-CARD'||k==='STAT-DUEL',cross=k==='STRIKE_FIX'||k==='MYTH_BUST'||k==='MYTH-FACT-SWAP',rack=k==='RACK_FOCUS',stat=vals.length>0,vertical=tall&&!cross,choice=k==='MODE-CHOICE-COMPARE';
  if(T)top(T,vertical?-412:-214);
  list.forEach((s,i)=>{
   const [a,b]=s.split('|'),g=pop((cross?.31:.09)*i,.32),sign=i?1:-1,
    y=vertical?sign*171:0,x=vertical?0:sign*217,focus=(i===0?1:0)+sign*sm(.25,.31);
   at(x+sign*(1-g)*(vs?184:71),y,()=>{
    if(rack){if(focus<.99)c.filter='blur('+14*(1-focus)*u+'px)';tx(a,0,0,83,i?A:I,329);return}
    if(cross){
     tx(a,0,0,76,i?I:M,361);
     if(i===0)ln(-169,14,-169+335*e(.17,.24),-16,A,9);
     else if(k!=='STRIKE_FIX')eMark(0,0,372,147,e(.39),A);
     else check(0,74,21,p(.41,.21),A);
     return
    }
    let w=vertical?530:356;
    box(0,0,w,232,choice?49:17,i?A:B,choice?I:null,3);
    tx(a,0,stat?-56:b?-38:0,stat?35:62,i?C:I,w*.83);
    if(b)tx(b,0,43,36,i?C:M,w*.83);
    if(stat)tx(serial(vals[i]||0)+U,0,31,86,i?C:I,w*.84,900)
   },rack?.74+.26*focus:.87+.13*g,g)
  });
  if(vs)at(0,0,()=>{dot(0,0,55,I);tx('VS',0,0,42,P,88,900)},pop(.19,.2),1,-.13);
  else if(!rack&&!cross)at(0,0,()=>arrow(-20,0,20,0,I,5),e(.22),1,vertical?PI/2:0);
  if(S)appear(vertical?397:207,()=>tx(S,0,0,43,I,668),.3);
 }
 function chart(k){
  let waterfall=k==='WATERFALL-BRIDGE',rank=k==='TOP-RANK-LIST'||k==='RANK-BARS',horizontal=rank||k==='HORIZONTAL-BAR-COMPARE',line=k==='LINE-CHART-DRAW'||k==='GROWTH-CURVE'||k==='TURNING-POINT-LINE',turn=k==='TURNING-POINT-LINE',delta=k==='GROWTH-BARS',
   values=turn?[19,17,21,23,38,63,81]:vals,n=values.length,scale=Math.max(1,waterfall?values.reduce((a,v)=>a+Math.abs(v),0):Math.max(...values.map(Math.abs))),
   w=Math.min(aW*.83,775),h=tall?413:232,base=h*.5+19,dy=tall?329:227,dx=w/Math.max(1,n),f=e(.05,.7);
  top(T,-dy-21);
  if(S)appear(dy+14,()=>tx(S,0,0,35,M,w),.22);
  if(horizontal){
   const rows=values.map((v,i)=>({v,s:list[i]}));if(rank)rows.sort((a,b)=>b.v-a.v);
   rows.forEach(({s,v},i)=>{
    let y=(i-(n-1)/2)*(tall?145:104)+15,sw=w*.52*growing(i)*Math.abs(v)/scale;
    tx(s,-w*.35,y,36,I,155);box(w*.057,y,w*.52,33,16,L);box(-w*.203+sw/2,y,sw,33,16,i===0?A:D);
    tx(v+U,w*.433,y,35,I,113);
    if(rank){dot(-w*.53,y,24,i?I:A);tx(i+1,-w*.53,y,26,i?P:C,38)}
   });return
  }
  function growing(i){return e(.06+by(i,n,.29),.44)}
  for(let j=0;j<4;j++)ln(-w/2,base-h*j/3,w/2,base-h*j/3,L,j===0?4:2);
  let sum=0,pts=[];
  values.forEach((v,i)=>{
   let x=(i-(n-1)/2)*dx,hh=h*Math.abs(v)/scale,off=waterfall?h*sum/scale:0,g=growing(i),y=base-hh*g-off;
   if(line){pts.push([x,base-hh])}
   else {
    box(x,base-hh*g/2-off,dx*.51,hh*g,9,i===n-1?A:blend(B,A,.28+i*.18));
    if(waterfall&&i<n-1)ln(x+dx*.255,y,x+dx*.745,y,M,2);
    tx(v+U,x,y-34,33,I,dx*.91);
   }
   if(!turn)tx(list[i],x,base+36,31,I,dx*.94);
   sum+=Math.abs(v)
  });
  if(delta&&n>1){
   let x1=-dx/2,x2=dx/2,y1=base-h*Math.abs(values[0])/scale-63,y2=base-h*Math.abs(values[1])/scale-63;
   at(0,0,()=>{arrow(x1,y1,x2,y2,A,5);
    if(values[0]!==0){let percent=Math.round((values[1]-values[0])*100/Math.abs(values[0]));tag((percent>0?'+':'')+percent+'%',0,(y1+y2)*.5,141,50,I,P,28)}
   },1,e(.38,.27))
  }
  if(line&&n){
   let i=Math.floor(f*(n-1)),points=pts.slice(0,i+1),v=f*(n-1)-i;
   if(i<n-1)points.push(pts[i].map((k,j)=>k+(pts[i+1][j]-k)*v));
   path(points,A,7);dot(...points[points.length-1],11,A);
   if(turn&&f>.5){let [x,y]=pts[3];ln(x,y,x,y-109,M,3);tag(list[0],x,y-135,227,61,I,P,32)}
   pts.forEach(([x,y],j)=>{if(j<=i){dot(x,y,9,P,A,5);if(!turn)tx(values[j]+U,x,y-37,33,I,dx*.85)}})
  }
 }
 function proportions(k){
  let radar=k==='RADAR-PROFILE',donut=k==='DONUT-SPLIT',sum=vals.reduce((a,v)=>a+Math.abs(v),0)||1,
   colors=[A,I,blend(I,A,.46),M,blend(I,P,.64)],h=e(.04,.76),x=tall?0:-192,y=tall?-88:43;
  top(T,tall?-414:-257);
  if(radar){
   at(0,55,()=>{
    let r=tall?205:151;
    let points=(g,byValue=false)=>list.map((s,i)=>ray(0,0,r*g*(byValue?clamp(vals[i]/100):1),i*TAU/N-PI/2));
    for(let j=1;j<=4;j++)path(points(j/4),L,3,null,true);
    points(1).forEach(pt=>ln(0,0,...pt,L,2));
    let marks=points(h,true);path(marks,A,5,A+'44',true);marks.forEach(pt=>dot(...pt,8,A));
    points(1.34).forEach(([x,y],i)=>{tx(list[i],x,y-7,29,I,127);tx(vals[i],x,y+22,22,A,95)})
   });return
  }
  list.forEach((s,i)=>{let yy=(i-(N-1)/2)*77+(tall?288:34);
   at(tall?0:218,yy,()=>{dot(-142,0,12,colors[i%5]);tx(s,-52,0,37,I,130);tx((vals[i]||0)+U,88,0,37,M,133)},1,stagger(i))
  });
  at(x,y,()=>{
   let sums=[],v=0;vals.forEach(n=>sums.push(v+=Math.abs(n)/sum));
   if(donut){
    c.lineCap='butt';let a=0;
    sums.forEach((value,i)=>{arc(0,0,134,TAU*(a+.005)-PI/2,TAU*(Math.min(value,h)-.005)-PI/2,colors[i%5],61);a=value});
    tx(sum+U,0,0,49,I,172)
   }else{
    for(let j=0;j<100;j++){
     let i=sums.findIndex(value=>value>j/100);
     box((j%10-4.5)*34,(Math.floor(j/10)-4.5)*34,28,28,6,j<100*h?colors[Math.max(i,0)%5]:L)
    }
   }
  })
 }
 function data(){
  let k=id.slice(3);
  switch(k){
   case 'BAR-CHART-GROW':case 'LINE-CHART-DRAW':case 'HORIZONTAL-BAR-COMPARE':case 'TOP-RANK-LIST':case 'TURNING-POINT-LINE':return chart(k);
   case 'NUMBER-COUNTER':case 'METRIC-PULSE':case 'BIG-NUMBER-CARD':case 'SOURCE-CITATION-CARD':case 'NUMBER-IMPACT':case 'COMPACT-NUMBER-CALLOUT':case 'DONUT-PROGRESS':return metric(k);
   case 'BEFORE-AFTER-STAT':case 'STAT-DUEL':case 'STATUS-SPLIT':case 'MYTH-FACT-SWAP':case 'MODE-CHOICE-COMPARE':return duo(k);
   case 'CONCEPT-SPOTLIGHT':case 'KEY-POINT-MARKER':return terms(k);
   case 'THREE-STEP-FLOW':case 'TIMELINE-SCAN':case 'CAUSE-CHAIN':case 'ITERATION-LOOP':return flow(k);
   case 'CHECKLIST-POP':return checks(k);
   case 'QUOTE-CARD':return quotes(k);
   case 'KEYWORD-BLAST':
    burst(0,-48,263,.035,25);at(0,-52,()=>tx(T,0,0,126,I,aW*.76,900),pop(.02,.29));
    appear(105,()=>tag(S,0,0,627,87,A,C,43),.22);break;
   case 'CHAPTER-TITLE': {
    let s=String(V).padStart(2,'0');

    at(tall?0:-270,tall?-154:0,()=>tx(s,0,0,217,A,244,850,serif),pop(0,.4));
    at(tall?0:153,tall?123:0,()=>{
     tx(T,0,-44,83,I,494);tx(S,0,59,38,M,465);
     if(tall)box(0,-126,413*e(.08),4,2,A);
     else box(-272,0,5,193*e(.08),2,A)
    },1,e(.12));break
   }
  }
 }
 function panels(){
  let k=id.slice(3);
  switch(k){
   case 'CHAPTER-BAR':case 'STEP-TIMELINE':return flow(k);
   case 'PIN-BOARD':case 'CHECKLIST':return checks(k);
   case 'STAT-PROOF':return metric(k);
   case 'RING-METRIC':return metric('RING');
   case 'ODOMETER':return metric('FLIP');
   case 'RANK-BARS':case 'GROWTH-CURVE':case 'GROWTH-BARS':case 'WATERFALL-BRIDGE':return chart(k);
   case 'DONUT-SPLIT':case 'RADAR-PROFILE':case 'WAFFLE-FILL':return proportions(k);
   case 'VERSUS-CARD':return duo(k);
   case 'QUOTE-LOCKUP':return quotes(k);
   case 'TERM-CARD':return terms(k);
   case 'CAPTION-TRACK': {
    let s=S.split('*'),strings=s.join('');font(100);let size=Math.min(73,aW*.88*100/(c.measureText(strings).width||1));font(size);
    let widths=s.map(v=>c.measureText(v).width),x=-widths.reduce((u,v)=>u+v,0)/2,y=uh*.26;
    at(0,y,()=>{
     s.forEach((v,i)=>{let w=widths[i];
      if(i%2)box(x+w/2,size*.31,w*1.02*e(.17),size*.54,3,B);
      tx(v,x+w/2,0,size,i%2?A:I,w*.98);x+=w
     });tx(o.en,0,75,35,M,aW*.84,600)
    },1,e());break
   }
   case 'PUNCH-PILL':
    at(0,0,()=>{box(4,8,735,156,78,I);box(0,0,735,156,78,A);star(-292,0,35,4,C,phase*.22);tx(T,44,0,64,C,543)},pop(0,.31));break;
   case 'BLUR-TEXT':case 'TYPE-SHIFT': {
    let blur=k==='BLUR-TEXT';list.forEach((s,i)=>{let g=stagger(i),dir=i%2?1:-1;
     at(blur?0:dir*((1-g)*274+103),(i-(N-1)/2)*135*spread,()=>{
      if(blur&&g<.99)c.filter='blur('+23*u*(1-g)+'px)';
      tx(s,0,0,123,i%2?A:I,aW*.71,900);
      if(!blur&&i%2)box(0,79,484*g,6,3,A)
     },.86+.14*g,g)
    });break
   }
   case 'ENTITY-CHIPS':
    at(0,uh*.26,()=>{
     box(0,0,582,138,69,I);dot(-212,0,52,A);star(-212,0,30,4,C);
     tx(T,43,-27,47,P,365);tx(S,43,30,31,L,363)
    },.92+.08*pop(),e());break;
   case 'TERMINAL-3D':
    at(0,0,()=>{
     box(20,21,706,432,22,A);box(0,0,706,432,23,I);box(0,-125,660,2,1,M);
     for(let i=0;i<3;i++)dot(-292+27*i,-168,8,i?P:A);tx(T,0,-167,34,P,362);
     list.forEach((s,i)=>{let g=p(.04+by(i,N,.54),.23),ch=chars(s),label=ch.slice(0,Math.ceil(g*ch.length)).join('');
      tx(label,0,-59+i*92,48,P,553,600,mono);
      if(g>0&&(g<1||i===N-1&&sin(phase*5)>0))box(252,-59+i*92,9,44,1,A)
     })
    },.78+.22*e(),e(),-.062+.05*e());break
  }
 }
}
window.motion148=render;
})();
