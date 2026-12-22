const canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
const pups=[
 ['Ivy','Golden Retriever','#e98939','#ff5145','#fff3cf'],
 ['Pepper','Dalmatian','#fff9e9','#13b8b4','#293d47'],
 ['Maple','Retriever','#ae542c','#ffcc37','#783b2d']
]
const deep='#211d19',white='#fff9df'
function oval(x,y,w,h,c,stroke=0,rotation=0){
 g.beginPath();g.ellipse(x,y,w,h,rotation,0,Math.PI*2);paint(c,stroke)
}
function paint(c,stroke){
 g.fillStyle=c;g.fill()
 if(stroke){g.lineWidth=stroke;g.strokeStyle=deep;g.stroke()}
}
function box(x,y,w,h,r,c,s=0){
 g.beginPath();g.roundRect(x,y,w,h,r);paint(c,s)
}
function poly(points,c,s=0){
 g.beginPath()
 for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
 g.closePath();paint(c,s)
}
const sheets=pups.map(([name])=>{
 if(typeof Image==='undefined')return null
 const sheet=new Image()
 sheet.src=name.toLowerCase()+'-ink.png'
 return sheet
})
// Source rectangle, body center and paw baseline for each dog.
const dogFrames=[
 [100,0,438,360,370,[357,350,357]],
 [740,0,760,355,1150,[350,342,344]],
 [10,356,735,305,410,[661,661,661]],
 [750,356,750,310,1180,[650,648,656]],
 [10,670,735,345,412,[976,975,980]],
 [750,668,750,356,1170,[1012,1010,1013]]
]
function dog(id,x,y,size,phase,jumping,portrait=false){
 const sheet=sheets[id]
 if(sheet?.naturalWidth){
  const frame=portrait?0:jumping?1:2+Math.floor(phase*2/Math.PI)%4
  const [sx,sy,w,h,cx,floor]=dogFrames[frame]
  const cy=floor[id],scale=(portrait?.51/1.73:.245)*size
  g.save()
  g.translate(x,y)
  g.scale(scale,scale)
  g.imageSmoothingQuality='high'
  // Ivy's sitting tail extends slightly below the portrait row.
  if(id===0&&frame===0)g.drawImage(sheet,115,360,235,17,115-cx,360-cy,235,17)
  if(id===0&&frame===2){
   g.beginPath()
   g.rect(sx-cx,376-cy,w,sy+h-376)
   g.rect(520-cx,sy-cy,sx+w-520,376-sy)
   g.clip()
  }
  g.drawImage(sheet,sx,sy,w,h,sx-cx,sy-cy,w,h)
  g.restore()
  return
 }
 const [, ,fur,scarf,patch]=pups[id]
 g.save();g.translate(x,y);g.scale(size,size);g.lineJoin='round'
 const swing=jumping?1:Math.sin(phase)
 g.translate(0,-Math.abs(swing)*3)
 g.save();g.translate(-28,-32);g.rotate(.4+.28*Math.sin(phase))
 box(-33,-7,38,13,7,fur,3);oval(-28,-1,6,6,white);g.restore()
 for(let i=0;i<4;i++){
  g.save();g.translate(i%2?19:-22,-21)
  g.rotate((i%2?1:-1)*(i<2&&!jumping?-1:1)*swing*.89)
  box(-6,-4,13,23,6,i<2?'#965532':fur,3)
  box(-6,12,17,9,5,white,2);g.restore()
 }
 box(-38,-48,73,36,18,fur,3)
 oval(3,-20,23,7,white)
 if(id===1){oval(-21,-37,9,7,patch);oval(-6,-29,5,5,patch)}
 poly([13,-46,-23,-58,-15,-48,-27,-42,11,-39],scarf,2)
 box(7,-54,29,31,9,scarf,3)
 oval(24,-30,4,4,white)
 g.translate(1,jumping?-3:Math.cos(phase)*1.5)

 box(3,-78,52,49,21,fur,3)
 oval(8,-59,12,21,patch,3,.32+swing*.17)
 if(id===1)oval(32,-60,10,12,patch)
 oval(33,-58,4.5,6,deep);oval(34,-60,1.7,2,'white')
 oval(23,-49,5,2.5,'#ffac85')
 box(39,-43,12,17,6,'#ff7780',2)
 oval(47,-45,16,10,white,2)
 oval(59,-50,6,4.5,deep)
 g.restore()
}
function bone(x,y,size){
 g.save();g.translate(x,y);g.scale(size,size);g.rotate(-.42)
 for(const [pad,c] of [[3,'#774020'],[1,'#ffa719'],[-1,'#ffe264']]){
  box(-12,-5-pad,24,10+2*pad,2,c)
  for(const a of [-1,1])for(const b of [-1,1])oval(a*12,b*5,6+pad,6+pad,c)
 }
 box(-10,-3,20,2,1,white);oval(-13,-6,3,2,white)
 g.restore()
}
function obstacle(x,h){
 oval(x,ground,37,6,'#995732')
 box(x-29,ground-h,58,h,10,'#93522e',3)
 for(let i=-20;i<22;i+=14)box(x+i,ground-h+12,5,h-18,3,'#673e2a')
 oval(x,ground-h+5,29,9,'#ffbc69',3)
 oval(x,ground-h+5,17,5,'#c37942')
 oval(x,ground-h+5,10,3,'#ffd092')
 for(let i=0;i<8;i++)brush(x-28+i*7,ground-h+14,Math.sin(i)*10,h-12,3,4,i%2?'#2b160fa6':'#ffda8977')
 brush(x-36,ground,78,1,0,7,deep)
}

function platform(x,y,w){
 box(x,y,w,23,9,'#87452c',3)
 box(x+4,y+5,w-8,10,4,'#dc8842')
 for(let i=29;i<w-12;i+=38){
  box(x+i,y+6,4,15,2,'#703f29')
  oval(x+i-7,y+12,2,2,deep)
 }
 box(x-3,y-3,w+6,11,5,'#556037',2)
 box(x-2,y-3,w+4,6,3,'#bea958')
 brush(x-7,y+1,w+19,0,-5,8,deep)
 for(const edge of [x+8,x+w-8]){
  oval(edge,y+8,5,10,'#60ae37',0,.45)
  oval(edge+4,y+16,4,8,'#98d440',0,-.55)
 }
}
function speedBurst(r){
 const age=1.2-r.boost
 g.save()
 for(let i=0;i<24;i++){
  const t=(age-i*.029)/.49
  if(t<0||t>1)continue
  const x=playerX-28-t*(75+i%5*13)
  const y=ground-r.height-5-t*(20+i%6*9)
  g.globalAlpha=(1-t)*.94
  oval(x,y,6+t*19,4+t*12,i%2?'#ffdb96':'#fff4d3')
  oval(x+8,y-6,4+t*10,4+t*8,white)
 }
 g.globalAlpha=Math.min(1,r.boost*4)
 const cx=width/2
 box(cx-90,83,180,35,17,deep)
 g.textAlign='center';g.font='900 italic 18px system-ui';g.fillStyle='#ffdb57'
 g.fillText('SPEED UP  >>',cx,107)
 g.restore()
}

const slideSheet=typeof Image==='undefined'?null:new Image()
if(slideSheet)slideSheet.src='slide-ink.png'
function slidingDog(id,y,time){
 for(let i=0;i<6;i++){
  const t=(time*3+i*.17)%1
  oval(playerX-52-52*t,y-5-12*t,4+t*8,3+t*5,'#ffedbdad')
 }
 if(slideSheet?.naturalWidth){
  const floor=[379,773,1173][id]
  g.drawImage(slideSheet,0,floor-290,1254,294,playerX-95,y-39,184,39.5)
 }else{
  g.save();g.translate(0,y);g.scale(1,.45)
  dog(id,playerX,0,1,0,false);g.restore()
 }
}
function specialObstacle(item,x){
 const w=item.half,low=item.kind==='branch'
 if(low){
  box(x-12,ground-190,24,126,10,'#74412e',3)
  box(x-w,ground-91,w*2,39,16,'#884529',3)
  box(x-w+6,ground-82,w*2-12,8,4,'#cc7e40')
  for(let i=-1;i<2;i++)oval(x+i*31,ground-121+Math.abs(i)*11,37,44,'#32432f',3)
  oval(x,ground-149,45,38,'#596941',3)
  oval(x-15,ground-163,25,14,'#a49e5e')
  for(let i=0;i<36;i++){
   const a=i*2.4
   brush(x+40*Math.cos(a),ground-133+34*Math.sin(a),38*Math.cos(a),26*Math.sin(a),-9,13,i%3?'#314028':'#717238')
  }
  brush(x-w-4,ground-62,w*2+12,0,-8,8,deep)
 }else{
  box(x-w,ground-48,w*2,49,14,'#362526',3)
  const count=Math.ceil(w/15)
  for(let i=0;i<count;i++){
   const left=x-w+i*w*2/count
   poly([left,ground-34,left+13,ground-74,left+28,ground-34],'#d84728',3)
   oval(left+14,ground-27,16,17,'#822d26',2)
   brush(left+4,ground-12,10,-61,5,8,'#2a1815')
   brush(left+1,ground-16,32,-19,-8,6,'#da6133')
  }
 }
 g.save()
 const y=ground-(low?126:27)
 const cx=low?x:x-w+77
 brush(cx-86,y-11,179,-5,-8,58,deep)
 box(cx-70,y-15,140,30,2,deep)
 g.textAlign='center';g.fillStyle=low?'#ffdb57':'#fff1cb'
 g.font='900 17px system-ui'
 g.fillText(low?'SLIDE ↓':'JUMP + DASH',cx,y+6)
 g.restore()
}
