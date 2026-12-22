const ground=402, playerX=100
const kilometer=10000
function newRun(){
 return {distance:0,bones:0,speed:speedAt(0),stride:0,landing:0,level:0,boost:0,height:0,vy:0,grounded:true,
  slide:0,dash:0,dashed:false,sequence:0,buffer:0,items:[],platforms:[],next:430,dead:false,sparks:[]}
}
// Ten scrolling units per meter. Keep increasing toward 720 units/sec.
function speedAt(level){return 390+330*level/(level+6)}
function spawn(r,random){
 const flag=Math.round(r.next/kilometer)*kilometer
 if(flag&&Math.abs(r.next-flag)<600)r.next=flag+600
 const x=r.next
 const speed=speedAt(Math.floor(x/kilometer))
 const index=r.sequence++
 const roll=random()
 const kind=index===1?'branch':index===2?'thorns':index<4?'log':roll<.2?'branch':roll<.42?'thorns':'log'
 if(kind!=='log'){
  const low=kind==='branch'
  const half=low?52:speed*.33
  r.items.push({x,kind,half,height:low?190:74})
  for(let i=-2;i<=2;i++){
   r.items.push({kind:'bone',x:x+i*half*.41,height:low?21:178-i*i*5})
  }
  r.next+=speed*(2.1+random()*.38)
  return
 }
 const high=random()<.4
 r.items.push({x,kind:high?'stump':'log',height:high?65:43})
 const coin=(offset,height)=>r.items.push({kind:'bone',x:x+offset,height})
 const raised=x===430||random()<.52
 if(raised){
  const height=[104,122,140][Math.floor(random()*3)]
  const end=speed*(.61+random()*.13)
  r.platforms.push({start:x-speed*.23,end:x+end,height})
  // Rewards follow the landing zone, with a different spacing on each ledge.
  for(let offset=-18+random()*32;offset<end-12;offset+=47+random()*22){
   coin(offset,height+31+random()*13)
  }
 }else{
  const center=(random()-.5)*42
  const spacing=speed*(.12+random()*.03)
  for(let i=-2;i<=2;i++){
   if(random()<.8||i===0)coin(center+i*spacing,178-i*i*16+random()*12)
  }
 }
 if(random()<.75)coin(speed*(.94+random()*.1),32+random()*18)
 r.next+=Math.max(485,speed*(1.96+random()*.45))
}
const slideDuration=.8
function slide(r){
 if(r.grounded&&!r.slide&&!r.dead){r.slide=slideDuration;r.buffer=0}
}
function dash(r){
 if(!r.grounded&&!r.dashed&&!r.dead){
  r.dash=.2
  r.dashed=true
 }
}
function advance(r,dt,random=Math.random){
 if(r.dead)return
 const wasGrounded=r.grounded
 const rushing=r.dash>0
 r.distance+=r.speed*(dt+1.5*Math.min(dt,r.dash))
 r.dash=Math.max(0,r.dash-dt)
 r.slide=Math.max(0,r.slide-dt)
 const level=Math.floor(r.distance/kilometer)
 r.boost=Math.max(0,r.boost-dt)
 if(level!==r.level){
  r.level=level
  r.speed=speedAt(level)
  r.boost=1.2
 }
 while(r.next<r.distance+1350)spawn(r,random)
 r.platforms=r.platforms.filter(p=>p.end>r.distance-170)
 if(r.buffer>0&&r.grounded){r.vy=810;r.buffer=0;r.slide=0}
 r.buffer=Math.max(0,r.buffer-dt)
 const previous=r.height
 if(!rushing){r.vy-=2040*dt;r.height+=r.vy*dt}
 r.grounded=false
 // Only catch the paws when crossing a surface from above.
 let floor=0
 for(const p of r.platforms){
  if(r.distance>=p.start&&r.distance<=p.end&&previous>=p.height)floor=Math.max(floor,p.height)
 }
 if(r.height<=floor){r.height=floor;r.vy=0;r.grounded=true;r.dashed=false}
 else r.slide=0
 r.landing=Math.max(0,r.landing-dt)
 if(r.grounded&&!wasGrounded){r.landing=.14;r.stride=0}
 if(r.grounded&&!r.slide)r.stride=(r.stride+r.speed*dt/(107+r.speed*.095))%1
 for(const item of r.items){
  const dx=item.x-r.distance
  if(item.kind==='bone'){
   if(Math.abs(dx)<44&&Math.abs(item.height-r.height-32)<42){
    item.taken=true;r.bones++
    r.sparks.push({x:item.x,height:item.height,age:0})
   }
  }else if(item.kind==='branch'){
   if(Math.abs(dx)<item.half+24&&!r.slide&&r.height<item.height)r.dead=true
  }else if(item.kind==='thorns'){
   if(Math.abs(dx)<item.half+20&&r.height<item.height)r.dead=true
  }else if(Math.abs(dx)<48&&r.height<item.height-5)r.dead=true
 }
 for(const s of r.sparks)s.age+=dt
 r.sparks=r.sparks.filter(s=>s.age<.38)
 r.items=r.items.filter(i=>!i.taken&&i.x+(i.half||0)>r.distance-190)
}
