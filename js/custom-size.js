/* stretch sofa: тот же диван, что и в 3D (blender/sofa.py) */
let sw=270,shown=270;
function sofa(){const cm=shown,k=2.55,w=cm*k,x0=600-w/2,x1=600+w/2,c=FB[fab][1],n=Math.max(1,Math.round((cm-60)/75)),aw=78,iw=w-2*aw;
 const dark=`color-mix(in srgb,${c} 62%,#000)`,mid=`color-mix(in srgb,${c} 84%,#000)`,B='url(#br)';
 const R=(x,y,W,H,r,f)=>`<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="${r}" fill="${f}"/>`;
 let s=`<defs><linearGradient id="br" gradientUnits="userSpaceOnUse" x1="0" y1="90" x2="240" y2="370" spreadMethod="reflect"><stop stop-color="#f1d4a8"/><stop offset=".5" stop-color="#c99a66"/><stop offset="1" stop-color="#8a5e38"/></linearGradient></defs>`;
 s+=`<ellipse cx="600" cy="386" rx="${w/2+30}" ry="10" fill="#0005"/>`;
 /* ножки */
 for(const x of[x0+30,x0+aw+40,x1-aw-40,x1-30])s+=`<path d="M${x-13} 346h26l-7 38h-12z" fill="${B}"/>`;
 /* спинка с вертикальными каналами и прямым карнизом */
 const cols=Math.max(5,Math.round(iw/48)),st=iw/cols;
 for(let i=0;i<cols;i++)s+=R(x0+aw+i*st+1,104,st-2,180,Math.min(18,st/2-1),mid)+R(x0+aw+i*st+st*.28,116,st*.16,140,3,'#ffffff14');
 s+=R(x0+aw-20,88,iw+40,13,3,B)+R(x0+aw+iw*.16,108,iw*.68,3,1,B);
 /* основание и сиденья */
 s+=R(x0+aw-2,276,iw+4,68,6,dark);
 for(let i=0;i<n;i++)s+=R(x0+aw+i*iw/n+2,232,iw/n-4,52,16,c)+R(x0+aw+i*iw/n+16,239,iw/n-32,8,4,'#ffffff20');
 /* подушки */
 for(const[x,a]of[[x0+aw+8,-6],[x1-aw-78,6]])s+=`<rect x="${x}" y="166" width="70" height="68" rx="12" fill="#b98a5c" transform="rotate(${a} ${x+35} 200)"/>`;
 /* подлокотники в бронзовом «портале» */
 for(const x of[x0,x1-aw])s+=R(x+4,196,aw-8,150,6,c)+R(x,188,aw,10,2,B)+R(x,188,8,160,2,B)+R(x+aw-8,188,8,160,2,B);
 s+=R(x0+aw-2,338,iw+4,8,2,B);
 /* буквы, как на логотипе, и линии по бокам */
 s+=`<text x="600" y="322" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="27" letter-spacing="5" fill="${B}">АКРАМ</text>`;
 if(iw>300)s+=R(600-iw*.42,311,iw*.42-92,3,1,B)+R(692,311,iw*.42-92,3,1,B);
 $('sv').innerHTML=s;$('cmv').textContent=Math.round(shown);
 $('seat').textContent=L=='ru'?`Мест для сидения: ${n}`:`Ҷойи нишаст: ${n}`;
 $('ws').href=wa(L=='ru'?`Здравствуйте! Хочу диван на заказ: ширина ${sw} см, ткань «${fn(fab)}». Сколько будет стоить?`:`Ассалому алейкум! Диван фармоиш додан мехоҳам: бараш ${sw} см, матоъ «${fn(fab)}». Нархаш чанд?`)}
let an=0;$('rg').oninput=e=>{sw=+e.target.value;cancelAnimationFrame(an);const go=()=>{shown+=(sw-shown)*(RM?1:.25);if(Math.abs(sw-shown)<.4)shown=sw;sofa();if(shown!=sw)an=requestAnimationFrame(go)};go()};
