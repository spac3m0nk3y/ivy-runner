const canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
const deep='#243d50',white='#fffefa',ink='#211f21',melon='#ef805f',mint='#a7d6c9',rose='#edc1c8',gold='#dfc574',cream='#f9ead2'
const pups=[
 ['Ivy','Golden Retriever','#ae5136',melon],
 ['Winston','Labradoodle','#50555d',mint],
 ['Sadie','Long legs','#292e36',gold],
 ['Kota','Shaggy pup','#30313b','#e67999']
]
function paint(c,s=0,line=ink){
 if(c){g.fillStyle=c;g.fill()}
 if(s){g.lineWidth=s;g.strokeStyle=line;g.stroke()}
}
function oval(x,y,w,h,c,s=0,rotation=0){
 g.beginPath();g.ellipse(x,y,w,h,rotation,0,Math.PI*2);paint(c,s)
}
function box(x,y,w,h,r,c,s=0){
 g.beginPath();g.roundRect(x,y,w,h,r);paint(c,s)
}
// Each segment is a line, quadratic or cubic curve in local coordinates.
function path(fill,stroke,line,...parts){
 g.beginPath();g.moveTo(...parts[0])
 for(const p of parts.slice(1)){
  if(p.length===2)g.lineTo(...p)
  else if(p.length===4)g.quadraticCurveTo(...p)
  else g.bezierCurveTo(...p)
 }
 paint(fill,stroke,line)
}
function pen(...parts){path(null,1.25,ink,...parts)}
const kota=pups.findIndex(p=>p[0]==='Kota')
// Exposure sheet at 16 fps. Hold the wind-up and settle after the last rub.
// Each drawing positions the knee, hock and toes relative to a seated 85-unit dog.
// The last three columns control the toe angle, head lean and cheek compression.
const scratchFrames=[
 [-18,-27,-22,-12,-5,-7,0,.08,0],
 [-23,-33,-25,-13,-8,-16,-.65,.25,0],
 [-29,-41,-24,-14,-12,-33,-1.16,.52,0],
 [-35,-49,-23,-18,-15,-52,-1.48,.76,0],
 [-37,-55,-24,-22,-13,-65,-1.38,.91,.1],
 [-38,-58,-22,-25,-11,-77,-1.26,1,1],
 [-36,-55,-20,-22,-9,-71,-1.12,1,.7],
 [-33,-50,-21,-18,-10,-60,-1.36,.96,.18],
 [-38,-57,-24,-24,-14,-75,-1.41,1,.9],
 [-24,-28,-20,-12,-4,-7,-.14,.18,0]
]
const scratchSequence=[0,0,1,2,3,4,5,5,6,7,4,8,6,7,4,5,6,7,4,8,8,6,7,4,5,5,6,4,3,2,1,9,9,0]
// All poses use the paws as the origin, including the dog picker.
function idleMotion(id,t){
 const u=t*(1+id*.047)+id*1.83
 const breath=Math.sin(u*2.45+.19*Math.sin(u*.83))
 const pulse=(at,duration)=>Math.max(0,1-Math.abs(at)/duration)
 const blink=Math.max(pulse(u%8.9-2.4,.095),pulse(u%8.9-6.1,.105),pulse(u%17.8-6.4,.08))
 const age=u%14.7-8
 const frame=scratchFrames[scratchSequence[Math.floor(age*16)]]
 const lift=frame?.[7]||0,scratch=frame?.[8]||0
 const wag=(.58+.31*Math.sin(u*1.85))*(1-lift*.84)*Math.sin(u*10+Math.sin(u*1.45))
 const tilt=.09*Math.sin(u*1.53)+.08*breath-.85*lift+.24*scratch
 return {breath,blink:Math.max(blink,lift),lift,scratch,wag,tilt,frame}
}
const ivy=pups.findIndex(p=>p[0]==='Ivy')
const pickerIdle={}
// Schedule once per idle cycle, leaving the scratching sequence clear.
function scootTime(clock,t){
 const cycle=Math.floor(t/14.7)
 if(clock.cycle!==cycle){
  clock.cycle=cycle
  clock.start=Math.random()<.72?2+Math.random()*3.5:Infinity
 }
 const age=t%14.7-clock.start
 return age>=0&&age<2?age:null
}
// Time, hip slide, forward lean, forepaw reach, paw lift, head pitch.
const scootKeys=[
 [0,0,0,0,0,0],[.2,-9,.42,5,3,.15],[.36,-18,1,14,0,.42],
 [.48,-14,.95,10,0,.32],[.6,-10,.79,6,0,.18],
 [.73,-10,.94,12,6,.35],[.82,-10,1,15,0,.45],
 [1,-3,.8,8,0,.16],[1.14,-3,.96,13,6,.34],
 [1.24,-3,1,16,0,.39],[1.44,5,.75,8,0,.08],
 [1.6,5,.77,7,0,.14],[1.82,1,.28,3,3,-.1],[2,0,0,0,0,0]
]
function ivyScoot(t,rest){
 const i=scootKeys.findIndex(k=>k[0]>t)
 const a=scootKeys[i-1],b=scootKeys[i],u=(t-a[0])/(b[0]-a[0])
 const [,slide,lean,reach,lift,pitch]=a.map((v,j)=>v+(b[j]-v)*u)
 const fur=pups[ivy][2],shade='#873d29'
 g.translate(slide,0)
 // The tail trails on the ground as the hips slide forward.
 g.save();g.translate(-22,-10);g.rotate(-.29*lean+rest.wag*.22*(1-lean))
 path(fur,1,ink,[0,0],[-31,10,-56,-8,-47,-26],[-41,-38,-30,-27,-37,-19],[-45,-8,-15,-18,-3,-12])
 g.restore()
 const neck=11+20*lean,head=-76+27*lean
 function foreleg(x,y,c){
  const shoulder=x-reach+lean*5
  path(c,1,ink,[shoulder-5,-33],[shoulder-8,-20,x-6,y-9,x-5,y-3],
   [x-4,y+1,x+10,y+1,x+9,y-3],[x+8,y-6,x+4,y-6],[x+4,-14,shoulder+8,-23,shoulder+5,-31])
  pen([x+4,y-3],[x+5,y])
 }
 foreleg(25+reach+7*lean,-lift,shade)
 const foot=-3+26*lean
 path(shade,1,ink,[-14,-9],[foot-4,-7-10*lean,foot+7,-8-10*lean],
  [foot+16,-6-12*lean,foot+12,-1-9*lean,foot+7,-1-9*lean],[-14,-2])
 path(fur,0,null,[-25,-1],[-46,-12,-25,-40,-13,-52+lean*8],
  [-4,-63+lean*12,neck-18,head-6,neck+8,head-4],
  [neck+25,head,28,-38,26,-9],[25,3,11,0,-25,-1])
 g.closePath();g.save();g.clip();g.translate(3,-6);g.rotate(-.42);g.scale(.76,1.14);markings(ivy);g.restore()
 foreleg(11+reach+5*lean,-lift*.55,fur)
 // A bent haunch with the near back paw pointing forward.
 const y=-5-5*lean
 path(fur,1.1,ink,[-29,-7],[-39,-33,-11,-41,-10,-18],
  [-9,-10,foot-10,y-1,foot-5,y-4],[foot+3,y-9,foot+7,y+3,foot,y+3],
  [-9,y+5,-24,2,-29,-7])
 pen([foot,y-2],[foot+1,y+2])
 g.translate(neck,head);g.rotate(pitch-.09);g.scale(1.18,1.18)
 face(ivy,rest.tilt+pitch,Math.max(rest.blink,lift/6))
}
function drawPlayer(id,r){
 if(r.idle>.25){
  dog(id,0,0,.88,0,false,true,0,0,0,false,r.idle-.25,r.idleClock)
 }else dog(id,0,0,.88,r.stride,!r.grounded,false,Math.max(-800,r.vy),r.landing,Math.abs(r.vx),r.pushing)
}
function eye(x,y,blink,open){
 if(blink>.75){
  path(null,1.5,ink,[x-3,y],[x,y+2,x+3,y])
  return
 }
 g.save();g.translate(0,y);g.scale(1,1-blink);g.translate(0,-y)
 open()
 g.restore()
}
function scratchLeg(id,rest){
 const [kx,ky,hx,hy,px,py,angle]=rest.frame
 const color=id===winston?'#30343d':pups[id][2]
 const scale=[76,103,92,57][id]/85
 g.save();g.scale(scale,scale)
 // Fold the thigh over the haunch and draw the near shin in front.
 path(color,1.25,ink,[-29,-3],[-42,-14,kx-16,ky+6,kx-7,ky-3],
  [kx-1,ky-10,kx+8,ky-5,kx+9,ky+3],
  [kx+12,ky+14,hx+8,hy-6,hx+6,hy+1],[-15,0,-22,0,-29,-3])
 for(const [w,c] of [[13,ink],[10.5,color]]){
  path(null,w,c,[kx+1,ky+4],[kx+2,ky+15,hx,hy],[hx+8,hy-5,px-4,Math.min(-7,py+12),px,py])
 }
 g.translate(px,py);g.rotate(angle)
 const toes=id===sadie||id===kota?white:color
 oval(0,0,8,6,toes,1.1)
 for(const y of [-2,2])pen([4,y],[7,y*.8])
 g.restore()
}
function scratchHead(rest){
 if(!rest?.frame)return
 g.translate(-6*rest.lift,4*rest.lift+2*rest.scratch)
 g.rotate(-.24*rest.lift+.09*rest.scratch)
}
function kotaFace(phase,blink=0){
 const [,,fur,collar]=pups[kota]
 path(fur,0,null,[-18,14],[-25,4,-22,-22,-8,-21],[-4,-27,2,-22,4,-22],
  [10,-26,15,-19,16,-12],[18,-6,31,-13,32,-3],[35,5,29,10,23,9],[12,15,6,13],[5,18],[-17,17])
 path(white,.8,ink,[9,3],[14,6,29,1,29,5],[29,10,24,10,22,9],[19,14,16,11,14,10],[10,13,9,7,9,3])
 path('#62616a',0,null,[7,0],[11,-8,21,-10,30,-6],[33,-1,26,4,18,3],[12,7,11,1,7,3])
 oval(30,-5,5,4.6,'#16171c')
 pen([12,2],[18,8,26,3])
 eye(6,-10,blink,()=>{
  oval(6,-10,3,3.4,ink)
 oval(7,-11,1.4,1.4,white)
 })
 path(null,1.6,'#aaa5a8',[0,-12],[6,-20,13,-15,16,-14])
 for(const x of [-15,-6,3])pen([x,-20],[x-4,-29,x+7,-28,x+5,-21])
 g.save();g.translate(-12,-15);g.rotate(.25+phase*.33)
 path('#22232c',1,ink,[0,0],[-13,-4,-19,17,-12,24],[-10,29,-6,28,-5,25],[1,29,5,12,3,4])
 path(null,1,'#666472',[-6,4],[-12,10,-10,18])
 g.restore()
 path(collar,0,null,[-17,11],[-9,16,10,12],[9,17],[-7,22,-17,16])
 oval(6,18,2.4,3,gold,1)
}
function face(id,phase,blink=0){
 const [,,fur,collar]=pups[id]
 path(fur,0,null,[-17,16],[-18,-1,-15,-20,0,-20],[14,-21,14,-9,31,-8],[40,5,20,8,9,8],[6,18],[-17,16])
 eye(6,-10,blink,()=>oval(6,-10,1.45,2,ink))
 oval(31,-6,4.1,4.8,ink,0,-.25)
 oval(1,-4,3,1.6,rose)
 path(melon,1,ink,[12,4],[13,17,20,12,19,6])
 pen([8,0],[12,9,25,5])
 g.save();g.translate(-11,-14);g.rotate(.28+phase*.26)
 path(fur,1.1,ink,[0,0],[-9,2,-16,25,-6,26],[2,27,4,10,4,4])
 g.restore()
 pen([-5,-19],[-6,-23,-10,-24])
 pen([-1,-19],[0,-24,-2,-26])
 path(collar,0,null,[-17,10],[-8,14,9,10],[7,15],[-10,19,-17,14])
 oval(5,16,2.4,3,collar,1)
}
function markings(){
 for(let i=0;i<5;i++){
  const x=-30+i*11
  path(null,1,white,[x,-38],[x+9,-31,x+10,-19])
 }
}
const winston=pups.findIndex(p=>p[0]==='Winston')
function curl(x,y,silver="#a1a7ad"){
  path(null,1.3,silver,[x,y],[x-4,y-4,x+4,y-7,x+4,y-2],[x+8,y-5,x+10,y-1,x+8,y+1])
 }
function winstonBody(swing,portrait,jumping,motion){
 const [,,fur,collar]=pups[winston],shade='#30343d',silver='#a1a7ad'
 g.save()
 g.save();g.translate(portrait?-24:-32,portrait?-9:-61);g.rotate(.06+(portrait?motion.rest.wag*.45:swing*.075))
 path(null,7,fur,[0,0],[-28,3,-48,-17,-34,-25],[-22,-32,-17,-17,-26,-17])
 oval(-30,-23,10,7,fur)
 curl(-35,-21)
 g.restore()
 if(portrait){
  path(fur,0,null,[-24,0],[-45,-15,-15,-43,-9,-69],[-4,-99,3,-108,21,-100],[32,-92,33,-58,20,-47],[8,-32,-5,-7,-24,0])
  if(!motion.rest.lift)path(shade,1,ink,[-28,-2],[-44,-22,-20,-48,-10,-36],[1,-25,-11,-15,-9,-9],[6,-8,6,1,-4,0],[-28,-2])
  for(const x of [3,20]){
   path(fur,1,ink,[x,-55],[x+2,-5],[x+1,2,x+18,1,x+14,-4],[x+9,-7],[x+9,-57])
   pen([x+10,-3],[x+11,0])
  }
  path(null,1.1,shade,[21,-84],[9,-77,13,-60,19,-53])
  curl(-24,-25);curl(-5,-61)
  g.translate(12,-103);scratchHead(motion.rest);g.rotate(.025+swing*(portrait?.19:.035))
 }else{
  function legs(near){
   for(const side of [-1,1]){
    pawStride(winston,side,near,28,49,4,motion)
   }
  }
  legs(false)
  path(fur,0,null,[-41,-54],[-44,-80,-15,-72,0,-71],[20,-70,18,-94,38,-88],[47,-80,49,-44,31,-40],[12,-36,6,-60,-14,-53],[-29,-38,-38,-43,-41,-54])
  legs(true)
  path(null,1.2,shade,[-33,-63],[-17,-70,-13,-53,-23,-46])
  path(null,1.2,shade,[32,-68],[17,-66,19,-50,25,-45])
  curl(-9,-61);curl(6,-56)
  g.translate(36,-86);g.rotate(jumping?-.14*swing:.045+.018*swing)
 }
 winstonFace(swing,motion.rest?.blink)
 g.restore()
}
function winstonFace(swing,blink=0){
 const [,,fur,collar]=pups[winston],shade="#30343d",silver="#a1a7ad"
 path(fur,0,null,[-17,16],[-23,-6,-11,-23,3,-21],[18,-20,13,-8,30,-8],[36,1,31,11,16,10],[8,10,9,17,5,18])
 for(const [x,y,r] of [[-14,-14,8],[-6,-20,8],[3,-21,7],[11,-17,6]])oval(x,y,r,r,fur)
 oval(21,2,13,8,silver)
 oval(30,-5,5,4,ink)
 eye(7,-9,blink,()=>{
  oval(7,-9,3.6,2.25,cream,0,.15)
 oval(8.4,-9,2,2.1,ink)
 oval(9,-9.6,.55,.55,white)
 })
 path(null,2.1,ink,[2,-13.5],[7,-12.5,12,-10.5])
 pen([13,4],[18,2.5,27,3])
 g.save();g.translate(-12,-13);g.rotate(.15+swing*.12)
 path(shade,1,ink,[0,-1],[-15,-3,-17,24,-10,26],[-9,31,0,30,0,24],[6,24,6,6,0,-1])
 curl(-10,18);g.restore()
 curl(-4,-17)
 path(collar,0,null,[-17,11],[-7,15,10,11],[8,16],[-5,20,-17,16])
 oval(5,18,2.5,3,gold,1)
}
// Kota keeps the shared paw baseline, with a narrow waist and longer shins.
const kotaHeadScale=.79
function kotaBody(swing,portrait,jumping,motion){
 const fur=pups[kota][2]
 if(portrait){
  g.save();g.translate(-15,-7);g.rotate(motion.rest.wag*.48)
  path(fur,0,null,[0,1],[-27,4,-43,-8,-38,-23],[-35,-29,-31,-26,-32,-21],[-34,-8,-10,-8,0,-7])
  g.restore()
  path(fur,0,null,[-19,-3],[-29,-15,-9,-31,-7,-47],[-5,-62,16,-65,17,-52],[22,-39,13,-25,5,-20],[-5,-14,-9,-4,-19,-3])
  if(!motion.rest.lift)path(fur,1,ink,[-22,-5],[-28,-24,-9,-29,-10,-14],[-10,-5,1,-7,1,-2],[1,1,-20,1,-22,-5])
  for(const a of [1,11]){
   path(fur,.8,ink,[a,-34],[a+1,-4],[a,-1,a+3,0],[a+8,-1],[a+5,-4],[a+6,-34])
   oval(a+5,-2,4,2,white,.7)
  }
  path(white,0,null,[5,-46],[12,-42,17,-47],[18,-33,12,-30,11,-28],[10,-33,6,-33,5,-46])
  g.translate(7,-57);scratchHead(motion.rest);g.rotate(-.09+swing*.15);g.scale(.82,.82)
 }else{
  g.save();g.translate(-28,-39);g.rotate(.25+swing*.22)
  path(fur,0,null,[1,2],[-18,3,-34,-10,-30,-16],[-27,-22,-22,-6,1,-4])
  g.restore()
  function legs(near){
   for(const side of [-1,1]){
    pawStride(kota,side,near,22,33,3,motion)
   }
  }
  legs(false)
  path(fur,0,null,[-32,-34],[-36,-48,-21,-49,-6,-46],[10,-43,18,-58,29,-51],[38,-44,31,-25,21,-26],[1,-29,-7,-33,-19,-29],[-26,-26,-31,-29,-32,-34])
  path(white,0,null,[24,-37],[30,-37,33,-40],[34,-32,27,-26,24,-27],[26,-31,23,-32,24,-37])
  legs(true)
  g.translate(27,-46);g.rotate(jumping?-.23*swing:.04*swing);g.scale(kotaHeadScale,kotaHeadScale)
 }
 kotaFace(swing,motion.rest?.blink)
}
const sadie=pups.findIndex(p=>p[0]==='Sadie')
function sadieBody(swing,portrait,jumping,motion){
 const fur=pups[sadie][2],silver='#b9bfc3'
 g.save()
 g.translate(portrait?-23:-31,portrait?-8:-52)
 g.rotate(portrait?.03+motion.rest.wag*.29:.22+swing*.18)
 path(fur,0,null,[2,1],[-22,4,-48,-4,-50,-13],[-50,-19,-39,-9,-28,-9],[-8,-8,0,-12,4,-8])
 g.restore()
 if(portrait){
  path(fur,0,null,[-29,-3],[-47,-27,-13,-44,-9,-74],[-7,-98,21,-101,25,-77],[37,-49,21,-25,10,-25],[-3,-22,-4,-3,-29,-3])
  if(!motion.rest.lift)path(fur,1,ink,[-31,-5],[-40,-37,-10,-41,-12,-16],[-13,-7,-5,-9,0,-4],[1,1,-26,1,-31,-5])
  path(white,0,null,[5,-85],[15,-76,23,-82],[28,-55,18,-47,12,-32],[13,-53,0,-60,5,-85])
  for(const a of [0,18]){
   path(fur,1,ink,[a,-45],[a+2,-5],[a+10,-4],[a+9,-44])
   oval(a+7,-3,7,3.2,white,1)
   pen([a+9,-3],[a+10,0])
  }
  g.translate(10,-92);scratchHead(motion.rest);g.rotate(-.06+swing*.14);g.scale(1.1,1.1)
 }else{
  function legs(near){
   for(const side of [-1,1]){
    pawStride(sadie,side,near,26,39,4,motion)
   }
  }
  legs(false)
  path(fur,0,null,[-41,-41],[-48,-71,-14,-61,5,-62],[22,-64,18,-82,36,-78],[50,-64,43,-32,29,-30],[4,-30,-11,-37,-22,-32],[-33,-29,-39,-33,-41,-41])
  path(white,0,null,[33,-62],[38,-56,43,-59],[46,-45,38,-33,32,-32],[37,-42,30,-51,33,-62])
  legs(true)
  g.translate(32,-72);g.rotate(jumping?-.23*swing:swing*.045)
 }
 sadieFace(swing,motion.rest?.blink)
}
function sadieFace(swing,blink=0){
 const fur=pups[sadie][2],silver="#b9bfc3"
 path(fur,0,null,[-16,13],[-22,-12,-11,-23,3,-21],[17,-20,13,-9,30,-8],[32,9,17,12,7,10],[6,17],[-16,13])
 path(silver,0,null,[-9,-14],[1,-24,12,-18,15,-12],[18,-6,28,-9,33,-6],[36,6,21,11,6,10],[-5,5,-9,-14])
 path(white,0,null,[-1,-2],[7,-1,13,-10,29,-7],[34,9,23,9,8,10],[1,9,-1,-2])
 oval(31,-5,5.5,5,ink)
 eye(5,-10,blink,()=>{
  oval(5,-10,3.1,3.5,ink);oval(5,-9,1.8,1.4,'#955f39');oval(6,-11,1,1,white)
 })
 path(null,2,white,[-1,-13],[3,-18,9,-15])
 pen([10,3],[17,7,28,3])
 g.save();g.translate(-10,-15);g.rotate(.15+swing*.32)
 path('#191d24',1,ink,[0,0],[-15,-3,-14,22,-9,31],[-4,39,4,34,3,23],[1,13,5,6,0,0])
 path(null,1,'#747781',[-7,6],[-12,23,-5,30])
 g.restore()
}
function dog(id,x,y,size,phase,jumping,portrait=false,vy=0,landing=0,speed=390,pushing=false,seconds=0,clock=pickerIdle){
 const [,,fur]=pups[id]
 g.save();g.translate(x,y);g.scale(size,size);g.lineCap='round';g.lineJoin='round'
 const rest=portrait?idleMotion(id,seconds):null
 if(rest&&id===ivy){
  const age=scootTime(clock,seconds)
  if(age!==null){ivyScoot(age,rest);g.restore();return}
 }
 const swing=rest?rest.tilt:jumping?vy/950:Math.sin(phase)
 const motion={phase,vy,jumping,speed,pushing,lift:0,rest}
 if(rest){
  g.scale(1+.008*rest.breath,1+.018*rest.breath-.052*rest.lift+.018*rest.scratch)
  g.save()
 }
 if(!portrait){
  motion.lift=jumping?0:2-2*Math.cos(phase*2)-5*Math.sin(Math.PI*landing/.14)
  if(pushing){
   motion.lift=1-Math.cos(phase*2)
   g.transform(1,.08,-.06,.9+.035*Math.sin(phase*2),-5,-2)
  }
  g.translate(0,-motion.lift)
 }
 if(id===winston)winstonBody(swing,portrait,jumping,motion)
 else if(id===kota)kotaBody(swing,portrait,jumping,motion)
 else if(id===sadie)sadieBody(swing,portrait,jumping,motion)
 else if(portrait){
  g.save();g.translate(-22,-10);g.rotate(rest.wag*.48)
  path(fur,1.1,ink,[0,0],[-31,10,-56,-8,-47,-26],[-41,-38,-30,-27,-37,-19],[-45,-8,-15,-18,-3,-12])
  g.restore()
  path(fur,0,null,[-25,-1],[-46,-12,-25,-40,-13,-52],[-4,-63,-7,-82,19,-80],[36,-78,27,-38,26,-9],[25,3,11,0,-25,-1])
  g.closePath();g.save();g.clip();g.translate(3,-6);g.rotate(-.42);g.scale(.76,1.14);markings(id);g.restore()
  if(!rest.lift)path(fur,1.1,ink,[-30,-10],[-37,-32,-13,-37,-12,-18],[-12,-8,-2,-10,1,-2],[0,1,-21,0,-25,-1])
  for(const a of [6,19]){
   path(fur,1,ink,[a,-26],[a+1,-3],[a+1,2,a+13,0],[a+15,-5,a+8,-6],[a+9,-23])
   pen([a+8,-3],[a+9,0])
  }
  g.translate(11,-76);scratchHead(rest);g.rotate(-.09+swing*.15);g.scale(1.18,1.18);face(id,swing,rest.blink)
 }else{
  g.save();g.translate(-34,-32);g.rotate(.48+swing*.28)
  path(fur,1,ink,[2,0],[-17,4,-32,-5,-37,-14],[-40,-23,-28,-14,-20,-13],[-6,-9,3,-12,6,-8])
  g.restore()
  function leg(side,near){
   pawStride(id,side,near,26,23,4.5,motion)
  }
  for(const side of [-1,1])leg(side,false)
  path(fur,0,null,[-40,-25],[-49,-56,-14,-46,6,-48],[22,-49,18,-65,37,-61],[49,-52,40,-16,29,-14],[0,-13,-33,-8,-40,-25])
  g.closePath();g.save();g.clip();markings(id);g.restore()
  for(const side of [-1,1])leg(side,true)
  g.translate(33,-54);g.rotate(jumping?-.23*swing:.04*swing);face(id,swing)
 }
 if(rest){
  g.restore()
  if(rest.lift)scratchLeg(id,rest)
 }
 g.restore()
}

function bone(x,y,size){
 g.save();g.translate(x,y);g.scale(size,size);g.rotate(-.42)
 path('#f9ce65',1.7,ink,[-12,-5],[-20,-18,-28,-5,-20,0],[-27,8,-16,15,-11,5],[11,5],[16,16,27,8,20,0],[28,-6,19,-17,12,-5],[-12,-5])
 path(null,2,white,[-8,-2],[6,-2])
 g.restore()
}
function obstacle(x,h){
 box(x-29,ground-h,58,h,9,'#b57959',1.6)
 for(let i=-20;i<22;i+=14)path(null,1.5,cream,[x+i,ground-h+17],[x+i+5,ground-15,x+i,ground-6])
 oval(x,ground-h+5,29,9,cream,1.5)
 oval(x,ground-h+5,17,4,null,1)
}
function platform(x,y,w){
 box(x,y,w,19,9,deep)
 box(x-2,y-2,w+4,10,5,mint,1.2)
 for(let i=16;i<w-5;i+=18)oval(x+i,y+13,2,1.4,cream)
}
function badge(x,y,text,c){
 box(x-74,y-16,148,32,16,c,1.2)
 g.save();g.fillStyle=ink;g.textAlign='center';g.font='bold 16px system-ui';g.fillText(text,x,y+6);g.restore()
}
function specialObstacle(item,x){
 const w=item.half
 if(item.kind==='branch'){
  box(x-w,ground-78,w*2,26,12,'#a76748',1.3)
  for(let i=-1;i<=1;i++)oval(x+i*32,ground-119+15*Math.abs(i),37,69,mint,1.25,i*.34)
  for(let i=-2;i<=2;i++)pen([x+i*18,ground-152],[x+i*22-6,ground-140])
  badge(x,ground-117,'SLIDE ↓',cream)
 }else{
  const count=Math.ceil(w/15)
  for(let i=0;i<count;i++){
   const a=x-w+i*2*w/count
   path(melon,1.3,ink,[a,ground-16],[a+13,ground-73],[a+30,ground-16])
  }
  box(x-w,ground-36,2*w,36,16,melon,1)
  badge(x-w+78,ground-21,'JUMP + DASH',cream)
 }
}
function speedBurst(){badge(width/2,99,'Speed up!',gold)}




// The stance sweeps backward at ground speed. During recovery the paw
// swings forward under the body, with a small lead between left and right.
function pawStride(id,side,near,hip,length,radius,m){
 const cycle=(m.phase/(2*Math.PI)+(side===1?0:.53)+(near?0:.105))%1
 const stride=m.pushing?68:107+m.speed*.095
 const reach=length*.74
 const stance=2*reach/stride
 let x,y
 if(m.jumping){
  const pitch=Math.max(-1,Math.min(1,m.vy/810))
  x=side*length*(near?.98:.7)*(1-.45*Math.abs(pitch))
  y=length*(.54-.35*pitch*side)
 }else if(cycle<stance){
  x=reach-cycle*stride
  y=length+m.lift
 }else{
  const u=(cycle-stance)/(1-stance)
  x=-reach*Math.cos(Math.PI*u)
  y=length+m.lift-length*(length<30 ? .31 : .46)*Math.sin(Math.PI*u)
 }
 if(m.pushing){x=x*.62+side*7-5;y+=side===1?-2:2}
 const coat=near?pups[id][2]:id===sadie?'#535760':id===winston?'#30343d':deep
 const bend=side*(Math.sin(Math.PI*cycle)*.24+.13)*length
 const joint=x*.46-bend
 const toe=y-radius*.65
 g.save();g.translate(side*hip,-length)
 path(null,radius*2,coat,[0,-2],[joint*.6,2,joint,toe*.47],[joint+side*3,toe*.77,x,toe])
 const sock=id===sadie||(id===kota&&near&&side===1)
 oval(x+radius*.5,toe,radius*1.34,radius*.68,sock?white:coat,sock ? .8 : 0)
 g.restore()
}
function checkpoint(x,km,t){
 g.save();g.translate(x,ground)
 const wave=Math.sin(t*5)*6
 box(-2,-220,4,222,2,deep)
 oval(0,-222,5,5,gold,1)
 path('#fff',1.7,deep,[2,-214],[38,-229+wave,64,-196-wave,105,-213+wave],
  [105,-158+wave],[67,-143-wave,38,-174+wave,2,-159],[2,-214])
 g.font='bold 19px system-ui';g.textAlign='center';g.fillStyle=deep
 g.fillText(km,52,-179,93)
 g.restore()
}

// Local origin is the contact point on the current running surface.
function slidingDog(id,y,remaining){
 const t=Math.max(0,Math.min(1,1-remaining/slideDuration))
 const stretch=Math.sin(Math.PI*t),beat=Math.sin(6*Math.PI*t)
 const fur=pups[id][2]
 g.save()
 g.translate(playerX,y)
 g.lineCap='round';g.lineJoin='round'
 if(id===kota){
  // Bend the spine into an arc, folding the legs without scaling the dog.
  const tuck=Math.min(1,t*8,(1-t)*8)
  const angle=2*Math.PI*(t*t*(3-2*t))
  g.translate(0,-25)
  g.rotate(angle)
  const open=1-tuck
  path(null,6,fur,[-16,3],[-27,-13,-4,-24,1,-16])
  path(null,17,fur,[-16,3],[-18,-22,15,-23,16,-1])
  path(null,6,fur,[-16,2],[-18,15],[-1-24*open,18])
  path(null,6,deep,[13,1],[18,13],[1+23*open,18])
  path(null,6,fur,[-14,0],[-6,12],[-16,13+open*6])
  path(null,6,fur,[14,-3],[17,11],[1+25*open,15])
  oval(1+25*open,15,4,2.4,white,.7)
  g.save()
  g.translate(1+24*open,-5+3*open)
  g.rotate(.12+1.59*tuck)
  g.scale(kotaHeadScale,kotaHeadScale)
  kotaFace(beat*.35-2*tuck)
  g.restore()
 }else if(id===winston){
  // Braced shoulders, lowered head and alternating drive from the hind legs.
  const charge=Math.sin(t*Math.PI*10)
  const lift=2*Math.abs(charge)
  for(let j=0;j<3;j++){
   const h=-12-j*11
   path(null,2,j===1?mint:deep,[-98,h],[-70+charge*8,h-2])
  }
  path(null,7,fur,[-30,-28],[-62,-30,-72,-42,-57,-42],[-47,-42,-50,-34,-58,-36])
  for(const near of [false,true]){
   const coat=near?fur:'#30343d'
   for(const side of [-1,1]){
    const stride=charge*(near?1:-1)*side
    const ankle=side*26+stride*24-6
    const h=-4-8*Math.max(0,Math.cos(t*Math.PI*10)*(near?1:-1)*side)
    path(null,7,coat,[side*26,-22-lift],[side*19-7,-14],[ankle,h],[ankle+6,h])
    if(stride<-.5)oval(ankle-8,h-2,5,2,mint)
   }
   if(!near){
    path(fur,0,null,[-44,-25],[-44,-49,-18,-38,1,-38],[18,-38,36,-53,48,-30],[53,-13,34,-9,18,-15],[-9,-26,-38,-3,-44,-25])
    path(null,1.5,'#30343d',[36,-36],[16,-43,14,-24,25,-20])
    curl(-32,-27);curl(-9,-29)
   }
  }
  g.translate(46+stretch*5,-20-lift*.6)
  g.rotate(.22+.04*charge)
  winstonFace(1.4)
 }else if(id===sadie){
  // A low lunge with one tucked knee, a trailing leg and a braced paw.
  for(let i=0;i<3;i++)path(null,1.4,deep,[-98,-12-i*9],[-78+beat*5,-12-i*9])
  path(null,5,fur,[-24,-22],[-56,-25,-68,-35+beat*4,-80,-28])
  path(null,8,fur,[-21,-18],[-42,-6,-69-stretch*9,-5])
  oval(-70-stretch*9,-5,7,3.5,white,1)
  path(null,8,'#515966',[-26,-20],[4,-13],[-13,-5])
  path(fur,0,null,[-39,-18],[-30,-39,9,-22,33,-34],[49,-33,42,-14,25,-12],[4,-10,-42,-5,-39,-18])
  path(white,0,null,[31,-27],[47,-25,30,-10,19,-13])
  path(null,7,fur,[18,-19],[7,-13,16,-5],[27,-5])
  path(null,7,fur,[30,-17],[43,-6,63+stretch*9,-5])
  oval(65+stretch*9,-4,7,3.5,white,1)
  g.translate(39,-28+stretch*3);g.scale(.85,.85);sadieFace(-.7)
  // Tied headband with two streaming ends.
  path(null,3.5,melon,[13,-15],[-15,-17],[-45,-14+beat*4,-73,-20])
  path(null,2.5,melon,[-14,-17],[-34,-23,-60,-20+beat*3])
 }else{
  // Belly glide: fan the back feet and reach out with both forepaws.
  path(null,9,fur,[-27,-15],[-50,-11,-58,-26+beat*7,-69,-24+beat*6])
  for(const side of [-1,1]){
   path(null,7,'#823d30',[side*23,-12],[side*47,-10],[side*(60+beat*6),-8])
  }
  oval(0,-13,43,13,fur)
  g.save();g.clip();g.translate(0,9);g.scale(1,.78);markings();g.restore()
  path(null,9,fur,[-25,-11],[-44,-5,-64-stretch*8,-6+beat*1.5])
  path(null,9,fur,[22,-11],[38,-4,67+stretch*9,-5])
  g.translate(36,-22+beat*1.5);g.rotate(.14);g.scale(.91,.91);face(id,beat)
 }
 g.restore()
}
