import M from './model.js'
import {makeScene} from './scene.js'

const alias = {
  C:'C/C++', 'C++':'C/C++', HTML:'HTML/CSS', CSS:'HTML/CSS',
  JavaScript:'JavaScript/TypeScript', TypeScript:'JavaScript/TypeScript', 'Google Cloud':'GCP'
}
const rows = M.rows.map(([, ...parts]) => parts.map(token => token[2])
  .filter(value => typeof value === 'string').join(' ').replace(/ +/g,' '))

const element = (tag, text, className) => {
  const node = document.createElement(tag)
  if (text != null) node.textContent = text
  if (className) node.className = className
  return node
}
const buffer = (w,h) => {
  const canvas = document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  return canvas
}

// The site keeps a single dialog in the document so its custom pointer follows the top layer.
export async function mountToolkit(mount, dialog, content, fallback) {
  const atlas = new Image()
  atlas.src = new URL('./logos.png', import.meta.url).href
  const [,mono] = await Promise.all([atlas.decode(), document.fonts.load('17.6px ToolkitMono'), document.fonts.load('700 16px DM')])
  if (!mono.length || !dialog.showModal || !window.CanvasRenderingContext2D?.prototype.roundRect) throw Error('Toolkit unavailable')

  const layer = element('div',null,'toolkit-scene')
  layer.innerHTML = `
    <canvas aria-hidden="true"></canvas>
    <button type="button" class="tk-tree" aria-describedby="tk-tree-help" aria-haspopup="dialog"></button>
    <button type="button" class="tk-world" aria-describedby="tk-world-help" aria-haspopup="dialog"></button>
    <span class="tk-sr" id="tk-tree-help"></span><span class="tk-sr" id="tk-world-help"></span>
    <span class="tk-sr" role="status" aria-atomic="true"></span>
    <div class="tk-controls">
      <button type="button" class="tk-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/><path d="M6 4v16l13-8z"/></svg></button>
      <button type="button" class="tk-replay"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg></button>
      <button type="button" class="tk-directory" aria-haspopup="dialog"></button>
    </div>`
  const local = selector => layer.querySelector(selector)
  const art=local('canvas'), tree=local('.tk-tree'), world=local('.tk-world')
  const play=local('.tk-play'), replay=local('.tk-replay'), all=local('.tk-directory'), live=local('[role=status]')
  if(!art.getContext('2d')) throw Error('Canvas unavailable')
  const scene=makeScene(M,art,buffer,atlas)
  const close=element('button','×','tk-close'),body=element('div')
  close.type='button'
  dialog.append(close,body)
  const motion=matchMedia('(prefers-reduced-motion:reduce)')
  const mobile=matchMedia('(max-width:900px) and (orientation:portrait),(max-width:680px)')
  const listeners=new AbortController()
  const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:listeners.signal})
  let t=0, tt=motion.matches?12:0, playing=!motion.matches
  let frame=0,last=0,visible=false,started=false,disposed=false,slow=0,tier=1
  let dx=0,dy=0,vx=0,vy=0,drag=null,row=-1,badge=-1,items=[]
  const L=(a,b)=>content().fr?b:a
  const label=name=>content().fr?content().skillLabels[name]||name:name

  function translate(){
    const count=content().skills.items.reduce((sum,g)=>sum+g.tools.length,0)
    all.textContent=L('All skills','Compétences')+' · '+count
    play.dataset.paused=String(!playing)
    for (const [el,title] of [
      [play,playing?L('Pause animation','Suspendre l’animation'):L('Play animation','Lire l’animation')],
      [replay,L('Replay tree','Rejouer le sapin')],[close,L('Close','Fermer')],
      [tree,L('Intelligence tree','Sapin de l’intelligence')],[world,L('Technology globe','Globe des technologies')]
    ]) {
      el.setAttribute('aria-label',title)
      el.title=title
    }
    local('#tk-tree-help').textContent=L('Use arrow keys to read each row. Enter opens the transcript.','Utilisez les flèches pour lire les lignes. Entrée ouvre la transcription.')
    local('#tk-world-help').textContent=L('Drag to rotate, or use arrow keys to choose a technology. Enter opens details.','Faites glisser pour tourner ou utilisez les flèches pour choisir une technologie. Entrée ouvre les détails.')
  }

  function modal(eyebrow,title,...nodes){
    const heading=element('h2',title)
    heading.id='toolkit-title'
    body.replaceChildren(element('p',eyebrow,'tk-caption'),heading,...nodes)
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
    close.focus({preventScroll:true})
    sync()
  }
  function actions(...options){
    const bar=element('div',null,'tk-actions')
    for(const [title,fn,description] of options){
      const button=element('button',title)
      button.type='button'
      if(description)button.setAttribute('aria-label',description)
      button.onclick=fn
      bar.append(button)
    }
    return bar
  }
  function directory(){
    const {skills}=content()
    const groups=skills.items.map(group=>{
      const list=element('ul'),section=element('section')
      for(const name of group.tools)list.append(element('li',label(name)))
      section.append(element('h3',group.name+' · '+group.tools.length),list)
      return section
    })
    modal('06 / '+skills.kicker,skills.heading,...groups,
      actions([tree.title,()=>transcript(-1)],[world.title,()=>inspect(0)]))
  }
  function transcript(index){
    const list=element('ol')
    list.lang='en'
    rows.forEach((s,k)=>{
      const li=element('li',s)
      if(k===index)li.setAttribute('aria-current','true')
      list.append(li)
    })
    modal('Kelvin Do',tree.title,list,element('code',M.expression),actions([all.textContent,directory]))
  }
  function inspect(index,focus){
    const name=M.tech[index],entry=alias[name]||name
    const group=content().skills.items.find(g=>g.tools.includes(entry))
    const logo=element('span',null,'tk-logo')
    logo.style.backgroundPosition=index%6*20+'% '+Math.floor(index/6)*25+'%'
    const bar=actions(['←',()=>inspect((index+M.tech.length-1)%M.tech.length,0),L('Previous','Précédent')],
      ['→',()=>inspect((index+1)%M.tech.length,1),L('Next','Suivant')],[all.textContent,directory])
    modal(world.title+' / '+(index+1)+' · '+M.tech.length,name,logo,
      element('p',group?group.name+' · '+label(entry):L('Animation reference','Référence de l’animation')),bar)
    if(focus!=null)bar.children[focus].focus({preventScroll:true})
  }

  const canPlay=()=>!disposed && visible && started && playing && !document.hidden &&
    document.documentElement.dataset.dream==='tour' && !document.querySelector('dialog[open]')
  function sync(){
    if(canPlay()){
      if(!frame)frame=requestAnimationFrame(tick)
    }else{
      if(frame)cancelAnimationFrame(frame)
      frame=last=0
    }
  }
  function draw(){
    if(disposed)return
    try{
      items=scene.render(t,{treeTime:tt,dx,dy,row,badge,tier,mobile:mobile.matches})
    }catch{fallback()}
  }
  function resize(){
    const width=art.clientWidth
    if(disposed||!width)return
    let w=Math.min(3840,Math.round(width*Math.min(3,Math.max(mobile.matches?2:1,devicePixelRatio))))
    if(playing&&tier<1) w=Math.min(w,mobile.matches?Math.max(640,Math.round(width*1.4)):
      Math.min(1920,Math.max(1280,Math.round(width*.77))))
    const h=Math.round(w*(mobile.matches?1770/720:9/16))
    if(art.width!==w||art.height!==h){
      art.width=w
      art.height=h
    }
    draw()
  }
  function tick(time){
    frame=0
    if(!canPlay())return
    const dt=last?Math.max(0,(time-last)/1000):0
    last=time
    t+=dt
    tt+=dt
    if(!drag){
      const decay=Math.exp(-4.8*dt)
      dx+=vx*(1-decay)/4.8
      dy+=vy*(1-decay)/4.8
      vx*=decay
      vy*=decay
    }
    slow=dt>.026?slow+2:Math.max(0,slow-.5)
    if(slow>18&&tier===1){tier=.46;resize()}
    else draw()
    sync()
  }
  function toggle(running){
    playing=running
    if(!playing){tier=1;slow=0;vx=vy=0}
    else started=true
    translate()
    resize()
    sync()
  }
  function locate(e){
    const b=art.getBoundingClientRect(),m=mobile.matches
    const x=(e.clientX-b.left)/b.width*(m?720:1920),y=(e.clientY-b.top)/b.height*(m?1770:1080)
    const s=m?.718:1,X=(x-(m?360:1352))/s,Y=(y-(m?1400:558))/s
    const near=items.slice().reverse().find(p=>Math.hypot(X-p.x,Y-p.y)<=p.r+3)
    const localY=(y-(m?12:90))/(m?1.03:696/680),localX=(x-(m?9.8:184))/(m?1.03:696/680)
    const k=M.rows.findIndex(([v])=>Math.abs(localY-v)<20&&Math.abs(localX-340)<32+(v-156)*.526&&M.phase(tt,v).vis>.3)
    return {x:X,y:Y,onGlobe:Math.hypot(X,Y)<402,hit:near?.i??-1,k}
  }
  function select(k=-1,i=-1){
    if(row===k&&badge===i)return
    row=k
    badge=i
    if(!canPlay())draw()
  }
  function hover(e){
    const p=locate(e)
    select(p.k,p.hit)
    art.style.cursor=row>=0||badge>=0?'pointer':p.onGlobe?'grab':'default'
  }
  art.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    const p=locate(e)
    if(!p.onGlobe&&p.k<0)return
    drag={...p,px:e.clientX,py:e.clientY,at:e.timeStamp,id:e.pointerId,moved:false}
    art.setPointerCapture(e.pointerId)
    vx=vy=0
  }
  art.onpointermove=e=>{
    if(!drag){if(e.pointerType!=='touch')hover(e);return}
    if(e.pointerId!==drag.id)return
    if(!drag.moved&&Math.hypot(e.clientX-drag.px,e.clientY-drag.py)<5)return
    drag.moved=true
    if(!drag.onGlobe)return
    const p=locate(e),dt=Math.max(.008,(e.timeStamp-drag.at)/1000)
    const a=(p.x-drag.x)/M.R,b=(drag.y-p.y)/M.R
    dx+=a
    dy+=b
    vx=Math.max(-5,Math.min(5,a/dt))
    vy=Math.max(-5,Math.min(5,b/dt))
    Object.assign(drag,{x:p.x,y:p.y,at:e.timeStamp})
    art.style.cursor='grabbing'
    row=badge=-1
    if(!canPlay())draw()
  }
  art.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return
    const p=drag
    drag=null
    if(e.timeStamp-p.at>95||!playing)vx=vy=0
    if(!p.moved){
      if(p.hit>=0)inspect(p.hit)
      else if(p.k>=0)transcript(p.k)
    }
    if(e.pointerType==='touch')select()
    else hover(e)
  }
  art.onpointercancel=()=>{drag=null;vx=vy=0;select()}
  art.onpointerleave=()=>{if(!drag)select()}
  for(const zone of [tree,world]){
    zone.onblur=()=>select()
    zone.onclick=()=>zone===tree?transcript(row):inspect(badge>=0?badge:items.at(-1)?.i??0)
    zone.onkeydown=e=>{
      const dir=['ArrowDown','ArrowRight'].includes(e.key)?1:['ArrowUp','ArrowLeft'].includes(e.key)?-1:0
      if(!dir)return
      e.preventDefault()
      if(zone===world){
        const n=M.tech.length
        badge=badge<0?(dir>0?0:n-1):(badge+dir+n)%n
        const [x,y,z]=M.points[badge],q=M.tau*t/24
        dx=-Math.atan2(x,z)-q+.41
        dy=Math.asin(y)+.02+.07*Math.cos(q)+.1*Math.sin(q)-.4*Math.cos(2*q)+.5*Math.sin(2*q)
        vx=vy=0
        live.textContent=M.tech[badge]
      }else{
        row=row<0?(dir>0?0:rows.length-1):(row+dir+rows.length)%rows.length
        live.textContent=rows[row]
      }
      draw()
    }
  }
  play.onclick=()=>toggle(!playing)
  replay.onclick=()=>{tt=0;toggle(true)}
  all.onclick=directory
  close.onclick=()=>dialog.close()
  listen(dialog,'click',e=>{
    if(e.target!==dialog)return
    const b=dialog.getBoundingClientRect()
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
  })
  // History traversal belongs to the portfolio. Release modal focus before it restores the chapter.
  window.addEventListener('popstate',()=>{if(dialog.open)dialog.close()},{capture:true,signal:listeners.signal})
  listen(dialog,'close',()=>{select();sync()})
  listen(art,'contextlost',fallback)
  listen(motion,'change',e=>{
    if(e.matches){tt=12;t=dx=dy=0;toggle(false)}
  })
  listen(document,'visibilitychange',sync)
  listen(window,'pageshow',sync)
  listen(window,'pagehide',e=>{if(!e.persisted)destroy()})
  const phase=new MutationObserver(sync)
  phase.observe(document.documentElement,{attributes:true,attributeFilter:['data-dream']})
  for(const node of document.querySelectorAll('dialog'))phase.observe(node,{attributes:true,attributeFilter:['open']})
  const size=window.ResizeObserver?new ResizeObserver(resize):null
  const viewport=window.IntersectionObserver?new IntersectionObserver(([entry])=>{
    // The sticky navigation can still cover the top few percent when Contact is active.
    visible=entry.isIntersecting && entry.intersectionRatio>=.06
    if(entry.intersectionRatio>=.28)started=true
    sync()
  }, {rootMargin:'-64px 0px 0px',threshold:[0,.06,.28]}):null
  if(!viewport)visible=started=true
  if(!size)listen(window,'resize',resize)
  function destroy(){
    if(disposed)return
    disposed=true
    sync()
    phase.disconnect()
    size?.disconnect()
    viewport?.disconnect()
    listeners.abort()
    if(dialog.open)dialog.close()
    close.remove()
    body.remove()
    scene.dispose()
    layer.remove()
    art.width=art.height=1
  }
  translate()
  mount.append(layer)
  size?.observe(art)
  viewport?.observe(art)
  requestAnimationFrame(()=>{resize();sync()})
  return {destroy,translate}
}
