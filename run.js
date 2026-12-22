const ground=402, playerX=100
function newRun(){
 return {distance:0,bones:0,speed:300,height:0,vy:0,buffer:0,items:[],next:430,dead:false,sparks:[]}
}
function spawn(r,random){
 const x=r.next
 const high=random()<.4
 r.items.push({x,kind:high?'stump':'log',height:high?65:43})
 // Trace the jump with a row of collectible bones.
 for(let i=-2;i<=2;i++)r.items.push({kind:'bone',x:x+i*45,height:176-i*i*18})
 r.items.push({kind:'bone',x:x+192,height:40})
 r.next+=Math.max(485,r.speed*(1.38+random()*.6))
}
function advance(r,dt,random=Math.random){
 if(r.dead)return
 r.speed=Math.min(525,300+r.distance*.012)
 r.distance+=r.speed*dt
 if(r.buffer>0&&r.height===0){r.vy=810;r.buffer=0}
 r.buffer=Math.max(0,r.buffer-dt)
 r.vy-=2040*dt
 r.height=Math.max(0,r.height+r.vy*dt)
 if(!r.height)r.vy=0
 while(r.next<r.distance+1350)spawn(r,random)
 for(const item of r.items){
  const dx=item.x-r.distance
  if(item.kind==='bone'){
   if(Math.abs(dx)<44&&Math.abs(item.height-r.height-32)<42){
    item.taken=true;r.bones++
    r.sparks.push({x:item.x,height:item.height,age:0})
   }
  }else if(Math.abs(dx)<48&&r.height<item.height-5)r.dead=true
 }
 for(const s of r.sparks)s.age+=dt
 r.sparks=r.sparks.filter(s=>s.age<.38)
 r.items=r.items.filter(i=>!i.taken&&i.x>r.distance-190)
}
