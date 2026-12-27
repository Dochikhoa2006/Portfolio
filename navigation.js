// Public fragments are stable even when translations or the gallery order change.
const chapters=['about','capabilities','work','lead','projects','skills','connect']
function renderChapters(){
 const labels=[cfg.about.nav,fr?'Expertise':'Capabilities',cfg.work.nav,cfg.lead.nav,
   cfg.projects.nav,cfg.skills.nav,'Contact']
 const stops=chapters.map((id,i)=>({id,n:String(i+1).padStart(2,'0'),label:E(labels[i])}))
 const links=stops.slice(0,-1).map(s=>
   `<a href="#${s.id}"><small aria-hidden="true">${s.n}</small>${s.label}</a>`).join('')
 const options=stops.map(s=>`<option value="${s.id}">${s.n} / ${s.label}</option>`).join('')
 $('nav').innerHTML=links+`<label class="chapter-picker">
   <b aria-hidden="true"></b><span aria-hidden="true" class="chapter-marks">${'<i></i>'.repeat(stops.length)}</span>
   <select aria-label="${fr?'Chapitres':'Chapters'}">${options}</select></label>`
 $('nav select').onchange=e=>visit('#'+e.target.value)
 $('.reach-link').innerHTML=messageIcon+'<span><small aria-hidden="true">07</small> Contact</span>'
}
function highlightChapter(i){
 all('nav a,.reach-link').forEach((a,k)=>{
  a.classList.toggle('on',i===k)
  if(i===k)a.setAttribute('aria-current','location')
  else a.removeAttribute('aria-current')
 })
 const picker=$('nav select')
 picker.selectedIndex=i
 $('.chapter-picker b').textContent=picker.options[i].text
 all('.chapter-marks i').forEach((mark,k)=>mark.classList.toggle('on',i===k))
}
function destination(hash){
 const id=hash.slice(1)
 if(id==='home')return $('#about')
 if(chapters.includes(id))return document.getElementById(id)
 const project=cfg.projects.items.find(item=>id===item.slug||id==='example-'+item.legacy)
 if(project)return document.getElementById(project.slug)
 return /^(work|lead)-role-\d+$/.test(id)?document.getElementById(id):null
}
// The camera follows the viewport centre. On a tall screen that can already
// be in the next room when the visitor lands on a chapter's last article.
let arrival=null
function chapterAt(y,scene){
 // Font substitution and scroll anchoring can move the page by a few pixels.
 if(arrival&&Math.abs(arrival.y-y)>14)arrival=null
 return arrival?.chapter??scene
}
function chapterPosition(){
 const i=Math.max(0,active)
 return {chapter:i,fraction:clamp((scrollY-coords[i])/Math.max(1,coords[i+1]-coords[i])),
  y:scrollY,width:innerWidth,height:innerHeight,lang:document.documentElement.lang,
  target:arrival?.target,
  card:document.querySelector('.project[data-selected]')?.id}
}
function restoredY(place){
 if(place.width===innerWidth&&place.height===innerHeight&&place.lang===document.documentElement.lang)return place.y
 const i=place.chapter
 return coords[i]+place.fraction*(coords[i+1]-coords[i])
}
function placeDestination(node,place,focus=true){
 if(!node&&!place)return
 takeControl()
 measure(true)
 const section=place?blocks[place.chapter]:node.closest('main>section')
 const target=place?document.getElementById(place.target)||section:node
 for(const e of all('.destination'))e.classList.remove('destination')
 section.classList.add('destination')
 section.querySelectorAll('.wait').forEach(e=>e.classList.remove('wait'))
 const card=place?document.getElementById(place.card):node.closest('.project')
 if(card)gallery.select(card.id)
 const top=place?restoredY(place):node===blocks[0]?0:node.getBoundingClientRect().top+scrollY-bar-(node===section?0:14)
 window.scrollTo({top,behavior:'instant'})
 arrival={y:scrollY,chapter:blocks.indexOf(section),target:place?place.target:node.id}
 update(true)
 if(focus){
  target.tabIndex=-1
  target.focus({preventScroll:true})
 }
}
function visit(hash){
 const node=destination(hash)
 if(!node)return
 const place=chapterPosition()
 history.replaceState({place},'',location.href)
 if(location.hash!==hash)history.pushState(null,'',hash)
 placeDestination(node)
}
function installNavigation(){
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||phase!=='tour')return
  const a=e.target.closest('a[href^="#"]')
  if(!a||!destination(a.hash))return
  e.preventDefault()
  visit(a.hash)
 })
 addEventListener('popstate',e=>{
  const place=e.state?.place
  if(!place&&!destination(location.hash))return
  // A history traversal owns both the focus and the scroll position. An
  // ordinary dialog close would asynchronously return them to the old card.
  const modal=$('#project-case')
  if(modal.open){
   modal.onclose=null
   modal.close()
  }
  const query=new URL(location.href).searchParams.get('lang')
  const lang=query==='fr'||query==='en'?query:place?.lang?.split('-')[0]||initialLanguage()
  if(lang!==(fr?'fr':'en'))renderLanguage(lang,place?.card||gallery.selected)
  if(phase!=='tour')openDestination()
  placeDestination(destination(location.hash),place)
 })
}
function openDestination(){
 stopWatch()
 movie.pause()
 replay.hidden=true
 hideControl()
 lock('tour')
 prepareArtwork()
 mountArt()
 root.setAttribute('data-jump','')
}

// Tab and Shift+Tab can land on a partly visible control behind the fixed header.
document.addEventListener('focusin',event=>{
 const node=event.target
 if(!node.closest('main')||!node.matches(':focus-visible')||node.tabIndex<0)return
 const r=node.getBoundingClientRect()
 const top=bar+10,bottom=innerHeight-10
 if(r.top>=top&&r.bottom<=bottom)return
 const shift=r.top<top||r.height>bottom-top?r.top-top:r.bottom-bottom
 window.scrollBy({top:shift,behavior:'instant'})
})
