const el=id=>document.getElementById(id)
let width,selected=0,mode='choose',run=backyard(),best=0
try{
 best=Number(localStorage.ivyParkBest)||0
}catch{}
function resize(){
 width=540*canvas.clientWidth/canvas.clientHeight
 const ratio=Math.min(window.devicePixelRatio,2)
 canvas.width=canvas.clientWidth*ratio;canvas.height=canvas.clientHeight*ratio
 g.setTransform(canvas.width/width,0,0,canvas.height/540,0,0)
}
window.addEventListener('resize',resize)
resize()
function choose(n){
 selected=(selected+n+pups.length)%pups.length
 el('name').textContent=pups[selected].slice(0,2).join('  ·  ')
}
const held=new Map()
function menu(){
 held.clear()
 const playing=mode==='run',paused=mode==='paused'
 el('menu').hidden=playing
 el('moves').hidden=el('pause').hidden=!playing
 el('pick').style.display=paused?'none':'flex'
 document.querySelector('h1').innerHTML=({choose:'Ivy <span>Runner</span>',paused:'Paused',escaped:'Free <span>at last!</span>',won:'Park <span>cleared!</span>',over:'Try <span>again!</span>'})[mode]||''
 el('reset').hidden=!run.yard
 el('dash').hidden=el('stomp').hidden=run.yard
 el('caption').textContent=mode==='escaped'?'Level 2  /  Stomp three pink pads in the park':mode==='choose'||run.yard?'Level 1  /  Stack the crates to escape the yard':
 mode==='won'||mode==='over'?run.pads+'/3 pads · '+run.score+'/30 bones':'Butt stomp all 3 pink pads, then reach the flag'
 el('start').textContent=mode==='escaped'?'Enter park \u25b6':paused?'Resume ▶':'Play ▶'
 document.querySelector('footer span').textContent=run.yard?
  'A/D move and push | Space jump | R reset | P pause':
  'A/D move | Space jump | S stomp in air | Shift air dash | P pause'
 el('best').textContent='Park best '+best+'/30 bones'
 choose(0)
}
function start(){
 if(mode!=='paused')run=mode==='escaped'||mode==='over'?newRun():backyard()
 mode='run';menu()
}
function pause(){
 if(mode==='run'){mode='paused';menu()}
 else if(mode==='paused')start()
}
el('prev').onclick=()=>choose(-1)
el('next').onclick=()=>choose(1)
el('start').onclick=start
el('pause').onclick=pause
el('reset').onclick=()=>{if(mode==='run'&&run.yard){held.clear();run=backyard()}}
canvas.onpointerdown=e=>{e.preventDefault();if(mode==='run')action(run,'jump')}
for(const id of ['left','right','jump','dash','stomp']){
 const button=el(id)
 button.onpointerdown=e=>{
  e.preventDefault()
  if(mode!=='run')return
  button.setPointerCapture(e.pointerId)
  held.set(e.pointerId,id)
  action(run,id)
 }
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>held.delete(e.pointerId)
}
const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyW:'jump',Space:'jump',ArrowUp:'jump',ArrowDown:'stomp',KeyS:'stomp',ShiftLeft:'dash',ShiftRight:'dash'}
window.onkeydown=e=>{
 const key=keys[e.code]
 if(key||e.code==='Enter')e.preventDefault()
 if(e.repeat)return
 if(['KeyP','Escape'].includes(e.code))return pause()
 if(mode==='run'){
  if(e.code==='KeyR')return el('reset').onclick()
  if(key){held.set(e.code,key);action(run,key)}
 }else if(key==='jump'||e.code==='Enter')start()
 else if(mode!=='paused'&&(key==='left'||key==='right'))choose(key==='left'?-1:1)
}
window.onkeyup=e=>held.delete(e.code)
window.onblur=()=>{if(mode==='run')pause()}
document.onvisibilitychange=()=>{if(document.hidden&&mode==='run')pause()}
function render(t){
 const r=run
 if(r.yard&&mode==='run')return drawYard(r,t)
 const camera=Math.max(0,Math.min(finish+160-width,r.x-width*.45))
 scene(width,camera,t)
 if(mode!=='run'){
  oval(width/2,393,74,6,'#243d501a')
  if(width>=850&&mode!=='paused'){
   for(const side of [-1,1])dog((selected+side+pups.length)%pups.length,width*(.5+.33*side),395,1.42,0,false,true,0,0,0,false,t)
  }
  dog(selected,width/2+9,391,1.68,0,false,true,0,0,0,false,t)
  return
 }
 g.save();g.translate(-camera,ground)
 for(const p of r.platforms){
  platform(p.start,-p.height,p.end-p.start)
  if(p.pad){
   box(p.start,-p.height-10,p.end-p.start,16,8,p.active?mint:rose,2)
   badge(p.x,-p.height-87,p.active?'✓ Activated':'↓ Butt stomp',p.active?mint:rose)
  }
 }
 for(const b of r.bones)if(!b.taken)bone(b.x,-b.y+3*Math.sin(t*4+b.x),.78)
 for(const e of r.enemies){
  const y=-18+3*Math.sin(t*7+e.home)
  oval(e.x,y,25,-y,'#955876',2)
  for(const side of [-1,1]){
   oval(e.x+side*9,y,5,6,white)
   oval(e.x+side*9,y,2,3,ink)
   pen([e.x+side*4,y-4],[e.x+side*15,y-10])
  }
 }
 if(r.wave){
  g.save();g.globalAlpha=r.wave/.32
  oval(r.hitX,-r.hitY,125*(1-r.wave/.32),12,gold,2)
  g.restore()
 }
 g.save();g.translate(r.x,-r.height);g.scale(r.face,1)
 if(r.hurt&&Math.floor(r.hurt*12)%2)g.globalAlpha=.45
 if(r.stomp){
  for(const x of [-25,0,25])pen([x,-95],[x,-70])
  g.translate(0,-19);g.rotate(-.72)
 }
 if(r.dash)for(const y of [-40,-26,-12])pen([-105,y],[-55,y])
 drawPlayer(selected,r)
 g.restore();g.restore()
 checkpoint(finish-camera,r.pads===3?'Finish':'Locked',t)
 badge(82,36,'♥ '+r.health+'    Pads '+r.pads+'/3',rose)
 badge(238,36,r.score+'/30 bones',gold)
 const target=r.platforms.find(p=>p.pad&&!p.active)?.x??finish
 if(target<camera||target>camera+width)badge(width/2,436,target<camera?'← Pink pad':r.pads===3?'Finish →':'Pink pad →',cream)
}
let last=performance.now(),acc=0
function frame(now){
 acc+=Math.min(.08,(now-last)/1000);last=now
 while(acc>=1/120){
  acc-=1/120
  if(mode!=='run')continue
  const inputs=[...held.values()]
  advance(run,1/120,Number(inputs.includes('right'))-Number(inputs.includes('left')))
  if(run.won||!run.health){
   mode=run.yard?'escaped':run.won?'won':'over'
   best=Math.max(best,run.score)
   try{localStorage.ivyParkBest=best}catch{}
   menu()
  }
 }
 render(now/1000)
 requestAnimationFrame(frame)
}
menu()
requestAnimationFrame(frame)
