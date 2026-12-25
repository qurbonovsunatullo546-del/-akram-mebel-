$('mq').innerHTML=Array(4).fill(['ПРООН','ФАО','Всемирная продовольственная программа','ОБСЕ','GIZ','Good Neighbors','PSI','Ориёнбанк']).flat().map(t=>`<span>${t}</span>`).join('');
/* counters */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);if(RM)return;const n=+e.target.dataset.n,s=e.target.dataset.s||'',t0=performance.now();const g=t=>{const k=Math.min((t-t0)/1300,1);e.target.textContent=Math.round(n*(1-(1-Math.max(k,0))**4)).toLocaleString('ru-RU')+s;if(k<1)requestAnimationFrame(g)};requestAnimationFrame(g)}),{threshold:.6});
document.querySelectorAll('[data-n]').forEach(e=>io.observe(e));
