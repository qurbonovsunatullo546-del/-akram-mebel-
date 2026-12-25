/* Появление блоков, статус «открыто», свечение за курсором */
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}}),{threshold:.12});
function reveal(els){for(const e of els){e.classList.add('rv');rio.observe(e)}}

/* часы салона по времени Душанбе (UTC+5) */
function status(){const d=new Date(Date.now()+5*36e5),m=d.getUTCHours()*60+d.getUTCMinutes(),open=m>=510&&m<1140;
 $('open').classList.toggle('no',!open);
 $('open').textContent=open?(L=='ru'?'Сейчас открыто, до 19:00':'Ҳоло кушода, то 19:00'):(L=='ru'?'Сейчас закрыто, откроемся в 8:30':'Ҳоло баста, соати 8:30 мекушоем')}
setInterval(()=>status(),60000);

if(matchMedia('(hover:hover)').matches&&!RM){
 addEventListener('pointermove',e=>{$('glow').style.transform=`translate(${e.clientX}px,${e.clientY}px)`},{passive:true});
 for(const b of document.querySelectorAll('.btn')){
  b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.x-r.width/2)*.18}px ${(e.clientY-r.y-r.height/2)*.3}px`});
  b.addEventListener('pointerleave',()=>b.style.translate='')}}
