/* Native snap galleries nested in the browse rail. Let the rail take over at each edge. */
function photoCard(i) {
 const d=items[i]
 return `<article class="card" data-photo-card="${i}"><div class="photo slides">
   <div class="track" onscroll="moveDots(this)">${d.photos.map((f,n)=>`<button class="slide" aria-label="${d.name} · фото ${n+1}" onclick="openPhotoCard(this,${i})">${img(f)}</button>`).join('')}</div>
   ${d.photos.length>1?dots(d.photos.length):''}
  </div>
  <button class="cardInfo" onclick="openPhotoCard(this,${i})"><h3>${d.name}</h3>${badge(i)}</button>
  ${heart(i)}</article>`
}

function openPhotoCard(b,i) {
 const strip=b.closest('article').querySelector('.track')
 const index=Math.round(strip.scrollLeft/strip.clientWidth)
 detail(i)
 const target=panel.querySelector('.gallery .track')
 if(target){
  target.scrollLeft=index*target.clientWidth
  moveDots(target)
 }
}

function photoGallery(d) {
 const i=items.indexOf(d)
 return `<div class="slides gallery"><div class="track" onscroll="moveDots(this)">
  ${d.photos.map((f,n)=>`<button class="slide" aria-label="Увеличить фото ${n+1}" onclick="viewPhoto(${i},${n})">${img(f)}</button>`).join('')}
 </div>${d.photos.length>1?dots(d.photos.length):''}
 <button class="photoExpand" aria-label="На весь экран" onclick="viewPhoto(${i})">${icon('expand')}</button></div>`
}

// The viewer lives in its own modal, outside the detail sheet's touch handlers.
function viewPhoto(i,n){
 const d=items[i],gallery=panel.querySelector('.gallery .track')
 let index=n??Math.round(gallery.scrollLeft/gallery.clientWidth)
 const viewer=document.createElement('dialog')
 viewer.className='viewer'
 viewer.setAttribute('aria-label',d.name)
 viewer.innerHTML=`<div class="frame"><img alt="${d.name}" draggable="false"></div>
 <div class="frameBar"><button aria-label="Закрыть фото">${icon('x')}</button><span aria-live="polite"></span><button aria-label="Увеличить или уменьшить">${icon('zoom-in')}</button></div>
 <div class="frameList">${d.photos.map((f,k)=>`<button aria-label="Фото ${k+1}">${img(f)}</button>`).join('')}</div>`
 document.body.append(viewer)
 const frame=viewer.querySelector('.frame'),picture=frame.firstElementChild
 const [back,zoomBtn]=viewer.querySelectorAll('.frameBar button')
 const thumbs=Array.from(viewer.querySelectorAll('.frameList button'))
 const fingers=new Map()
 let scale=1,x=0,y=0,base,start,swipe=0,pull=0,hadPinch=false,lastTap=0
 const clamp=(v,b)=>Math.max(-b,Math.min(v,b))
 function draw(){
  const w=frame.clientWidth,h=frame.clientHeight
  const factor=Math.min(w/(picture.naturalWidth||w),h/(picture.naturalHeight||h))
  x=clamp(x,Math.max(0,((picture.naturalWidth||w)*factor*scale-w)/2))
  y=clamp(y,Math.max(0,((picture.naturalHeight||h)*factor*scale-h)/2))
  picture.style.transform=`translate3d(${x+swipe}px,${y+pull}px,0) scale(${scale})`
 }
 function resize(next,ox,oy,mx=ox,my=oy){
  const k=Math.max(1,Math.min(next,5))
  x=mx-(ox-x)*k/scale
  y=my-(oy-y)*k/scale
  scale=k
  draw()
 }
 function toggleZoom(dx=0,dy=0){resize(scale>1?1:2.5,dx,dy)}
 function show(k){
  if(k<0||k>=thumbs.length){draw();return}
  index=k
  x=y=swipe=pull=0;scale=1
  picture.src=src(d.photos[k])
  viewer.querySelector('.frameBar span').textContent=(k+1)+' / '+thumbs.length
  thumbs.forEach((b,j)=>b.setAttribute('aria-pressed',j===k))
  draw()
  if(!reduce.matches)picture.animate([{opacity:.55},{opacity:1}],{duration:170})
 }
 const close=()=>viewer.close()
 viewer.onclose=()=>{
  gallery.scrollLeft=index*gallery.clientWidth
  moveDots(gallery)
  window.removeEventListener('resize',draw)
  viewer.remove()
 }
 back.onclick=close
 thumbs.forEach((b,k)=>b.onclick=()=>show(k))
 if(thumbs.length===1)viewer.querySelector('.frameList').hidden=true
 zoomBtn.onclick=()=>toggleZoom()
 viewer.onkeydown=e=>{
  if(e.key==='ArrowRight')show(index+1)
  if(e.key==='ArrowLeft')show(index-1)
 }
 function center(){
  const [a,b]=fingers.values()
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 const coords=e=>({x:e.clientX-frame.clientWidth/2,y:e.clientY-frame.clientHeight/2})
 frame.onpointerdown=e=>{
  if(fingers.size>=2)return
  frame.setPointerCapture(e.pointerId)
  frame.classList.add('tracking')
  fingers.set(e.pointerId,coords(e))
  if(fingers.size===1){start=coords(e);hadPinch=false}
  else {hadPinch=true;base=center();swipe=pull=0}
 }
 frame.onpointermove=e=>{
  const prev=fingers.get(e.pointerId)
  if(!prev)return
  const p=coords(e)
  fingers.set(e.pointerId,p)
  if(fingers.size===2){
   const c=center()
   resize(scale*c.d/base.d,base.x,base.y,c.x,c.y)
   base=c
  }else if(scale>1){
   x+=p.x-prev.x;y+=p.y-prev.y;draw()
  }else if(!hadPinch){
   const dx=p.x-start.x,dy=p.y-start.y
   if(Math.abs(dx)>Math.abs(dy)){swipe=dx*.68;pull=0}
   else{pull=dy*.65;swipe=0}
   draw()
  }
 }
 frame.onpointerup=frame.onpointercancel=e=>{
  if(!fingers.delete(e.pointerId)||fingers.size)return
  frame.classList.remove('tracking')
  const dx=swipe,dy=pull
  swipe=pull=0
  if(e.type==='pointercancel'||hadPinch){draw();return}
  if(Math.abs(dx)>34){show(index-Math.sign(dx));return}
  if(Math.abs(dy)>58){close();return}
  const p=coords(e)
  if(Math.hypot(p.x-start.x,p.y-start.y)<8){
   if(Date.now()-lastTap<300){toggleZoom(p.x,p.y);lastTap=0}
   else lastTap=Date.now()
  }
  draw()
 }
 picture.onload=draw
 window.addEventListener('resize',draw)
 lucide.createIcons()
 viewer.showModal()
 show(index)
}
