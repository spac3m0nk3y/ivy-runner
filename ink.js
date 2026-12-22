const valley=typeof Image==='undefined'?null:new Image()
if(valley)valley.src='valley-ink.png'
function brush(x,y,dx,dy,bend,weight,color){
 g.fillStyle=color
 const mx=x+dx*.48,my=y+dy*.5+bend
 for(let j=0;j<4;j++){
  const off=j?weight*(j-2)*.39:0
  g.beginPath()
  g.moveTo(x+j*3,y+off)
  g.quadraticCurveTo(mx,my+off,x+dx-j*6,y+dy+off)
  g.quadraticCurveTo(mx,my+off+(j?1.7:weight),x+j*3,y+off)
  g.fill()
 }
}
function scene(w,d,t){
 const span=Math.max(1080,w)
 if(valley?.naturalWidth)g.drawImage(valley,(w-span)*.5,0,span,540)
 else box(0,0,w,540,0,'#faeaca')
 for(let i=Math.floor(d/87)-2;i*87<d+w;i++){
  const x=i*87-d,k=Math.sin(i*51)
  brush(x,408+k*3,125,2,k*6,5,'#37281aa8')
  brush(x,423+k*9,67,0,1,3,'#b37b4166')
  for(let j=0;j<5;j++)brush(x+j*4,402,7+j*3,-10-k*9-j,-5,3,'#45512aec')
  brush(x,535+k*3,165,0,-9,19,'#27271dcc')
  for(let j=0;j<6;j++)brush(x+j*5,540,24+7*j,-25+k*14-j,-15,6,'#303b27')
 }
 for(let i=0;i<26;i++){
  const x=w-((i*173+d*.24+t*(13+i%9))%(w+20))
  oval(x,((i*97+t*18)%465)+Math.sin(i+t)*13,5,2.1,i%3?'#d85b59aa':'#fff6df',0,i+t*1.6)
 }
}
function flourish(r,y,id){
 const color=['#b82b18','#017970','#e99913'][id]
 const phase=r.distance*.045
 const fast=r.slide||r.dash||r.boost
 const cy=y-(r.slide?4:r.grounded?12:37)
 if(fast||!r.grounded){
  const bend=r.slide?4:r.dash?23:Math.max(-64,Math.min(64,r.vy*.13))
  for(let i=0;i<3;i++)brush(-30,cy+bend+i*7,148, -bend-i*6,Math.sin(phase+i)*10,14-i*3,[deep,white,color][i])
 }
 if(r.dash){
  for(let i=0;i<5;i++)brush(-18,y-92+i*21,190-i*9,7,-14,5,i%2?white:color)
 }
 for(let i=0;i<(fast?21:9);i++){
  const u=(r.distance/110+i*.137)%1
  const h=Math.sin(u*Math.PI)*(12+i%5*(fast?10:4))
  oval(79-u*92,cy-h,5*(1-u)+1,2.1,i%3===0?deep:i%2?'#ea8180':color,0,u*6+i)
 }
 if(r.ripple>0){
  const u=1-r.ripple/.36
  g.save();g.globalAlpha=1-u
  for(const sign of [-1,1]){
   brush(playerX,r.contactY,sign*(30+115*u),-u*29,17,10,deep)
   for(let i=1;i<12;i++){
    const x=playerX+sign*u*(40+i*10)
    oval(x,r.contactY-Math.sin(u*2.8)*(8+i*7%51),i%3?5:2,2,i%2?'#dc5353':deep,0,i+u*5)
   }
  }
  g.restore()
 }
}
