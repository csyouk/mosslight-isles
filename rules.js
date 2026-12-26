export const kinds=[
  ['잎사리','풀','잎새바람','귀에 핀 꽃으로 바람의 방향을 읽는다.'],
  ['모닥이','불','불꽃뒹굴기','잘 때는 꼬리의 불씨를 배에 품는다.'],
  ['방울손','물','물방울 펀치','물거품 속에 작은 조개를 모아 둔다.'],
  ['달나비','달','달빛 춤','보름달이 뜨면 날개 무늬가 빛난다.'],
  ['찌요','번개','우레날개','깜짝 놀라면 깃털 끝에서 번개가 튄다.'],
  ['꽃토리','풀','꽃비','봄을 닮은 향기로 길 잃은 친구를 부른다.'],
  ['파도랑','물','파도집게','파도 소리에 맞춰 집게로 박자를 탄다.'],
  ['별하늘','별','유성우','오래전 사라진 별을 지키는 섬의 수호자.']
]
export const strong={풀:'물',물:'불',불:'풀',번개:'물',달:'번개',별:'달'}
export function mon(id,lv){
  const max=22+lv*5+(id===7?12:0)
  return {id,lv,max,hp:max,xp:0}
}
export function fresh(){
  return {x:0,z:0,team:[mon(0,4)],active:0,gems:7,fruit:4,found:[],rest:{},seen:[0],wins:0,muted:false,clock:562}
}
export function bond(hp,max){
  return hp<=max/2?100:Math.round(25+120*(1-hp/max))
}
export function damage(src,tgt,special){
  const bonus=strong[kinds[src.id][1]]===kinds[tgt.id][1]
  return Math.round((5+src.lv*1.2)*(special?(bonus?1.95:1.6):1))
}
export function gain(pal,amount){
  pal.xp+=amount
  if(pal.xp<10||pal.lv>=20)return false
  pal.xp-=10;pal.lv++;pal.max+=5;pal.hp=Math.min(pal.max,pal.hp+10)
  return true
}
