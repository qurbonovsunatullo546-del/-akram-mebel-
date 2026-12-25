/* fabrics */
function swatches(el){el.innerHTML=FB.map((f,i)=>`<button style="--c:${f[1]}" aria-pressed="${i==fab}" aria-label="${fn(i)}" title="${fn(i)}"></button>`).join('');
 [...el.children].forEach((b,i)=>b.onclick=()=>{if(i==fab)return;const r=b.getBoundingClientRect();wipe=RM||el.id!='sw'||!FI[FB[i][0]]?null:{from:FB[fab][0],x:r.x+r.width/2,y:r.y+r.height/2,t:performance.now()};fab=i;dirty=true;paint()})}
function paint(){for(const id of['sw','sw2']){if(!$(id).children.length)swatches($(id));[...$(id).children].forEach((b,i)=>{b.setAttribute('aria-pressed',i==fab);b.title=fn(i);b.setAttribute('aria-label',fn(i))})}
 $('fn').textContent=(L=='ru'?'Ткань: ':'Матоъ: ')+fn(fab).toLowerCase();
 $('wf').href=wa(L=='ru'?`Здравствуйте! Сколько стоит диван, ткань «${fn(fab)}»?`:`Ассалому алейкум! Диван бо матои «${fn(fab)}» чанд пул аст?`);sofa()}
