const assert=require('node:assert/strict')
const {newRun,advance}=new Function(require('node:fs').readFileSync('run.js','utf8')+';return {newRun,advance}')()
const r=newRun()
for(let i=0;i<240;i++)advance(r,1/120)
assert(r.dead)
const runner=newRun()
for(let i=0;i<120*180;i++){
 const next=runner.items.find(item=>item.kind!=='bone'&&item.x>runner.distance)
 if(next&&next.x-runner.distance<runner.speed*.39)runner.buffer=.13
 advance(runner,1/120,()=>0)
 assert(!runner.dead)
}
assert(runner.bones>300)
assert.equal(runner.speed,525)
assert(runner.items.length<40)
console.log('Collision, collection, obstacle clearance and speed cap passed')
const fs=require('fs')
const noop=()=>{}
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop})
const nodes={}
const document={querySelector:k=>nodes[k]??={getContext:()=>ctx,clientWidth:390,clientHeight:436},getElementById:k=>nodes[k]??={style:{}}}
const window={addEventListener:noop,devicePixelRatio:2},localStorage={},requestAnimationFrame=noop
eval('"use strict";'+['run','park','game'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+`
for(let i=0;i<3;i++){choose(1);render(0)}
const drawDog=dog
let feet
dog=(...args)=>{feet=args[2];drawDog(...args)}
for(const speed of [300,420,525])for(const height of [43,65]){
 start()
 run.distance=(speed-300)/.012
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
frame(last+40);assert(run.height>0)
pause();assert.equal(mode,'paused');pause()
for(let n=0;n<50;n++)frame(last+50)
assert.equal(mode,'over');assert(best>0)
start();assert.equal(run.distance,0)
console.log('Picker, touch jump, pause, score and restart passed')
`)

