// Kelvin Do • Chapter 06. Right-handed rotations, screen Y down.
const Model=(()=>{
 const {PI,sin,cos,sqrt,max,min,floor}=Math, tau=2*PI,R=348.66,F=7.1
 const tech='C|LangChain|Java|LlamaIndex|Kubernetes|MongoDB|Azure|Go|PyTorch|Redis|Git|CSS|CUDA Graphs|HTML|FastAPI|TypeScript|Python|C++|PostgreSQL|JavaScript|Kafka|Docker|Linux|AWS|TensorFlow|Google Cloud'.split('|')
 const tint='acd6ff 7afae6 5dbfff c7a5ff 438aff 7bffaf 4294ff 46dfff ff7048 ff5959 ff8661 51bfff bfff45 ff9456 36eddf 5894ff ffd255 74caff 8bd9ff ffe564 d2eeff 47caff ffe494 ffc15a ffbc53 77bcff'.split(' ').map(x=>'#'+x)
 const clamp=x=>min(1,max(0,x))
 const smooth=(a,b,x)=>{let s=clamp((x-a)/(b-a));return s*s*(3-2*s)}
 const points=tech.map((n,i)=>{
   let y=(2*i+1)/26-1,r=sqrt(1-y*y),a=i*PI*(3-sqrt(5))
   return [r*sin(a),y,r*cos(a)]
 })
 function camera(t,dx=0,dy=0){
   const q=tau*t/24,yaw=q-.41+dx,pitch=-.02-.07*cos(q)-.10*sin(q)+.40*cos(2*q)-.50*sin(2*q)+dy,roll=-.28+.057*sin(2*q)
   const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll)
   return function project(x,y,z){
     let A=x*cy+z*sy,B=z*cy-x*sy,C=y*cp-B*sp,Z=B*cp+y*sp,m=R*sqrt(1-1/F**2)/(1-Z/F)
     return {x:m*(A*cr-C*sr),y:m*(A*sr+C*cr),d:(Z-1/F)/(1-Z/F)}
   }
 }
 function badges(proj){
   let list=points.map((p,i)=>{
    let {x,y,d}=proj(...p)
    return {i,x,y,d,r:R*(.07+.064*smooth(-.38,1,d)),alpha:.38+.62*smooth(-.21,.45,d),compress:1-.205*(1-d*d),label:smooth(.05,.38,d)}
   }).sort((a,b)=>a.d-b.d)
   for(let k=0;k<list.length;k++){
    let a=list[k]
    for(let j=k+1;j<list.length;j++){
     let b=list[j],dist=Math.hypot(a.x-b.x,a.y-b.y)
     a.alpha*=1-.79*smooth(.08,.45,b.d-a.d)*(1-smooth(.21,1.06,dist/(a.r+b.r)))
    }
   }
   return list
 }
 function comet(u){
   const a=tau*(4.593*u+.029),r=326*(1-u)+12*(1-smooth(.95,1,u))
   return {x:340+r*cos(a),y:744-658*u,d:.5+.5*sin(a)}
 }
 const rows=[
 [156,[340,1,'AI']],
 [196,[310,2,'PPO'],[366,0,'RLHF']],
 [236,[303,3,'Graph RAG'],[391,1,0]],
 [278,[284,4,1],[397,0,'SympScan']],
 [324,[221,1,2],[332,2,'hybrid search'],[466,3,'BM25']],
 [369,[205,2,3],[354,1,'BGE cross-encoder'],[488,3,4]],
 [414,[202,3,'Weaviate  /  FAISS'],[346,1,5],[425,2,'Neo4j'],[489,0,'SQL']],
 [462,[241,0,'query → top_k → rank'],[404,4,6],[504,1,'RAG']],
 [508,[140,1,7],[280,2,'FastAPI  /  REST'],[432,3,'PostgreSQL'],[529,3,'Redis']],
 [556,[225,3,'CUDA Graphs  ·  vLLM'],[381,1,8],[496,0,'ONNX Runtime']],
 [605,[137,4,9],[238,0,'PyTorch'],[342,1,'BiLSTM'],[454,3,10],[551,2,'GRU']],
 [655,[108,1,'Docker'],[215,1,'Kubernetes'],[307,4,11],[429,2,'AWS  Azure  GCP'],[566,0,'CI/CD']],
 [705,[152,2,'C++  Python  Java'],[290,1,12],[485,3,'Go  /  TypeScript  /  SQL']]]
 const expression='build("intelligence")'
 function phase(t,y){
   let h=.05+5.07*(744-y)/658,w=5.145+.00123*(y-88)
   return {h,w,vis:smooth(h-.055,h+.18,t),mix:smooth(w-.073,w+.18,t)}
 }
 const count=t=>min(21,max(0,floor((t-6.45)/.116)))
 return {tech,tint,tau,R,F,points,camera,badges,clamp,smooth,comet,rows,expression,phase,count}
})()
export default Model
