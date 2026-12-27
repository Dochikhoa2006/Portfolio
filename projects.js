function renderProjects(projects){
 const label=fr?'Lire le résultat':'Read the result'
 const stackLabel=fr?'Technologies du projet':'Project technologies'
 const cards=projects.items.map(p=>{
  const tags=p.tools.split(', ').map(t=>'<li>'+E(t)+'</li>').join('')
  const titleId=p.slug+'-title'
  return `<article class="project" id="${p.slug}" tabindex="-1" aria-labelledby="${titleId}">
    ${artwork(artURL(p.image),'',p.imageSize)}
    <h3 class="spoken" id="${titleId}">${E(p.name)}</h3>
    <p class="desc">${E(p.description)}</p>
    <ul class="tools" aria-label="${stackLabel}">${tags}</ul>
    <div class="case-actions">
      <button type="button" class="result" aria-label="${label} · ${E(p.name)}" aria-haspopup="dialog" aria-controls="project-case">${label}</button>
      ${anchor(p.link,'GitHub · '+p.name,'repository',github+' GitHub '+arrow)}
    </div>
   </article>`
 }).join('')
 $('#projects .wrap').innerHTML=heading(projects)+'<div class="projects">'+cards+'</div>'
 // A missing cover should still leave a named project in the same space.
 for(const img of all('.project .artwork img')){
  img.addEventListener('error',()=>{
   const title=img.closest('.project').querySelector('h3')
   title.classList.remove('spoken')
   img.replaceWith(title)
  },{once:true})
 }
}
function openCase(opener){
 const origin=document.activeElement
 const id=opener.closest('.project').id
 const project=cfg.projects.items.find(item=>item.slug===id)
 const modal=$('#project-case')
 const close=fr?'Fermer':'Close'
 const evidence=fr?'Consulter la source':'View evidence'
 const rows=[['problem',fr?'Problème':'Problem'],['decision',fr?'Décision':'Decision'],['evidence',fr?'Résultat documenté':'Evidence']]
 modal.innerHTML=`<div class="case-bar"><span class="discipline">${E(project.tag)}</span>
  <button type="button" autofocus>${close} <span aria-hidden="true">×</span></button></div>
  <div class="case-body"><h2 id="case-title">${E(project.name)}</h2>
   <dl>${rows.map(([key,label])=>`<dt>${label}</dt><dd>${E(project[key])}</dd>`).join('')}</dl>
   <div class="case-actions">${anchor(project.source,evidence+' · '+project.name,'result',evidence+arrow)}
    ${anchor(project.link,'GitHub · '+project.name,'repository',github+' GitHub '+arrow)}</div>
  </div>`
 modal.querySelector('button').onclick=()=>modal.close()
 modal.onclose=()=>{
  // A queued close must not steal focus from the next project or chapter.
  if(modal.open||gallery.selected!==id)return
  if(![origin,opener,document.body].includes(document.activeElement))return
  const trigger=opener.isConnected?opener:document.getElementById(id)?.querySelector('.result')
  if(!trigger)return
  gallery.select(id)
  trigger.focus({preventScroll:true})
  const r=trigger.getBoundingClientRect()
  if(r.top<bar+6||r.bottom>innerHeight-6){
   trigger.scrollIntoView({block:'center',inline:'center',behavior:'instant'})
  }
 }
 gallery.select(id)
 modal.showModal()
 modal.scrollTop=0
}
document.addEventListener('click',event=>{
 const button=event.target.closest('.project .result')
 if(button)openCase(button)
})

// Keep identity separate from geometry. The same card can move between a row and a snap point.
function projectNavigation(initial){
 const list=$('#projects .projects'),cards=[...list.children]
 const mobile=matchMedia('(max-width:640px)')
 const names=cards.map(card=>card.querySelector('h3').textContent)
 const pager=document.createElement('div')
 list.id='project-gallery'
 pager.className='project-pager'
 pager.innerHTML='<button type="button" aria-controls="project-gallery">'+path('M20 12H4m7-7-7 7 7 7')+'<span></span></button>'+
   '<output aria-live="polite" aria-atomic="true"></output>'+
   '<button type="button" aria-controls="project-gallery">'+path('M4 12h16m-7-7 7 7-7 7')+'<span></span></button>'
 list.after(pager)
 const directory=document.createElement('details')
 directory.className='project-directory'
 const title=fr?'Les 7 projets':'All 7 projects'
 directory.innerHTML='<summary>'+title+'</summary><ol>'+names.map((name,i)=>
  '<li><button type="button" aria-haspopup="dialog" aria-controls="project-case" data-slug="'+cards[i].id+'">'+E(name)+'</button></li>'
 ).join('')+'</ol>'
 pager.after(directory)
 directory.addEventListener('click',event=>{
  const item=event.target.closest('button[data-slug]')
  if(!item)return
  select(item.dataset.slug)
  directory.open=false
  // Closing the list can leave Skills at the viewport centre. Restore the chosen
  // card, keeping its actions visible even when enlarged text makes it taller.
  const card=cards[index]
  const block=card.offsetHeight+bar+24<=innerHeight?'center':'end'
  card.scrollIntoView({block,inline:'center',behavior:'instant'})
  const opener=card.querySelector('.result')
  opener.focus({preventScroll:true})
  openCase(opener)
 })
 const [prev,next]=pager.querySelectorAll('button'),counter=pager.querySelector('output')
 let index=Math.max(0,cards.findIndex(c=>c.id===initial)),timer
 const center=e=>{const r=e.getBoundingClientRect();return r.left+r.width/2}
 function nearest(){
  const x=center(list)
  return cards.reduce((best,c,i)=>Math.abs(center(c)-x)<Math.abs(center(cards[best])-x)?i:best,0)
 }
 function label(button,i,direction){
  const to=names[i]
  button.setAttribute('aria-disabled',String(!to))
  button.setAttribute('aria-label',to?direction+' · '+to:direction)
  button.querySelector('span').textContent=to||direction
 }
 function sync(){
  cards.forEach((card,i)=>{
   card.toggleAttribute('data-selected',i===index)
   card.inert=mobile.matches&&i!==index
  })
  if(!mobile.matches)return
  directory.querySelectorAll('button').forEach((button,i)=>{
   if(i===index)button.setAttribute('aria-current','true')
   else button.removeAttribute('aria-current')
  })
  label(prev,index-1,fr?'Précédent':'Previous')
  label(next,index+1,fr?'Suivant':'Next')
  // Change the live region only once, after the native scroll has settled.
  if(counter.dataset.current!==cards[index].id){
   counter.dataset.current=cards[index].id
   counter.innerHTML=(index+1)+' / '+cards.length+'<span class="spoken"> · '+E(names[index])+'</span>'
  }
 }
 function align(){
  if(!mobile.matches)return
  const delta=center(cards[index])-center(list)
  if(Math.abs(delta)>1)list.scrollTo({left:list.scrollLeft+delta,behavior:'instant'})
 }
 function select(slug){
  const i=cards.findIndex(c=>c.id===slug)
  if(i<0)return
  clearTimeout(timer)
  index=i
  align()
  sync()
 }
 function step(dir){
  if(!mobile.matches||!cards[index+dir])return
  const focus=document.activeElement
  const action=focus.closest('.repository')?'.repository':'.result'
  const inCard=list.contains(focus)
  select(cards[index+dir].id)
  if(inCard)cards[index].querySelector(action).focus({preventScroll:true})
  else {
   // A taller cover may push the same pager button past the viewport edge.
   const control=pager.contains(focus)?focus:(dir<0?prev:next)
   control.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
  }
 }
 prev.onclick=()=>step(-1)
 next.onclick=()=>step(1)
 function keys(e){
  if(!mobile.matches||e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  step(e.key==='ArrowLeft'?-1:1)
 }
 list.onkeydown=pager.onkeydown=keys
 list.addEventListener('scroll',()=>{
  clearTimeout(timer)
  if(mobile.matches)timer=setTimeout(()=>{
   if(mobile.matches&&index!==nearest())select(cards[nearest()].id)
  },140)
 },{passive:true})
 list.onfocusin=e=>{
  const card=e.target.closest('.project')
  if(card&&card!==cards[index])select(card.id)
 }
 let width=list.clientWidth
 let viewport=innerWidth,restore=0
 function rotate(){
  if(viewport===innerWidth)return
  viewport=innerWidth
  const modal=$('#project-case').open
  if(!modal&&active!==chapters.indexOf('projects'))return
  const focused=document.activeElement
  const action=modal||list.contains(focused)&&focused.matches('a,button')
  const direct=arrival?.target===cards[index].id
  if(!action&&!direct&&!mobile.matches&&!focused.closest('.project'))return
  cancelAnimationFrame(restore)
  restore=requestAnimationFrame(()=>{
   measure(true)
   const card=cards[index]
   select(card.id)
   if(action){
    const control=modal?card.querySelector('.result'):focused
    const fits=card.offsetHeight+bar+24<=innerHeight
    const anchor=fits?card:control
    anchor.scrollIntoView({block:'center',inline:'center',behavior:'instant'})
    arrival={chapter:chapters.indexOf('projects'),y:scrollY}
    update(true)
   }else placeDestination(card,null,false)
  })
 }
 window.addEventListener('resize',rotate,true)
 function resizeGallery(){
  width=list.clientWidth
  select(cards[index].id)
 }
 const observer=new ResizeObserver(()=>{if(width!==list.clientWidth)resizeGallery()})
 observer.observe(list)
 mobile.addEventListener('change',resizeGallery)
 select(cards[index].id)
 return {select,get selected(){return cards[index].id},destroy(){
  clearTimeout(timer)
  cancelAnimationFrame(restore)
  window.removeEventListener('resize',rotate,true)
  observer.disconnect()
  mobile.removeEventListener('change',resizeGallery)
 }}
}
