import {cottage,shrine} from './cottage.js'
/** @type {[number,number,number,number,string][]} */
export const islands=[[-2,0,10,9,'새싹 마을'],[20,0,9,9,'산호 해변'],[0,-21,9,9,'꽃구름 숲'],[20,-21,8,8,'별빛 신전']]
export const region=(x,z)=>(x>10?1:0)+(z< -10?2:0)
export const wildlife=[
  [4,3.4,-1.7,2],[5,-2.65,2.05,2],[1,-8,0,3],[4,-4,-6.2,3],
  [2,16,2.5,3],[6,22,-3.5,4],[2,24,3,4],[6,18,-5.5,3],
  [3,2,-17,4],[1,-4,-21,4],[5,5,-22,4],[3,0,-26,5],[7,20,-22,6]
]
export const caches=[[-8,4],[5,-4.8],[25,0],[16,-4],[-4,-16],[4,-25],[16,-19]]
export const bridges=[[6.5,13,1,0],[-14,-7,0,1],[-15,-7,20,1],[7,14,-21,0]]
const trails=[
 [[-9,1],[-5,1.6],[-1,0],[3,.55],[6,1],[16,1],[21,0],[25,1]],
 [[-1,0],[.5,-3],[0,-7],[0,-17],[-1,-20],[2,-21],[15,-21],[20,-22]],
 [[-5,-1.3],[-5,1.6]], [[21,0],[20,-6],[20,-18],[20,-22]],
 [[-1,0],[.5,4],[-1,7.8]]
]
const sq=x=>x*x
function island(x,z){
  let [cx,cz,rx,rz]=islands[region(x,z)]
  return (1-Math.sqrt(sq((x-cx)/rx)+sq((z-cz)/rz)))*rx+
   .47*Math.sin(.87*x+.41*z)+.29*Math.cos(z*1.5-x*.7)+.19*Math.sin(x*1.8+z*.6)
}
export const coast=(x,z)=>island(Math.floor(x*2)*.5+.25,Math.floor(z*2)*.5+.25)
function onBridge(x,z,margin=0){
  return bridges.some(([a,b,c,v])=>{
    const [q,r]=v?[z,x]:[x,z]
    return q>=a&&q<=b&&Math.abs(r-c)<1.16-margin
  })
}
function path(x,z){
  let min=100
  for(const line of trails)for(let i=1;i<line.length;i++){
    let [a,b]=line[i-1],[c,d]=line[i],u=c-a,v=d-b
    const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)))
    min=Math.min(min,sq(x-a-u*t)+sq(z-b-v*t))
  }
  return Math.sqrt(min)
}
export function world(r){
  const {box}=r,obstacles=[]
  let seed=987
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=a=>a[Math.floor(rand()*a.length)]
  const block=(x,z,w,d)=>obstacles.push([x,z,w/2,d/2])
  function pass(x,z){
    if(onBridge(x,z,.32))return true
    if(coast(x,z)<0||coast(x-.21,z)<0||coast(x+.21,z)<0||coast(x,z-.21)<0||coast(x,z+.21)<0)return false
    return !obstacles.some(([a,b,w,d])=>Math.abs(x-a)<w+.26&&Math.abs(z-b)<d+.26)
  }
  function sheet(){
    const cv=document.createElement('canvas')
    cv.width=cv.height=1152
    return cv.getContext('2d')
  }
  const ground=sheet(),water=sheet()
  function pixel(ctx,x,z,w,d,c){
    ctx.fillStyle=c;ctx.fillRect(Math.round((x+40)*12),Math.round((z+48)*12),w,d)
  }
  for(let i=-32;i<66;i++)for(let j=-65;j<26;j++){
    const x=i/2,z=j/2,l=coast(x,z)
    const alpha=Math.max(0,Math.min(255,Math.round(255+l*56)))
    if(alpha)pixel(water,x,z,6,6,'rgb('+alpha+',0,0)')
    if(l<0)continue
    const reg=region(x,z),sand=reg===1&&l<2.7
    if(l<1.9){
      box(x+.25,-1.1,z+.25,.5,1.02,.5,pick(['#af7350','#99634d','#bd865c','#bd7d55']))
      box(x+.25,-.29,z+.25,.504,.28,.504,sand?'#ebbd76':'#67a844')
      if(rand()<.5)box(x+.25,-.72,z+.25,.53,.17,.53,'#dca566')
    }
    const dist=path(x+.25,z+.25)
    const color=reg===2?['#79c890','#87d08b','#6ac18b']:reg===3?['#7aafa0','#88b9a5','#70a39c']:['#8bce58','#99d85e','#80c951']
    const shade=Math.sin(x*1.8+z*.6)+Math.cos(z*2.2-x*.7)+rand()*.6
    const grass=color[shade>1.5?1:shade<-.6?2:0]
    pixel(ground,x,z,6,6,sand?'#ffdf99':grass)
    if(dist<1.8){
      for(let a=0;a<6;a+=2)for(let b=0;b<6;b+=2){
        const m=path(x+(a+1)/12,z+(b+1)/12)+rand()*.18+Math.sin(x*2-z*3)*.09
        if(m<1.18)pixel(ground,x+a/12,z+b/12,2,2,m<.96?'#f7ce83':m<1.09?'#ebba70':'#c2cd62')
      }
    }
    if(dist<.85||sand){
      if(rand()<.68)pixel(ground,x+rand()*.3,z+rand()*.3,rand()<.4?3:2,1,pick(['#ffe4a0','#e9b673','#ffdc91']))
    }else if(dist>1.2){
      const gx=x+rand()*.32,gz=z+rand()*.32
      if(rand()<.8)pixel(ground,gx,gz,2,1,rand()<.55?'#a8de6755':'#42a24855')
      if(rand()<.43)pixel(ground,gx+.16,gz-.09,1,1,'#d8ef7655')
    }
  }
  function shade(x,z,w,d,alpha=.18){
    ground.fillStyle='rgba(22,69,66,'+alpha+')'
    for(let i=-Math.floor(d*12);i<=d*12;i++){
      const s=Math.round(Math.sqrt(Math.max(0,1-sq(i/(12*d))))*w*12)
      ground.fillRect(Math.round((x+40)*12)-s,Math.round((z+48)*12)+i,2*s,1)
    }
  }
  for(const [a,b,c,v] of bridges){
    function plank(q,y,t,w,h,d,col){
      if(v)box(c+t,y,q,d,h,w,col)
      else box(q,y,c+t,w,h,d,col)
    }
    plank((a+b)*.5,-.26,0,b-a,.28,2.25,'#815242')
    for(let i=a;i<b;i+=.4){
      plank(i+.19,.02,0,.38,.09,2.3+rand()*.09,pick(['#e9a159','#f3b76b','#dfa262']))
      for(const s of [-.92,.92])plank(i+.19,.112,s,.07,.015,.06,'#926249')
    }
    for(const s of [-1.13,1.13]){
      for(let i=a;i<=b;i+=1.5){
        plank(i,-.86,s,.21,1.69,.21,'#92573e')
        plank(i,.79,s,.25,.1,.25,'#ffcf87')
        plank(i,.56,s,.23,.1,.23,'#f4cc84')
      }
      plank((a+b)/2,.37,s,b-a,.105,.11,'#a86743')
    }
  }
  function fence(x,z,n){
    shade(x+n*.55,z, n*.62,.25)
    block(x+n*.55,z,n*1.1,.16)
    for(let i=0;i<=n;i++){
      const a=x+i*1.1
      box(a,0,z,.19,.78,.19,'#ae6941');box(a,.76,z,.2,.08,.2,'#ffcb7a')
      if(i<n)for(const y of [.21,.51])box(a+.55,y,z,1.1,.13,.11,'#e5a15c')
    }
  }
  cottage(box,-5,-3.7); block(-5,-3.7,4.2,3.4);shade(-4.5,-3.7,3.5,2.15,.28)
  shrine(box,20,-24);shade(20,-24,3.2,1.4,.28)
  for(const s of [-1,1])block(20+s*1.91,-24,1.3,1.3)
  fence(-8.8,-1.15,2);fence(-3.75,-1.15,2);fence(1.7,3.6,3)
  fence(1.35,-5.1,2);fence(-6.5,5.15,3);fence(15,3,2)
  function sign(x,z){
    box(x,0,z,.16,1,.16,'#955a3c')
    box(x,.59,z,1.1,.5,.15,'#8d5239');box(x,.65,z+.03,1.02,.41,.17,'#f6b761')
    for(const s of [-1,1])box(x+.18,.82+s*.09,z+.13,.14,.09,.04,'#95542b')
    box(x,.82,z+.13,.64,.09,.04,'#95542b');shade(x,z,.54,.2);block(x,z,.7,.14)
  }
  sign(2.1,-.94);sign(-1.62,-6.4)
  const palettes=[
    ['#226858','#278053','#389948','#60b73e','#91d749','#c0e956'],
    ['#146660','#19845b','#36a55c','#56c34c','#8cd652','#b1ed69'],
    ['#9d537d','#bf5f86','#e78298','#ff9da9','#ffc4bb','#ffdfc7'],
    ['#394f77','#386687','#408d9b','#54acb9','#7fd7c9','#96f1d5']
  ]
  function tree(x,z,size=1,pal=0){
    const b=(i,j,k,w,h,d,col)=>box(x+i*size,j*size,z+k*size,w*size,h*size,d*size,col)
    const p=palettes[pal]
    shade(x+.4*size,z+.16,1.47*size,1.21*size,.23);shade(x,z,.7*size,.52*size,.21)
    block(x,z,.75*size,.75*size)
    b(0,0,0,.48,1.65,.52,'#935332')
    b(-.1,.03,.24,.13,1.2,.09,'#bf7340')
    for(const s of [-1,1]){
      b(s*.28,0,.1,.24,.28,.45,'#875039')
      b(s*.3,.75,0,.25,.55,.32,'#744032')
    }
    // Stepped, overlapping clusters with a sunlit north-west edge.
    for(let i=-3;i<=3;i++)for(let k=-3;k<=3;k++){
      const rad=Math.hypot(i,k)
      if(rad>3.05+rand()*.61)continue
      const top=3.43-.152*rad*rad+rand()*.37
      const bottom=1.13+rand()*.23+.026*rad*rad
      const n=Math.max(2,Math.min(5,Math.round(4.5-rad*.42-i*.32+rand()*.84)))
      b(i*.39,bottom,k*.39,.404,top-bottom,.407,p[n-2])
      b(i*.39,top-.54,k*.39,.416,.56,.419,p[n-1])
      b(i*.39,top-.22,k*.39,.426,.28,.428,p[n])
      if(rand()<.29)b(i*.39-.05,top+.06,k*.39,.19,.09,.19,p[Math.min(5,n+1)])
    }
  }
  const trees=[[-8.1,-3.7,1.06],[-9.6,-1,.92],[-2.1,-4,1.1,1],[-7,-6.4],[-3,-7.1,1.18],[-1.8,-7.2,.8],[2.5,-6.5,1.08,1],[4.45,-5.7,.92],[5.8,-3.65,1.02,1],[6.8,-1.86,.75],[5.2,4.74,1.14,1],[3.9,6.4,.9],[-6.7,3.2,1.12,1],[-8,2.4,.89],[-8.7,4.4],[-4,6.6,.92],[-2.65,7.5,1.12,1],[1.5,7.4,.94],[-10,1.8,.82,1]]
  for(const t of trees)tree(...t)
  const protectedSpots=[...wildlife.map(([id,x,z])=>[x,z]),...caches,[20,-24],[20,-22]]
  for(let k=1;k<4;k++){
    const [x,z]=islands[k],placed=[]
    for(let i=0;i<160&&placed.length<18;i++){
      const a=x+rand()*16-8,b=z+rand()*16-8
      if(coast(a,b)<.95||path(a,b)<2||Math.hypot(a-x,b-z)<3.5||[...placed,...protectedSpots].some(([u,v])=>Math.hypot(a-u,b-v)<2.2))continue
      placed.push([a,b]);tree(a,b,.7+rand()*.43,k===2&&rand()<.69?2:k===3?3:1)
    }
  }
  function rock(x,z,s){
    shade(x,z,s*.68,s*.5)
    box(x,0,z,s,.48*s,.76*s,'#829295');box(x-.06*s,.46*s,z,.69*s,.18*s,.57*s,'#b7c2b5')
    box(x+.5*s,0,z+.26*s,.38*s,.23*s,.38*s,'#98a8a6')
    block(x,z,s,.67*s)
  }
  for(const [x,z,s] of [[-2.2,2.7,.65],[4.9,-2,.74],[6.2,2.6,.78],[1.7,-4,.5],[-7.24,-.35,.58],[3,5.6,.94],[-5.6,3.9,.7],[16,5,.8],[23,2.5,1],[-2,-23,.9],[17,-24,.8],[23,-24,.8]])rock(x,z,s)
  for(const [xx,zz] of islands) for(let i=0;i<1050;i++){
    const x=xx+rand()*20-10,z=zz+rand()*19-9,l=coast(x,z)
    if(l<.1||path(x,z)<1.23||onBridge(x,z)||!pass(x,z))continue
    if(region(x,z)===1&&l<2.6)continue
    const flower=rand()<.23
    if(!flower&&rand()<.56)continue
    shade(x,z,.22,.13,.11)
    const c=pick(['#ff7166','#fffbe7','#ffe243','#ff9665','#fffbe7'])
    for(let j=-1;j<=1;j++){
      const h=.09+rand()*.22,k=z+rand()*.16
      box(x+j*.096,.005,k,.087,h,.085,pick(['#60b944','#4caa47','#91d535','#b6df49']))
      if(flower&&j===0){
        box(x,h,k,.18,.12,.17,c);box(x,h+.12,k,.08,.038,.08,'#ffc532')
      }
    }
  }
  r.plane(water.canvas,-.68,2);r.plane(ground.canvas,0,1);r.finish()
  return {pass,floor:(x,z)=>onBridge(x,z)?.115:.018}
}
