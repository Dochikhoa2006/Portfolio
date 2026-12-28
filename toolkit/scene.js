// Chapter-local coordinates. The host owns the film, grading and translated heading.
export function makeScene(M,canvas,create,logos){
 const {PI,sin,cos,hypot,exp,sqrt,floor,pow,abs,min,max,atan2}=Math
 const {tau,R,tech,tint,clamp,smooth,rows,phase,comet,expression}=M
 const gold='#ffce76',ice='#e4edff',blue='#347cff',cyan='#69cfff'
 const pal=['#fff8ec','#ffe494','#9fcaff','#82efff','#599cff'],white='#eff6ff'
 let g=canvas.getContext('2d'),root=g
 const cache=new Map()
 let seed=619
 function rand(){seed=Math.imul(1664525,seed)+1013904223>>>0;return seed/4294967296}
 function baked(key,w,h,res,paint){
   if(cache.has(key))return cache.get(key)
   let c=create(Math.ceil(w*res),Math.ceil(h*res)),save=g
   g=c.getContext('2d'); g.scale(c.width/w,c.height/h); g.translate(w/2,h/2)
   g.lineCap=g.lineJoin='round';paint();g=save;cache.set(key,c);return c
 }
 function sprite(img,x,y,w,h=w,a=1){
   if(a<.002)return
   let old=g.globalAlpha;g.globalAlpha=old*clamp(a);g.drawImage(img,x-w/2,y-h/2,w,h);g.globalAlpha=old
 }
 function circle(x,y,r,c,width=0,from=0,to=tau){
   g.beginPath();g.arc(x,y,r,from,to)
   if(width){g.strokeStyle=c;g.lineWidth=width;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function box(x,y,w,h,r,c,l=0){
   g.beginPath();g.roundRect(x,y,w,h,r)
   if(l){g.strokeStyle=c;g.lineWidth=l;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function line(x,y,X,Y,c,w=1){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
 }
 function grad(b,stops){for(let [p,c] of stops)b.addColorStop(p,c);return b}
 function aura(x,y,r,c,alpha=1){
   const img=baked('glow'+c,128,128,1,()=>{
    circle(0,0,64,grad(g.createRadialGradient(0,0,0,0,0,64),[[0,c],[.13,c+'bc'],[.32,c+'55'],[.58,c+'1f'],[1,c+'00']]))
   })
   sprite(img,x,y,r*2,r*2,alpha)
 }
 function spark(x,y,r,c,a=1,cross=false){
   let img=baked('pin'+c+cross,64,64,1,()=>{
     aura(0,0,32,c,.53);aura(0,0,14,c,.94)
     circle(0,0,3,'#fffcec')
     if(cross){line(-27,0,27,0,'#efffff9a',.8);line(0,-16,0,16,'#fffaff8a',.82)}
   })
   sprite(img,x,y,r*20,r*20,a)
 }
 function text(str,x,y,size,col,font='ToolkitMono',weight=400,blur=0){
   g.font=weight+' '+size+'px '+font;g.textAlign='center';g.textBaseline='alphabetic'
   g.fillStyle=col; if(blur){g.shadowColor=col;g.shadowBlur=blur}
   g.fillText(str,x,y+size*.34);if(blur)g.shadowBlur=0
 }
 function tracked(str,x,y,size,gap,col){
   g.font='700 '+size+'px DM'
   let chars=Array.from(str),widths=chars.map(c=>g.measureText(c).width),a=x-(widths.reduce((p,v)=>p+v)+gap*(chars.length-1))/2
   chars.forEach((c,i)=>{text(c,a+widths[i]/2,y,size,col,'DM',700);a+=gap+widths[i]})
 }
 const stars=Array.from({length:1740},()=>[rand(),rand(),rand()**6,rand()*tau,rand()])
 const water=Array.from({length:335},()=>[(rand()+rand()+rand()-1.5),rand(),rand(),rand()*tau])
 const ash=Array.from({length:215},()=>[rand(),rand(),rand(),rand(),rand()])
 function ambient(t,w,h,tier,layer=0){
   let old=g.globalAlpha
   for(let i=0;i<stars.length;i++){
     const [x,y,r,p,c]=stars[i]
     if(layer===1&&r>.35||layer===2&&r<=.35)continue
     if(i>tier*stars.length&&r<.7)continue
     let k=(.21+.7*r)*(.75+.25*sin(p+t*(.41+c*1.28)))*(y>.71?.4:1)
     if(r>.58)spark(x*w,y*h,.32+r*(c>.94?1.24:.64),c<.12?gold:'#92c6ff',k,c>.9)
     else{g.fillStyle=c<.13?gold:'#c3dcff';g.globalAlpha=k+.11;g.fillRect(x*w,y*h,.66+r*1.2,.66+r*1.2);g.globalAlpha=old}
   }
 }
 function reflect(t,x,y,w,h,c){
   g.save();g.translate(x,y);g.scale(w,h)
   g.globalCompositeOperation='lighter'
   g.save();g.scale(1,.149);aura(0,0,216,c,c===gold?.41:.29);g.restore()
   for(let [u,v,z,p] of water){
     let k=exp(-abs(u)*2.7-v*2.1)*(.57+.43*sin(p+t*(2+z*1.5)))**2
     g.globalAlpha=min(1,k*.93);g.fillStyle=z>.8?white:c
     g.fillRect(u*(113-60*v)+sin(t*1.5+v*15)*4,110*v+sin(p+t+u)*1.2,3+z*16,.6+z*1.2)
   }
   g.restore()
 }
 // ----- Signal tree: positions are local, not screen pixels -----
 function network(pts,edges,time,col,r=3.3){
   for(let [i,j] of edges)line(...pts[i],...pts[j],col+'bc',.94)
   pts.forEach(([x,y],i)=>{circle(x,y,r,'#06132c');circle(x,y,r,col,1)})
   let u=time%edges.length,[a,b]=edges[floor(u)],k=u%1
   let x=pts[a][0]*(1-k)+pts[b][0]*k,y=pts[a][1]*(1-k)+pts[b][1]*k
   spark(x,y,2.65,col);circle(x,y,3.25,white)
 }
 function diagram(id,x,y,t,c,hi){
   g.save();g.translate(x,y);let u=t*(1+id*.024)+id*1.73
   aura(0,0,46,c,hi?.31:.12)
   if(id===0)network([[-23,8],[-9,-8],[5,-8],[24,8],[-8,8]],[[0,1],[1,2],[2,3],[3,4],[4,0],[0,4],[4,1],[1,0]],u*2.8,c,3.9)
   if(id===1)for(let k=0;k<4;k++){
     let a=-45+25*k
     box(a,-7,16,14,2,k===floor(u*2.5)%4?cyan:'#051631');box(a,-7,16,14,2,c,1.2)
     if(k<3){line(a+16,0,a+24,0,c);line(a+21,-2,a+24,0,c);line(a+21,2,a+24,0,c)}
   }
   if(id===2)for(let k=0;k<9;k++){
     let a=4+(k%3)*2+(18+4*sin(k*2.3))*(.5+.5*sin(u*(2.2+.21*k)+k*2.42))
     g.fillStyle=c;g.fillRect(k*6-26,15-a,4.5,a)
   }
   if(id===3)network([[0,-16],[-14,-1],[-24,14],[-6,14],[14,-1],[6,14],[24,14]],[[0,1],[1,2],[2,1],[1,3],[3,1],[1,0],[0,4],[4,5],[5,4],[4,6],[6,4],[4,0]],u*2.1,c,3.8)
   if(id===4){
     line(-15,-16,-15,16,c,1.5);line(-15,16,15,16,c,1.5);line(15,16,15,-16,c,1.5)
     for(let i=0;i<3+floor(2+1.96*sin(u*1.65))&&i<5;i++){g.fillStyle=c;g.fillRect(-11.5,9-5*i,23,3.4)}
   }
   if(id===5){
     for(let j=-1;j<=1;j+=2)line(13*j,-11,13*j,12,c,1.1)
     for(let i=0;i<4;i++){
       g.beginPath();g.ellipse(0,-11+8*i,13,4.4,0,0,i?PI:tau)
       g.strokeStyle=c;g.lineWidth=i===floor(u*1.9)%4?1.9:1;g.stroke()
     }
   }
   if(id===6)network([[-27,0],[-11,-14],[-11,15],[8,-1],[27,-14],[27,13]],[[0,1],[1,3],[3,4],[4,5],[5,3],[3,2],[2,1],[1,4],[4,3],[3,2],[2,0]],u*2.6,c)
   if(id===7){
     box(-23,-15,46,30,3,c,1.35);line(-23,-7,23,-7,c)
     for(let k=0;k<3;k++)circle(5*k-18,-11,1,c)
     line(-16,-1,-12,3,c,1.35);line(-12,3,-16,7,c,1.35)
     if(u%1<.65)line(-9,8,1,8,c,1.4)
   }
   if(id===8){
     box(-11,-11,22,22,3,c,1.4);box(-7,-7,14,14,2,c,sin(u*4)>0?1:0)
     for(let k=-8;k<10;k+=4)for(let s of [-1,1]){line(k,s*11,k,s*16,c);line(s*11,k,s*16,k,c)}
   }
   if(id===9){
     for(let y1 of [-11,0,11])for(let y2 of [-16,-5,5,16])for(let s of [-1,1]){
       line(s*24,y1,0,y2,c+'aa',.75)
       let b=(u*.83+(y1+11)*.031+(y2+16)*.03)%1,k=s===1?1-b:b
       circle(s*24*(1-k),y1*(1-k)+y2*k,1.3,cyan)
     }
     for(let k of [-24,0,24])for(let j of k?[-11,0,11]:[-16,-5,5,16]){
       circle(k,j,3.25,k?'#04112b':cyan);circle(k,j,3.25,c,1.1)
       if(!k)spark(0,j,1.9,cyan,.6+.4*sin(u*4+j))
     }
   }
   if(id===10){
     let j=floor(u*2.8)%8
     for(let k=0;k<8;k++)box(k*12-47,-9,11,14,1,k===j?c:c+'b0',k===j?0:.82)
     let a=j*12-41;line(a-2,13,a,10,c,2.5);line(a,10,a+2,13,c,2.5)
   }
   if(id===11)for(let k=-1;k<=1;k++){
     box(-18,12*k-4,36,8,1,c,1.1);line(-14,k*12,3,k*12,c,.85)
     circle(10,k*12,1.1,floor(u*2)%3===k+1?white:c);circle(14,k*12,.7,c)
   }
   if(id===12){
     circle(0,15,2,c)
     for(let i=1;i<=3;i++){
       g.globalAlpha*=.6+.39*cos(u*3-i*1.2)
       circle(0,15,i*6+5,c,1.85,PI*1.19,PI*1.81);g.globalAlpha/=.6+.39*cos(u*3-i*1.2)
     }
   }
   g.restore()
 }
 // Bake a tight shadow into the glyph sprites so moving reflections can pass
 // between the letters without a full-width overlay on the film.
 function treeText(str,x,size,col){
   g.save()
   g.font='400 '+size+'px ToolkitMono';g.textAlign='center';g.textBaseline='alphabetic'
   g.lineWidth=3.4;g.strokeStyle='#020918e6';g.shadowColor='#010718';g.shadowBlur=9
   g.strokeText(str,x,size*.34)
   g.fillStyle=col;g.shadowColor=col;g.shadowBlur=5
   g.fillText(str,x,size*.34)
   g.shadowBlur=0;g.globalAlpha=.68;g.fillText(str,x,size*.34)
   g.restore()
 }
 function rowImage(i,color){
   return baked('r'+i+color,640,46,2.5,()=>{
    for(let [x,j,s] of rows[i].slice(1))if(typeof s==='string'){
      let c=color?pal[j]:white,sz=i===0?20.5:17.6
      treeText(s,x-340,sz,c)
    }else{
      g.save();g.translate(x-340,0);g.scale(s===1||s===10?2.25:1.36,1)
      aura(0,0,46,'#030914',.82);g.restore()
    }
   })
 }
 function crown(t){
   const show=smooth(4.96,5.135,t),peak=exp(-(((t-5.225)/.126)**2))
   if(!show)return
   g.save();g.translate(340,86);g.globalAlpha=show
   g.globalCompositeOperation='lighter'
   aura(0,0,156,blue,.7+.18*peak+.06*sin(2.15*t))
   g.globalCompositeOperation='source-over'
   circle(0,0,71,grad(g.createRadialGradient(0,0,0,0,0,71),[[0,'#2354aefa'],[.32,'#174594da'],[.66,'#153d7d99'],[1,'#082c6500']]))
   g.globalCompositeOperation='lighter'
   aura(0,0,74,'#2874fa',.32)
   for(let k of [-1,1])line(-54,k*54,54,-54*k,'#73acff18',.65)
   for(let j=0;j<2;j++){
     let a=.585-t*.2513+j*PI
     circle(0,0,46,'#58a4ffde',.88,a-2.26,a)
     spark(46*cos(a),46*sin(a),1.85,gold)
   }
   if(t>=5.12&&t<6.42)for(let [p,b,c,v,z] of ash.slice(0,78)){
      const dt=t-5.12,r=9+(46+111*b)*(1-exp(-3.1*dt))
      g.globalAlpha=show*smooth(0,.06,dt)*(1-smooth(.13,.52+.74*v,dt))*.82*smooth(20,32,r)
      circle(r*cos(tau*p),r*sin(tau*p)+dt*dt*8,.39+.88*z,c<.39?'#fff2c8':'#b7dcff')
      g.globalAlpha=show
   }
   aura(0,0,120,'#2896ff',.64*peak)
   // Original 38 × 36 brand viewBox from the portfolio header.
   g.globalCompositeOperation='source-over';g.scale(1.88,1.88);g.translate(-19,-18)
   g.fillStyle='#ffffff'
   g.fillRect(1,3,8,30);g.beginPath();g.moveTo(11,17);g.lineTo(22,3);g.lineTo(32,3)
   g.lineTo(20,17);g.lineTo(33,33);g.lineTo(22,33);g.lineTo(11,19);g.closePath();g.fill()
   circle(33,17,4,'#fff5ae')
   g.restore()
 }
 function trail(t,front){
   if(t<.05||t>5.65)return
   const u=clamp((t-.05)/5.07),head=comet(u),fade=1-smooth(5.08,5.335,t)
   g.save();g.globalCompositeOperation='lighter'
   let prev=comet(max(0,u-.282))
   for(let k=1;k<=356;k++){
     let f=k/356,q=u-.282*(1-f)
     if(q<0)continue
     const p=comet(q)
     if((p.d>=.5)===front){
       let a=fade*f**1.09*(.47+.53*p.d)
       g.globalAlpha=a*.076;line(prev.x,prev.y,p.x,p.y,'#89beff',8*f+.25)
       g.globalAlpha=a*.24;line(prev.x,prev.y,p.x,p.y,'#9ac7ff',2.85*f+.3)
       g.globalAlpha=a*.89;line(prev.x,prev.y,p.x,p.y,'#ffffff',1.03*f+.27)
     }
     prev=p
   }
   g.globalAlpha=1
   for(let j=0;j<75;j++){
     let id=floor((t-.05)*117)-j,dt=t-.05-id/117
     if(id<0||id/117>5.07)continue
     let [a,b,c,v,z]=ash[id%215],p=comet(id/(117*5.07))
     if((p.d>=.5)!==front)continue
     let drift=(1-exp(-4*dt))*(5+20*c)
     spark(p.x+drift*cos(tau*a),p.y+drift*sin(tau*a)+dt*dt*36,.39+.83*v,z<.43?gold:'#cce6ff',.72*fade*(1-smooth(.008,.11+.49*b,dt)))
   }
   if(front){
    for(let k=1;k<=8;k++){let p=comet(max(0,u-k/480/5.07));aura(p.x,p.y,7,gold,.092*fade)}
    aura(head.x,head.y,39,gold,.57*fade);spark(head.x,head.y,4.45,'#ffe7ab',fade*(1-smooth(5.02,5.14,t)),false)
    g.globalAlpha=fade*(1-smooth(5.02,5.14,t));circle(head.x,head.y,4.1,'#fffef6')
   }
   g.restore()
 }
 function tree(t,highlight=-1){
   trail(t,false)
   for(let i=0;i<13;i++){
     let [y,...tokens]=rows[i],{vis,mix,h,w}=phase(t,y)
     if(vis<=0)continue
     let f=i===highlight?1:0
     let brightness=(.926+.034*sin(t*1.61+i*.52)+.16*exp(-(((t-h-.12)/.22)**2))+.19*exp(-(((t-w)/.175)**2)))
     if(f){g.save();g.translate(340,y);g.scale(1,.119);aura(0,0,310,cyan,.38);g.restore()}
     if(mix<1)sprite(rowImage(i,false),340,y,640,46,vis*min(1,1.4*(1-mix)))
     if(mix>0)sprite(rowImage(i,true),340,y,640,46,vis*mix*clamp(brightness+f))
     g.save();g.globalAlpha=vis
     for(let [x,j,s] of tokens)if(typeof s==='number'){
       diagram(s,x,y,t,mix<.5?white:pal[j],f)
     }
     g.restore()
   }
   trail(t,true);crown(t)
   let plate=baked('name',326,124,3,()=>{
    box(-134,-37.5,268,75,11,'#030d1ba0')
    g.shadowColor=gold;g.shadowBlur=19
    box(-134,-37.5,268,75,11,gold,1.4);g.shadowBlur=0
    box(-131,-34.5,262,69,9,'#ffc66a6b',.75)
    g.shadowColor='#ffe099';g.shadowBlur=11
    tracked('KELVIN DO',0,-12,20,5.85,'#fff5c1')
    text('SEARCH SYSTEMS / AI ASSISTANTS',0,15,11.85,'#a4d7ff','ToolkitMono',400,9)
   })
   sprite(plate,340,789.5,326,124)
   if(t>6.35){
    let n=M.count(t),sz=20.5
    for(let i=0;i<n;i++){
      let glyph=baked('glyph'+i,36,46,2,()=>treeText(expression[i],0,sz,i<5?pal[3]:i===5||i===20?white:pal[1]))
      sprite(glyph,340+(i-10)*12.34,867,36,46)
    }
    g.save();g.globalAlpha=smooth(6.35,6.49,t)*(n<21?1:.14+.86*smooth(-.25,.24,cos(6*(t-8.95))))
    g.fillStyle=gold;g.fillRect(340+(n-10.2)*12.34,857,2.4,21);g.restore()
   }
 }
 // Glass is stationary in camera space. Geometry and polar caps rotate behind it.
 const grid=[]
 for(let k=1;k<12;k++){
   let v=PI*k/12
   grid.push(Array.from({length:113},(_,i)=>[sin(v)*sin(tau*i/112),cos(v),sin(v)*cos(tau*i/112)]))
 }
 for(let k=0;k<20;k++){
   let u=tau*k/20
   grid.push(Array.from({length:57},(_,i)=>[sin(PI*i/56)*sin(u),cos(PI*i/56),sin(PI*i/56)*cos(u)]))
 }
 function mesh(points,front){
   g.beginPath()
   for(let path of points){
     let prev=path[0],on=false
     for(let i=1;i<path.length;i++){
       let p=path[i],draw=(p.d+prev.d>=0)===front
       if(draw){if(!on)g.moveTo(prev.x,prev.y);g.lineTo(p.x,p.y)}
       on=draw;prev=p
     }
   }
   g.lineWidth=front?.69:.58;g.strokeStyle=front?'#a6cfff49':'#739ee62e';g.stroke()
 }
 const lamps=[[-2.27,'#38afff',1.2],[.89,'#2087ff',1],[-.44,'#ffbb87',.74],[2.66,'#ffc596',.41]]
 function shell(){
   return baked('glass',1012,1012,2,()=>{
     g.globalCompositeOperation='lighter'
     let field=grad(g.createRadialGradient(0,0,0,0,0,R+112),[[0,'#00164900'],[.53,'#00228924'],[.695,'#0039d34a'],[.742,'#1054e997'],[.757,'#2e80ffcf'],[.765,'#196bff7d'],[.793,'#0e3eff44'],[.86,'#0624ee1a'],[1,'#001cdb00']])
     circle(0,0,R+112,field)
     circle(0,0,R,'#90bfffbb',1.22)
     circle(0,0,R-5,'#73afff46',.54)
     for(let [a,c,b] of lamps){
       let x=R*cos(a),y=R*sin(a),cold=c[1]!=='f'
       g.save();g.globalAlpha=min(b,1)
       for(let [s,w,r,k] of [[.53,54,-13,.11],[.4,30,-5,.13],[.33,13,-2,.28],[.28,6,0,.51],[.21,2.8,0,.95],[.13,.95,0,1]]){
        let d=s*(cold?1:.87)
        let u=grad(g.createLinearGradient(R*cos(a-d),R*sin(a-d),R*cos(a+d),R*sin(a+d)),[[0,c+'00'],[.25,c+'88'],[.5,c],[.75,c+'88'],[1,c+'00']])
        g.shadowColor=c;g.shadowBlur=w*1.8;g.globalAlpha=k*min(1,b)*(cold?.86:.49)
        circle(0,0,R+r,u,w,a-d,a+d)
       }
       g.shadowBlur=0;g.globalAlpha=min(b,1)
       aura(x,y,108,c,.37);aura(x,y,32,c,.52)
       if(cold){
         let n=a<0?-1:1
         g.save();g.translate(x,y);g.rotate(a+PI/2);g.scale(1,.31);aura(0,57*n,189,'#146aff',.54);g.restore()
       }
       g.restore()
     }
   })
 }
 function enamel(i){
   return baked('disc'+i,128,128,3,()=>{
    const c=tint[i]
    aura(0,0,64,c,.44)
    circle(0,0,46,grad(g.createRadialGradient(0,0,0,0,0,46),[[0,'#061127f3'],[.6,'#09152bf1'],[.79,'#0b1c34ed'],[.94,'#2f4359f5'],[1,'#698199f7']]))
    let bevel=grad(g.createLinearGradient(-24,-39,24,39),[[0,'#ffffff9c'],[.19,c+'30'],[.35,c+'0c'],[.64,c+'00'],[.95,c+'25'],[1,c+'74']])
    circle(0,0,46,bevel)
    circle(0,0,45.5,grad(g.createLinearGradient(-32,-32,32,32),[[0,'#ffffffd0'],[.28,c+'88'],[.53,'#c4dcff50'],[.9,c+'be'],[1,'#ffffffb9']]),1.15)
    circle(0,0,43.8,'#ffffff94',1,3.89,4.44)
    let w=[7,10,12,14,21,23,25].includes(i)?66:[15,19].includes(i)?48:59
    g.shadowColor='#000615';g.shadowBlur=9
    g.drawImage(logos,i%6*144,floor(i/6)*144,144,144,-w/2,-w/2,w,w)
   })
 }
 function disc(p,hi){
   let {i,x,y,compress,r,alpha}=p
   g.save();g.translate(x,y)
   let a=atan2(y,x);g.rotate(a);g.scale(compress,1);g.rotate(-a)
   if(hi){aura(0,0,2.25*r,tint[i],.7);circle(0,0,r*1.12,white,1.35)}
   sprite(enamel(i),0,0,r*128/46,r*128/46,hi?1:alpha)
   g.restore()
 }
 // Shield marks behind foreground captions, smoothly and only at grazing angles.
 function captionClearance(list,mobile){
   const size=mobile?19:16
   g.font='700 '+size+'px DM'
   for(let a of list){
     if(a.label<=0)continue
     let y=a.y+a.r+size*.875,w=g.measureText(tech[a.i]).width*.5
     for(let b of list){
       if(b.d>=a.d)break
       let d=hypot(max(0,abs(a.x-b.x)-w),max(0,abs(y-b.y)-size*.5))
       b.alpha*=1-.65*a.label*(1-smooth(.62,1.15,d/b.r))*smooth(0,.29,a.d-b.d)
     }
   }
 }
 function label(p,hi,small){
   let {i,x,y,r,label}=p
   if(!hi&&label<.002)return
   let s=small?19:16,h=s*2.5,w=170
   let tag=baked('tag'+i+s,w,h,2.5,()=>{
     g.font='700 '+s+'px DM';g.textAlign='center';g.textBaseline='alphabetic'
     g.lineWidth=3.7;g.strokeStyle='#020819c4';g.shadowColor='#010612';g.shadowBlur=9
     g.strokeText(tech[i],0,s*.34);g.fillStyle=white;g.fillText(tech[i],0,s*.34)
   })
   sprite(tag,x,y+r+s*.875,w,h,hi?1:label)
 }
 function orbits(t,front){
   const q=t*tau/24
   for(let j of [0,1]){
     const a=(j?1.264:1.428)*R,b=a*((j?.345:.324)+.044*cos(2*q+j)),ang=(j?.534:-.358)+.043*sin(q+4.52*j)
     const phase=j?2.89-2*q:.28+2*q,c=j?'#629aff':'#ffda98',base=front?0:PI
     g.save();g.rotate(ang);g.globalCompositeOperation='lighter'
     for(let k=0;k<2;k++){
       let r=b+k*6
       g.beginPath();g.ellipse(0,0,a-k*3,r,0,base,base+PI)
       g.strokeStyle=c;g.globalAlpha=(k?.095:.31)*(front?1:.72);g.lineWidth=k?.59:1;g.stroke()
     }
     for(let k=0;k<2;k++){
       let p=phase+k*PI
       for(let n=0;n<56;n++){
         let v=p+(j?1:-1)*n*.009
         if((sin(v)>=0)!==front)continue
         let u=v+(j?1:-1)*.0091
         g.globalAlpha=.68*(1-n/56)**2;line(a*cos(v),b*sin(v),a*cos(u),b*sin(u),c,1.17)
       }
       if((sin(p)>=0)===front){
         g.globalAlpha=1;spark(a*cos(p),b*sin(p),2.22,c,1,true)
       }
     }
     g.restore()
   }
 }
 function globe(t,o){
   const proj=M.camera(t,o.dx,o.dy),list=M.badges(proj),rotated=grid.map(l=>l.map(v=>proj(...v)))
   captionClearance(list,o.mobile)
   orbits(t,false)
   circle(0,0,R,'#06174977')
   mesh(rotated,false)
   for(let p of list)if(p.d<0)disc(p,p.i===o.badge)
   for(let i=0;i<ash.length*(o.tier||1);i++){
     let [a,b,z,k,p]=ash[i],r=sqrt(a)*R,angle=b*tau+t*.025
     g.globalAlpha=(.28+.22*sin(k*tau+t*1.3))*z+.12;g.fillStyle=p>.83?gold:'#b0ceff'
     g.fillRect(r*cos(angle),r*sin(angle),1.5*z+.45,1.5*z+.45)
   }
   g.globalAlpha=1;mesh(rotated,true)
   g.save();g.globalCompositeOperation='lighter';sprite(shell(),0,0,1012,1012,.94)
   g.globalCompositeOperation='source-over'
   for(let [a,c,k] of lamps.slice(2)){
     g.save();g.translate(R*cos(a),R*sin(a));g.rotate(a);g.scale(.22,1)
     aura(0,0,136,'#ffb070',k*.63)
     g.restore()
   }
   g.globalCompositeOperation='lighter'
   for(let [a,c,k] of lamps){
     let r=a+.06*sin(t*.55+k*7),x=R*cos(r),y=R*sin(r)
     spark(x,y,3.6,c,k,true)
     g.save();g.translate(x,y);g.scale(1,.018);aura(0,0,91,c,k*.85);g.restore()
   }
   g.restore()
   orbits(t,true)
   for(let p of list)if(p.d>=0)disc(p,p.i===o.badge)
   for(let p of list)if(p.i!==o.badge)label(p,false,o.mobile)
   if(o.badge>=0)label(list.find(p=>p.i===o.badge),true,o.mobile)
   return list
 }
 const bits=Array.from({length:70},()=>[rand(),rand(),rand(),rand()])
 // Cache faint stars separately. Only the brighter stars twinkle each frame.
 let backLayer
 function backdrop(w,h,t,tier){
   if(!backLayer||backLayer.width!==canvas.width||backLayer.height!==canvas.height){
     if(backLayer)backLayer.width=backLayer.height=1
     backLayer=create(canvas.width,canvas.height)
     g=backLayer.getContext('2d')
     g.scale(canvas.width/w,canvas.height/h)
     ambient(1,w,h,1,1)
     g=root
   }
   g.clearRect(0,0,w,h)
   g.globalAlpha=.42
   g.drawImage(backLayer,0,0,w,h)
   ambient(t,w,h,tier,2)
   g.globalAlpha=1
 }
 function render(t,o={}){
   const mobile=!!o.mobile,w=mobile?720:1920,h=mobile?1770:1080
   g=root;g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
   g.lineCap=g.lineJoin='round';g.globalAlpha=1
   backdrop(w,h,t,o.tier||1)
   for(let [x,y,v,k] of bits){
     g.globalAlpha=.012+.036*k;text(v<.5?'0':'1',x*(mobile?w:910),y*(mobile?940:970)-6*sin(t*.36+v*6),10+5*k,k<.24?gold:'#8fcaff')
   }
   g.globalAlpha=1
   reflect(t,mobile?360:532,mobile?941:1018,1,mobile?.61:1,gold)
   reflect(t,mobile?360:1352,mobile?1690:956,1,1,cyan)
   g.save();g.translate(mobile?9.8:184,mobile?12:90)
   let s=mobile?1.03:696/680;g.scale(s,s);tree(o.treeTime??t,o.row);g.restore()
   g.save();g.translate(mobile?360:1352,mobile?1400:558)
   if(mobile)g.scale(.718,.718)
   let list=globe(t,o);g.restore();return list
 }
 function dispose(){for(let c of cache.values())c.width=c.height=1;cache.clear();if(backLayer)backLayer.width=backLayer.height=1;backLayer=root=g=logos=null}
 return {render,dispose}
}
