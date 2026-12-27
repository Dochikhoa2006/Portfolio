// Video-only AVC, fast-start MP4. Index one independent camera group at a
// time and keep the original timestamps, including reordered B-frames.
'use strict'
let frames,groups,decoder,bytes,offset,output=[]
const low=198,high=497,rate=24
function assert(ok){if(!ok)throw Error('Use native video')}
function indexFile(buffer){
 const view=new DataView(buffer),u=p=>view.getUint32(p)
 const header=new TextDecoder('iso-8859-1').decode(buffer)
 const box=type=>{
  const p=header.indexOf(type)
  assert(p>=4&&u(p-4)>=8&&p-4+u(p-4)<=buffer.byteLength)
  return p
 }
 const avc=box('avcC'),sz=box('stsz'),time=box('stts'),keys=box('stss')
 const n=u(sz+12),step=u(time+16),start=u(box('stco')+12)
 assert(n===624&&!u(sz+8)&&u(time+8)===1&&step>0&&start===header.indexOf('mdat')+4)
 const desc=buffer.slice(avc+4,avc-4+u(avc-4))
 const codec='avc1.'+[...new Uint8Array(desc,1,3)].map(x=>x.toString(16).padStart(2,'0')).join('')
 const times=Array.from({length:n},(_,i)=>i)
 if(header.includes('ctts')){
  const c=box('ctts'),signed=view.getUint8(c+4)===1
  let k=0
  for(let i=0;i<u(c+8);i++){
   const count=u(c+12+i*8),p=c+16+i*8
   const shift=(signed?view.getInt32(p):u(p))/step
   assert(k+count<=n)
   for(let j=0;j<count;j++)times[k++]+=shift
  }
  assert(k===n)
 }
 const first=Math.min(...times)
 let pos=start
 frames=times.map((t,i)=>{
  const size=u(sz+16+i*4),num=t-first
  assert(size>0&&Number.isInteger(num))
  const sample={num,pos,size}
  pos+=size
  return sample
 })
 const indices=Array.from({length:u(keys+8)},(_,i)=>u(keys+12+4*i)-1)
 groups=indices.map((from,i)=>({from,to:indices[i+1]??n})).filter(g=>g.to>low&&g.from<=high)
 assert(groups[0].from===low&&groups.at(-1).to>high)
 // The last 360p keyframe also starts the long dive. Decode only its
 // independent prefix through the pool, including reordered B-frames.
 const tail=groups.at(-1)
 if(tail.to-tail.from>12){
  let end=tail.from
  for(let i=tail.from;i<tail.to;i++)if(frames[i].num<=high)end=i+1
  tail.to=end
 }
 for(const {from,to} of groups){
  assert(to>from&&to-from<=12)
  for(let i=from;i<to;i++)assert(frames[i].num>=from&&frames[i].num<to)
 }
 return {codec,description:desc,optimizeForLatency:true}
}
async function part(url,from,to){
 const response=await fetch(url,{headers:{Range:'bytes='+from+'-'+(to-1)},cache:'force-cache',priority:'low'})
 assert(response.status===206||response.status===200)
 const buffer=await response.arrayBuffer()
 const base=response.status===206?from:0
 assert(buffer.byteLength+base>=to)
 return {buffer,base}
}
function fallback(){
 for(const f of output)f.close()
 output=[]
 postMessage({fallback:true})
 close()
}
async function openTrack(url){
 assert(typeof VideoDecoder==='function')
 const first=await part(url,0,16384)
 const cfg=indexFile(first.buffer.slice(0,16384))
 assert((await VideoDecoder.isConfigSupported(cfg)).supported)
 const from=frames[low].pos,last=frames[groups.at(-1).to-1],to=last.pos+last.size
 const data=first.buffer.byteLength>=to?first:await part(url,from,to)
 bytes=data.buffer
 offset=data.base
 decoder=new VideoDecoder({output:frame=>output.push(frame),error:fallback})
 decoder.configure(cfg)
 postMessage({groups})
}
async function decode(id){
 const {from,to}=groups[id]
 for(let i=from;i<to;i++){
  const {num,pos,size}=frames[i]
  decoder.decode(new EncodedVideoChunk({type:i===from?'key':'delta',
   timestamp:Math.round(num*1e6/rate),data:new Uint8Array(bytes,pos-offset,size)}))
 }
 await decoder.flush()
 assert(output.length===to-from&&output.every((f,i)=>Math.round(f.timestamp*rate/1e6)===from+i))
 postMessage({id,output},output)
 output=[]
}
onmessage=({data})=>{
 const task=data.url?openTrack(data.url):decode(data.id)
 task.catch(fallback)
}
