function renderProjects(projects){
 const label=fr?'Lire le résultat':'Read the result'
 const cards=projects.items.map((p,i)=>{
  const tags=p.tools.split(', ').map(t=>'<li>'+E(t)+'</li>').join('')
  const titleId=p.slug+'-title'
  return `<article class="project" id="${p.slug}" tabindex="-1" aria-labelledby="${titleId}">
    ${artwork(artURL(p.image),'')}
    <span class="discipline">${String(i+1).padStart(2,'0')} &nbsp; / &nbsp; ${E(p.tag)}</span>
    <h3 id="${titleId}">${E(p.name)}</h3>
    <p class="desc">${E(p.description)}</p>
    <ul class="tools">${tags}</ul>
    <div class="case-actions">
      <button type="button" class="result" aria-label="${label} · ${E(p.name)}" aria-haspopup="dialog" aria-controls="project-case">${label}</button>
      ${anchor(p.link,'GitHub · '+p.name,'repository',github+' GitHub '+arrow)}
    </div>
   </article>`
 }).join('')
 $('#projects .wrap').innerHTML=heading(projects)+'<div class="projects">'+cards+'</div>'
}
function openCase(opener){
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
  const trigger=opener.isConnected?opener:document.getElementById(id)?.querySelector('.result')
  trigger?.focus({preventScroll:true})
 }
 modal.showModal()
 modal.scrollTop=0
}
document.addEventListener('click',event=>{
 const button=event.target.closest('.project .result')
 if(button)openCase(button)
})
