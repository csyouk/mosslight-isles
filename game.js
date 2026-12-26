import {renderer} from './renderer.js'
import {world,region,islands,wildlife,caches,bridges,coast} from './world.js'
import {creature} from './creatures.js'
import {hero,ranger} from './hero.js'
import {art} from './art.js'
import {kinds,strong,mon,fresh,bond,damage,gain} from './rules.js'
import {route} from './navigation.js'

const $=q=>document.querySelector(q)
const scene=$('#scene'),overlay=$('#overlay'),hud=$('#hud'),prompt=$('#prompt')
let r
try{r=renderer(scene)}catch(error){document.body.textContent=error.message;throw error}
const {pass,floor}=world(r)
const key='mosslight.save.1'
let s=fresh(),volatile=false
try{
  const save=JSON.parse(localStorage.getItem(key))
  if(save?.team?.length&&pass(save.x,save.z))s=save
}catch{volatile=true}
function persist(){
  try{localStorage.setItem(key,JSON.stringify(s))}catch{volatile=true}
}
const active=()=>s.team[s.active],has=id=>s.team.some(a=>a.id===id)
const name=m=>kinds[m.id][0]
const icons=Object.fromEntries(['book','gear','sun','star','bag','chest','gem','fruit','mark'].map(k=>[k,art(k)]))
document.querySelectorAll('[data-icon]').forEach(e=>e.append(icons[e.getAttribute('data-icon')]))
const images=new WeakMap()
function img(cv){
  if(!images.has(cv))images.set(cv,cv.toDataURL())
  return '<img alt="" src="'+images.get(cv)+'">'
}
const face=id=>img(creature(id))
const music=new Audio('./island.m4a')
music.loop=true;music.volume=.32
function play(){
  if(!s.muted&&music.paused&&!document.hidden)music.play().catch(()=>{})
}
addEventListener('pointerdown',play)
addEventListener('keydown',play)
let toastTimer
function toast(msg){
  const t=$('#toast')
  t.textContent=msg;t.hidden=false;clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>t.hidden=true,2300)
}
let yaw=.35,angle=yaw,zoom=1,dir='down',page='',fight=null,busy=false,near=null
let line=[],target=null,joy=[0,0],walk=0,keys=new Set(),then=0,saveTimer=0
let petX=s.x-1.32,petZ=s.z+.15
const info=m=>`<div class="info"><div class="row"><span class="name">${name(m)}</span><span class="level">Lv.${m.lv}</span></div><div class="bar"><div style="width:${100*m.hp/m.max}%;background:${m.hp<=m.max*.25?'#fa7754':'#54d986'}"></div></div><div class="hp row"><span>HP</span><span>${m.hp} / ${m.max}</span></div></div>`
function refresh(){
  $('#status').innerHTML='<div class="portrait">'+face(active().id)+'</div>'+info(active())
  $('#quest span').innerHTML=has(7)?(s.team.length===8?'도감 완성! <em>8 / 8</em>':'정령 도감 채우기 <em>'+s.team.length+' / 8</em>'):s.team.length>=4?'별빛 신전 찾아가기':'새 친구 만나기 <em>'+(s.team.length-1)+' / 3</em>'
  persist()
}
refresh()
const btn=(act,text,cls='',off=false)=>'<button class="btn '+cls+'" data-act="'+act+'" '+(off?'disabled':'')+'>'+text+'</button>'
function stop(){keys.clear();line=[];target=null;resetStick()}
function openPage(id,title,html){
  stop();prompt.hidden=true;page=id;hud.hidden=true;overlay.hidden=false;overlay.className=''
  overlay.innerHTML='<section class="card" role="dialog" aria-label="'+title+'"><div class="row head"><h2>'+title+'</h2><button class="close" data-act="close" aria-label="닫기">×</button></div>'+html+'</section>'
}
function close(){
  if(fight){battleView();return}
  page='';overlay.hidden=true;overlay.innerHTML='';hud.hidden=false;refresh()
}
function settings(){
  openPage('settings','설정',`<p>모스라이트 · 별빛섬 탐험대</p>
  <div class="stack">
  ${btn('sound','배경음악 '+(s.muted?'꺼짐':'켜짐'),s.muted?'':'green')}
  <div class="row">${btn('out','− 축소')}<span>시점 ${Math.round(100/zoom)}%</span>${btn('in','＋ 확대')}</div>
  ${btn('camera','기본 시점으로 돌아가기')}
  ${btn('help','조작법과 탐험 안내')}
  ${btn('reset','처음부터 다시 시작')}
  <small>${volatile?'저장 공간에 접근할 수 없습니다.':'진행 상황은 이 브라우저에 자동 저장됩니다.'}</small></div>`)
}
function team(){
  openPage('team','동료 선택',`<div class="items">${s.team.map((m,i)=>btn('choose:'+i,face(m.id)+info(m)+'<span class="small">'+(i===s.active?'동행 중':m.hp?'교체':'기절')+'</span>',i===s.active?'green':'',!m.hp||i===s.active)).join('')}</div>
  <div class="stack"><small>다음 레벨까지 ${active().lv>=20?'최고 레벨':10-active().xp+' XP'} · 전투에서 쓰러진 친구는 마을에서 회복해요.</small></div>`)
}
function dex(id=active().id){
  openPage('dex','정령 도감　'+s.team.length+' / 8',`<div class="grid">${kinds.map(([n],i)=>btn('dex:'+i,face(i)+(has(i)||s.seen.includes(i)?n:'???'),(id===i?'gold ':'')+(!has(i)?'mystery':''))).join('')}</div>
  <div class="details"><h3>${has(id)||s.seen.includes(id)?kinds[id][0]+' · '+kinds[id][1]:'아직 만나지 못한 정령'}</h3>
  <p>${has(id)?kinds[id][3]:'발견 지역 · '+(id===7?'별빛 신전':id===2||id===6?'산호 해변':id===3?'꽃구름 숲':'새싹 마을')}</p>
  ${has(id)?'<p class="small">특기 · '+kinds[id][2]+'</p>':''}</div><div class="stack">${btn('team','동료 선택','green')}</div>`)
}
function bag(){
  openPage('bag','탐험 가방',`<div class="items">
  ${btn('fruit',img(icons.fruit)+'<div>햇살열매 × '+s.fruit+'<br><small>동행 중인 친구의 HP 25 회복</small></div><span>사용</span>','',!s.fruit||active().hp===active().max)}
  <div class="btn">${img(icons.gem)}<div>인연석 × ${s.gems}<br><small>전투 중 야생 정령과 친구가 됩니다.</small></div></div></div>
  <div class="stack">${btn('home','새싹 마을로 귀환','green')}<small>마을의 루미 박사에게서 회복과 보급을 받을 수 있어요.</small></div>`)
}
function doctor(){
  openPage('doctor','루미 박사',`<div class="row"><div style="width:80px">${img(ranger())}</div><p>어서 와! 친구들을 돌봐 줄게. 인연석과 열매가 부족하면 내게 와.</p></div>
  <div class="stack">${btn('heal','모두 회복하고 보급받기','green')}${btn('quest','섬에 대해 물어보기')}</div>`)
  $('.card img').style.width='64px'
}
function heal(){
  for(const m of s.team)m.hp=m.max
  s.fruit=Math.max(3,s.fruit);s.gems=Math.max(5,s.gems)
}
function home(){
  s.x=0;s.z=0;petX=-1.32;petZ=.15;angle=yaw=.35;dir='down'
  heal();close();toast('새싹 마을에서 모두 회복했어요!')
}
function quest(){
  const n=s.team.length
  openPage('quest',has(7)?'별빛섬의 수호자':n>=4?'별빛 신전의 비밀':'새 친구 만나기',`<p>${has(7)?'별하늘이 다시 별빛을 밝혔어요! '+(n===8?'여덟 정령의 이야기를 모두 모았어요.':'아직 만나지 못한 정령의 흔적을 찾아보세요.'):n>=4?'동료들이 모였어요! 북동쪽 별빛 신전에서 별하늘에게 도전하세요.':'야생 정령에게 다가가서 말을 걸어 보세요. 세 종류의 새 친구를 만나면 북동쪽 별빛 신전의 수호자가 깨어납니다.'}</p>
  <div class="stack"><p class="details">HP가 절반 이하일 때 인연석을 쓰면 반드시 친구가 됩니다. 쓰러뜨린 정령도 잠시 후 다시 나타나요.</p>
  ${btn('map','섬 지도 열기','green')}${btn('help','조작법 보기')}</div>`)
}
function help(){
  openPage('help','탐험 안내',`<p>걸어갈 곳이나 정령을 누르면 자동으로 이동해요. 화면을 드래그하면 섬을 돌려 볼 수 있어요.</p>
  <div class="stack"><p class="details">WASD / 방향키　이동<br>Q · E　카메라 회전<br>Space / Enter　상호작용<br>M　지도　 C　도감　 B　가방<br>Esc　뒤로 / 설정</p>
  <p>전투에서 특기를 쓰면 두 턴 동안 다시 쓸 수 없어요. 풀은 물에, 물은 불에, 불은 풀에 강해요. 번개는 물에, 달은 번개에 강합니다.</p>
  ${btn('quest','현재 목표 보기','gold')}</div>`)
}
function useFruit(){
  if(!s.fruit||active().hp>=active().max)return
  s.fruit--;active().hp=Math.min(active().max,active().hp+25)
  close();toast('햇살열매로 체력을 회복했어요.')
}
const npc={x:-4.8,z:-.77,text:'루미 박사',act:doctor}
const signs=[{x:2.1,z:-.94,text:'이정표 읽기',act:map},{x:-1.62,z:-6.4,text:'이정표 읽기',act:map}]
const wild=wildlife.map(([id,x,z,lv],i)=>({x,z,id,lv,i,text:kinds[id][0]+' Lv.'+lv,act:()=>encounter(i)}))
const loot=caches.map(([x,z],i)=>({x,z,i,text:'보물 상자 열기',act:()=>{
  if(s.found.includes(i))return
  s.found.push(i);s.fruit+=2;s.gems+=3;refresh();toast('인연석 3개와 햇살열매 2개를 찾았어요!')
}}))
const present=m=>!(s.rest[m.i]>Date.now())&&!(m.id===7&&has(7))
function objects(){return [npc,...wild.filter(present),...loot.filter(c=>!s.found.includes(c.i)),...signs]}
const dist=o=>Math.hypot(s.x-o.x,s.z-o.z)
function interact(){
  if(near&&dist(near)<1.96){stop();near.act();near=null}
  else toast('정령이나 보물 상자에 가까이 가세요.')
}

function encounter(i){
  const o=wild[i]
  prompt.hidden=true
  if(!present(o))return
  if(o.id===7&&s.team.length<4){quest();return}
  if(!s.seen.includes(o.id))s.seen.push(o.id)
  stop()
  fight={i,enemy:mon(o.id,o.lv),turn:0,cool:{},msg:'야생 정령 '+o.text+' 등장! HP를 절반까지 줄이고 인연석을 써 보세요.'}
  battleView()
}
function battleView(hit=''){
  page='battle';overlay.hidden=false;hud.hidden=true;overlay.className='battle'
  const a=active(),e=fight.enemy,cd=fight.cool[a.id]||0,rate=bond(e.hp,e.max)
  const special=strong[kinds[a.id][1]]===kinds[e.id][1]
  const attack=(act,label,desc,color,disabled)=>btn(act,label+'<small>'+desc+'</small>',color,busy||disabled)
  overlay.innerHTML=`<section class="battlebox">
  <div class="field">
  <div class="panel foe">${info(e)}</div><div class="actor enemy ${hit==='enemy'?'hit':''}">${face(e.id)}</div>
  <div class="actor friend ${hit==='ally'?'hit':''}">${face(a.id)}</div><div class="panel ally">${info(a)}</div>
  </div>
  <div class="panel console">
    <p role="status">${fight.msg}</p>
    <div class="actions">
    ${attack('strike','몸통박치기',damage(a,e,false)+' 피해','')}
    ${attack('skill',kinds[a.id][2],cd?cd+'턴 대기':(special?'효과↑ ':'')+damage(a,e,true)+' 피해','green',cd)}
    ${attack('catch','인연석',has(e.id)?'이미 동료':'성공 '+rate+'% · '+s.gems+'개','gold',!s.gems||has(e.id))}
    ${attack('potion','햇살열매','HP +25 · '+s.fruit+'개','',!s.fruit||a.hp===a.max)}
    ${attack('team','교체','동료 '+s.team.length,'',!s.team.some(m=>m!==a&&m.hp))}
    ${attack('run','도망','탐험으로','')}
    </div></div></section>`
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function turn(action){
  if(!fight||busy)return
  const {enemy:e,cool}=fight,a=active()
  if(action==='run'){fight=null;close();toast('무사히 도망쳤어요.');return}
  busy=true
  for(const id in cool)cool[id]=Math.max(0,cool[id]-1)
  if(action==='catch'){
    s.gems--
    if(Math.random()*100<bond(e.hp,e.max)){
      fight.msg='인연석이 빛나기 시작했어요!'
      battleView()
      $('.field').classList.add('bond')
      $('.field').insertAdjacentHTML('beforeend','<div class="crystal">'+img(icons.gem)+'</div>')
      await wait(900)
      finish(true);return
    }
    fight.msg='인연석에서 빠져나왔어요! HP를 더 낮춰 보세요.'
  }else if(action==='potion'){
    s.fruit--;a.hp=Math.min(a.hp+25,a.max)
    fight.msg='햇살열매로 '+name(a)+'의 HP를 회복했어요.'
  }else{
    const skill=action==='skill',d=damage(a,e,skill)
    if(skill)cool[a.id]=2
    e.hp=Math.max(0,e.hp-d)
    fight.msg=name(a)+'의 '+(skill?kinds[a.id][2]:'몸통박치기')+'! '+d+' 피해를 줬어요.'
  }
  battleView(action==='strike'||action==='skill'?'enemy':'')
  await wait(540)
  if(!e.hp){finish(false);return}
  fight.turn++
  const power=fight.turn%3===0
  const d=Math.round(damage(e,a,power)*(e.id===7?.84:.67))
  a.hp=Math.max(0,a.hp-d)
  fight.msg+= ' '+name(e)+'의 '+(power?kinds[e.id][2]:'반격')+'! HP −'+d
  battleView('ally')
  await wait(360)
  busy=false
  if(!a.hp){
    const next=s.team.findIndex(m=>m.hp>0)
    if(next<0){
      fight=null
      openPage('lost','잠시 쉬어 가요','<p>모두 지쳐서 루미 박사가 마을로 데려다줬어요. 회복하고 다시 도전하세요!</p><div class="stack">'+btn('home','마을에서 회복하기','green')+'</div>')
      s.x=s.z=0;heal();persist();return
    }
    s.active=next;fight.msg=name(a)+' 기절! '+name(active())+' 교대!'
  }else if(e.hp<=e.max/2&&!has(e.id)){
    fight.msg+=' 지금 인연석을 쓰면 성공률 100%!'
  }
  persist();battleView()
}
function finish(caught){
  const e=fight.enemy,a=active(),boss=e.id===7
  const xp=boss?10:5,leveled=gain(a,xp)
  if(caught){e.hp=e.max;s.team.push(e)}
  else {s.wins++;s.gems++;s.fruit++}
  s.rest[fight.i]=Date.now()+(boss?15000:60000)
  fight=null;busy=false;refresh()
  const title=caught?(boss?'별빛섬에 빛이 돌아왔어요!':'새 친구를 만났어요!'):'전투 승리!'
  const result=caught?(boss?'별하늘과 유대를 맺어 네 섬의 별빛을 되찾았습니다. 탐험을 계속하며 도감을 완성하세요!':name(e)+' 합류! 이제 함께 탐험할 수 있어요.'):(boss?'15초 뒤에 별하늘에게 다시 도전해 인연석을 사용해 보세요. ':'')+'인연석과 햇살열매를 하나씩 얻었어요.'
  openPage('result',title,`<div style="display:grid;justify-items:center;gap:12px;text-align:center"><div class="reward">${face(caught?e.id:a.id)}</div><p>${result}</p><p class="small">${name(a)}　+${xp} XP　${leveled?'레벨 상승! Lv.'+a.lv:''}</p></div><div class="stack">${caught?btn('choose:'+(s.team.length-1),name(e)+' 동행하기','gold'):''}${btn('close','탐험 계속하기','green')}</div>`)
}
const actions={use:interact,close,team,bag,dex,quest,settings,help,home,fruit:useFruit,map,
  heal:()=>{heal();close();toast('모든 동료의 HP 회복과 보급을 마쳤어요!')},
  camera:()=>{angle=.35;zoom=1;close()},
  out:()=>{zoom=Math.min(1.32,zoom+.1);settings()},
  in:()=>{zoom=Math.max(.7,zoom-.1);settings()},
  sound:()=>{s.muted=!s.muted;if(s.muted)music.pause();else play();persist();settings()},
  choose:i=>{s.active=i;if(fight)fight.msg=name(active())+' 교대!';close()},
  reset:()=>openPage('reset','새 모험을 시작할까요?','<p>이 브라우저에 저장된 정령과 탐험 기록이 모두 사라집니다.</p><div class="stack">'+btn('close','기존 모험 계속하기','green')+btn('erase','기록 지우고 다시 시작')+'</div>'),
  erase:()=>{s=fresh();home()}
}
document.addEventListener('click',event=>{
  if(!(event.target instanceof Element))return
  const el=event.target.closest('[data-act]')
  if(el&&!busy){
    const [act,arg]=el.getAttribute('data-act').split(':')
    if(actions[act])actions[act](arg===undefined?undefined:Number(arg))
    else if(fight)turn(act)
  }else if(event.target===overlay&&!fight)close()
})
prompt.onclick=interact

const mapBase=document.createElement('canvas')
mapBase.width=192;mapBase.height=168
const mg=mapBase.getContext('2d'),mx=x=>(x+16)*4,my=z=>(z+31)*4
mg.fillStyle='#39b6d5';mg.fillRect(0,0,192,168)
for(let j=0;j<168;j+=2)for(let i=0;i<192;i+=2){
  const x=i/4-16,z=j/4-31,l=coast(x,z)
  if(l< -1)continue
  mg.fillStyle=l<0?'#70dedd':l<.85?'#ffe39a':['#85cf57','#a1da6a','#ea9bae','#789ba6'][region(x,z)]
  mg.fillRect(i,j,2,2)
}
mg.fillStyle='#c78851'
for(const [a,b,c,v] of bridges)if(v)mg.fillRect(mx(c)-3,my(a),6,(b-a)*4)
else mg.fillRect(mx(a),my(c)-3,(b-a)*4,6)
function drawMap(cv,big){
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false
  g.save()
  if(big)g.scale(3,3)
  else{
    g.fillStyle='#39b6d5';g.fillRect(0,0,128,128)
    g.translate(64,64);g.rotate(yaw);g.scale(1.23,1.23);g.translate(-mx(s.x),-my(s.z))
    $('#radar b').style.cssText='left:'+(50+Math.sin(yaw)*39)+'%;top:'+(50-Math.cos(yaw)*39)+'%'
  }
  g.drawImage(mapBase,0,0)
  const pin=(o,c,size)=>{
    const x=mx(o.x),y=my(o.z)
    g.fillStyle='#233248';g.beginPath();g.arc(x,y,size+1,0,7);g.fill()
    g.fillStyle=c;g.beginPath();g.arc(x,y,size,0,7);g.fill()
  }
  wild.filter(present).forEach(o=>pin(o,has(o.id)?'#b6c2d1':'#fff9dd',big?1.55:1.8))
  loot.filter(o=>!s.found.includes(o.i)).forEach(o=>pin(o,'#ffc033',1.6))
  pin(npc,'#4ef4ee',2)
  if(big){
    g.font='6px Neo';g.textAlign='center';g.lineWidth=1.8
    for(const [x,z,,,label] of islands){
      g.strokeStyle='#253243';g.strokeText(label,mx(x),my(z+4.5))
      g.fillStyle='#fff8de';g.fillText(label,mx(x),my(z+4.5))
    }
  }
  pin(s,'#f45d49',3.5)
  g.restore()
}
function map(){
  openPage('map','별빛섬 지도','<canvas id="bigmap" width="576" height="504"></canvas><p class="small">빨강 내 위치 · 흰색 새 정령 · 회색 동료 정령<br>노랑 보물 상자 · 하늘색 루미 박사</p><div class="stack"><p>가고 싶은 섬이나 표시를 누르면 이동해요.</p>'+btn('home','새싹 마을로 귀환','green')+'</div>')
  const cv=$('#bigmap')
  drawMap(cv,true)
  cv.onclick=e=>{
    const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*48-16,z=(e.clientY-b.top)/b.height*42-31
    const o=objects().find(o=>Math.hypot(o.x-x,o.z-z)<1.1)
    close();go(x,z,o)
  }
}
function go(x,z,o){
  target=o
  line=route(pass,s.x,s.z,o?.x??x,o?.z??z,o?1.35:.3)
  if(!line.length&&o&&dist(o)<1.96){target=null;o.act()}
  else if(!line.length)target=null
}
function resetStick(){
  joy=[0,0];$('#stick div').style.transform=''
}
const stick=$('#stick')
function steer(e){
  const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
  const h=Math.max(30,Math.hypot(x,y))
  joy=[x/h,y/h];$('#stick div').style.transform='translate('+30*joy[0]+'px,'+30*joy[1]+'px)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))steer(e)}
stick.onlostpointercapture=resetStick
let drag
scene.onpointerdown=e=>{scene.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,angle,moved:false}}
scene.onpointermove=e=>{
  if(!drag)return
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true
  if(drag.moved)angle=drag.angle+(e.clientX-drag.x)*.008
}
scene.onpointercancel=()=>drag=null
scene.onpointerup=e=>{
  if(drag&&!drag.moved&&!page){
    const a=e.clientX,b=e.clientY,[x,z]=r.toWorld(a,b)
    const o=objects().find(o=>{
      const [u,v]=r.project(o.x,o.z,.65)
      return Math.hypot(a-u,b-v)<Math.max(23,innerWidth/viewWidth*.77)
    })
    go(x,z,o)
  }
  drag=null
}
scene.onwheel=e=>zoom=Math.max(.7,Math.min(1.32,zoom+.001*e.deltaY))
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||busy)return
  const k=e.code
  if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
  if(page){
    if(e.repeat)return
    if(k==='Escape'&&page!=='battle')close()
    else if(k==='Enter'&&!fight)close()
    else if(page==='battle'&&/^Digit[1-6]$/.test(k))$('.actions').children[+k[5]-1].click()
    return
  }
  keys.add(k)
  if(e.repeat)return
  const act={KeyM:map,KeyC:dex,KeyB:bag,Escape:settings,Space:interact,Enter:interact,KeyT:team}[k]
  if(act){e.preventDefault();act()}
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{stop();persist()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){music.pause();persist()}else play()})

const down=k=>Number(keys.has(k))
function move(dt){
  angle+=(down('KeyQ')-down('KeyE'))*dt*2.1
  yaw+=(angle-yaw)*Math.min(1,dt*13)
  let u=down('KeyD')+down('ArrowRight')-down('KeyA')-down('ArrowLeft')+joy[0]
  let v=down('KeyS')+down('ArrowDown')-down('KeyW')-down('ArrowUp')+joy[1]
  const speed=dt*4.5,h=Math.max(1,Math.hypot(u,v))
  if(u||v){
    target=null;line=[]
    const [dx,dz]=r.vector(u/h*speed,v/h*speed)
    if(pass(s.x+dx,s.z))s.x+=dx
    if(pass(s.x,s.z+dz))s.z+=dz
  }else if(line.length){
    let left=speed
    while(left>0&&line.length){
      const [x,z]=line[0],dx=x-s.x,dz=z-s.z,l=Math.hypot(dx,dz)
      u=dx*Math.cos(yaw)-dz*Math.sin(yaw);v=dx*Math.sin(yaw)+dz*Math.cos(yaw)
      if(l<=left){s.x=x;s.z=z;line.shift();left-=l}
      else{s.x+=dx/l*left;s.z+=dz/l*left;left=0}
    }
    if(!line.length&&target){
      const o=target;target=null
      if(dist(o)<1.96)o.act()
    }
  }
  if(u||v){
    walk+=dt
    dir=Math.abs(u)>Math.abs(v)?u<0?'left':'right':v<0?'up':'down'
  }else walk=0
  const dx=s.x-petX,dz=s.z-petZ,l=Math.hypot(dx,dz)
  if(l>1.27){
    petX+=dx*(l-1.27)/l;petZ+=dz*(l-1.27)/l
  }
  s.clock=(s.clock+dt*1.5)%1440
  const night=Math.min(1,Math.max(0,(Math.abs(720-s.clock)-320)/100))
  scene.style.filter=night?'brightness('+(1-night*.29)+') hue-rotate('+(night*22)+'deg)':''
  $('.location i').style.filter=night>.5?'hue-rotate(165deg) saturate(.5)':''
  $('#time').textContent=[Math.floor(s.clock/60),Math.floor(s.clock%60)].map(n=>String(n).padStart(2,'0')).join(':')
  $('#where').textContent=islands[region(s.x,s.z)][4]
  const next=objects().filter(o=>dist(o)<1.96).sort((a,b)=>dist(a)-dist(b))[0]
  if(next!==near||!next||prompt.hidden){
    near=next;prompt.hidden=!near
    if(near)prompt.textContent=near.text+'　›'
  }
  saveTimer+=dt
  if(saveTimer>1){persist();saveTimer=0}
}
function dot(w,h,c){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h
  const ctx=cv.getContext('2d');ctx.fillStyle=c
  ctx.beginPath();ctx.ellipse(w/2,h/2,w/2,h/2,0,0,7);ctx.fill()
  return cv
}
const shadow=dot(18,14,'#24314766'),smoke=dot(9,9,'#fff6dc'),pollen=dot(4,4,'#fff7ae')
let viewWidth=21
function resize(){
  const scale=Math.max(1.25,Math.min(2.75,Math.max(innerWidth/760,innerHeight/510)))
  scene.width=Math.round(innerWidth/scale);scene.height=Math.round(innerHeight/scale)
}
addEventListener('resize',resize);resize()
function paint(t){
  const ratio=innerWidth/innerHeight
  viewWidth=Math.max(10,Math.min(21,ratio*15.8),ratio*10)*zoom
  r.begin(s.x,s.z,yaw,.65,viewWidth,t)
  const visible=(x,z)=>Math.hypot(s.x-x,s.z-z)<viewWidth*(ratio<1?1.95:1.15)
  function actor(cv,x,z,w,h,bob=0,flip=false){
    const y=floor(x,z)
    r.sprite(shadow,x,z,w*.66,w*.42,y,true)
    r.sprite(cv,x,z,w,h,y+.012+bob,false,flip)
  }
  for(const c of loot)if(visible(c.x,c.z)&&!s.found.includes(c.i)){
    actor(icons.chest,c.x,c.z,.89,.69)
    r.sprite(icons.star,c.x,c.z,.33,.33,1+Math.sin(t*3)*.05)
  }
  for(const o of wild){
    if(!visible(o.x,o.z)||!present(o))continue
    const w=o.id===7?2.2:1.25,j=t+o.i*3
    actor(creature(o.id,Math.floor(j*2)%2),o.x,o.z,w,w,(o.id===3?.27:0)+Math.max(0,Math.sin(j*3))*.09,o.x<s.x)
    if(o.id===7&&s.team.length<4)r.sprite(icons.star,o.x,o.z,.48,.48,2.92)
  }
  if(visible(npc.x,npc.z)){
    actor(ranger(),npc.x,npc.z,1.16,1.45)
    r.sprite(icons.mark,npc.x,npc.z,.45,.55,2.05+Math.sin(t*3)*.07)
    for(let i=0;i<3;i++){
      const v=(t*.37+i/3)%1,j=.3+v*.48
      r.sprite(smoke,-3.64+v*.84,-4.25,j,j,4.54+v*2)
    }
  }
  if(line.length){
    const [x,z]=line.at(-1)
    r.sprite(icons.mark,x,z,.42,.55,.25+Math.sin(t*5)*.08)
  }
  for(let i=0;i<58;i++){
    const x=(i*17.03+t*.28)%25-12,z=(i*9.01+t*.12)%19-9
    if(Math.sin(t*1.9+i)>.09)r.sprite(pollen,x,z,.068,.068,.42+Math.cos(i*1.6+t)*.35)
  }
  const petSize=active().id===7?1.53:1.22
  actor(creature(active().id,Math.floor(t*2)%2),petX,petZ,petSize,petSize,walk?Math.abs(Math.sin(walk*11))*.15:.035*Math.sin(t*3)+.04,petX<s.x)
  actor(hero(dir,[0,1,0,2][Math.floor(walk*10)%4]),s.x,s.z,1.31,1.64)
  drawMap($('#radar canvas'),false)
}
function frame(ms){
  const dt=Math.min((ms-then)/1000,.05);then=ms
  if(!page){move(dt);redraw=true}
  if(!page||redraw){paint(ms/1000);redraw=false}
  requestAnimationFrame(frame)
}
let redraw=true
addEventListener('resize',()=>redraw=true)
scene.addEventListener('webglcontextrestored',()=>location.reload())
scene.addEventListener('webglcontextlost',e=>{e.preventDefault();persist()})
paint(0);requestAnimationFrame(frame)
