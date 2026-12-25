/* Главный экран: анимация логотипа и сборка дивана при прокрутке */
const NF=32; /* кадры сборки дивана, рендер из blender/sofa.py */
const cv=$('cv'),cx=cv.getContext('2d'),buf=document.createElement('canvas'),bx=buf.getContext('2d');
const F=Array(NF),FI={},PIECES=[];
let W,H,D,box,lb,cur=0,tgt=0,wipe=null,dirty=true,start=0,visible=true,ready=false;
const M={x:.5,y:.4,sx:.5,sy:.4,on:false};

const load=p=>new Promise(r=>{const m=new Image();m.onload=()=>r(m);m.onerror=()=>r(null);m.src=p});
const pad=i=>String(i).padStart(3,'0'),two=i=>String(i).padStart(2,'0');
const clamp=v=>v<0?0:v>1?1:v;
const outExpo=t=>t>=1?1:1-Math.pow(2,-10*t);
const outBack=t=>{const c=2.2;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};

/* осколки для больших букв */
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function shards(w,h){const cols=4,rows=5,P=[];
 for(let r=0;r<=rows;r++){P[r]=[];for(let c=0;c<=cols;c++)P[r][c]=[c/cols*w+(c>0&&c<cols?(rnd()-.5)*w/cols*.7:0),r/rows*h+(r>0&&r<rows?(rnd()-.5)*h/rows*.7:0)]}
 const out=[];
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const a=P[r][c],b=P[r][c+1],d=P[r+1][c],e=P[r+1][c+1];
  for(const t of[[a,b,e],[a,e,d]]){const g=rnd()*6.283,R=500+rnd()*900;
   out.push({t,mx:(t[0][0]+t[1][0]+t[2][0])/3,my:(t[0][1]+t[1][1]+t[2][1])/3,dx:Math.cos(g)*R,dy:Math.sin(g)*R*.6,rot:(rnd()-.5)*9,delay:rnd()*.45,s:.2+rnd()*2.2})}}
 return out}

/* пыль */
const DUST=Array.from({length:110},()=>({x:Math.random(),y:Math.random(),z:.3+Math.random()*.9,p:Math.random()*7}));

(async()=>{
 const imgs=await Promise.all(LOGO.parts.map((p,i)=>load('assets/logo/p'+two(i)+'.webp')));
 LOGO.parts.forEach(([x,y,w,h,row],i)=>{const p={img:imgs[i],x:x/100*LOGO.w,y:y/100*LOGO.h,w:w/100*LOGO.w,h:h/100*LOGO.h,row,i,lift:0};
  if(!p.img)return;p.line=row==1&&p.w/p.h>8;if(row==0)p.sh=shards(p.img.width,p.img.height);PIECES.push(p)});
 let k=0;PIECES.filter(p=>p.row==1&&!p.line).forEach(p=>p.order=k++);
 start=performance.now()+150;ready=true;dirty=true;
 F[0]=await load('assets/frames/000.webp');dirty=true;
 FI.emerald=await load('assets/fabrics/emerald.webp');
 const list=[];for(const s of[6,3,1])for(let i=0;i<NF;i+=s)if(!list.includes(i)&&i)list.push(i);
 let j=0;await Promise.all([0,1,2,3,4].map(async()=>{while(j<list.length){const i=list[j++];F[i]=await load('assets/frames/'+pad(i)+'.webp');dirty=true}}));
 for(const f of FB)FI[f[0]]=FI[f[0]]||await load('assets/fabrics/'+f[0]+'.webp');
})();

function size(){D=Math.min(devicePixelRatio||1,2);W=$('st').clientWidth;H=$('st').clientHeight;
 for(const c of[cv,buf,sb]){c.width=W*D;c.height=H*D}cx.setTransform(D,0,0,D,0,0);
 const w=W/H>1.25?Math.max(W,Math.min(H*16/9,W*1.12)):W*1.06,h=w*9/16;
 box={x:(W-w)/2,y:W/H>1.25?(H-h)/2-H*.02:(H-h)*.46,w,h};
 const lw=Math.min(W*.9,H*.55*LOGO.ratio,1160);
 lb={x:(W-lw)/2,y:H*.45-lw/LOGO.ratio/2,w:lw,s:lw/LOGO.w};dirty=true}

const near=i=>{for(let d=0;d<NF;d++){if(F[i-d])return i-d;if(F[i+d])return i+d}return -1};
/* диван собирается на отдельном слое, чтобы цвета ткани не смешивались */
const sb=document.createElement('canvas'),sx=sb.getContext('2d');
const im=(m,a)=>{if(!m)return;sx.globalAlpha=a;sx.drawImage(m,box.x,box.y,box.w,box.h);sx.globalAlpha=1};

function sofaLayer(p){
 const show=smooth((p-.07)/.13);if(show<=0)return;
 sx.setTransform(D,0,0,D,0,0);sx.clearRect(0,0,W,H);
 const f=clamp((p-.14)/.72)*(NF-1),i=Math.floor(f),a=f-i,n=near(i),e=clamp((p-.87)/.05);
 if(wipe||(fab&&e>0)){
  if(n>=0)im(F[n],1);
  if(wipe){im(FI[wipe.from],e);const t=clamp((performance.now()-wipe.t)/900),q=1-(1-t)**3;
   sx.save();sx.beginPath();sx.arc(wipe.x,wipe.y,q*Math.hypot(W,H),0,7);sx.clip();im(FI[FB[fab][0]],e);sx.restore();if(t>=1)wipe=null}
  else im(FI[FB[fab][0]]||FI.emerald,e)
 }else if(n>=0){im(F[n],1);if(n==i&&F[i+1]&&a>.02)im(F[i+1],a)}
 /* мягкий край снизу и сверху кадра */
 sx.globalCompositeOperation='destination-out';
 for(const[y0,y1]of[[box.y+box.h,box.y+box.h*.88],[box.y,box.y+box.h*.14]]){const g=sx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');sx.fillStyle=g;sx.fillRect(0,Math.min(y0,y1),W,Math.abs(y1-y0))}
 sx.globalCompositeOperation='source-over';
 const zoom=1+.14*(1-smooth((p-.07)/.3));
 cx.save();cx.globalCompositeOperation='lighten';cx.globalAlpha=show;cx.translate(W/2,H/2);cx.scale(zoom,zoom);cx.drawImage(sb,-W/2,-H/2,W,H);cx.restore()}

function logoLayer(t,exit){
 if(!ready||exit>=1)return;
 bx.setTransform(1,0,0,1,0,0);bx.clearRect(0,0,buf.width,buf.height);
 const s=lb.s,px=(M.sx-.5),py=(M.sy-.4);
 bx.setTransform(D*s,0,0,D*s,D*lb.x,D*lb.y);
 for(const p of PIECES){
  const cxp=p.x+p.w/2,cyp=p.y+p.h/2;
  /* подъём буквы под курсором */
  const mx=(M.x*W-lb.x)/s,my=(M.y*H-lb.y)/s;
  const want=M.on&&t>3.4?clamp(1-Math.hypot((mx-cxp),(my-cyp)*.8)/260):0;p.lift+=(want-p.lift)*.1;
  const depth=p.row?16:34;
  const ox=px*depth+(cxp/LOGO.w-.5)*exit*LOGO.w*1.9;
  const oy=py*depth*.6+(cyp/LOGO.h-.5)*exit*LOGO.h*3-p.lift*26+Math.sin(t*1.3+p.i*.55)*(t>3?3.5:0);
  bx.save();bx.translate(cxp+ox,cyp+oy);
  const sc=1+p.lift*.09+exit*exit*2.4;bx.scale(sc,sc);bx.rotate(exit*(cxp/LOGO.w-.5)*1.6);
  bx.globalAlpha=1-smooth(exit);
  if(p.row==0){
   const t0=p.i*.17,done=t>t0+1.75;
   if(done)bx.drawImage(p.img,-p.w/2,-p.h/2,p.w,p.h);
   else{const k=p.w/p.img.width;
    for(const q of p.sh){const u=clamp((t-t0-q.delay)/1.25);if(u<=0)continue;const e=outExpo(u),r=1-e;
     bx.save();bx.scale(k,k);bx.translate(q.mx-p.img.width/2+q.dx*r,q.my-p.img.height/2+q.dy*r);bx.rotate(q.rot*r);const z=1+(q.s-1)*r;bx.scale(z,z);bx.translate(-q.mx,-q.my);
     bx.globalAlpha=Math.min(1,u*3)*(1-smooth(exit));
     bx.beginPath();q.t.forEach((v,n)=>{const gx=q.mx+(v[0]-q.mx)*1.035,gy=q.my+(v[1]-q.my)*1.035;n?bx.lineTo(gx,gy):bx.moveTo(gx,gy)});bx.closePath();bx.clip();
     bx.drawImage(p.img,0,0);bx.restore()}}
  }else if(p.line){
   const u=outExpo(clamp((t-2.1)/1.2));
   if(u>0){const left=cxp<LOGO.w/2,sw=p.img.width*u,dw=p.w*u;
    bx.drawImage(p.img,left?p.img.width-sw:0,0,sw,p.img.height,left?p.w/2-dw:-p.w/2,-p.h/2,dw,p.h)}
  }else{
   const u=clamp((t-2.2-p.order*.09)/.7);
   if(u>0){const e=outBack(u);bx.translate(0,(1-e)*-170);bx.scale(Math.cos((1-u)*Math.PI*1.5),1);bx.globalAlpha*=Math.min(1,u*2.5);bx.drawImage(p.img,-p.w/2,-p.h/2,p.w,p.h)}
  }
  bx.restore();
 }
 /* блики только по самому металлу */
 bx.setTransform(D,0,0,D,0,0);bx.globalCompositeOperation='source-atop';
 const lx=M.on?M.x*W:W/2+Math.sin(t*.7)*lb.w*.42,ly=M.on?M.y*H:lb.y+lb.w/LOGO.ratio*.3;
 let g=bx.createRadialGradient(lx,ly,0,lx,ly,lb.w*.3);g.addColorStop(0,'rgba(255,244,214,.55)');g.addColorStop(1,'rgba(255,244,214,0)');bx.fillStyle=g;bx.fillRect(0,0,W,H);
 const sweep=((t-3)%3.8)/1.3;
 if(t>3&&sweep<1){const X=lb.x-lb.w*.3+sweep*lb.w*1.6;g=bx.createLinearGradient(X-90,0,X+90,90);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,252,235,.9)');g.addColorStop(1,'rgba(255,255,255,0)');bx.fillStyle=g;bx.fillRect(0,0,W,H)}
 bx.globalCompositeOperation='source-over';
 cx.save();cx.shadowColor='rgba(0,0,0,.65)';cx.shadowBlur=22*D;cx.shadowOffsetX=(.5-lx/W)*36*D;cx.shadowOffsetY=18*D;cx.drawImage(buf,0,0,W,H);cx.restore();
 /* вспышка в момент сборки */
 const u=(t-2)/1.1;
 if(u>0&&u<1){cx.save();cx.globalCompositeOperation='lighter';cx.strokeStyle=`rgba(232,195,145,${(1-u)*.6*(1-exit)})`;cx.lineWidth=2+10*(1-u);cx.beginPath();cx.ellipse(W/2,lb.y+lb.w/LOGO.ratio/2,outExpo(u)*W*.7,outExpo(u)*H*.45,0,0,7);cx.stroke();cx.restore()}
}

function draw(t){
 let g=cx.createRadialGradient(W*(.5+(M.sx-.5)*.5),H*(.2+M.sy*.3),0,W/2,H/2,Math.max(W,H)*.8);
 g.addColorStop(0,'#3d342d');g.addColorStop(.55,'#231e1a');g.addColorStop(1,'#14110f');cx.fillStyle=g;cx.fillRect(0,0,W,H);
 sofaLayer(cur);
 logoLayer(t,RM?smooth((cur-.02)/.12):smooth((cur-.015)/.15));
 cx.save();cx.globalCompositeOperation='lighter';
 for(const d of DUST){const x=((d.x+Math.sin(t*.2+d.p)*.02+(M.sx-.5)*.03*d.z)%1+1)%1*W,y=((d.y-t*.012*d.z)%1+1)%1*H;
  const a=(.18+.22*Math.sin(t*2*d.z+d.p))*d.z;if(a<=0)continue;cx.fillStyle=`rgba(232,190,130,${a})`;cx.beginPath();cx.arc(x,y,d.z*1.6,0,7);cx.fill()}
 cx.restore()}

const caps=[...document.querySelectorAll('.cap[data-a]')];
function ui(){const p=tgt;$('hint').style.opacity=Math.max(0,1-p*16);
 for(const c of caps){const a=+c.dataset.a,b=+c.dataset.b,o=Math.max(Math.min((p-a)/.05,(b-p)/.05,1),0);c.style.opacity=o;c.style.transform=`translateY(${(1-o)*28}px)`;c.style.letterSpacing=(1-o)*.06-.01+'em'}
 const o=clamp((p-.88)/.06);$('pick').style.opacity=o;$('pick').classList.toggle('on',o>.1);
 $('hd').classList.toggle('s',scrollY>innerHeight*.5);
 $('bar').style.transform=`scaleX(${clamp(scrollY/(document.documentElement.scrollHeight-innerHeight||1))})`}
function onS(){const r=$('hero').getBoundingClientRect();tgt=clamp(-r.top/(r.height-H)*1.06);visible=r.bottom>0;ui()}

function tick(now){const d=tgt-cur;cur+=Math.abs(d)>.0004?d*.13:d;
 M.sx+=(M.x-M.sx)*.07;M.sy+=(M.y-M.sy)*.07;
 if(visible&&(!RM||dirty||Math.abs(d)>.0001||wipe)){dirty=false;draw(RM?9:ready?Math.max(0,(now-start)/1000):0)}
 requestAnimationFrame(tick)}

$('st').addEventListener('pointermove',e=>{const r=$('st').getBoundingClientRect();M.x=(e.clientX-r.x)/W;M.y=(e.clientY-r.y)/H;M.on=true});
$('st').addEventListener('pointerleave',()=>{M.on=false;M.x=.5;M.y=.4});
/* клик по логотипу — собрать заново */
cv.addEventListener('click',()=>{if(cur<.02&&!RM)start=performance.now()});
addEventListener('scroll',onS,{passive:true});addEventListener('resize',()=>{size();onS()});size();onS();requestAnimationFrame(tick);
