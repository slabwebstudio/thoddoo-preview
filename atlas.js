// Island geometry in local drawing units. The small buildings and vegetation are illustrative.
function xy([lon,lat]){return [(lon-72.95907)*75000,(4.43683-lat)*75000]}
function paintAtlas(){
 const canvas=document.createElement('canvas'),s=1.2
 canvas.width=3000;canvas.height=2640;canvas.className='atlas'
 const c=canvas.getContext('2d')
 c.setTransform(s,0,0,s,1500,1320)
 let seed=686
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function path(coords,closed=true){
   const p=new Path2D()
   coords.map(xy).forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y))
   if(closed)p.closePath()
   return p
 }
 const coast=path(geo.coast),reef=path(geo.reef),town=path(geo.town)
 const fill=(p,color)=>{c.fillStyle=color;c.fill(p)},line=(p,color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke(p)}
 const oval=(x,y,w,h,color,angle=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fill()}
 c.lineCap=c.lineJoin='round'
 // Lagoon and reef shallows
 const g=c.createRadialGradient(-100,-50,290,-80,0,1000)
 g.addColorStop(0,'#a2efe3');g.addColorStop(.4,'#56e0df');g.addColorStop(.8,'#24c7d7');g.addColorStop(1,'#13aec9')
 for(let i=12;i;i--)line(reef,'#52dce91a',i*16)
 line(reef,'#9bede9',17);fill(reef,g)
 const rim=geo.reef.map(xy)
 for(let i=1;i<rim.length;i++){
   const [x,y]=rim[i-1],[a,b]=rim[i],len=Math.hypot(a-x,b-y)
   for(let j=0;j<len*2;j++){
    let f=rnd(),h=(rnd()-.5)*(rnd()*49+2)
    oval(x+(a-x)*f+h*(b-y)/len,y+(b-y)*f-h*(a-x)/len,rnd()*7,rnd()*2.2,'#ffffff82',Math.atan2(b-y,a-x))
   }
 }
 c.save();c.clip(reef)
 for(let i=0;i<1800;i++){
   let x=rnd()*1800-1150,y=rnd()*1650-880,r=5+rnd()*23
   if(Math.hypot(x,y)<530)continue
   for(let j=0;j<7;j++)oval(x+rnd()*60,y+rnd()*42,r*.7,r*rnd(),'#0780920f',rnd()*3)
 }
 c.restore()
 for(let n=23;n>0;n--)line(coast,'#acfced13',n*9)
 line(coast,'#e0fffa91',39);line(coast,'white',21)
 for(let i=0;i<6800;i++)oval(rnd()*2500-1250,rnd()*2200-1100,rnd()*6+.6,.3+rnd()*.85,'#ffffff51',-.12)
 fill(coast,'#ffecb3')
 for(let beach of geo.beaches)fill(path(beach),'#fff0c6')
 c.save();c.clip(coast)
 fill(coast,'#378d5b');line(coast,'#ffefba',39)
 fill(town,'#e2d7b4')
 // Plantation rows and greenery
 const farms=geo.farms.map(f=>path(f))
 for(let i=0;i<farms.length;i++){
   c.save();c.clip(farms[i]);fill(farms[i],['#87bc52','#94bd57','#67ae51'][i%3]);c.rotate(.58)
   for(let x=-800;x<800;x+=10){c.fillStyle='#25523620';c.fillRect(x,-900,5,1800)}
   c.restore()
 }
 function tree(x,y,r){
   oval(x+3,y+5,r,r*.91,'#175e4080')
   oval(x,y+2,r,r,'#25764b')
   oval(x-1,y-2,r,r*.92,['#399853','#5ca447','#69af55','#468f40','#208c58'][Math.floor(rnd()*5)])
   oval(x-r*.32,y-r*.56,r*.58,r*.43,'#c7e76586')
 }
 const points=[]
 for(let i=0;i<13000;i++){
   let x=rnd()*1000-500,y=rnd()*1110-555,X=x*s+1500,Y=y*s+1320
   if(!c.isPointInPath(coast,X,Y))continue
   if(c.isPointInPath(town,X,Y)&&rnd()<.7)continue
   if(farms.some(f=>c.isPointInPath(f,X,Y))){
     if(Math.sin(x*.038+Math.sin(y*.025))+Math.cos(y*.037)<.55&&rnd()<.91)continue
   }
   c.lineWidth=43
   if(c.isPointInStroke(coast,X,Y))continue
   points.push([x,y,5+rnd()*9])
 }
 points.sort((a,b)=>a[1]-b[1]).forEach(t=>tree(...t))
 function palm(x,y,r){
   c.save();c.translate(x,y);c.rotate(rnd()*5);c.scale(r,r)
   for(let k=0;k<8;k++){
     c.rotate(.785)
     c.fillStyle=k%2===0?'#145e38':'#237f35'
     c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-.38,-.55,.14,-1.18);c.quadraticCurveTo(.36,-.35,0,0);c.fill()
     c.fillStyle=['#a6cf46','#85c755','#62b63c'][Math.floor(rnd()*3)]
     c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-.38,-.55,.14,-1.18);c.quadraticCurveTo(-.1,-.35,0,0);c.fill()
   }
   c.restore()
 }
 for(let [x,y,r] of points)if(rnd()<.24)palm(x,y,r*1.35)
 const streets=geo.roads.map(r=>path(r,false))
 // OSM building outlines. Reserve the full street corridor before compositing roofs.
 const houses=document.createElement('canvas')
 houses.width=canvas.width;houses.height=canvas.height
 const roofs=houses.getContext('2d')
 roofs.setTransform(c.getTransform())
 const palette=['#fff5df','#ffb478','#fbf6ed','#9cd1d9','#e57a54','#fff']
 for(const ring of geo.buildings){
   const outline=path(ring)
   roofs.save();roofs.translate(1.3,3);roofs.fillStyle='#37464473';roofs.fill(outline);roofs.restore()
   roofs.fillStyle=palette[Math.floor(rnd()*palette.length)]
   roofs.fill(outline)
   roofs.save();roofs.clip(outline);roofs.translate(-1,-1.7)
   roofs.strokeStyle='#65402e40';roofs.lineWidth=3.6;roofs.stroke(outline);roofs.restore()
 }
 // Existing sandy paths along Sunset Beach shown with extra width for legibility.
 const width=j=>[67,68,69].includes(j)?9:6
 roofs.globalCompositeOperation='destination-out'
 roofs.lineJoin=roofs.lineCap='round'
 streets.forEach((p,j)=>{roofs.lineWidth=width(j)+3;roofs.stroke(p)})
 c.save();c.resetTransform();c.drawImage(houses,0,0);c.restore()
 houses.width=houses.height=1
 // Pitch dimensions and orientation follow OSM way 328940750.
 const [a,b,,d]=geo.stadium.map(xy)
 c.save()
 c.transform((b[0]-a[0])/68,(b[1]-a[1])/68,(d[0]-a[0])/105,(d[1]-a[1])/105,a[0],a[1])
 c.fillStyle='#2d8048';c.fillRect(0,0,68,105)
 for(let i=0;i<10;i+=2){c.fillStyle='#409c52';c.fillRect(0,10.5*i,68,10.5)}
 c.strokeStyle='#fffef4';c.lineWidth=1.1;c.strokeRect(2,2,64,101)
 c.beginPath();c.moveTo(2,52.5);c.lineTo(66,52.5);c.stroke()
 c.beginPath();c.arc(34,52.5,9,0,Math.PI*2);c.stroke()
 for(const end of [2,103]){
   const sign=end===2?1:-1
   c.strokeRect(14,end,40,16*sign);c.strokeRect(25,end,18,5*sign)
 }
 c.restore()
 streets.forEach((p,j)=>line(p,'#957a4769',width(j)+2))
 streets.forEach((p,j)=>line(p,'#fffada',width(j)))
 geo.roads.forEach((road,j)=>{
   if(!geo.streetNames[j])return
   let pairs=road.map(xy)
   for(let i=1;i<pairs.length;i++){
    let [x,y]=pairs[i-1],[a,b]=pairs[i]
    if(Math.hypot(x-a,y-b)<150)continue
    c.save();c.translate((x+a)/2,(y+b)/2);c.rotate(Math.atan2(b-y,a-x)+(x>a?Math.PI:0));c.font='bold 8px Arial';c.textAlign='center';c.fillStyle='#686147';c.strokeStyle='white';c.lineWidth=2.3;c.strokeText(geo.streetNames[j],0,2);c.fillText(geo.streetNames[j],0,2);c.restore()
   }
 })
 c.restore()
 // Groups of coconut palms along the coast, clear of the street grid
 let edge=geo.coast.map(xy)
 for(let i=1;i<edge.length;i++){
  const [x,y]=edge[i-1],[a,b]=edge[i]
  for(let n=0;n<Math.hypot(x-a,y-b)/13;n++){
    let t=rnd(),px=(x+(a-x)*t)*(.88+.08*rnd()),py=(y+(b-y)*t)*(.88+.08*rnd())
    if(!c.isPointInPath(coast,px*s+1500,py*s+1320)||c.isPointInPath(town,px*s+1500,py*s+1320))continue
    tree(px,py,14);palm(px,py,14+rnd()*14)
  }
 }
 c.restore()
 geo.breakwaters.forEach(b=>line(path(b,false),'#e7e2cc',6))
 function boat(x,y,t,k){
   c.save();c.translate(x,y);c.rotate(t);c.scale(k,k)
   const hull=new Path2D('M-7 18L-8 -4Q-7 -16 0 -21Q7 -16 8 -4L7 18Z')
   for(let i=0;i<40;i++){oval((rnd()-.5)*(i+12),20+i*1.6,2,rnd()*5,'#ffffff8c')}
   c.translate(3,4);fill(hull,'#0453697f');c.translate(-3,-4);fill(hull,'#fff');c.fillStyle='#236074';c.fillRect(-6,-8,12,17);c.fillStyle='#fff9e2';c.fillRect(-5,-4,10,9);c.restore()
 }
 boat(-530,297,.6,1.3);boat(460,-460,2.1,1.05);boat(606,-187,1.5,.9);boat(-175,527,-1.05,.75);boat(-467,-419,-1,.78)
 return canvas
}
