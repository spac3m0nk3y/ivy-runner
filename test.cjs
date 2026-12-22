const assert=require('node:assert/strict')
const {newRun,advance,slide,dash}=new Function(require('node:fs').readFileSync('run.js','utf8')+';return {newRun,advance,slide,dash}')()
const r=newRun()
for(let i=0;i<240;i++)advance(r,1/120)
assert(r.dead)
function play(r,item){
 if(!item)return
 const lead=(item.x-r.distance)/r.speed
 if(item.kind==='branch'){
  if(lead<.43)slide(r)
 }else if(item.kind==='thorns'){
  if(lead<.67&&r.grounded)r.buffer=.13
  if(lead<.34)dash(r)
 }else if(lead<.39)r.buffer=.13
}
const runner=newRun()
for(let i=0;i<120*180;i++){
 const next=runner.items.find(item=>item.kind!=='bone'&&item.x>runner.distance)
 play(runner,next)
 advance(runner,1/120,()=>0)
 assert(!runner.dead)
}
assert(runner.bones>200)
assert.equal(runner.level,Math.floor(runner.distance/10000))
assert(runner.items.length<40)
console.log('Collision, collection, obstacle clearance and speed steps passed')
const fs=require('fs')
const noop=()=>{}
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop})
const nodes={}
const document={querySelector:k=>nodes[k]??={getContext:()=>ctx,clientWidth:390,clientHeight:436},getElementById:k=>nodes[k]??={style:{}}}
const window={addEventListener:noop,devicePixelRatio:2},localStorage={},requestAnimationFrame=noop
eval('"use strict";'+['run','park','ink','game'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+`
for(let i=0;i<pups.length;i++){choose(1);render(0)}
assert.equal(selected,0)
choose(1);assert.equal(pups[selected][0],'Winston')
start();render(0);slide(run);render(.1)
run.buffer=.13;advance(run,1/120);render(.2)
dash(run);advance(run,1/120);render(.3)
assert(run.dash>0&&selected===winston)
mode='choose';choose(-1);menu()
choose(2);assert.equal(pups[selected][0],'Sadie')
start();render(0);slide(run);render(.1)
run.buffer=.13;advance(run,1/120);render(.2)
dash(run);advance(run,1/120);render(.3)
assert(run.dash>0&&selected===sadie)
mode='choose';choose(-2);menu()
choose(-1)
assert.equal(pups[selected][0],'Kota')
start();render(0)
slide(run);render(.1)
run.buffer=.13;advance(run,1/120);render(.2)
dash(run);advance(run,1/120);render(.3)
assert(run.dash>0&&selected===kota)
mode='choose';choose(1);menu()
assert.equal(selected,0)
const drawFlag=checkpoint
const flags=[]
checkpoint=(x,km,t)=>{flags.push([x,km]);drawFlag(x,km,t)}
for(const km of [1,2,10,100]){
 start()
 run.level=km-1
 run.distance=km*kilometer-150
 run.speed=speedAt(run.level)
 run.next=km*kilometer-120
 advance(run,1/120)
 render(0)
 assert.equal(flags.at(-1)[1],km)
 assert.equal(flags.at(-1)[0],playerX+km*kilometer-run.distance)
 assert(run.items.filter(i=>i.kind!=='bone').every(i=>i.x>=km*kilometer+600))
 run.distance=km*kilometer-1
 advance(run,1/120)
 assert.equal(run.level,km)
 assert.equal(run.speed,speedAt(km))
 render(0)
 assert(flags.at(-1)[0]<playerX)
 mode='choose'
}
checkpoint=drawFlag
console.log('Flag position and speed transitions passed')
const drawDog=dog
let feet
dog=(...args)=>{feet=args[2];drawDog(...args)}
for(const level of [0,4,18])for(const height of [43,65]){
 start()
 const speed=speedAt(level)
 run.distance=level*10000
 run.speed=speed
 run.next=run.distance+2000
 run.items=[{kind:height===65?'stump':'log',height,x:run.distance+speed*.39}]
 canvas.onpointerdown({preventDefault:noop})
 const arc=[]
 for(let n=0;n<108;n++){
  advance(run,1/120)
  render(n/120)
  assert(!run.dead)
  assert.equal(feet,ground-run.height)
  if(Math.abs(run.items[0]?.x-run.distance)<48)assert(feet<ground-height)
  arc.push(feet)
 }
 assert(arc[0]>arc[24]&&arc[24]>arc[47]&&arc[47]<arc[72])
 assert.equal(arc.at(-1),ground)
 mode='choose'
 choose(1)
}
console.log('Rendered jump arc, clearance and landing passed')
start();canvas.onpointerdown({preventDefault:noop})
frame(last+40);assert(run.height>0);assert(run.ripple>0&&run.contactY===ground)
pause();assert.equal(mode,'paused');pause()
for(let n=0;n<50;n++)frame(last+50)
assert.equal(mode,'over');assert(best>0)
start();assert.equal(run.distance,0)
console.log('Picker, touch jump, pause, score and restart passed')
`)

let seed=31
function random(){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0
 return seed/4294967296
}
const heights=new Set()
for(const level of [0,3,12,100]){
 const dog=newRun()
 dog.distance=level*10000
 dog.next=dog.distance+430
 for(let i=0;i<120*180;i++){
  const hazard=dog.items.find(item=>item.kind!=='bone'&&item.x>dog.distance)
  play(dog,hazard)
  advance(dog,1/120,random)
  assert(!dog.dead)
  if(dog.grounded&&dog.height)heights.add(dog.height)
  assert(dog.platforms.length<6)
 }
}
assert.deepEqual(heights,new Set([104,122,140]))
const milestone=newRun()
milestone.next=12000;milestone.distance=9995
advance(milestone,1/120)
assert.equal(milestone.speed,390);assert.equal(milestone.boost,0)
advance(milestone,1/120)
assert(milestone.speed>390);assert.equal(milestone.boost,1.2)
for(let i=0;i<150;i++)advance(milestone,1/120)
assert.equal(milestone.boost,0)
const elevated=newRun()
elevated.platforms=[{start:0,end:400,height:122}]
elevated.buffer=.13
for(let i=0;i<80;i++)advance(elevated,1/120)
assert(elevated.grounded&&elevated.height===122)
elevated.buffer=.13
advance(elevated,1/120)
assert(elevated.height>122&&!elevated.grounded)
console.log('Random courses, all ledge heights, elevated jumps and milestone burst passed')
for(const kind of ['branch','thorns']){
 for(const useMove of [true,false]){
  const state=newRun()
  state.next=2500
  state.items=[{kind,x:state.speed*.67,half:kind==='branch'?52:state.speed*.33,height:kind==='branch'?190:74}]
  for(let i=0;i<180;i++){
   if(useMove)play(state,state.items[0])
   else if(i===0&&kind==='thorns')state.buffer=.13
   advance(state,1/120)
  }
  assert.equal(state.dead,!useMove)
 }
}
const airborne=newRun();airborne.next=2500
dash(airborne);assert(!airborne.dash)
airborne.buffer=.13
for(let i=0;i<35;i++)advance(airborne,1/120)
slide(airborne);assert(!airborne.slide)
dash(airborne)
const altitude=airborne.height
for(let i=0;i<24;i++)advance(airborne,1/120)
assert.equal(airborne.height,altitude)
advance(airborne,1/120);dash(airborne);assert(!airborne.dash)
for(let i=0;i<75;i++)advance(airborne,1/120)
assert(airborne.grounded&&!airborne.dashed)
console.log('Slide clearance, dash clearance, move restrictions and landing recharge passed')
