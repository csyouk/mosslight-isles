const icons={
  sun:[
  '.......oo.......','...o...yy...o...','..oyo......oyo..','...o..oooo..o...',
  '.....oywwyo.....','....oywyygyo....','o..oywyyyyygo..o','oy.owyyyyyygo.yo',
  'oy.oyyyyygggo.yo','o..ogygygggro..o','....oggggrro....','.....orrroo.....',
  '...o..oooo..o...','..oyo......oyo..','...o...yy...o...','.......oo.......'],
  book:[
  '................','.....ooooooooo..','...oowwwwwwwwwo.','..oowhhhhhhhhoo.',
  '..oeeeeeeeeeeo..','..oderdddddddoo.','..odedddyydddoo.','..odedyywyyddoo.',
  '..odedyywyyddoo.','..odedddyydddoo.','..odeddddddddoo.','..oeerrrrrrrroo.',
  '..oowwwwwwwwwo..','...ohhhhhhhhhoo.','....oooooooooo..','................'],
  bag:[
  '......oooo......','.....obbbbo.....','....oowoowoo....','...ooggggggoo...',
  '..ogyyyyyyyyao..','..oyggggggggao..','..oggaaaaaggao..','.oaooobbbboooao.',
  '.ogaoohwwhooaao.','.ogoaaohhoaaogo.','.oaoggggggggoao.','.oboyggggggaobo.',
  '.obogaabbaaaooo.','..oaaaahhaaaao..','...obbbbbbbbo...','....oooooooo....'],
  gear:[
  '......oooo......','.....owwwwo.....','..oo.owhhho.oo..','.owwooihhhhohho.',
  '.owhhhhhhhhhhho.','..ohhhoooohhho..','.owhho....ohhho.','owhhho....ohhhio',
  'ohhhho....ohhhio','oiihho....ohiioo','..ohhhoooohhio..','.ohhihhhhhhhiio.',
  '.ohiiihhhhiihio.','..oo.oiihio.oo..','.....oiiiio.....','......oooo......'],
  star:[
  '......oo......','.....oyyo.....','.....oyyo.....','....oywwyo....','oooooywwyooooo','oywwwwyyyyyygo',
  '.oywyyyyyyggo.','..oyyyyyyggo..','...oyyyyygo...','...oyyyyggo...','..oyyygggggo..','..oyggoogggo..','..ogo....ogo..','..oo......oo..'],
  chest:['..oooooooooo..','.oggggggggggo.','ogyyaaaaaayygo','ogoobbbbbboogo','ogaaaooooaaago','oooooywwyooooo','ogaaooyyooaago','ogyyaaooaayygo','ogaaaaaaaaaago','oooooooooooooo'],
  gem:['.....oo.....','....oWWo....','...oWttto...','..oWttttto..','.oWttttpppo.','oWWttttppppo','oWtttttppppo','.otttppppqo.','..ottppqqo..','...oppqqo...','....oqqo....','.....oo.....'],
  fruit:['......oooo..','..oo.olllo..','...oolloo...','..oooboooo..','.oerrbrdddo.','oewwrrrrdddo','oewrrrrrdddo','oerrrrrrdddo','.odrrrrdddo.','..oddddddo..','...oooooo...'],
  mark:['..ooooo..','.owwwwwo.','owwyyywwo','owyyyyywo','owyygyywo','.owygywo.','..owgwo..','...owo...','....o....']
}
const palette={o:'#293145',y:'#ffe35e',g:'#ffab32',a:'#d47a36',b:'#8b4d39',w:'#fff7d3',r:'#fa7854',e:'#ffab77',d:'#ce4746',h:'#aec9d0',i:'#7693a2',l:'#75c854',W:'#e8feff',t:'#65ecde',p:'#358bdc',q:'#4d4b9f'}
export function art(name){
  const rows=icons[name],cv=document.createElement('canvas')
  cv.width=rows[0].length;cv.height=rows.length
  const g=cv.getContext('2d')
  rows.forEach((row,y)=>[...row].forEach((c,x)=>{
    if(palette[c]){g.fillStyle=palette[c];g.fillRect(x,y,1,1)}
  }))
  return cv
}
