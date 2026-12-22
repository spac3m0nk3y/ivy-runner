const canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
const deep='#243d50',white='#fffefa',ink='#211f21',melon='#ef805f',mint='#a7d6c9',rose='#edc1c8',gold='#dfc574',cream='#f9ead2'
const pups=[
 ['Ivy','Golden Retriever',gold,melon],
 ['Pepper','Dalmatian',cream,mint],
 ['Maple','Retriever','#ce7955',gold],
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
function kotaFace(phase){
 const [,,fur,collar]=pups[kota]
 path(fur,0,null,[-18,14],[-25,4,-22,-22,-8,-21],[-4,-27,2,-22,4,-22],
  [10,-26,15,-19,16,-12],[18,-6,31,-13,32,-3],[35,5,29,10,23,9],[12,15,6,13],[5,18],[-17,17])
 path(white,.8,ink,[9,3],[14,6,29,1,29,5],[29,10,24,10,22,9],[19,14,16,11,14,10],[10,13,9,7,9,3])
 path('#62616a',0,null,[7,0],[11,-8,21,-10,30,-6],[33,-1,26,4,18,3],[12,7,11,1,7,3])
 oval(30,-5,5,4.6,'#16171c')
 pen([12,2],[18,8,26,3])
 oval(6,-10,3,3.4,ink)
 oval(7,-11,1.4,1.4,white)
 path(null,1.6,'#aaa5a8',[0,-12],[6,-20,13,-15,16,-14])
 for(const x of [-15,-6,3])pen([x,-20],[x-4,-29,x+7,-28,x+5,-21])
 g.save();g.translate(-12,-15);g.rotate(.25+phase*.33)
 path('#22232c',1,ink,[0,0],[-13,-4,-19,17,-12,24],[-10,29,-6,28,-5,25],[1,29,5,12,3,4])
 path(null,1,'#666472',[-6,4],[-12,10,-10,18])
 g.restore()
 path(collar,0,null,[-17,11],[-9,16,10,12],[9,17],[-7,22,-17,16])
 oval(6,18,2.4,3,gold,1)
}
function face(id,phase){
 if(id===kota)return kotaFace(phase)
 const [,,fur,collar]=pups[id]
 path(fur,0,null,[-17,16],[-18,-1,-15,-20,0,-20],[14,-21,14,-9,31,-8],[40,5,20,8,9,8],[6,18],[-17,16])
 if(id===1)oval(4,-11,6,7,deep)
 oval(6,-10,1.45,2,id===1?white:ink)
 oval(31,-6,4.1,4.8,ink,0,-.25)
 oval(1,-4,3,1.6,rose)
 path(melon,1,ink,[12,4],[13,17,20,12,19,6])
 pen([8,0],[12,9,25,5])
 g.save();g.translate(-11,-14);g.rotate(.28+phase*.26)
 path(id===1?deep:fur,1.1,ink,[0,0],[-9,2,-16,25,-6,26],[2,27,4,10,4,4])
 g.restore()
 pen([-5,-19],[-6,-23,-10,-24])
 pen([-1,-19],[0,-24,-2,-26])
 path(collar,0,null,[-17,10],[-8,14,9,10],[7,15],[-10,19,-17,14])
 oval(5,16,2.4,3,collar,1)
}
function markings(id){
 if(id===kota){
  for(const [x,y] of [[-26,-32],[-10,-26],[0,-40],[10,-30]])
   path(null,1.25,'#85828b',[x,y],[x+3,y-5,x+7,y+1,x+9,y-3])
  return
 }
 if(id===1){
  for(const [x,y,r] of [[-25,-27,6],[-12,-41,7],[5,-28,5],[18,-39,6],[-7,-19,3]])oval(x,y,r,r*.83,deep,0,x)
 }else{
  for(let i=0;i<5;i++){
   const x=-30+i*11
   if(!id)path(null,1,white,[x,-38],[x+9,-31,x+10,-19])
   else for(let j=0;j<3;j++)path(null,1.3,cream,[x+j%2*5,-39+j*8],[x+2+j%2*5,-36+j*8])
  }
 }
}
function dog(id,x,y,size,phase,jumping,portrait=false,slide=false){
 const [,,fur]=pups[id]
 g.save();g.translate(x,y);g.scale(size,size);g.lineCap='round';g.lineJoin='round'
 const swing=jumping?1:Math.sin(phase)
 if(portrait){
  g.save();g.translate(-22,-10);g.rotate(swing*.6)
  path(id===kota?fur:white,1.1,ink,[0,0],[-31,10,-56,-8,-47,-26],[-41,-38,-30,-27,-37,-19],[-45,-8,-15,-18,-3,-12])
  g.restore()
  path(fur,0,null,[-25,-1],[-46,-12,-25,-40,-13,-52],[-4,-63,-7,-82,19,-80],[36,-78,27,-38,26,-9],[25,3,11,0,-25,-1])
  g.closePath();g.save();g.clip();g.translate(3,-6);g.rotate(-.42);g.scale(.76,1.14);markings(id);g.restore()
  path(fur,1.1,ink,[-30,-10],[-37,-32,-13,-37,-12,-18],[-12,-8,-2,-10,1,-2],[0,1,-21,0,-25,-1])
  if(id===kota)path(white,0,null,[7,-60],[21,-54,27,-62],[30,-42,23,-32,18,-33],[10,-24,9,-39],[2,-40,8,-50,7,-60])
  for(const a of [6,19]){
   path(fur,1,ink,[a,-26],[a+1,-3],[a+1,2,a+13,0],[a+15,-5,a+8,-6],[a+9,-23])
   if(id===kota)oval(a+7,-3,6,3,white,.8)
   pen([a+8,-3],[a+9,0])
  }
  g.translate(11,-76);g.rotate(-.09+swing*.15);g.scale(1.18,1.18);face(id,swing)
 }else{
  if(slide){g.translate(0,9);g.scale(1.12,.56)}
  const bob=slide?0:Math.abs(swing)*3
  g.translate(0,-bob)
  g.save();g.translate(-34,-32);g.rotate((slide?.13:.48)+swing*.28)
  path(id===1?deep:fur,1,ink,[2,0],[-17,4,-32,-5,-37,-14],[-40,-23,-28,-14,-20,-13],[-6,-9,3,-12,6,-8])
  g.restore()
  function leg(side,near){
   const stride=slide?1:jumping?(near?1:.65):swing*(near?1:-.78)
   g.save();g.translate(side*26,-23)
   g.rotate(-side*stride*1.18)
   path(near?fur:deep,0,null,[-5,-6],[-4,11,-6,23,1,23],[10,24,10,17,4,17],[5,-7])
   if(id===kota&&near&&side===1)oval(2,20,6,3.2,white,.8)
   g.restore()
  }
  for(const side of [-1,1])leg(side,false)
  path(fur,0,null,[-40,-25],[-49,-56,-14,-46,6,-48],[22,-49,18,-65,37,-61],[49,-52,40,-16,29,-14],[0,-13,-33,-8,-40,-25])
  g.closePath();g.save();g.clip();markings(id);g.restore()
  for(const side of [-1,1])leg(side,true)
  if(id===kota)path(white,.7,ink,[32,-37],[40,-40,45,-37],[47,-26,39,-16,34,-17],[30,-21,35,-25,32,-26],[28,-29,32,-33,32,-37])
  g.translate(33,slide?-43:-54);g.rotate(jumping?-.15:slide?.15:.04*swing);face(id,swing)
 }
 g.restore()
}
function slidingDog(id,y,time){dog(id,playerX,y,1,time*12,false,false,true)}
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


