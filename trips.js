function previewBook(){
 const art=stay(active)?2:1
 $('#book').innerHTML=`<button class="match when" onclick="startDates()"><i class="isleArt" style="--idx:${art}"></i><div><b>${stay(active)?'Даты проживания':'Когда поедем?'}</b><small>${stay(active)?'Указать заезд и выезд':'Выбрать день и число гостей'}</small></div>${icon('chevron-right')}</button>`
 $('#amount').innerHTML=`<strong>${price(active)}</strong><small>${unit(active)}</small>`
}
function routeAlbum(){
 return `<h3>Места по маршруту</h3><div class="stops">${[0,3,2].map((n,j)=>`<button onclick="viewPhoto(0,${n})">${img(items[0].photos[n])}${['Манты','Акулы','Мативери'][j]}</button>`).join('')}</div>`
}
function startDates(){
 const x=pending,i=x.i,d=items[i]
 modal('configure',topbar(editing<0?'Планирование':'Изменить','detail(active,editing)')+`<div class="body">
 <div class="match">${img(d.photos[0])}<div><h3>${d.name}</h3><small>${price(i)}${unit(i)}</small></div></div>
 <button class="match" onclick="openCalendar(false)">${icon('calendar-days')}<div><b>${spanDate(x)}</b><small>${stay(i)?lengthText(x):d.time}</small></div>${icon('chevron-right')}</button>
 ${stay(i)?'':`<div class="quickDays">${[1,2,3].map(n=>`<button aria-pressed="${nextDay(n)===x.date}" onclick="pending.date=nextDay(${n});startDates()">${n===1?'Завтра':fmt(nextDay(n))}</button>`).join('')}</div>`}<div id="steppers"></div><small>${stay(i)?'Цена за номер зависит от сезона. ':''}Дату и наличие мест подтверждает организатор.</small>
 </div><div class="action"><div id="summary"></div><button class="primary" onclick="addItem()">${editing<0?'Добавить':'Сохранить'}</button></div>`,d.name)
 configure()
}
function adjust(key,n){pending[key]+=n;configure()}
function configure(){
 const x=pending,i=x.i
 $('#steppers').innerHTML=counter(stay(i)?'Гости':'Взрослые','a',x.a,1,items[i].max||15,'adjust')+(i===0?counter('6–11 лет · −50%','k',x.k,0,10,'adjust')+counter('До 5 лет · бесплатно','b',x.b,0,10,'adjust'):'')
 $('#summary').innerHTML=`<strong>${stay(i)?'от ':''}${money(cost(x))}</strong><small>${guests(count(x))}</small>`
}
function statusTo(next){
 tripStatus=next;try{localStorage.setItem('isle2.status',next)}catch{}
}
function saveChanges(){clearTimeout(confirmTimer);statusTo('draft');persist()}
function addItem(){
 if(editing>=0)plan.splice(editing,1)
 plan=plan.filter(x=>!(pending.i===x.i&&pending.date===x.date))
 plan.push({...pending});saveChanges();go(3)
}
function tripRow(x,j,edit=true){
 const d=items[x.i]
 return `<div class="triprow"><button class="match" onclick="${edit?'detail('+x.i+','+j+')':'startEdit('+j+')'}">${img(d.photos[0])}<div><b>${d.name}</b><small>${stay(x.i)?spanDate(x):d.time} · ${guests(count(x))}</small><strong>${money(cost(x))}</strong></div></button>${edit?`<button aria-label="Изменить ${d.name}" class="remove" onclick="startEdit(${j})">${icon('pencil')}</button>`:''}</div>`
}
function startEdit(j){
 editing=j;pending={...plan[j]};active=pending.i
 if(pending.date<localDay()){pending.date=nextDay();pending.end=nextDay(3)}
 startDates()
 $('.body',panel).insertAdjacentHTML('beforeend',`<button class="discard" onclick="removeItem(${j})">Убрать из поездки</button>`)
}
function removeItem(j){plan.splice(j,1);saveChanges();go(3)}
function tripPage(){
 if(!plan.length)return `<div class="postcards"><div>${img('turtle')}</div><div>${img('4-2')}</div></div><div class="noTrips"><h2>Как проведём первый день?</h2><p>Поплавайте с черепахами или отправьтесь за дельфинами на закате.</p><button class="primary" onclick="searchOpen()">Спланировать отдых</button></div>${rail(1,'Идеи для поездки')}`
 plan.sort((a,b)=>a.date.localeCompare(b.date)||(hours[a.i]||'00').localeCompare(hours[b.i]||'00'))
 const ends=plan.map(x=>stay(x.i)?x.end:x.date).sort()
 const first=fmt(plan[0].date),last=fmt(ends.at(-1)),waiting=tripStatus==='pending',confirmed=tripStatus==='confirmed'
 return `<button class="tripCover" onclick="showMap()">
 ${img('2-1')}<span><b>Тодду</b>${first===last?first:first+' — '+last}</span><em>${icon('map')} Карта</em></button>
 ${waiting||confirmed?`<div class="status">${icon(confirmed?'check-circle-2':'clock')}<b>${confirmed?'Бронь подтверждена':'Ожидает подтверждения'} · Демо</b><small>Реальной заявки нет.${waiting?' Нажмите, чтобы увидеть пример ответа.':''}</small>${waiting?'<button class="edit" onclick="simulate()">Показать ответ организатора</button>':''}</div>`:''}
 ${plan.map((x,j)=>`${x.date!==plan[j-1]?.date?`<h3 class="day">${fmt(x.date,{day:'numeric',month:'long',weekday:'long'})}</h3>`:''}${tripRow(x,j)}`).join('')}
 <button class="link" onclick="cat=0;lastY=0;go(0)">${icon('plus')} Добавить ещё</button>
 <div class="total"><b>Ориентировочно</b><h2>${money(sum(plan))}</h2></div>
 <button class="primary wide" onclick="reviewTrip()">${waiting||confirmed?'Детали заявки':'Проверить и забронировать'}</button>`
}
function reviewTrip(){
 const draft=tripStatus==='draft'
 const conflicts=plan.some((x,j)=>x.date<localDay()||plan.some((y,k)=>k!==j&&stay(x.i)&&stay(y.i)&&x.date<y.end&&y.date<x.end))
 modal('review',topbar('Детали бронирования')+`<div class="body"><small>${draft?'Проверьте даты и состав поездки.':'Демонстрационная заявка'}</small>
 ${plan.map((x,j)=>`<h3 class="day">${spanDate(x)}</h3>${tripRow(x,j,false)}<small>${stay(x.i)?lengthText(x)+' × '+price(x.i):x.a+' × '+price(x.i)+(x.k?' + '+x.k+' × 30 $':'')+(x.b?' · бесплатно '+x.b:'')}</small>`).join('')}
 <div class="total"><b>Итого</b><h2>${money(sum(plan))}</h2></div>
 <p>${conflicts?'Проверьте прошедшие даты и пересечения проживания. Нажмите на позицию, чтобы изменить её.':'Демо без оплаты. Заявка останется на этом устройстве. Ахмед её не получит.'}</p>
 </div><div class="action"><button class="primary wide" onclick="${draft&&!conflicts?'sendDemo()':'hide()'}">${draft&&!conflicts?'Отправить тестовую заявку':'К поездке'}</button></div>`,'Проверка бронирования')
}
function sendDemo(){
 statusTo('pending');go(3)
 modal('response',`<div class="body"><div class="stamp">${icon('clock')}</div><h2>Заявка на рассмотрении</h2><p>В рабочей версии организатор получит даты, число гостей и выбранные места автоматически.</p><small>Демо · Ничего не отправлено</small></div><div class="action"><button class="primary wide" onclick="simulate()">Показать ответ организатора</button></div>`,'Тестовая заявка')
}
function simulate(){
 statusTo('confirmed');go(3)
 modal('response',`<div class="body"><div class="stamp">${icon('check')}</div><h2>До встречи на Тодду!</h2><p>Места подтверждены. Все детали — в разделе «Поездки».</p><small>Пример ответа · Реальной брони нет</small></div><div class="action"><button class="primary wide" onclick="hide()">К поездке</button></div>`,'Пример подтверждения')
}

function included(i){
 const perks=[
 [['ship','Трансфер до порта и обратно'],['waves','Снаряжение для снорклинга'],['coffee','Завтрак, фрукты, вода и сок'],['camera','Подводная съёмка и кадры с дрона']],
 [['waves','Маска и снаряжение для снорклинга'],['camera','Подводная камера']],
 [['apple','Фрукты и вода на борту']]
 ][i]
 return `<h3>Что включено</h3>${perks.map(([ic,label])=>`<div class="perk">${icon(ic)}${label}</div>`).join('')}`
}
