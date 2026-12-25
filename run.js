const ground=402, finish=3060
function newRun(){
 const platforms=[
  [220,410,85],[465,680,170,true],[765,940,95],
  [1090,1260,90],[1340,1500,180],[1620,1830,130,true],
  [1970,2120,70],[2240,2400,150],[2510,2650,85],
  [2730,2940,175,true]
 ].map(([start,end,height,pad=false])=>({start,end,height,pad,active:false,x:(start+end)/2}))
 const bones=platforms.flatMap(p=>[-45,0,45].map(dx=>({x:p.x+dx,y:p.height+42})))
 return {idle:0,x:90,height:0,vx:0,vy:0,face:1,grounded:true,stride:0,landing:0,
  buffer:0,grace:0,dash:0,dashed:false,stomp:false,wave:0,health:3,hurt:0,
  platforms,bones,score:0,pads:0,time:0,won:false,
  enemies:[800,1270,1900,2520].map(home=>({home,x:home}))}
}
function action(r,key){
 if(key==='jump'&&!r.stomp)r.buffer=.13
 if(r.yard||r.grounded||r.stomp)return
 if(key==='dash'&&!r.dashed){
  r.dash=.16;r.dashed=true;r.vy=0
 }
 if(key==='stomp'){
  r.stomp=true;r.dash=r.buffer=r.grace=r.vx=0;r.vy=-990
 }
}
function advance(r,dt,dir){
 if(r.yard)advanceYard(r,dt,dir)
 else advancePark(r,dt,dir)
 const resting=r.grounded&&!dir&&!r.pushing&&!r.landing&&Math.abs(r.vx)<1
 if(resting&&!r.idle)r.idleClock={}
 r.idle=resting?r.idle+dt:0
}
function advancePark(r,dt,dir){
 r.time+=dt
 for(const k of ['hurt','wave','landing','grace','dash','buffer'])r[k]=Math.max(0,r[k]-dt)
 if(r.grounded)r.grace=.09
 if(r.buffer&&r.grace&&!r.stomp){
  r.buffer=r.grace=0;r.vy=700;r.grounded=false
 }
 if(r.dash)r.vx=r.face*720
 else if(!r.stomp){
  if(dir)r.face=dir
  const step=dt*2600
  r.vx+=Math.max(-step,Math.min(step,dir*300-r.vx))
 }
 r.x=Math.max(48,Math.min(finish+50,r.x+r.vx*dt))
 const old=r.height
 if(!r.dash)r.vy-=1800*dt
 r.height+=r.vy*dt
 let floor=0,surface
 for(const p of r.platforms){
  if(r.x>=p.start&&r.x<=p.end&&old>=p.height&&p.height>floor){
   floor=p.height;surface=p
  }
 }
 if(r.height<=floor&&r.vy<=0){
  if(!r.grounded)r.landing=.14
  r.height=floor;r.vy=0;r.grounded=true;r.dashed=false
  r.stride+=Math.abs(r.vx)*dt*.045
  if(r.stomp){
   r.stomp=false;r.wave=.32;r.hitX=r.x;r.hitY=floor
   if(surface?.pad&&!surface.active){
    surface.active=true;r.pads++
   }
   r.enemies=r.enemies.filter(e=>Math.hypot(e.x-r.x,floor)>125)
  }
 }else r.grounded=false
 for(const e of r.enemies){
  e.x=e.home+90*Math.sin(r.time*1.9+e.home)
  if(!r.hurt&&!r.stomp&&r.height<32&&Math.abs(e.x-r.x)<42){
   r.health--;r.hurt=1.5;r.vy=430;r.grounded=false
  }
 }
 for(const b of r.bones){
  if(!b.taken&&Math.hypot(b.x-r.x,b.y-r.height-32)<40){
   b.taken=true;r.score++
  }
 }
 r.won=r.pads===3&&r.x>=finish&&r.grounded
}
const fenceX=1000,bench={x:145,y:0,w:535,h:96},fence={x:fenceX,y:0,w:54,h:290}
function backyard(){
 const r=newRun()
 const crate=(x,y,w,mass)=>({x,y,w,h:96,mass,vx:0,vy:0})
 return {...r,yard:true,platforms:[],bones:[],enemies:[],
  crates:[crate(394,0,320,2),crate(288,96,118,1)],pushing:false}
}
function overlaps(a,b){return a.x<b.x+b.w&&b.x<a.x+a.w}
function moveCrates(r,dt){
 const [base,top]=r.crates
 // Integrate the lower body first. A resting load travels with its support.
 const riding=top.y===base.h&&overlaps(top,base)&&!overlaps(top,bench)
 const before=base.x
 for(const b of r.crates){
  const other=b===base?top:base
  const drag=dt*580
  b.vx-=Math.sign(b.vx)*Math.min(Math.abs(b.vx),drag)
  let left=0,right=fence.x-b.w
  if(b.y<other.y+other.h&&other.y<b.y+b.h){
   if(b.x<other.x)right=other.x-b.w
   else left=other.x+other.w
  }
  const x=b.x+b.vx*dt+(b===top&&riding?base.x-before:0)
  b.x=Math.max(left,Math.min(right,x))
  if(x!==b.x)b.vx=0
  let floor=0
  for(const s of [bench,other]){
   if(b.y>=s.y+s.h&&overlaps(b,s))floor=Math.max(floor,s.y+s.h)
  }
  b.vy-=1800*dt
  b.y=Math.max(floor,b.y+b.vy*dt)
  if(b.y===floor)b.vy=0
 }
}
function advanceYard(r,dt,dir){
 r.time+=dt
 for(const k of ['landing','grace','buffer'])r[k]=Math.max(0,r[k]-dt)
 if(r.grounded)r.grace=.075
 if(r.buffer&&r.grace){
  r.buffer=r.grace=0;r.vy=655;r.grounded=false
 }
 if(dir)r.face=dir
 r.vx+=Math.max(-2400*dt,Math.min(2400*dt,dir*280-r.vx))
 r.pushing=false
 const radius=42,old=r.height
 let x=Math.max(48,r.x+r.vx*dt)
 const solids=[...r.crates,fence]
 for(const b of solids){
  if(old>=b.y+b.h||old+68<=b.y)continue
  const side=r.x<b.x+b.w/2?1:-1
  const limit=side===1?b.x-radius:b.x+b.w+radius
  if((x-limit)*side<=0)continue
  if(b.mass&&dir===side&&r.grounded){
   r.pushing=true
   b.vx=side*Math.min(220/b.mass,Math.max(0,side*b.vx)+dt*2200/b.mass)
  }
  x=limit;r.vx=b.vx||0
 }
 moveCrates(r,dt)
 r.x=x
 r.vy-=1800*dt
 r.height+=r.vy*dt
 // The bench is one-way, but a crate above the dog stops a jump.
 for(const b of r.crates){
  if(old+68<=b.y&&r.height+68>b.y&&x+radius>b.x&&x-radius<b.x+b.w){
   r.height=b.y-68;r.vy=0
  }
 }
 let floor=0
 for(const b of [bench,...solids]){
  const h=b.y+b.h
  if(old>=h&&x>=b.x-15&&x<=b.x+b.w+15)floor=Math.max(floor,h)
 }
 if(r.height<=floor&&r.vy<=0){
  if(!r.grounded)r.landing=.14
  r.height=floor;r.vy=0;r.grounded=true
  r.stride+=(r.pushing?12:Math.abs(r.vx)*.045)*dt
 }else r.grounded=false
 r.won=r.x>fence.x+fence.w+radius&&r.grounded&&r.height===0
}
