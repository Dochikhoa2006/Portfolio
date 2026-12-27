// Keep the browser's real hit target. The artwork never receives input.
(()=>{
 const pointer=document.getElementById('villa-pointer')
 const root=document.documentElement
 const mouse=matchMedia('(any-hover:hover) and (any-pointer:fine) and (forced-colors:none)')
 let visible=false
 function hide(){
  if(!visible)return
  visible=false
  root.removeAttribute('data-villa-pointer')
 }
 function track(event){
  if(event.pointerType!=='mouse'||!mouse.matches){hide();return}
  // Write the event coordinates directly, with no easing or frame queue.
  pointer.style.transform=`translate3d(${event.clientX}px,${event.clientY}px,0)`
  if(!visible){
   visible=true
   root.setAttribute('data-villa-pointer','')
  }
 }
 const input={capture:true,passive:true}
 window.addEventListener('pointermove',track,input)
 window.addEventListener('pointerdown',track,input)
 window.addEventListener('pointercancel',hide,input)
 document.documentElement.addEventListener('pointerleave',hide)
 window.addEventListener('blur',hide)
 document.addEventListener('visibilitychange',hide)
 document.addEventListener('keydown',event=>{if(event.key==='Tab')hide()})
 mouse.addEventListener('change',hide)

 // A native modal sits above the page regardless of z-index.
 const layer=new MutationObserver(()=>{
  const host=document.querySelector('dialog[open]')||document.body
  if(pointer.parentNode===host)return
  if(host.moveBefore&&pointer.isConnected)host.moveBefore(pointer,null)
  else host.append(pointer)
 })
 for(const dialog of document.querySelectorAll('dialog'))layer.observe(dialog,{attributes:true,attributeFilter:['open']})
})()
