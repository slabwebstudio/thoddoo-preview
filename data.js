const items=[
 {name:'Манты и акулы-няньки',price:60,time:'06:30 – 12:30',meta:'6 часов',photos:['manta','0-0','4-2','0-1'],desc:'Утром отправляемся на поиски мант, затем плывём к акулам-нянькам. Последняя остановка — песчаная коса у острова Мативери.',route:['Снорклинг с мантами','Плавание с акулами-няньками','Отдых на косе Мативери'],extra:'Трансфер до порта и обратно, снаряжение, завтрак, фрукты, вода и сок. Подводные фото, видео и съёмка с дрона.',tags:'полдня акула скаты акулы снорклинг экскурсия'},
 {name:'Снорклинг с черепахами',price:20,time:'Время на выбор',meta:'Снорклинг',photos:['turtle','lagoon','3-0','3-4'],desc:'Плавать у рифа можно в своём темпе, без группы. Если встретите черепаху, оставьте ей место для всплытия.',extra:'Снаряжение для снорклинга и подводная камера.',tags:'черепаха черепахи риф'},
 {name:'Дельфины на закате',price:40,time:'16:30 – 18:30',meta:'2 часа',photos:['6-0','5-0','shore'],desc:'Два часа в океане под вечер. Наблюдаем за дельфинами с борта лодки и встречаем закат на воде.',extra:'Вода и фрукты.',tags:'закат дельфин'},
 {name:'Relax Villa',price:130,walk:5,max:4,photos:['h0-1','h0-3','h0-7'],desc:'Подойдёт для семьи или компании до четырёх человек. До пляжа пять минут пешком.',pin:0},
 {name:'Astro Ocean',price:85,walk:6,max:3,photos:['h1-1','h1-3','h1-4'],desc:'Номер для одного, двоих или троих. До пляжа около шести минут пешком.'},
 {name:'Relax Residence',price:75,walk:7,max:2,photos:['h2-3','h2-1','h2-2'],desc:'Для гостей предусмотрены маски, трубки, ласты и SUP-доски. Наличие снаряжения и скидки на экскурсии уточните у Ахмеда.',pin:1},
 {name:'Sunset Beach',meta:'Западный берег',photos:['shore'],pin:2,desc:'Пляж на западной стороне острова. Сюда приходят к вечеру, чтобы проводить солнце у воды.',tags:'закатный пляж вечер'},
 {name:'Sunrise Beach',meta:'Восточный берег',photos:['2-4'],pin:3,desc:'Северо-восточная сторона Тодду. Выберите этот берег для утренней прогулки у океана.',tags:'рассветный пляж утро'}
]
const groups=[[1,0,2,5,4,3,6,7],[1,0,2],[5,4,3],[6,7]]
const labels=['Обзор','Экскурсии','Жильё','Пляжи']
const themes=[
 {pic:'2-4',name:'ТОДДУ 360°',line:'Северный Ари, Мальдивы',button:'Карта острова',action:'showMap()',icon:'map'},
 {pic:'3-0',name:'ПОД ВОДОЙ',line:'Снорклинг и съёмка на рифе',button:'К черепахам',action:'detail(1)',icon:'waves'},
 {pic:'4-2',name:'МАТИВЕРИ',line:'Три остановки за полдня',button:'Смотреть тур',action:'detail(0)',icon:'sailboat'}]
const navItems=[['compass','Обзор'],['map','Карта'],['heart','Сохранено'],['calendar-days','Поездки']]
const pinInfo=['Жильё','Жильё','Пляж','Пляж','Порт','Ресторан','Дайвинг','Ресторан','Кафе','Кафе','Ресторан','Больница','Банк','Жильё','Жильё']
const pinIcons=['bed-double','bed-double','umbrella','umbrella','anchor','utensils','waves','utensils','coffee','coffee','utensils','cross','landmark','bed-double','bed-double']
const hours=['06:30','12:00','16:30']
const tours=i=>i<3,stay=i=>i>=3&&i<6
const money=n=>n.toLocaleString('ru')+' $'
const meta=i=>stay(i)?items[i].walk+' мин до пляжа · до '+items[i].max+' гостей':items[i].meta
const price=i=>stay(i)?'от '+money(items[i].price):money(items[i].price)
const unit=i=>stay(i)?' за ночь':' с человека'
const localDay=()=>new Date(Date.now()+18e6).toISOString().slice(0,10)
const shift=(date,n)=>new Date(Date.parse(date)+86400000*n).toISOString().slice(0,10)
const fmt=(date,opts={day:'numeric',month:'short'})=>new Date(date).toLocaleDateString('ru',{...opts,timeZone:'UTC'}).replace(/\.$/,'')
const nights=x=>(Date.parse(x.end)-Date.parse(x.date))/86400000
const cost=x=>items[x.i].price*(stay(x.i)?nights(x):x.a+x.k/2)
const count=x=>x.a+x.b+x.k
function plural(n,words){return words[n%100>10&&n%100<15?2:n%10===1?0:n%10>1&&n%10<5?1:2]}
const guests=n=>n+' '+plural(n,['гость','гостя','гостей'])
const spanDate=x=>fmt(x.date)+((x.i==null||stay(x.i))&&x.end?' – '+fmt(x.end):'')
function readList(k){try{let l=JSON.parse(localStorage.getItem('isle2.'+k));return Array.isArray(l)?l:[]}catch{return []}}
const valid=i=>Number.isInteger(i)&&!!items[i]
const saved=new Set(readList('likes').filter(valid))
let plan=readList('plan').filter(x=>x&&valid(x.i)&&x.i<6&&[x.a,x.k,x.b].every(Number.isInteger)&&[x.date,x.end].every(v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))))
function persist(){try{localStorage.setItem('isle2.likes',JSON.stringify([...saved]));localStorage.setItem('isle2.plan',JSON.stringify(plan))}catch{notify('Изменения сохранятся только до закрытия страницы')}}
