function flower(x,y,color){
 for(let i=0;i<5;i++)oval(x+6*Math.cos(i*1.257),y+6*Math.sin(i*1.257),4,4,color)
 oval(x,y,3,3,ink)
}
function scene(w,d,t){
 g.lineCap='round';g.lineJoin='round'
 box(0,0,w,540,0,white)
 const menuOpen=mode!=='run'
 const margin=menuOpen?Math.min(w*.18,160):0
 function layer(step,speed,fn){
  for(let i=Math.floor(d*speed/step)-1;i*step-d*speed<w+step;i++)fn(i*step-d*speed,i)
 }
 if(menuOpen){
  // Scatter small illustrations around the dog picker.
  for(const side of [-1,1]){
   g.save();g.translate(w/2,0);g.scale(side,1)
   const edge=w/2
   for(let j=0;j<5;j++){
    const x=edge-margin*(.36+(j*1.7%1))
    const y=50+j*79+side*13+Math.sin(t+j)*3
    if(Math.abs(x)<190&&y>185&&y<360)continue
    if(j===1||j===4)flower(x,y,j===1?rose:melon)
    else if(j===2)bone(x,y,.77)
    else paw(x,y,j?mint:rose,j*.7)
   }
   g.restore()
  }
 }else{
  oval(w*.75,106,31,31,'#f9df9a')
  layer(370,.09,(x,i)=>{
   const y=117+36*Math.sin(i*7)
   path(null,1.2,deep,[x,y],[x-20,y,x-12,y-23,x+4,y-16],[x+4,y-42,x+37,y-43,x+39,y-17],[x+62,y-26,x+70,y,x+54,y],[x,y])
  })
  layer(317,.2,(x,i)=>oval(x,404,214,85+32*Math.sin(i*11),i%2?'#f9eaea':'#f8efdb'))
  layer(235,.4,(x,i)=>{
   const h=122+44*Math.sin(4*i)
   oval(x,369-h/2,46,h*.65,i%2?'#cce7df':'#f2d5d6',0,.09)
   path(null,1.4,deep,[x+4,400],[x-5,352,x+5,330-h*.57])
   for(const side of [-1,1])path(null,1.3,deep,[x,339-h*.24],[x+side*21,320-h*.24])
  })
 }
 box(0,402,w,140,0,'#faf3e8')
 layer(110,1,(x,i)=>{
  path(null,1.4,ink,[x,402],[x+31,400,x+85,404,x+110,402])
  if(!menuOpen||Math.abs(x-w/2)>170){
   pen([x,400],[x-3,393],[x+3,399],[x+7,389])
   if(i%3===0)flower(x+16,391,rose)
  }
  if(!menuOpen||Math.abs(x-w/2)>140){
   oval(x+8,435+Math.sin(i)*10,5,2,mint)
   oval(x+45,480+Math.sin(i)*10,7,2.5,gold,0,.3)
  }
 })
}
function paw(x,y,c,a){
 g.save();g.translate(x,y);g.rotate(a)
 oval(0,3,9,7,c)
 for(let j=-1;j<=1;j++)oval(j*8,-8+3*j*j,3.2,4.4,c,0,j*.4)
 g.restore()
}
function flourish(r,y,id){
 const c=pups[id][3]
 const fast=r.slide||r.dash||r.boost
 const cy=y-(r.slide?6:r.grounded?12:39)
 if(fast||!r.grounded){
  for(let i=0;i<3;i++){
   const h=cy-i*10
   path(null,i===1?3:1.5,i===1?c:ink,[6+i*7,h+Math.sin(r.distance*.04+i)*6],[26,h-6,54+i*4,h])
  }
 }
 for(let i=0;i<(fast?10:4);i++){
  const u=(r.distance/107+i*.31)%1
  oval(73-u*88,cy-Math.sin(u*3.14)*(4+i*4),3*(1-u)+1,2,i%2?c:rose,0,u*5)
 }
 if(r.ripple>0){
  const u=1-r.ripple/.36
  g.save();g.globalAlpha=1-u
  for(const sign of [-1,1]){
   for(let j=0;j<4;j++){
    const x=playerX+sign*(27+u*58),h=r.contactY-4-j*10*u
    path(null,2,j%2?c:ink,[x,h],[x+sign*12,h-j*4])
   }
  }
  g.restore()
 }
}
