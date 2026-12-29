// Two planes give the light room to travel behind and in front of a miniature.
(()=>{
 const folder=document.querySelector('#folder'),shelf=document.querySelector('#shelf')
 const surface=front=>{
  const c=document.createElement('canvas'); c.className='atmos '+(front?'near':'far')
  c.setAttribute('aria-hidden','true');shelf.before(c);return c.getContext('2d')
 }
 const bg=surface(false),fg=surface(true),tau=Math.PI*2, motion=matchMedia('(prefers-reduced-motion:reduce)')
 let active=null,theme='',seed=17,started=0,exiting=0,frame=0,pointer=0,dx=0
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const field=Array.from({length:82},(_,i)=>({u:rand(),v:rand(),w:rand(),a:rand()*tau,side:i%2?1:-1}))
 function resize(){
  const ratio=Math.min(1.5,devicePixelRatio)
  for(const g of [bg,fg]){
   g.canvas.width=innerWidth*ratio;g.canvas.height=innerHeight*ratio
   g.setTransform(ratio,0,0,ratio,0,0)
  }
 }
 const sat=x=>Math.max(0,Math.min(1,x))
 function update(){
  const el=folder.querySelector('.selected.lit-up')
  if(!el||folder.hidden||!folder.classList.contains('on')||motion.matches){
    if(active&&!exiting)exiting=performance.now()
    return
  }
  if(active===el&&!exiting)return
  if(!frame)resize()
  active=el;theme=el.dataset.id;started=performance.now();exiting=0
  if(!frame)frame=requestAnimationFrame(paint)
 }
 new MutationObserver(update).observe(folder,{subtree:true,attributes:true,attributeFilter:['class','hidden']})
 window.addEventListener('resize',()=>{if(frame)resize()})
 motion.addEventListener('change',update)
 shelf.addEventListener('pointermove',e=>pointer=Math.max(-1,Math.min(1,(e.clientX-innerWidth/2)/145)))
 function paint(now){
  for(const g of [bg,fg])g.clearRect(0,0,innerWidth,innerHeight)
  const fade=exiting?1-sat((now-exiting)/510):1
  if(!fade||folder.hidden||motion.matches){active=null;frame=0;return}
  frame=requestAnimationFrame(paint)
  const t=(now-started)/1000,open=1-Math.pow(1-sat(t/1.45),4),gain=fade*sat(t/.33)
  const color=getComputedStyle(document.querySelector('.aura.on')).getPropertyValue('--ac').trim()
  const W=innerWidth,H=innerHeight,Y=active.getBoundingClientRect().top, r=Math.min(1,H/825,W/880),span=W/2+110
  dx+=(pointer-dx)*.09
  for(const g of [bg,fg]){g.save();g.translate(W*.5,Y);g.globalCompositeOperation='lighter'}
  function glow(g,x,y,size,c,opacity,ratio=1){
   g.save();g.translate(x,y);g.scale(1,ratio);let f=g.createRadialGradient(0,0,0,0,0,size)
   f.addColorStop(0,c);f.addColorStop(.34,c+'80');f.addColorStop(1,c+'00')
   g.fillStyle=f;g.globalAlpha=opacity*gain;g.fillRect(-size,-size,2*size,2*size);g.restore()
  }
  const sea=theme==='palm',astral=theme==='tarot'
  const hue=theme==='pause'?'#ffcd99':color
  glow(bg,dx*55,-30,Math.min(span,610)*open+1,hue,theme==="gilt" ? .065 : .27,.71)
  glow(bg,0,0,260*r,'#fff3cf',.32*Math.exp(-((t-.45)**2)/.14))
  // Each scene has its own silhouette and timing. The two full-screen canvases
  // share a clock and stop drawing as soon as the pointer leaves.
  function line(points,ink,opacity,width=1){
   bg.beginPath(); for(const [x,y] of points)bg.lineTo(x,y)
   bg.strokeStyle=ink;bg.globalAlpha=gain*opacity;bg.lineWidth=width;bg.stroke()
  }
  function scene(){
   const reach=span*open
   if(theme==='shishi'){
    bg.save();bg.scale(1,r)
    for(let k=0;k<3;k++){
     const ridge=[]
     for(let j=-160;j<=160;j++){
      const u=j/160,x=reach*u
      const a=x/(84+k*28)+k*4+t*.035+dx*.09
      const y=124-open*(155-45*k+85*Math.sin(a)+22*Math.sin(3.7*a)+11*Math.cos(9*a)+4*Math.sin(25*a))
      ridge.push([x,y])
     }
     const wash=bg.createLinearGradient(0,-120,0,157)
     wash.addColorStop(0,'#b0d3c6');wash.addColorStop(.64,'#7fadae');wash.addColorStop(1,'#669aab00')
     bg.beginPath();for(const [x,y] of ridge)bg.lineTo(x,y)
     bg.lineTo(reach,175);bg.lineTo(-reach,175);bg.closePath()
     bg.globalAlpha=gain*(.13+k*.045);bg.fillStyle=wash;bg.fill()
     line(ridge,'#e7f5d2',.11)
    }
    for(let i=0;i<6;i++){
     const p=field[i],x=((t*19+p.u*310)%320+100)*open,y=-165+p.v*79+Math.sin(t+i)*7
     const flap=Math.sin(t*3+i)*4-3
     line([[x-9,y+flap],[x-4,y-2],[x,y+2],[x+4,y-2],[x+9,y+flap]],'#ffe6bc',.65,1.25)
    }
    for(let i=0;i<19;i++){
     const p=field[i],x=p.side*p.u*reach,y=94+p.w*63
     line([[x,y],[x+25+p.v*63,y]],'#fee7c2',.11+.09*Math.sin(t+i))
    }
    bg.restore()
   }else if(theme==='gilt'){

    const rect=active.querySelector('.gb').getBoundingClientRect()
    if(rect.width<=2)return true
    const R=rect.width/2,cy=rect.top+rect.height/2-Y
    const phase=.55+.45*Math.cos(t*.67)
    const angle=-1.52+.93*open+.25*Math.sin(t*.6)+dx*.22
    const x=Math.cos(angle)*R,y=cy+Math.sin(angle)*R
    const warm='#ffc279'
    bg.save();bg.translate(x,y);bg.rotate(angle)
    const far=Math.min(span*.88,590)*open+2
    const wash=bg.createLinearGradient(0,0,far,0)
    wash.addColorStop(0,'#ffd58e');wash.addColorStop(.37,'#e8a95d77');wash.addColorStop(1,'#d8925200')
    bg.fillStyle=wash
    bg.filter="blur(16px)"
     bg.globalAlpha=gain*.28
     bg.beginPath();bg.moveTo(-R*.64,-R*.53);bg.lineTo(far,far*(-.07));bg.lineTo(far,far*.37);bg.lineTo(-R*.64,R*.28);bg.fill()
    bg.restore()
    glow(bg,x,y,R*1.7,warm,.58)
    glow(bg,x,y,R*.7,'#ffe2a4',.82)
    glow(fg,x,y,R*.26,'#ffdd9a',.54)
    glow(fg,x,y,R*.067,'#fff4ce',.86)
    fg.save();fg.translate(0,cy);fg.rotate(angle)
    const k=R*(.21+.77*(1-open)+.47*phase)
    fg.beginPath();fg.arc(0,0,R-1,-Math.PI/2,Math.PI/2)
    fg.ellipse(0,0,k,R-1,0,Math.PI/2,-Math.PI/2,true);fg.closePath()
    const lit=fg.createLinearGradient(k,0,R,0)
    lit.addColorStop(0,'#f5b36400');lit.addColorStop(.74,'#f9bc6890');lit.addColorStop(1,'#ffe3ad')
    fg.fillStyle=lit;fg.globalAlpha=gain*.63;fg.fill();fg.restore()
    glow(bg,-x*1.1,138*r,R*1.82,'#f6bb71',.23,.063)
   }else if(theme==='pause'){
    bg.save();bg.scale(1,r)
    for(const s of [-1,1]){
     const edge=s*reach
     for(let j=0;j<3;j++){
      const v=-225+j*154+16*Math.sin(t*.4+j)
      const ray=bg.createLinearGradient(0,0,edge||1,0)
      ray.addColorStop(0,'#ffe6ac');ray.addColorStop(1,'#ffd39300')
      bg.fillStyle=ray;bg.globalAlpha=gain*.21;bg.beginPath()
      bg.moveTo(s*40,v*.45);bg.lineTo(edge,v*1.5);bg.lineTo(edge,v*1.5+201);bg.lineTo(s*40,v*.45+58);bg.closePath();bg.fill()
     }
    }
    bg.restore()
    for(const p of field){
     const x=p.side*p.u*reach,y=(p.v-.53)*430*r+Math.sin(t+p.a)*10
     glow(bg,x,y,1+p.w*3,'#fff0be',.34+.29*Math.sin(t+p.a))
    }
   }else if(theme==='trends'){
    const radius=r*(146+open*148)
    bg.save();bg.rotate(.26*(1-open)+dx*.16)
    for(let i=0;i<120;i++){
     bg.rotate(tau/120)
     const len=i%10===0?39:i%5===0?22:7
     line([[radius,0],[radius+len,0]],'#ffdfac',i%5?.24:.7,1.15)
    }
    for(const side of [-1,1])line([[side*radius,0],[side*reach,0]],'#ffdfac',.32)
    bg.rotate(open*5.16+.13*Math.sin(t))
    glow(bg,radius,0,48,'#ffd598',.85)
    line([[124*r,0],[radius+40,0]],'#ffbd7e',.65,1.7)
    bg.restore()
   }else if(theme==='photo'){
    glow(fg,-85*r,-55*r,span*.88,'#fff6ed',Math.exp(-((t-.38)**2)/.012)*.8,.56)
    const w=(150+200*open)*r,h=182*r
    for(const s of [-1,1])for(const v of [-1,1])
     line([[s*w,v*(h-36)],[s*w,v*h],[s*(w-36),v*h]],'#fff2e8',.7,1.4)
    for(let i=0;i<12;i++){
     const p=field[i];glow(bg,(p.u-.5)*2*reach+dx*45,(p.v-.6)*420*r,19+55*p.w,'#ffc6c1',.12+.08*Math.sin(t+p.a))
    }
   }else if(theme==='avelyn'){
    for(const sign of [-1,1]){
     for(let k=0;k<26;k++){
      const pts=[]
      for(let j=0;j<104;j++){
       const u=j/103,a=u*8-t*.55+sign*.7
       pts.push([sign*(90*r+u*reach),r*(92*Math.sin(a)+60*u+((k-13)*2.7)*Math.cos(a*1.7))])
      }
      line(pts,k===0||k===25?'#fff2ff':'#dbb2ff',k===0||k===25?.42:.14,1.5)
     }
    }
   }else if(theme==='bakes'||theme==='xiaoman'){
    for(const [i,p] of field.entries()){
     const k=sat((t-.3*p.w)/1.6),a=1-(1-k)**3
     const cake=theme==='bakes'
     const x=p.side*(80*r+p.u*span*a)+Math.cos(t+p.a)*14
     const y=r*(cake?(-4*k*(1-k)*210+(p.v-.51)*410*a):((p.v-.6)*450*a+26*Math.sin(p.a+t*.74)))
     const g=i%5?bg:fg
     if(!cake&&i%4===0)glow(g,x,y,18*p.v+2,'#ffdeb0',.43+.24*Math.sin(t+p.a))
     else{
      g.save();g.translate(x,y);g.rotate(p.a+t*(cake?1.35:.64))
      g.globalAlpha=gain*(.24+.52*p.w)*a
      g.fillStyle=['#fff6e1',hue,'#f6a9a9','#ffdc90'][i%4]
      if(cake)g.fillRect(-1.7,-5,3.4,11*p.w+2)
      else{g.scale(1+p.w,1+p.w);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-8,-5,-2,-10,0,-8);g.bezierCurveTo(3,-10,6,-5,0,0);g.fill()}
      g.restore()
     }
    }
   }else return false
   return true
  }
  if(scene()){bg.restore();fg.restore();return}
  if(astral){
   bg.save();bg.rotate(-.21+dx*.08)
   for(let k=0;k<4;k++){
    const radius=(140+open*(110+k*122))*r
    bg.beginPath();bg.ellipse(0,0,radius,radius*(.44+k*.022),0,0,tau)
    bg.strokeStyle=hue;bg.globalAlpha=gain*(.26-.044*k);bg.lineWidth=.85
    bg.setLineDash(k%2?[1,6]:[]);bg.lineDashOffset=-t*12;bg.stroke()
    const a=t*.23+1.5*k+open*1.7
    glow(bg,radius*Math.cos(a),radius*(.44+k*.022)*Math.sin(a),15,'#fff2cb',.81)
   }
   bg.restore()
  }else{
   const length=span*open
   for(let i=0;i<17;i++){
    const q=i/16
    bg.beginPath()
    for(let j=-70;j<=70;j++){
     const x=j*length/70,u=x/span
     const y=r*((sea?76:0)+Math.sin(u*4+t*.74+q*.9+dx*.4)*(66+q*57)+Math.sin(u*8-t*.68+q)*18+(q-.5)*92*Math.sin(u*5+t*.47))
     bg.lineTo(x,y)
    }
    bg.strokeStyle=i%5?hue:'#fff8eb';bg.lineWidth=i%5?.75:1.1;bg.globalAlpha=gain*(i%5?.07:.25);bg.stroke()
   }
  }
  for(const [i,p] of field.entries()){
   const f=1-Math.pow(1-sat((t-p.w*.29)/(1.02+p.v*.96)),3)
   const g=i%6===0?fg:bg
   const a=p.a+t*.44,osc=Math.sin(a),x=p.side*(42*r+f*span*(.09+p.u*.97))+dx*36*p.w+osc*12*r
   const y=r*((p.v-.58)*f*550+27*Math.cos(a*1.5)-34*f)
   const size=(1+p.w**3*5)*r
   const alpha=gain*(.47+.27*osc)*f
   if(sea&&i%3===0){
    const radius=size*3.4,b=y-24*Math.sin(t*.83+p.a)
    g.strokeStyle='#ceffff';g.lineWidth=.85;g.globalAlpha=alpha*.78;g.beginPath();g.arc(x,b,radius,0,tau);g.stroke()
    g.lineWidth=1.9;g.strokeStyle='#ffffff';g.beginPath();g.arc(x,b,radius*.76,3.76,4.51);g.stroke()
    glow(g,x,b+radius*.6,radius*.65,hue,alpha*.6,.55)
   }else if(i%5===0){
    glow(g,x,y,5*size,hue,alpha*.52)
    g.save();g.translate(x,y);g.rotate(osc*.24);g.scale(size,size*1.35);g.fillStyle='#fff8e5';g.globalAlpha=alpha*1.25
    g.beginPath();g.moveTo(0,-2);for(let j=0;j<4;j++){g.quadraticCurveTo(0,0,2,0);g.rotate(Math.PI/2)}g.fill();g.restore()
   }else{
    g.fillStyle=i%2?hue:'#fff6df';g.globalAlpha=alpha;g.beginPath()
    if(['xiaoman','avelyn','bakes','shishi'].includes(theme)&&i%4===0)g.ellipse(x,y,size*2,size*.72,a,0,tau)
    else g.arc(x,y,size*.45,0,tau)
    g.fill()
   }
  }
  if(theme==='photo')glow(fg,-85*r,-55*r,span*.88,'#fff6ed',Math.exp(-((t-.38)**2)/.012)*.8,.56)
  for(const g of [bg,fg])g.restore()
 }
})()
