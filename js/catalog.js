/* Каталог, окно товара, «Мой список» */
let ct='all';
const money=n=>n.toLocaleString('ru-RU').replace(/\u00a0/g,' ')+(L=='ru'?' сомони':' сомонӣ'),nm=r=>r[L=='ru'?4:5];
const pr=r=>r[2]?money(r[2])+(r[3]?`<s>${r[3].toLocaleString('ru-RU')}</s>`:''):'';
const T=(ru,tj)=>L=='ru'?ru:tj;
const picked=new Set();

function cat(){
 $('chips').innerHTML=C.map(c=>`<button aria-pressed="${c[0]==ct}" data-c="${c[0]}">${c[L=='ru'?1:2]}</button>`).join('');
 $('grid').innerHTML=I.filter(r=>ct=='all'||r[1]==ct).map((r,i)=>`<div class="card${r[9]&&ct=='all'?' b':''}" style="--d:${i%4*.08}s">
<button class="it" data-i="${r[0]}"><img src="assets/photos/${r[0]}.webp" alt="" loading="lazy"><span>${r[2]?`<b>${pr(r)}</b><em>${T('в рассрочку от','қисм ба қисм аз')} ${money(Math.ceil(r[2]/6))} ${T('в месяц','дар як моҳ')}</em>`:''}${nm(r)}</span></button>
<button class="fav" data-f="${r[0]}" aria-pressed="${picked.has(r[0])}" aria-label="${T('В мой список','Ба рӯйхати ман')}">♥</button></div>`).join('');
 reveal($('grid').children)}

function list(){
 const rs=I.filter(r=>picked.has(r[0])),sum=rs.reduce((a,r)=>a+r[2],0),noPrice=rs.some(r=>!r[2]);
 $('tray').classList.toggle('on',rs.length>0);
 $('trayN').textContent=T('Мой список: ','Рӯйхати ман: ')+rs.length;
 $('trayS').textContent=sum?money(sum)+(noPrice?T(' + товары без цены',' + молҳои бе нарх'):''):T('цену уточнит салон','нархро толор мегӯяд');
 $('trayW').textContent=T('Отправить в WhatsApp','Ба WhatsApp фиристед');
 $('trayW').href=wa(T('Здравствуйте! Мне понравилось:','Ассалому алейкум! Ба ман писанд омад:')+'\n'+rs.map((r,i)=>`${i+1}. ${nm(r)}${r[2]?' — '+money(r[2]):''}`).join('\n'))}

$('chips').onclick=e=>{const b=e.target.closest('button');if(b){ct=b.dataset.c;cat()}};
$('grid').onclick=e=>{
 const f=e.target.closest('.fav');
 if(f){const k=f.dataset.f;picked.has(k)?picked.delete(k):picked.add(k);f.setAttribute('aria-pressed',picked.has(k));list();return}
 const b=e.target.closest('.it');if(!b)return;const r=I.find(q=>q[0]==b.dataset.i);
 $('di').src='assets/photos/'+r[0]+'.webp';$('dn').textContent=nm(r);$('dp').innerHTML=pr(r);$('dp').hidden=!r[2];$('dd').textContent=r[L=='ru'?6:7];
 $('calc').hidden=!r[2];
 if(r[2]){const set=m=>{$('cm6').textContent=money(Math.ceil(r[2]/m));$('cm6t').textContent=T(`в месяц × ${m}, без процентов`,`дар як моҳ × ${m}, бе фоиз`);[...$('months').children].forEach(x=>x.setAttribute('aria-pressed',+x.textContent==m))};
  $('months').onclick=ev=>{if(ev.target.tagName=='BUTTON')set(+ev.target.textContent)};set(6)}
 $('dw').textContent=r[2]?T('Заказать в WhatsApp','Дар WhatsApp фармоиш диҳед'):T('Узнать цену в WhatsApp','Нархро дар WhatsApp пурсед');
 $('dw').href=wa(T('Здравствуйте! Интересует: ','Ассалому алейкум! Ин мебел лозим: ')+nm(r)+(r[2]?', '+money(r[2]):''));
 $('dg').href='https://www.instagram.com/p/'+r[8]+'/';$('dlg').showModal()};
$('x').onclick=()=>$('dlg').close();$('dlg').onclick=e=>{if(e.target==$('dlg'))$('dlg').close()};
if(matchMedia('(hover:hover)').matches&&!RM){
 $('grid').addEventListener('pointermove',e=>{const c=e.target.closest('.card');if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.x)/r.width,y=(e.clientY-r.y)/r.height;
  c.style.setProperty('--ry',(x-.5)*10+'deg');c.style.setProperty('--rx',(.5-y)*10+'deg');c.style.setProperty('--gx',x*100+'%');c.style.setProperty('--gy',y*100+'%');
  c.onpointerleave=()=>{c.style.setProperty('--ry','0deg');c.style.setProperty('--rx','0deg')}})}
