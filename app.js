const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s))
const screenBox=$('#screen'),dock=$('nav'),panel=$('#panel')
const icon=n=>`<i data-lucide="${n}"></i>`, src=f=>f+(f.startsWith('h')?'.webp':'.jpg')
const img=(f,alt='')=>`<img draggable="false" alt="${alt}" src="${src(f)}">`
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let tab=0,cat=0,mode='',filter='',lastY=0,hideTimer,active=0,pending,editing=-1,from,query=''
function notify(message){
 const box=$('#notice');box.textContent=message;box.classList.add('visible')
 clearTimeout(hideTimer);hideTimer=setTimeout(()=>box.classList.remove('visible'),1900)
}
// Refract an aligned second image, never the label or the live hit target.
const lenses=new Map()
let lensLib
import('./lens.js').then(m=>{lensLib=m;glass()}).catch(()=>{})
function glass(){
 if(!lensLib||matchMedia('(prefers-reduced-transparency: reduce)').matches)return
 for(let [el,v] of lenses)if(!el.isConnected){v.destroy();lenses.delete(el)}
 for(let el of $$('.optic')){
   if(lenses.has(el))continue
   let stage=el.closest('.slide'),r=stage.getBoundingClientRect(),b=el.getBoundingClientRect()
   if(!r.width||!b.width)continue
   Object.assign(el.style,{backgroundSize:r.width+'px '+r.height+'px',backgroundPosition:(r.x-b.x)+'px '+(r.y-b.y)+'px'})
   lenses.set(el,lensLib.createGlass(el,{fit:true,clip:true,radius:24,refraction:7,bezel:.45,chroma:.13,specular:.57,blur:1.9}))
 }
}
function refresh(){lucide.createIcons();requestAnimationFrame(glass)}
function optic(f){return `<span class="optic" aria-hidden="true" style="background-image:url('${src(f)}')"></span>`}
function dots(n){return `<div class="dots">${Array.from({length:n},(_,i)=>`<button aria-label="Фото ${i+1}" class="${!i?'current':''}" onclick="slideTo(this,${i})"></button>`).join('')}</div>`}
function slideTo(b,i){const el=b.closest('.slides').firstElementChild;el.scrollTo({left:el.clientWidth*i,behavior:reduce.matches?'auto':'smooth'})}
function moveDots(el){
 const n=Math.round(el.scrollLeft/el.clientWidth)
 $$('.dots button',el.parentElement).forEach((b,i)=>b.classList.toggle('current',i===n))
}
function heart(i){
 return `<button data-like="${i}" class="heart" aria-label="Сохранить в избранное" aria-pressed="${saved.has(i)}" onclick="toggle(${i})">${icon('heart')}</button>`
}
function toggle(i){
 if(saved.has(i))saved.delete(i);else saved.add(i)
 persist()
 $$('[data-like="'+i+'"]').forEach(b=>b.setAttribute('aria-pressed',String(saved.has(i))))
 if(tab===2)render()
}
function badge(i){return `<small>${meta(i)}</small>${i<6?`<span class="rate"><b>${price(i)}</b>${unit(i)}</span>`:''}`}
function card(i){return photoCard(i)}
function story(){
 return `<div class="slides stories"><div class="track" onscroll="moveDots(this)">${themes.map(t=>`<button class="slide" onclick="${t.action}">${img(t.pic)}<span class="caption"><strong>${t.name}</strong><span>${t.line}</span></span><span class="lens">${optic(t.pic)}<b>${icon(t.icon)} ${t.button}</b></span></button>`).join('')}</div>${dots(3)}</div>`
}
function grid(list){return `<div class="grid">${list.map(card).join('')}</div>`}
function rail(id,title){return `<section><button class="heading" onclick="category(${id})">${title} ${icon('chevron-right')}</button><div class="rail">${groups[id].map(card).join('')}</div></section>`}
function category(n){cat=n;filter='';lastY=0;if(tab!==0)go(0);else{render();screenBox.scrollTop=0}}
function switchFilter(f){filter=filter===f?'':f;render()}
function catalog(){
 const opts=[[],['Дешевле','Дороже','Утром','Вечером'],['Дешевле','Ближе к пляжу','На троих','На четверых'],[]][cat]
 const list=[...groups[cat]].filter(i=>filter==='Утром'?i===0:filter==='Вечером'?i===2:filter==='На троих'?items[i].max>=3:filter==='На четверых'?items[i].max>=4:true)
 if(filter==='Дешевле'||filter==='Дороже')list.sort((a,b)=>(items[a].price-items[b].price)*(filter==='Дешевле'?1:-1))
 if(filter==='Ближе к пляжу')list.sort((a,b)=>items[a].walk-items[b].walk)
 return `<section><h1>${['','Морские экскурсии','Жильё на Тодду','Пляжи острова'][cat]}</h1>
 ${opts.length?`<div class="chips sorting">${opts.map(f=>`<button aria-pressed="${f===filter}" onclick="switchFilter('${f}')">${f==='Дешевле'?icon('arrow-down'):f==='Дороже'?icon('arrow-up'):''}${f}</button>`).join('')}</div>`:''}
 ${grid(list)}${cat===3?`<button class="link" onclick="showMap(2)">${icon('map')} Пляжи на карте</button>`:''}</section>`
}
const footer=`<footer>Тодду 360° · Демо<br>Цены и свободные места уточняйте у организатора. <a href="sources.txt" target="_blank" rel="noopener">Источники</a></footer>`
function home(){
 return `<header><button class="search" onclick="searchOpen()">${icon('search')} Начать поиск</button>
 <div class="cats" style="--selected:${cat}">${labels.map((t,i)=>`<button aria-pressed="${i===cat}" onclick="category(${i})"><span style="background-position:${i*100/3}% center"></span>${t}</button>`).join('')}</div></header>
 ${cat?catalog():story()+rail(1,'Морские экскурсии')+rail(2,'Жильё на острове')+rail(3,'Пляжи Тодду')}${footer}`
}
function empty(title,body,ico){return `<div class="empty">${icon(ico)}<h2>${title}</h2><p>${body}</p><button class="primary" onclick="category(0)">Открыть путеводитель</button></div>`}
function render(){
 screenBox.className=tab===1?'mapping':''
 if(tab===1){drawMap();return}
 screenBox.innerHTML=tab===0?home():`<section class="page"><h1>${navItems[tab][1]}</h1>${tab===2?(saved.size?grid([...saved].reverse()):empty('Сохраните любимые места','Нажмите на сердце рядом с фото. Здесь можно будет сравнить варианты.','heart')):tripPage()}</section>${footer}`
 refresh()
}
function go(n){
 clearTimeout(hideTimer);$('#notice').classList.remove('visible')
 if(panel.open)hide()
 if(n===tab&&n===0&&cat===0){screenBox.scrollTo({top:0,behavior:'smooth'});return}
 if(n===0&&tab===0){cat=0;screenBox.scrollTop=0}
 if(tab===0)lastY=screenBox.scrollTop
 if(tab===1)resetMap()
 tab=n;dock.style.setProperty('--pos',n)
 $$('button',dock).forEach((b,i)=>b.setAttribute('aria-current',tab===i?'page':'false'))
 render();screenBox.scrollTop=tab===0?lastY:0
}
function setupDock(){
 dock.innerHTML=`<div class="pill"></div>`+navItems.map(([ic,t],i)=>`<button aria-current="${!i?'page':'false'}" onclick="go(${i})">${icon(ic)}${t}</button>`).join('')
 let start=null,drag=false
 const offset=x=>Math.min(3,Math.max(0,(x-dock.getBoundingClientRect().left-5)/(dock.clientWidth-10)*4-.5))
 dock.onpointerdown=e=>{start=e.clientX;drag=false}
 dock.onpointermove=e=>{if(start===null)return
  if(Math.abs(e.clientX-start)>6){drag=true;dock.setPointerCapture(e.pointerId)}
  if(drag){dock.classList.add('holding');dock.style.setProperty('--pos',offset(e.clientX))}}
 dock.onpointerup=e=>{start=null;dock.classList.remove('holding');if(drag)go(Math.round(offset(e.clientX)));dock.style.setProperty('--pos',tab)}
 dock.addEventListener('click',e=>{if(drag&&e.detail){e.stopPropagation();drag=false}},true)
 dock.onpointercancel=()=>{start=null;dock.classList.remove('holding');dock.style.setProperty('--pos',tab)}
}
const closeButton=()=>`<button class="circle" aria-label="Закрыть" onclick="hide()">${icon('x')}</button>`
function modal(type,html,label){
 mode=type;panel.className=type;panel.setAttribute('aria-label',label)
 panel.innerHTML=`<div class="grip"></div>${html}`
 if(!panel.open){from=document.activeElement;panel.showModal()}
 syncKeyboard()
 panel.scrollTop=0;refresh()
}
function hide(){
 if(!panel.open)return
 panel.close();panel.innerHTML='';panel.style.transform='';mode=''
 document.documentElement.style.removeProperty('--vvtop');if(from?.isConnected)from.focus({preventScroll:true})
 glass()
}
panel.oncancel=e=>{e.preventDefault();hide()}
panel.onclick=e=>{if(e.target===panel&&e.clientY<panel.getBoundingClientRect().top)hide()}
let touch
panel.addEventListener('touchstart',e=>{
 if(mode==='lookup'||e.target.closest('.track')){touch=null;return}
 let s=$('.body',panel)
 touch=e.touches.length===1&&!e.target.closest('input,textarea,select')?{x:e.touches[0].clientX,y:e.touches[0].clientY,top:!s||s.scrollTop<=0||!s.contains(e.target),axis:''}:null
},{passive:true})
panel.addEventListener('touchmove',e=>{
 if(!touch||e.touches.length!==1)return
 let dx=e.touches[0].clientX-touch.x,dy=e.touches[0].clientY-touch.y
 if(!touch.axis&&Math.hypot(dx,dy)>9)touch.axis=touch.top&&dy>Math.abs(dx)?'y':touch.x<36&&dx>Math.abs(dy)?'x':'skip'
 if(!touch.axis||touch.axis==='skip')return
 if(e.cancelable)e.preventDefault()
 panel.classList.add('moving')
 touch.d=Math.max(0,touch.axis==='y'?dy:dx)
 panel.style.transform=`translate${touch.axis.toUpperCase()}(${touch.d}px)`
},{passive:false})
panel.ontouchend=panel.ontouchcancel=e=>{panel.classList.remove('moving');panel.style.transform='';if(touch?.d>95&&e.type==='touchend')hide();touch=null}

function matchesFor(q){
 query=q.trim().toLowerCase().replaceAll('ё','е')
 const hit=s=>s.toLowerCase().replaceAll('ё','е').includes(query)
 const found=groups[0].filter(i=>{let d=items[i];return hit([d.name,d.meta,d.desc,d.extra,d.tags,stay(i)?'отель отели жильё гестхаус':tours(i)?'экскурсии':'пляжи'].join(' '))})
 let places=geo.places.map((p,j)=>j).filter(j=>j>3&&hit(geo.places[j].name+' '+pinInfo[j]+' '+(['','','','','порт','фишка еда рыба','дайвинг','блэк анкор еда','еда манго','еда','еда'][j]||'')))
 if(!query)return recentResults()
 $('#results').scrollTop=0;$('#results').innerHTML=found.map(i=>`<button class="match" onclick="remember(${i});detail(${i})">${img(items[i].photos[0])}<div><b>${items[i].name}</b><small>${meta(i)}</small></div>${icon('chevron-right')}</button>`).join('')+places.map(placeRow).join('')+(!places.length&&!found.length?'<p>Совпадений нет. Попробуйте «манты» или «пляж».</p>':'')
 refresh()
}
function gallery(d){return photoGallery(d)}
function detail(i,j=-1){
 active=i;editing=j
 const d=items[i],today=localDay()
 pending=j<0?{i,a:2,k:0,b:0,date:shift(today,1),end:shift(today,4)}:{...plan[j]}
 if(pending.date<today){pending.date=today;if(pending.end<=today)pending.end=shift(today,1)}
 modal('details',`<div class="tools">${closeButton()}${heart(i)}</div><div class="body">${gallery(d)}<div class="info"><h1>${d.name}</h1>
 <small>${icon(tours(i)?'clock':'map-pin')} ${tours(i)?d.time:meta(i)}</small>
 <p>${d.desc}</p>
 ${d.route?`<div class="route">${d.route.map(t=>`<div>${t}</div>`).join('')}</div>`:''}
 ${d.pin!=null?`<button class="link" onclick="showMap(${d.pin})">${icon('map')} Показать на карте</button>`:''}
 ${i<6?`<div id="book"></div>`:''}
 ${i===0?routeAlbum():''}${d.extra?included(i):''}
 <small>${stay(i)?'Цена зависит от сезона. ':''}Демо · Фотографии для иллюстрации.</small></div></div>
 ${i<6?`<div class="action"><div id="amount"></div><button id="submit" class="primary" onclick="startDates()">${j<0?stay(i)?'Выбрать даты':'Выбрать дату':'Изменить'}</button></div>`:''}`,d.name)
 if(i<6)previewBook()
 $('.body',panel).scrollTop=0
}

window.addEventListener('resize',()=>{for(const v of lenses.values())v.destroy();lenses.clear();requestAnimationFrame(glass)})
setupDock();render()
window.addEventListener('load',()=>{if('requestIdleCallback' in window)requestIdleCallback(()=>{if(!atlas)atlas=paintAtlas()},{timeout:2000})})
