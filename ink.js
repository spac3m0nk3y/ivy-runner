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

function yardCrate(b,color){
 g.save();g.translate(b.x,-b.y-b.h)
 box(0,0,b.w,b.h,7,color,2)
 box(9,9,b.w-18,b.h-18,4,cream,1.4)
 const panels=b.mass===2?3:1
 for(let i=0;i<panels;i++){
  const x=10+i*(b.w-20)/panels,w=(b.w-20)/panels
  path(color,1.4,ink,[x,72],[x+w-15,10],[x+w,10],[x+w,24],[x+15,86],[x,86])
  if(i)pen([x,10],[x,86])
 }
 for(const x of [5,b.w-5])for(const y of [5,91])oval(x,y,1.7,1.7,ink)
 oval(b.w/2,48,21,21,white,1.4)
 paw(b.w/2,48,color,-.18)
 g.restore()
}
function drawYard(r,t){
 const [base,top]=r.crates
 const camera=Math.max(0,Math.min(1310-width,r.x-width*.39))
 const drop=Math.max(0,r.height-212)*.83
 g.save();g.translate(-camera,ground+drop)
 box(camera,-ground-drop,width,540,0,white)
 g.restore()
 g.save();g.translate(0,drop)
 scene(width,camera,t)
 g.translate(-camera,ground)
 // Garden rail and pickets behind the workbench.
 for(let x=0;x<1280;x+=40){
  path('#fff7ec',1,'#dabfa7',[x,0],[x,-48],[x+17,-62],[x+34,-48],[x+34,0])
 }
 box(0,-32,1280,12,2,cream,1)
 for(const x of [155,647])box(x,-92,17,92,3,'#ba8e74',1.5)
 box(bench.x,-96,bench.w,14,5,cream,2)
 for(let x=160;x<675;x+=75)oval(x,-89,2,2,ink)
 for(const x of [1001,1028]){
  path('#c9896d',2,ink,[x,0],[x,-278],[x+12,-290],[x+25,-278],[x+25,0])
  pen([x+8,-72],[x+7,-130],[x+10,-175])
 }
 for(const y of [-260,-45]){
  box(996,y,62,22,4,cream,1.7)
  for(const x of [1006,1048])oval(x,y+11,2,2,ink)
 }
 for(let i=0;i<6;i++){
  const y=-16-i*31
  oval(1057,y,8,16,mint,1,.7)
  if(i%2)flower(1056,y-11,rose)
 }
 for(const x of [1100,1148,1168])flower(x,-10,x===1148?gold:rose)
 badge(1165,-115,'Freedom!',mint)
 yardCrate(base,mint);yardCrate(top,melon)
 g.save();g.translate(r.x,-r.height);g.scale(r.face,1)
 if(r.pushing){
  for(let j=0;j<3;j++){
   const u=(t*2+j/3)%1
   oval(-33-u*35,-4-9*u,5*(1-u),3*(1-u),gold)
  }
 }
 drawPlayer(selected,r)
 g.restore();g.restore()
 const stacked=top.x>=base.x&&top.y===base.h&&top.x+top.w>=fence.x-100
 const tip=top.y<96?'Crate fell! Reset to retry':
  r.x>fence.x?'Jump down to escape':
  r.height>=192?'Jump over the fence':
  stacked?'Climb the crates':
  base.x<675?'Push the big crate right':
  r.height<96&&r.x>top.x-42?'Go left past the small crate':
  r.height<96?'Jump onto the bench':'Push the small crate right'
 badge(92,36,'1  /  Backyard',mint)
 g.save();g.textAlign='center';g.font='bold 18px system-ui';g.fillStyle=deep
 g.fillText(tip,width/2,435,width-25)
 g.restore()
}
