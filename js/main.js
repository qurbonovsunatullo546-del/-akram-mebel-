function lang(){document.documentElement.lang=L=='ru'?'ru':'tg';$('lang').textContent=L=='ru'?'TJ':'RU';document.querySelectorAll('[data-t]').forEach(e=>e.textContent=(L=='ru'?RU:TJ)[e.dataset.t]);
 $('wg').href=wa(L=='ru'?'Здравствуйте! Пишу с сайта.':'Ассалому алейкум! Аз сомона менависам.');cat();paint();list();status()}
$('rib').innerHTML=Array(2).fill(['Диваны','Спальни','Кухни','Столы и стулья','Кресла','Офис','Для двора']).flat().map(t=>`<span>${t}</span>`).join('').repeat(2);
reveal(document.querySelectorAll('#cat .top,#size .hd,#steps h2,#steps li,.num>div,#go .g>div'));
$('lang').onclick=()=>{L=L=='ru'?'tj':'ru';lang()};lang();
