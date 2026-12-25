const fs=require('fs'),assert=require('node:assert/strict')
const noop=()=>{}
const ctx=new Proxy({},{get:()=>noop})
const nodes={}
const document={querySelector:k=>nodes[k]??={getContext:()=>ctx,clientWidth:390,clientHeight:436},getElementById:k=>nodes[k]??={style:{}}}
const window={addEventListener:noop,devicePixelRatio:2},localStorage={},requestAnimationFrame=noop
const source=['run','park','ink','game'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')
new Function('document','window','localStorage','requestAnimationFrame','assert',source+`
const tick=(n,dir=0)=>{for(let i=0;i<n;i++)advance(run,1/120,dir)}
for(let id=0;id<pups.length;id++){
 const seen=new Set(),poses=new Set()
 for(let frame=0;frame<960;frame++){
  const t=frame/60,m=idleMotion(id,t)
  if(m.frame){
   poses.add(m.frame)
   if(m.scratch>=.9)assert(m.blink>.75)
  }
  if(m.blink>.75)seen.add('blink')
  if(m.lift===1)seen.add('scratch')
  if(m.wag>.4)seen.add('wag')
  if(m.breath<-.9)seen.add('breath')
  if(frame%12===0||m.blink>.75)dog(id,0,0,1,0,false,true,0,0,0,false,t)
 }
 assert.equal(poses.size,scratchFrames.length)
 assert.equal(seen.size,4)
 for(const level of [backyard,newRun]){
  run=level();tick(120)
  assert(run.idle>.25)
  drawPlayer(id,run)
  tick(1,1);assert.equal(run.idle,0)
  tick(120);action(run,'jump');tick(1)
  assert(!run.grounded&&run.idle===0)
 }
}
const scootClock={cycle:0,start:3}
assert.equal(scootTime(scootClock,2.9),null)
assert.equal(scootTime(scootClock,3.5),.5)
assert.equal(scootTime(scootClock,5),null)
for(const level of [backyard,newRun]){
 run=level();tick(390)
 run.idleClock=scootClock
 const startX=run.x
 for(let n=0;n<180;n++){drawPlayer(ivy,run);tick(1)}
 assert.equal(run.x,startX)
 action(run,'jump');tick(1)
 assert.equal(run.idle,0)
 drawPlayer(ivy,run)
 tick(130);assert.notEqual(run.idleClock,scootClock)
 tick(1,1);assert.equal(run.idle,0)
}
run=backyard()
run.x=330
action(run,'jump');tick(15)
assert.equal(run.x,330);assert(run.height<=28)
run=backyard()
run.x=600;run.height=96
action(run,'jump');tick(240,1)
assert(!run.won&&run.x<fence.x)
run=backyard()
run.crates[1].x=780
tick(60)
assert.equal(run.crates[1].y,0)
run=backyard()
run.crates[1].x=683
run.crates[0].vx=100
tick(10)
assert(run.crates[1].x>683)
for(let i=0;i<4;i++){
 choose(1);render(0);start();render(0)
 assert(run.yard)
 tick(200,1);render(.2);assert(run.pushing&&!run.idle)
 el('reset').onclick();assert.equal(run.crates[0].x,394)
 tick(520,1);assert.equal(run.crates[0].x,680)
 tick(248,-1);tick(20)
 action(run,'jump');tick(600,1);render(.3)
 assert.equal(run.crates[1].x,882)
 assert.equal(run.height,96)
 action(run,'jump');tick(92,1)
 assert.equal(run.height,192)
 action(run,'jump');tick(210,1)
 assert(run.won)
 mode='escaped';menu();start();assert(!run.yard)
 action(run,'jump');advance(run,1/120,1);action(run,'dash');render(.1)
 assert(run.dash>0)
 action(run,'stomp');render(.2);assert(run.stomp&&!run.dash)
 pause();start();assert(run.stomp)
 mode='choose';menu()
}
mode='escaped';start()
tick(120);assert.equal(run.x,90)
tick(30,1);tick(60,-1);assert(run.x<90)
run=newRun()
run.x=finish;tick(1);assert(!run.won)
run.x=run.enemies[0].x;tick(2);assert.equal(run.health,2)
action(run,'stomp');tick(5);assert.equal(run.enemies.length,3)
run=newRun()
function walk(x){
 for(let i=0;i<1500&&run.x<x;i++)tick(1,1)
 assert(Math.abs(run.x-x)<3)
}
function jumpAt(x){walk(x);action(run,'jump');tick(1,1)}
function pressPad(x,n){
 walk(x);if(run.grounded){action(run,'jump');tick(22)}action(run,'stomp');tick(20)
 assert.equal(run.pads,n);render(n)
}
jumpAt(125);jumpAt(370);pressPad(560,1)
jumpAt(685);jumpAt(1040);jumpAt(1230);jumpAt(1460);pressPad(1650,2)
jumpAt(1790);jumpAt(2050);jumpAt(2320);jumpAt(2590);pressPad(2780,3)
walk(finish);tick(60)
assert(run.health>0&&run.won)
console.log('Idle animations and backyard escape with all four dogs, movement, dash, stomp, enemies, pads and finish passed')
`)(document,window,localStorage,requestAnimationFrame,assert)
