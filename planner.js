// Keep the field anchored to the visual viewport while iOS animates the keyboard.
function syncKeyboard(){
 const v=window.visualViewport
 if(!v)return
 const root=document.documentElement.style
 root.setProperty('--vvtop',v.offsetTop+'px')
 root.setProperty('--vvheight',v.height+'px')
}
window.visualViewport?.addEventListener('resize',syncKeyboard)
window.visualViewport?.addEventListener('scroll',syncKeyboard)
const nextDay=(n=1)=>shift(localDay(),n)
const topbar=(text,back='')=>`<div class="topbar">${back?`<button aria-label="Назад" class="circle" onclick="${back}">${icon('chevron-left')}</button>`:'<span></span>'}<b>${text}</b>${closeButton()}</div>`
const lengthText=x=>nights(x)+' '+plural(nights(x),['ночь','ночи','ночей'])
const choiceNames=['Вся поездка','Жильё','Экскурсии']
let spec,stepNo=0,month,cal,proposal=[],recent=[],tripStatus='draft',confirmTimer
try{recent=JSON.parse(localStorage.getItem('isle2.recent')||'[]').filter(i=>Number.isInteger(i)&&i>=0&&i<8).slice(0,4)
 const prev=localStorage.getItem('isle2.status');if(['pending','confirmed'].includes(prev))tripStatus=prev}catch{}
function remember(i){recent=[i,...recent.filter(j=>j!==i)].slice(0,4);try{localStorage.setItem('isle2.recent',JSON.stringify(recent))}catch{}}
function searchOpen(){
 if(tab===1)return directSearch()
 spec={type:0,date:nextDay(7),end:nextDay(11),a:2,limit:0}
 planner(0)
}
function directSearch(){
 const back=tab===1?'hide()':'planner(0)'
 modal('lookup',`<form class="searchbar" onsubmit="event.preventDefault();$('#query').blur()"><label>${icon('search')}<input id="query" type="search" enterkeyhint="search" autocomplete="off" placeholder="Место, отель или экскурсия" aria-label="Поиск на Тодду" oninput="matchesFor(this.value)"></label><button type="button" onclick="${back}">Отмена</button></form><div class="body" id="results"></div>`,'Поиск по острову')
 recentResults();$('#query').focus({preventScroll:true});syncKeyboard()
}
function recentResults(){
 $('#results').innerHTML=`<h3>Попробуйте найти</h3><div class="suggest">${['Манты','Пляжи','Отели','Кафе','Стадион'].map(t=>`<button onclick="$('#query').value='${t}';matchesFor('${t}');$('#query').blur()">${t}</button>`).join('')}</div>
 ${recent.length?'<h3>Недавно смотрели</h3>':'<h3>На острове</h3>'}${(recent.length?recent:[1,5,0]).map(i=>`<button class="match" onclick="remember(${i});detail(${i})">${img(items[i].photos[0])}<div><b>${items[i].name}</b><small>${meta(i)}</small></div>${icon('chevron-right')}</button>`).join('')}`;refresh()
}
function counter(title,key,n,min,max,fn){
 return `<div class="step"><span>${title}</span>${[-1,1].map((dir,j)=>`${j?'<b>'+n+'</b>':''}<button aria-label="${j?'Увеличить':'Уменьшить'} — ${title}" onclick="${fn}('${key}',${dir})" ${(j?n>=max:n<=min)?'disabled':''}>${j?'+':'−'}</button>`).join('')}</div>`
}
function planner(n){
 stepNo=n
 const s=spec
 const summaries=[choiceNames[s.type],spanDate(s),guests(s.a),s.limit?'До '+money(s.limit):'Без ограничений']
 const captions=['Что подобрать?','Когда?','Кто едет?','Бюджет на всех']
 let open=[
 `<button class="findPlace" onclick="directSearch()">${icon('search')} Место, отель или экскурсия</button>
 <div class="choices">${[0,2,1].map((pic,j)=>`<button aria-pressed="${s.type===j}" onclick="spec.type=${j};planner(0)"><i class="isleArt" style="--idx:${pic}"></i>${choiceNames[j]}</button>`).join('')}</div>`,
 '',counter('Гости','a',s.a,1,4,'groupCount')+'<small>Здесь считаем по взрослому тарифу. Скидку для детей можно выбрать в экскурсии к мантам.</small>',
 `<label class="cash">До <input type="number" inputmode="numeric" min="1" max="9999999" aria-label="Бюджет в долларах" placeholder="Сумма" value="${s.limit||''}" oninput="spec.limit=Math.min(9999999,Math.max(0,Math.floor(+this.value)||0))"> $</label><div class="suggest">${[300,500,800,0].map(v=>`<button onclick="spec.limit=${v};planner(3)" aria-pressed="${v===s.limit}">${v?money(v):'Любой'}</button>`).join('')}</div><small>Учитываем выбранные услуги на острове. Перелёт, питание и трансфер до Тодду не входят.</small>`
 ][n]
 modal('wizard',topbar('Отдых на Тодду')+`<div class="body">${captions.map((t,i)=>`<div class="fold ${n===i?'open':''}">${n===i?`<h2>${t}</h2>${open}`:`<button onclick="${i===1?'openCalendar(true)':'planner('+i+')'}"><span>${t}</span><b>${summaries[i]}</b></button>`}</div>`).join('')}</div><div class="action"><button class="under" onclick="searchOpen()">Сбросить</button><button class="primary" onclick="propose()">${icon('search')} Подобрать</button></div>`,'Подбор поездки')
}
function groupCount(k,n){spec.a+=n;planner(2)}
const makeEntry=(i,offset=0)=>({i,a:spec.a,b:0,k:0,date:shift(spec.date,offset),end:spec.end})
function propose(){
 const s=spec,cap=s.limit||Infinity
 const rooms=groups[2].filter(i=>items[i].max>=s.a)
 const room=makeEntry(rooms[0])
 proposal=[]
 if(s.type!==2&&cost(room)<=cap)proposal.push(room)
 if(s.type!==1&&(s.type===2||proposal.length)){
  for(const i of [1,2,0]){
   const x=makeEntry(i,Math.min(proposal.filter(v=>tours(v.i)).length+1,nights(s)-1))
   if(sum(proposal)+cost(x)<=cap&&proposal.filter(v=>tours(v.i)).length<nights(s))proposal.push(x)
  }
 }
 offer()
}
const sum=a=>a.reduce((s,x)=>s+cost(x),0)
function offer(){
 const s=spec,spent=sum(proposal),available=s.limit||Infinity
 const rooms=groups[2].filter(i=>items[i].max>=s.a)
 const chosen=proposal.find(x=>stay(x.i))
 const oneRoom=i=>`<button class="opt" aria-pressed="${chosen?.i===i}" onclick="replaceRoom(${i})">${img(items[i].photos[0])}<div><b>${items[i].name}</b><small>${cost(makeEntry(i))>available?'Выше бюджета':meta(i)}</small><strong>от ${money(cost(makeEntry(i)))} за ${lengthText(s)}</strong></div>${icon(chosen?.i===i?'check-circle-2':'circle')}</button>`
 const oneTour=i=>{
  const pick=proposal.find(x=>x.i===i)
  const fits=spent+cost(makeEntry(i))<=available&&proposal.filter(x=>tours(x.i)).length<nights(s)
  return `<button class="opt" aria-pressed="${!!pick}" onclick="tourPick(${i})" ${!pick&&!fits?'disabled':''}>${img(items[i].photos[0])}<div><b>${items[i].name}</b><small>${pick?fmt(pick.date)+' · ':''}${items[i].time}</small><strong>${money(cost(makeEntry(i)))}</strong></div>${icon(pick?'check-circle-2':'plus-circle')}</button>`
 }
 let noRoom=s.type!==2&&!chosen
 modal('offer',topbar('Ваш маршрут','planner(0)')+`<div class="body"><h2>${spanDate(s)} · ${guests(s.a)}</h2><button class="edit" onclick="planner(3)">${s.limit?'Бюджет до '+money(s.limit):'Задать бюджет'}</button>
 ${noRoom?`<p>Проживание на эти даты стоит от ${money(cost(makeEntry(rooms[0])))}. Измените бюджет или даты.</p>`:''}
 ${s.type===2?'':`<h3>Где остановиться</h3>${rooms.map(oneRoom).join('')}`}
 ${s.type===1||noRoom?'':`<h3>Чем заняться</h3><small>По одной экскурсии в день в пределах бюджета. Можно убрать выбранную и добавить другую.</small>${groups[1].map(oneTour).join('')}`}
 <small>Предварительная стоимость на всех. Доступность мест уточняет организатор.</small></div>
 <div class="action"><b>${spent?'≈ '+money(spent):'Нет вариантов'}</b><button class="primary" onclick="${spent?'acceptOffer()':'planner(3)'}">${spent?'В поездки':'Изменить'}</button></div>`,'Ваш маршрут')
}
function replaceRoom(i){
 const room=makeEntry(i),limit=spec.limit||Infinity
 if(cost(room)>limit){planner(3);return}
 proposal=[room,...proposal.filter(x=>tours(x.i))]
 while(sum(proposal)>limit)proposal.pop()
 offer()
}
function tourPick(i){
 if(proposal.some(v=>v.i===i))proposal=proposal.filter(v=>v.i!==i)
 else{
 let offsets=Array.from({length:nights(spec)},(_,j)=>(j+1)%nights(spec))
 let offset=offsets.find(k=>!proposal.some(v=>tours(v.i)&&v.date===shift(spec.date,k)))
 if(offset!==undefined)proposal.push(makeEntry(i,offset))
 }
 offer()
}
function acceptOffer(){
 if(plan.length&&!confirm('Заменить текущий план новым маршрутом?'))return
 plan=proposal.map(x=>({...x}));saveChanges();go(3)
}
let forPlan,range
function openCalendar(wizard){
 forPlan=wizard;range=wizard||stay(active)
 const x=wizard?spec:pending
 cal={date:x.date,end:range?x.end:null}
 month=x.date.slice(0,7)+'-01'
 modal('calendar',topbar(range?'Когда вы поедете?':'Дата экскурсии',wizard?'planner(0)':'startDates()')+`<div class="week">${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(t=>'<b>'+t+'</b>').join('')}</div><div class="body"></div><div class="action"><button class="under" onclick="clearCal()">Очистить</button><button id="set" class="primary" onclick="applyCal()">Дальше</button></div>`,'Календарь')
 const now=localDay().slice(0,7)+'-01'
 let html=''
 for(let i=0;i<15;i++){
   let start=new Date(now);start.setUTCMonth(start.getUTCMonth()+i)
   const m=start.toISOString().slice(0,10)
   html+=`<h3 id="m${m}">${fmt(m,{month:'long'})} ${m.slice(0,4)}</h3><div class="days">`
   for(let j=0;j<31;j++){
     let d=shift(m,j);if(d.slice(0,7)!==m.slice(0,7))break
     html+=`<button ${!j?'style="grid-column:'+((start.getUTCDay()+6)%7+1)+'"':''} data-date="${d}" aria-label="${fmt(d,{day:'numeric',month:'long'})}" ${d<localDay()?'disabled':''} onclick="pickDate('${d}')"><span>${j+1}</span></button>`
   }
   html+='</div>'
 }
 $('.body',panel).innerHTML=html;markCal()
 let h=$('#m'+month);if(h)$('.body',panel).scrollTop=h.offsetTop-8
}
function clearCal(){cal={date:null,end:null};markCal()}
function pickDate(d){
 if(!range||cal.end||!cal.date||d<=cal.date){cal.date=d;cal.end=null}else cal.end=d
 markCal()
}
function markCal(){
 $$('.days button',panel).forEach(b=>{let d=b.dataset.date;b.className=d===cal.date||d===cal.end?'edge':d>cal.date&&d<cal.end?'between':'';b.setAttribute('aria-pressed',String(!!b.className))})
 let b=$('#set');b.disabled=!cal.date||range&&!cal.end
 b.textContent=!cal.date?'Выберите дату':range&&!cal.end?'Выберите выезд':range?spanDate(cal):fmt(cal.date)
}
function applyCal(){
 let x=forPlan?spec:pending;x.date=cal.date;if(range)x.end=cal.end
 if(forPlan)planner(2);else startDates()
}
