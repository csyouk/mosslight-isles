// A* on a quarter-metre grid. Allow nearby free space for impassable targets.
export function route(pass,x,z,tx,tz,reach=.3){
  const N=220, grid=(a,b)=>Math.round(a*4+72)+Math.round(b*4+136)*N
  const X=i=>(i%N-72)/4,Z=i=>(Math.floor(i/N)-136)/4
  const distance=i=>Math.hypot(X(i)-tx,Z(i)-tz)
  const start=grid(x,z),queue=[start],cost=new Map([[start,0]]),prev=new Map()
  let best=start
  const score=i=>cost.get(i)+distance(i)*1.08
  while(queue.length&&prev.size<22000){
    let k=0
    for(let j=1;j<queue.length;j++)if(score(queue[j])<score(queue[k]))k=j
    const a=queue[k];queue[k]=queue.at(-1);queue.pop()
    if(distance(a)<distance(best))best=a
    if(distance(a)<reach)break
    for(const b of [a+1,a-1,a+N,a-N,a+N+1,a+N-1,a-N+1,a-N-1]){
      const c=cost.get(a)+(Math.abs(a-b)===1||Math.abs(a-b)===N?.25:.354)
      if(c>=(cost.get(b)??Infinity)||!pass(X(b),Z(b)))continue
      if(!pass((X(a)+X(b))/2,(Z(a)+Z(b))/2))continue
      if(!cost.has(b))queue.push(b)
      cost.set(b,c);prev.set(b,a)
    }
  }
  const line=[]
  while(best!==start){line.push([X(best),Z(best)]);best=prev.get(best)}
  return line.reverse()
}
