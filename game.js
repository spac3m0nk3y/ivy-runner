const el=id=>document.getElementById(id)
let width,selected=0,mode='choose',run=newRun(),best=0,wallet=0
try{
 const saved=JSON.parse(localStorage.ivyRunner)
 best=saved.best||0;wallet=saved.wallet||0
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
function menu(){
 const pause=mode==='paused',over=mode==='over'
 el('menu').hidden=mode==='run'
 el('moves').hidden=mode!=='run'
 el('pause').hidden=mode!=='run'
 el('pick').hidden=pause
 el('pick').style.display=pause?'none':'flex'
 document.querySelector('h1').innerHTML=pause?'Paused':over?'Good <span>run!</span>':'Ivy <span>Runner</span>'
 el('caption').textContent=over?Math.floor(run.distance/10)+' m  ·  '+run.bones+' bones  ·  Best '+best+' m':pause?'Ready to keep running?':'Choose your pup'
 el('start').textContent=pause?'Resume ▶':over?'Run again ▶':'Start run ▶'
 el('best').textContent='Best '+best+' m  ·  '+wallet+' bones'
 choose(0)
}
function start(){
 if(mode!=='paused')run=newRun()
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
canvas.onpointerdown=e=>{e.preventDefault();if(mode==='run')run.buffer=.13}
for(const [id,move] of [['slide',slide],['dash',dash]]){
 el(id).onpointerdown=e=>{
  e.preventDefault()
  if(mode==='run')move(run)
 }
}
window.onkeydown=e=>{
 if(mode==='run'&&['ArrowDown','KeyS','KeyD','ShiftLeft','ShiftRight'].includes(e.code)){
  e.preventDefault()
  if(!e.repeat)(['ArrowDown','KeyS'].includes(e.code)?slide:dash)(run)
  return
 }
 if(e.repeat)return
 if(['Space','ArrowUp','Enter'].includes(e.code)){
  e.preventDefault()
  if(mode==='run')run.buffer=.13
  else start()
 }
 if(['KeyP','Escape'].includes(e.code))pause()
 if(mode==='choose'||mode==='over'){
  if(e.code==='ArrowLeft')choose(-1)
  if(e.code==='ArrowRight')choose(1)
 }
}
window.onblur=()=>{if(mode==='run')pause()}
document.onvisibilitychange=()=>{if(document.hidden&&mode==='run')pause()}
function render(t){
 scene(width,run.distance,t)
 if(mode!=='run'){
  oval(width/2,393,74,6,'#243d501a')
  if(width>=850&&mode!=='paused'){
   dog((selected+pups.length-1)%pups.length,width*.17,395,1.42,Math.sin(t*2)*.35,false,true)
   dog((selected+1)%pups.length,width*.84,395,1.42,Math.cos(t*2)*.35,false,true)
  }
  dog(selected,width/2+9,391,1.86,Math.sin(t*3)*.25,false,true)
  return
 }
 for(let km=Math.max(1,run.level);km<=run.level+1;km++){
  const x=playerX+km*kilometer-run.distance
  if(x>-120&&x<width+10)checkpoint(x,km,t)
 }
 let surface=0
 for(const p of run.platforms){
  platform(playerX+p.start-run.distance,ground-p.height,p.end-p.start)
  if(run.distance>=p.start&&run.distance<=p.end&&run.height>=p.height)surface=p.height
 }
 for(const item of run.items){
  const x=playerX+item.x-run.distance
  if(x>width+45+(item.half||0))continue
  if(item.half){specialObstacle(item,x);continue}
  if(item.kind==='bone')bone(x,ground-item.height+Math.sin(t*6+x*.02)*3,.88)
  else obstacle(x,item.height)
 }
 for(const s of run.sparks){
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3,r=12+s.age*100,k=5-s.age*12
   oval(playerX+s.x-run.distance+r*Math.cos(a),ground-s.height+r*Math.sin(a),k,k,'#ed855f')
  }
 }
 oval(playerX,ground-surface+1,39-(run.height-surface)*.1,6,'#243d5026')
 const y=ground-run.height
 flourish(run,y,selected)
 if(run.slide)slidingDog(selected,y,run.slide)
 else dog(selected,playerX,y,1,run.stride*2*Math.PI,!run.grounded,false,false,run.vy,run.landing,run.speed)
 el('dash').style.opacity=run.dashed?'.45':'1'
 el('slide').style.opacity=run.grounded?'1':'.5'
 if(run.boost)speedBurst(run)
 box(14,14,221,51,24,deep)
 g.font='bold 22px system-ui';g.fillStyle=white
 g.fillText(Math.floor(run.distance/10)+' m',30,47)
 bone(153,40,.8)
 g.fillStyle=white;g.fillText(run.bones,179,47)
 // Preview hazards before they enter a narrow viewport at high speed.
 const upcoming=run.items.find(i=>i.half&&i.x>run.distance)
 if(upcoming){
  const dx=upcoming.x-run.distance
  if(dx<run.speed*1.25&&dx+playerX>width-65){
   const low=upcoming.kind==='branch'
   box(width-205,133,195,35,16,deep)
   g.fillStyle=low?'#ffdb57':'#ffeed4'
   g.font='bold 16px system-ui'
   g.fillText(low?'NEXT: SLIDE':'NEXT: JUMP + DASH',width-188,156)
  }
 }
}
let last=performance.now(),acc=0
function frame(now){
 acc+=Math.min(.08,(now-last)/1000);last=now
 while(acc>=1/120){
  acc-=1/120
  if(mode!=='run')continue
  const grounded=run.grounded
  const oldY=ground-run.height
  advance(run,1/120)
  run.ripple=Math.max(0,(run.ripple||0)-1/120)
  if(grounded!==run.grounded){
   run.contactY=grounded?oldY:ground-run.height
   run.ripple=.36
  }
  if(run.dead){
   mode='over';best=Math.max(best,Math.floor(run.distance/10));wallet+=run.bones
   try{localStorage.ivyRunner=JSON.stringify({best,wallet})}catch{}
   menu()
  }
 }
 render(now/1000)
 requestAnimationFrame(frame)
}
menu()
requestAnimationFrame(frame)

