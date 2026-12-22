const canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
const pups=[
 ['Ivy','Golden Retriever','#e98939','#ff5145','#fff3cf'],
 ['Pepper','Dalmatian','#fff9e9','#13b8b4','#293d47'],
 ['Maple','Retriever','#ae542c','#ffcc37','#783b2d']
]
const deep='#193832',white='#fff9df'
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
 sheet.src=name.toLowerCase()+'-cel.png'
 return sheet
})
// Source rectangle, body center and paw baseline for each dog.
const dogFrames=[
 [115,0,450,356,370,[352,345,348]],
 [780,0,690,360,1150,[350,342,344]],
 [20,356,718,305,410,[661,661,661]],
 [780,361,690,306,1180,[650,648,656]],
 [20,680,718,330,412,[976,975,980]],
 [780,670,690,354,1170,[1012,1010,1013]]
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
  if(id===0&&frame===0)g.drawImage(sheet,115,356,235,12,115-cx,356-cy,235,12)
  if(id===0&&frame===2){
   g.beginPath()
   g.rect(sx-cx,370-cy,w,sy+h-370)
   g.rect(355-cx,sy-cy,sx+w-355,370-sy)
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
function scene(w,d){
 const sky=g.createLinearGradient(0,0,0,390)
 sky.addColorStop(0,'#64d5ee');sky.addColorStop(1,'#fffac7')
 box(0,0,w,540,0,sky)
 oval(w*.78,93,48,48,'#fff7ab')
 function layer(spacing,speed,fn){
  for(let i=Math.floor(d*speed/spacing)-1;i*spacing-d*speed<w+spacing;i++)fn(i*spacing-d*speed,i)
 }
 layer(330,.08,(x,i)=>{
  const y=93+Math.abs(i*57%127)
  for(const [a,b,r] of [[0,0,22],[30,-10,34],[65,0,25]])oval(x+a,y+b,r,r*.74,'#fffee5')
 })
 layer(235,.16,(x,i)=>oval(x,388,180,134+42*Math.cos(i*3),'#85ce9e'))
 layer(187,.27,(x,i)=>oval(x,393,150,98+31*Math.cos(i*2),'#52af85'))
 layer(226,.46,(x,i)=>{
  const y=237+Math.sin(i*5)*43
  box(x-10,y,21,180,7,'#935539')
  oval(x,y,66,86,'#217d59')
  oval(x-8,y-19,60,71,'#38a65d')
  oval(x-20,y-47,39,37,'#76c857')
  for(let j=0;j<6;j++)oval(x+44*Math.sin(j*4),y+40*Math.cos(j*5),6,7,'#ff8050')
 })
 layer(76,.7,(x,i)=>{
  oval(x,382,57,42+15*Math.cos(i),'#227652')
  box(x,340,13,64,5,'#e8a863')
  box(x,356,77,11,1,'#ffda92')
 })
 box(0,390,w,150,0,'#cd7442')
 box(0,401,w,69,0,'#ffcc81')
 box(0,385,w,17,0,'#a6da47')
 layer(64,1,(x,i)=>{
  oval(x,402,34,6,'#8dcb3b')
  oval(x,422+Math.sin(i)*9,12,3,'#eba861')
  oval(x+28,450,5,3,'#fff0ac')
  oval(x,510,53,46,'#418e47')
  oval(x,496,46,34,'#7abb39')
  for(let j=0;j<5;j++)oval(x+7*Math.cos(j*1.257),482+7*Math.sin(j*1.257),5,5,i%2?white:'#ff9967')
  oval(x,482,5,5,'#ffd344')
 })
}
function obstacle(x,h){
 oval(x,ground,37,6,'#995732')
 box(x-29,ground-h,58,h,10,'#93522e',3)
 for(let i=-20;i<22;i+=14)box(x+i,ground-h+12,5,h-18,3,'#673e2a')
 oval(x,ground-h+5,29,9,'#ffbc69',3)
 oval(x,ground-h+5,17,5,'#c37942')
 oval(x,ground-h+5,10,3,'#ffd092')
}

function platform(x,y,w){
 box(x,y,w,23,9,'#87452c',3)
 box(x+4,y+5,w-8,10,4,'#dc8842')
 for(let i=29;i<w-12;i+=38){
  box(x+i,y+6,4,15,2,'#703f29')
  oval(x+i-7,y+12,2,2,deep)
 }
 box(x-3,y-3,w+6,11,5,'#369049',2)
 box(x-2,y-3,w+4,6,3,'#c0ea58')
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
if(slideSheet)slideSheet.src='slide.png'
function slidingDog(id,y,time){
 for(let i=0;i<6;i++){
  const t=(time*3+i*.17)%1
  oval(playerX-52-52*t,y-5-12*t,4+t*8,3+t*5,'#ffedbdad')
 }
 if(slideSheet?.naturalWidth){
  const floor=[356,755,1158][id]
  g.drawImage(slideSheet,0,floor-265,1254,268,playerX-95,y-39,184,39.5)
 }else{
  g.save();g.translate(0,y);g.scale(1,.45)
  dog(id,playerX,0,1,0,false);g.restore()
 }
}
function dashTrail(y){
 for(let i=0;i<8;i++){
  const h=y-9-i*9
  poly([0,h,playerX+25-i%3*22,h-4,playerX+15,h+3],i%2?'#adfffc':'#ffffffcb')
 }
}
function specialObstacle(item,x){
 const w=item.half,low=item.kind==='branch'
 if(low){
  box(x-12,ground-190,24,126,10,'#74412e',3)
  box(x-w,ground-91,w*2,39,16,'#884529',3)
  box(x-w+6,ground-82,w*2-12,8,4,'#cc7e40')
  for(let i=-1;i<2;i++)oval(x+i*31,ground-121+Math.abs(i)*11,37,44,'#246142',3)
  oval(x,ground-149,45,38,'#458e3b',3)
  oval(x-15,ground-163,25,14,'#8dc942')
 }else{
  box(x-w,ground-48,w*2,49,14,'#52294b',3)
  const count=Math.ceil(w/15)
  for(let i=0;i<count;i++){
   const left=x-w+i*w*2/count
   poly([left,ground-34,left+13,ground-74,left+28,ground-34],'#ff7068',3)
   oval(left+14,ground-27,16,17,'#a3375d',2)
   oval(left+10,ground-34,6,3,'#ff9c80')
  }
 }
 g.save()
 const y=ground-(low?126:27)
 const cx=low?x:x-w+77
 box(cx-70,y-16,140,32,12,deep)
 g.textAlign='center';g.fillStyle=low?'#ffdb57':'#85fff3'
 g.font='900 17px system-ui'
 g.fillText(low?'SLIDE ↓':'JUMP + DASH',cx,y+6)
 g.restore()
}
