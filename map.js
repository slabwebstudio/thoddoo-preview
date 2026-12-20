let atlas,zoom=1,tx=0,ty=0,point=-1,kind=-1,drawer=0,unitScale=1,centerX=0,centerY=0
pinInfo[15]='Футбольное поле'
pinIcons[15]='goal'
const loc=geo.places.map(p=>xy([p.lon,p.lat]))
const priority=[2,3,4,15,5,0,8,6,1,7,9,13,12,11,10,14]
const pinNotes=['','','','','Точка прибытия на остров. Перед поездкой уточните у перевозчика время и причал.','Ресторан «Фишка». Наличие свежей рыбы и возможность предзаказа лучше уточнить заранее.','Пробные погружения и курсы на русском языке. Запись через Thoddoo Diving Center.','Ресторан при Dive Villa. Бывают вечера живой музыки.','Кафе Mango House. Откройте точку в Картах, чтобы построить маршрут.','Кафе CAYA. Откройте точку в Картах, чтобы посмотреть, как дойти.','Ресторан Black Salt. Меню и часы работы уточните перед визитом.','Медицинское учреждение острова.','Отделение Bank of Maldives. Уточните доступные операции перед визитом.','Гостевой дом на Тодду. Даты и тарифы уточните у хозяев.','Гостевой дом. Можно договориться о встрече в аэропорту и трансфере на остров.']
const pinColors=['#8155c3','#8155c3','#0487aa','#0487aa','#1769ba','#e1622a','#1889ca','#e1622a','#a46842','#a46842','#e1622a','#d0425e','#73808c','#8155c3','#8155c3']
pinColors[15]='#22834b'
pinNotes[15]='Футбольное поле в центре Тодду.'
const pinName=j=>['Relax Villa','Relax Residence','Sunset Beach','Sunrise Beach','Порт Тодду','Fishka','Thoddoo Diving Center'][j]||geo.places[j].name
const kindList=['Все','Пляжи','Еда','Жильё','Ещё']
const indices=()=>priority.filter(j=>kind<1||[[],[2,3],[5,7,8,9,10],[0,1,13,14],[4,6,11,12,15]][kind].includes(j))
const badgePin=j=>`<span style="background:${pinColors[j]}">${icon(pinIcons[j])}</span>`
const placeRow=j=>`<button class="match place" onclick="showMap(${j})">${badgePin(j)}<div><b>${pinName(j)}</b><small>${pinInfo[j]}</small></div>${icon('chevron-right')}</button>`
function resetMap(){point=kind=-1;tx=ty=drawer=0;zoom=1}
function showMap(j=-1){
 if(panel.open)hide()
 if(tab!==1)go(1)
 if(j>=0){kind=-1;selectPin(j)}
 else recenter()
}
function drawMap(){
 screenBox.innerHTML=`<div id="water" aria-label="Карта острова Тодду"><div id="land"></div>
 ${priority.map(j=>`<button class="pin" id="pin${j}" aria-label="${pinName(j)}" onclick="selectPin(${j})">${badgePin(j)}<b>${pinName(j)}</b></button>`).join('')}</div>
 <div class="maphead"><button class="search" onclick="searchOpen()">${icon('search')} Поиск на острове</button><button class="circle" aria-label="Весь остров" onclick="recenter()">${icon('scan')}</button></div>
 <div id="zoom"><button onclick="scaleAt(zoom*1.55)" aria-label="Приблизить">+</button><button onclick="scaleAt(zoom/1.55)" aria-label="Отдалить">−</button></div>
 <aside><button id="grip" aria-label="Развернуть или свернуть список" onclick="snap(drawer===2?1:2)"><span></span></button><div id="info"></div>
 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" id="credit">© OpenStreetMap contributors</a></aside>`
 if(!atlas)atlas=paintAtlas()
 $('#land').append(atlas)
 fit();bindWater();bindGrip();mapInfo();placePins()
}
function fit(){
 if(tab!==1)return
 const w=screenBox.clientWidth,h=screenBox.clientHeight
 unitScale=Math.min(w/1270,(h-300)/1320)
 unitScale=Math.max(.16,unitScale)
 centerX=w/2;centerY=(h-186)/2
 placePins()
}
window.addEventListener('resize',()=>{fit();if(tab===1)snap(drawer)})
let endMotion
function fly(){
 const el=$('#water');el.classList.add('fly');clearTimeout(endMotion)
 endMotion=setTimeout(()=>el.classList.remove('fly'),420)
}
function recenter(){fly();resetMap();mapInfo();placePins()}
function placePins(){
 const z=unitScale*zoom
 const w=screenBox.clientWidth,h=screenBox.clientHeight
 tx=Math.min(z*660,Math.max(-z*660,tx));ty=Math.min(z*660,Math.max(-z*660,ty))
 const cx=centerX+tx,cy=centerY+ty
 $('#land').style.transform=`translate3d(${cx}px,${cy}px,0) scale(${z})`
 let visible=indices()
 if(kind<1&&zoom<1.38&&point<0)visible=[2,3,4,5,0,8]
 if(point!==-1)visible=[point,...visible.filter(j=>j!==point)]
 const boxes=[],labelsShown=[]
 const topLimit=$('.maphead').offsetTop+64
 const bottomLimit=$('aside').offsetTop-26
 for(let j of [...visible,...priority.filter(j=>!visible.includes(j))]){
  const el=$('#pin'+j)
  // Place the badge near the north stand to leave the pitch markings visible.
  const north=j===15&&point===j
  const x=cx+(loc[j][0]+(north?18:0))*z,y=cy+(loc[j][1]-(north?48:0))*z
  const spacing=zoom<1.38?37:41
  const allowed=y>topLimit+29&&y<bottomLimit&&x>17&&x<w-17&&visible.includes(j)&&!boxes.some(([a,b])=>Math.abs(a-x)<spacing&&Math.abs(b-y)<spacing)
  el.hidden=!allowed
  if(!allowed)continue
  boxes.push([x,y])
  el.style.transform=`translate3d(${x-19}px,${y-38}px,0)`
  el.classList.toggle('picked',j===point)
  el.classList.remove('label')
  if((!north&&j===point)||[2,3,4].includes(j)||zoom>3.7&&j<7)labelsShown.push([el,x,y])
 }
 const taken=[]
 for(const [el,x,y] of labelsShown){
   if(x<61||x>w-61||y>bottomLimit-39||boxes.some(([a,b])=>Math.abs(a-x)<79&&b>y&&b-y<76)||taken.some(([a,b])=>Math.abs(a-x)<120&&Math.abs(b-y)<38))continue
   el.classList.add('label');taken.push([x,y])
 }
}
function selectPin(j){
 fly();point=j;zoom=Math.max(j===15?4.5:2.35,zoom)
 tx=-loc[j][0]*zoom*unitScale;ty=-loc[j][1]*zoom*unitScale-27
 drawer=1;mapInfo();placePins()
}
function scaleAt(n,x=centerX,y=centerY){
 if(arguments.length===1)fly();const prev=zoom;zoom=Math.max(.84,Math.min(6,n))
 tx=x-centerX-(x-centerX-tx)*zoom/prev;ty=y-centerY-(y-centerY-ty)*zoom/prev
 placePins()
}
function bindWater(){
 const el=$('#water'),touches=new Map()
 let moved=false,time=0
 const distance=()=>{const [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 el.onpointerdown=e=>{
  el.classList.remove('fly');if(!touches.size)moved=false
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 }
 el.onpointerleave=e=>{if(!el.hasPointerCapture(e.pointerId))touches.delete(e.pointerId)}
 el.onpointermove=e=>{
   const prev=touches.get(e.pointerId)
   if(!prev)return
   const x=e.clientX,y=e.clientY,dx=x-prev.x,dy=y-prev.y
   if(!moved&&Math.hypot(dx,dy)<4)return
   moved=true;el.setPointerCapture(e.pointerId)
   if(touches.size===2){
    let before=distance();prev.x=x;prev.y=y
    const [a,b]=touches.values(),r=el.getBoundingClientRect()
    scaleAt(zoom*distance()/Math.max(1,before),(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top)
   }else{tx+=dx;ty+=dy;prev.x=x;prev.y=y;placePins()}
 }
 el.onpointerup=el.onpointercancel=e=>touches.delete(e.pointerId)
 el.addEventListener('click',e=>{
   if(moved&&e.detail){e.stopPropagation();return}
   if(e.target.closest('button'))return
   if(zoom>=1.38&&indices().includes(15)){
     const rect=el.getBoundingClientRect(),z=zoom*unitScale
     const dx=(e.clientX-rect.left-centerX-tx)/z-loc[15][0]
     const dy=(e.clientY-rect.top-centerY-ty)/z-loc[15][1]
     if(Math.abs(.82*dx+.57*dy)<34&&Math.abs(.57*dx-.82*dy)<53){selectPin(15);return}
   }
   if(drawer===2||point>=0){chooseKind(kind)}
   if(Date.now()-time<300){let r=el.getBoundingClientRect();scaleAt(zoom*1.7,e.clientX-r.left,e.clientY-r.top)}
   time=Date.now()
 },true)
 el.onwheel=e=>{e.preventDefault();const r=el.getBoundingClientRect();scaleAt(zoom*Math.exp(-e.deltaY*.002),e.clientX-r.left,e.clientY-r.top)}
}
function chooseKind(n){
 fly();kind=n;point=-1;tx=ty=0;zoom=n>=2?1.8:1;drawer=0
 if(n>=2){const ids=indices();tx=-unitScale*zoom*ids.reduce((v,j)=>v+loc[j][0],0)/ids.length;ty=-unitScale*zoom*ids.reduce((v,j)=>v+loc[j][1],0)/ids.length}
 mapInfo();placePins()
}
function mapInfo(){
 const sel=point>=0,j=point,d=items.findIndex(v=>v.pin===j)
 const {lon,lat}=geo.places[j]||{}
 const extraPhoto={4:'5-1',6:'3-0'}[j]
 $('#info').innerHTML=sel?`<div class="spot"><div>${d>=0?img(items[d].photos[0]):extraPhoto?img(extraPhoto):badgePin(j)}<div><small>${pinInfo[j]}</small><h2>${pinName(j)}</h2></div><button class="circle" aria-label="К списку" onclick="chooseKind(kind)">${icon('x')}</button></div>
 ${pinNotes[j]?`<p>${pinNotes[j]}</p>`:''}<div class="spotActions">${d>=0?`<button class="primary" onclick="detail(${d})">Подробнее</button>`:''}<a class="primary" href="https://maps.apple.com/?ll=${lat},${lon}&amp;q=${encodeURIComponent(pinName(j))}" target="_blank" rel="noopener">${icon('map-pin')} В Картах</a></div></div>`:
 `<h2>Тодду <span>${indices().length} ${plural(indices().length,['место','места','мест'])}</span></h2>
 <div class="chips">${kindList.map((t,i)=>`<button aria-pressed="${i===Math.max(0,kind)}" onclick="chooseKind(${i})">${t}</button>`).join('')}</div>`
 $('#info').innerHTML+=`<div class="spots">${indices().filter(i=>i!==point).map(placeRow).join('')}<small>Иллюстрированная карта. Положение меток ориентировочное.</small></div>`
 refresh();snap(drawer)
}
function sizes(){const h=screenBox.clientHeight,inset=parseFloat(getComputedStyle(dock).bottom)-12;return [214+inset,point>=0?(pinNotes[point]?356:266)+inset:Math.min(380,h*.54),h-95]}
function snap(n){drawer=n;const box=$('aside');box.style.height=sizes()[n]+'px';box.classList.toggle('opened',n>0);box.toggleAttribute('data-full',n===2);$('#info').scrollTop=0}
function bindGrip(){
 let x,delta=0,startHeight
 const b=$('#grip'),box=$('aside')
 b.onpointerdown=e=>{x=e.clientY;delta=0;startHeight=box.offsetHeight;b.setPointerCapture(e.pointerId);box.classList.add('moving')}
 b.onpointermove=e=>{if(x==null)return;delta=x-e.clientY;box.style.height=Math.max(175,Math.min(sizes()[2],startHeight+delta))+'px'}
 b.onpointerup=b.onpointercancel=e=>{x=null;box.classList.remove('moving');snap(Math.abs(delta)<12?drawer:Math.abs(delta)>165?(delta>0?2:0):Math.max(0,Math.min(2,drawer+(delta>0?1:-1))))}
 b.addEventListener('click',e=>{if(Math.abs(delta)>10&&e.detail)e.stopImmediatePropagation()},true)
}
if(location.hash==='#island')showMap()
window.addEventListener('hashchange',()=>{if(location.hash==='#island')showMap()})
