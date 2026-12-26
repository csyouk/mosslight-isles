// All shapes are drawn on an integer grid. One-pixel stepped edges are intentional.
const sprites = new Map()
const palettes = [
  '193951 206064 229b7c 42cc83 82ec96 c1ffa7',
  '47283e 912e3e c4403e f36b36 ffa345 ffd36a',
  '202e54 2c4888 2c76c7 3ba5ed 71d8ff c4f5ff',
  '35264d 583985 8659c7 b283f3 dba4fb fcdffe',
  '522e40 b45b37 e88a22 ffc82c ffea69 fffabb',
  '512c4b 9e3d72 cb5681 f688a1 ffb5bf ffe5dc',
  '1d3255 244e78 1b8c9d 26bbaa 50e5bd a5ffe4',
  '211d46 30286a 493ea1 6755d2 9580ff d0afff',
].map(s => s.split(' ').map(c => '#' + c))

export function creature(id, frame = 0) {
  frame &= 1
  const key = id * 2 + frame
  if (sprites.has(key)) return sprites.get(key)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 40
  const ctx = canvas.getContext('2d')
  const [ink, deep, shade, base, light, glint] = palettes[id]
  const milk = '#fff5cf', cream = '#ffe1a4', biscuit = '#d9976a', blush = '#ff8c89'
  const gold = '#ffbb35', sun = '#fff384', rose = '#fa5662', white = '#fffefe'
  function rect(c, x, y, w=1, h=1) {
    ctx.fillStyle=c
    ctx.fillRect(x,y,w,h)
  }
  function oval(c,x,y,a,b=a) {
    for(let j=-b;j<=b;j++){
      const half = Math.floor((a+.5)*Math.sqrt(1-(j/(b+.5))**2))
      rect(c,x-half,y+j,half*2+1)
    }
  }
  function poly(c, ...p) {
    // Scanline fill, including horizontal and vertical contour pixels.
    for (let y=0;y<40;y++) {
      const cuts=[]
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        const x0=p[j],y0=p[j+1],x1=p[i],y1=p[i+1]
        if ((y0>y)!==(y1>y)) cuts.push(x0+(x1-x0)*(y-y0)/(y1-y0))
      }
      cuts.sort((a,b)=>a-b)
      for(let i=0;i<cuts.length;i+=2)
        rect(c, Math.round(cuts[i]),y,Math.round(cuts[i+1])-Math.round(cuts[i])+1)
    }
  }
  function eye(x,y,c=shade) {
    oval(ink,x,y,2,3)
    rect('#211d37',x-1,y-2,3,5)
    rect(c,x-1,y+1,3,1)
    rect(light,x,y+2)
    rect(white,x-1,y-2,2,2)
    rect(white,x+1,y)
  }
  function flower(x,y) {
    for(const [a,b] of [[0,-2],[-2,0],[2,0],[-1,2],[1,2]]) oval('#b5374c',x+a,y+b,2)
    for(const [a,b] of [[0,-2],[-2,0],[2,0],[-1,2],[1,2]]) {
      oval('#ff743a',x+a,y+b,1)
      rect('#ffb44d',x+a,y+b-1)
    }
    oval('#ffdf51',x,y,1)
    rect('#fffaa1',x-1,y-1)
  }
  function star(x,y,c=sun) {
    rect(c,x,y-3,1,7)
    rect(c,x-2,y,5)
    rect(c,x-1,y-1,3,3)
    rect(white,x,y)
  }
  function paws(x,y,fur=base,tip=milk) {
    oval(ink,x,y,4,3)
    oval(fur,x,y,3,2)
    oval(tip,x-1,y+1,2,1)
    rect(cream,x-1,y+2)
  }
  function belly(x,y) {
    oval(ink,x,y,9,8)
    oval(shade,x,y,8,7)
    oval(base,x-1,y-1,7,6)
    oval(cream,x-2,y,5,6)
    oval(milk,x-3,y,4,5)
    paws(x-6,35)
    paws(x+4,35)
    oval(deep,x+5,y,3,4)
    oval(light,x+5,y-1,2,3)
    oval(milk,x+4,y+1,2,1)
  }
  function face(x,y,w=12,h=9) {
    oval(ink,x,y,w+1,h+1)
    oval(shade,x,y,w,h)
    oval(base,x-1,y-1,w-1,h-1)
    oval(light,x-2,y-3,w-3,h-3)
    rect(glint,x-6,y-h+2,4)
    rect(glint,x-7,y-h+3,2)
  }
  function smile(x,y) {
    rect(ink,x-1,y,3)
    rect(ink,x,y+1)
    rect(ink,x-2,y+2,2)
    rect(ink,x+1,y+2,2)
    rect(ink,x-3,y+1)
    rect(ink,x+3,y+1)
  }
  if(id===0) {
    const t=frame*2
    // The tail and both ears turn into budding leaves.
    poly(ink,23,27,28,23,34,20-t,38,16-t,39,27,36,32,30,36,22,35)
    poly(shade,24,28,30,24,37,19-t,37,28,34,32,28,35,23,34)
    poly(light,26,28,35,22-t,37,20-t,35,27,29,32,25,32)
    poly(milk,32,24-t,37,19-t,37,25-t,36,27-t,34,25-t,33,27-t)
    belly(19,30)
    for(const s of [-1,1]){
      const x=17+s*9, Y=s===1 ? 2+t : 3
      poly(ink,x-s*6,15,x-s*5,9,x-s*2,Y+3,x+s*5,Y,x+s*6,10,x+s*4,15,x,20)
      poly(shade,x-s*5,15,x-s*3,8,x+s*4,Y+2,x+s*5,10,x+s*2,15,x,17)
      poly(light,x-s*4,12,x-s*2,8,x+s*4,Y+2,x+s*3,8,x,13)
      poly(deep,x-s*2,14,x+s*3,Y+5,x+s*2,12,x,17)
      rect(glint,x-s*2,9,2)
    }
    face(17,19,12,10)
    poly(ink,6,19,2,21,5,23,2,24,8,29,16,31,25,29,32,24,29,23,31,20,23,21)
    poly(cream,8,20,4,21,8,24,5,24,9,28,16,30,24,28,30,24,26,24,29,21,22,20)
    poly(milk,7,20,5,21,9,24,6,24,11,27,17,29,24,26,28,24,25,23,28,21,19,21,16,19,13,21)
    poly(shade,12,11,19,11,16,16)
    poly(glint,13,11,18,11,16,14)
    eye(10,19); eye(22,19)
    rect(blush,7,23,3); rect(blush,23,23,3)
    smile(16,23)
    flower(26,11+t)
  } else if(id===1) {
    const t=frame*2
    poly(ink,24,30,29,24,28,20,33,14-t,33,19-t,37,15,39,24,38,30,31,36,23,36)
    poly(base,25,30,31,24,30,20,32,18-t,33,22,36,19,38,24,36,30,31,34,26,35)
    poly(gold,30,27,34,23,35,26,37,22,36,28,33,31)
    poly(sun,31,28,34,26,35,28,33,30)
    poly(deep,26,29,29,26,35,33,32,35)
    belly(18,30)
    for(const x of [7,26]){
      oval(ink,x,12,6,7)
      oval(cream,x,12,5,6)
      oval(deep,x,12,4,4)
      oval(blush,x,13,3,3)
    }
    face(16,19,13,10)
    poly(ink,11,11,14,7,13,4+frame,17,6,20,2+frame,22,6,21,12)
    poly(gold,12,12,16,8,15,6+frame,18,8,20,5+frame,21,8,19,13)
    poly(sun,14,12,18,8,18,11,20,9,18,13)
    for(const s of [-1,1]){
      const x=15+6*s
      poly(deep,x-4*s,18,x-s,16,x+4*s,18,x+6*s,24,x+4*s,27,x,26,x-3*s,22)
      poly(milk,x+4*s,21,x+7*s,20,x+6*s,24,x+3*s,26,x+4*s,23,x+2*s,23)
      oval(milk,x-1*s,15,2,1)
      eye(x,20,gold)
    }
    oval(cream,15,24,5,3)
    oval(milk,15,23,4,2)
    smile(15,22)
    rect(ink,13,31,8,2)
    oval(gold,17,32,2)
    rect(sun,16,31,2)
  } else if(id===2) {
    const t=frame*2
    poly(ink,22,31,29,29,31,24,29,21-t,34,22-t,38,18-t,39,26,35,32,29,36,22,36)
    poly(shade,24,32,31,30,33,24,37,21-t,38,26,34,31,29,35,24,35)
    poly(light,32,28,33,24,31,23-t,34,24-t,37,21-t,37,26,35,28)
    belly(19,30)
    for(const x of [6,27]){
      oval(ink,x,15,5)
      oval(light,x,15,4)
      oval(deep,x,15,3)
      oval(blush,x,15,2)
    }
    face(16,18,12,10)
    poly(ink,11,10,17,3+t,23,1+t,21,6+t,26,5+t,22,12)
    poly(base,13,10,18,4+t,21,3+t,19,8+t,24,6+t,21,11)
    poly(glint,13,10,18,4+t,20,4+t,18,8+t,20,8+t,17,11)
    oval(cream,15,23,10,5)
    oval(milk,15,22,9,4)
    oval(milk,10,21,5,4)
    oval(milk,20,21,5,4)
    eye(9,18); eye(21,18)
    rect(blush,6,22,3); rect(blush,22,22,3)
    for(const x of [10,19]) {rect(biscuit,x,23); rect(biscuit,x+1,24)}
    smile(15,22);rect(deep,13,21,5);rect(white,14,21)
    rect(ink,1,22,4);rect(ink,25,22,5)
    rect(ink,2,25,4);rect(ink,24,25,4)
    oval(deep,16,31,4,3);oval(gold,16,31,3,2);rect(sun,15,30,3)
    rect(biscuit,16,32,1,2)
  } else if(id===3) {
    for(const s of [-1,1]){
      const x=19, t=frame*3, v=d=>x+s*d
      oval(ink,v(11),29,7-frame,7)
      oval(shade,v(11),29,6-frame,6)
      oval(light,v(12),30,4-frame,4)
      oval(deep,v(13),31,2)
      rect(gold,v(13),30,1,2)
      poly(ink,v(3),23,v(7),12,v(14),5+t,v(18),4+t,v(19),11+t,v(18),21,v(13),27,v(8),28)
      poly(deep,v(4),22,v(9),12+t,v(17),6+t,v(18),13+t,v(17),21,v(12),26,v(9),27)
      poly(base,v(5),23,v(10),13+t,v(16),8+t,v(17),19+t,v(14),23,v(10),26)
      poly(light,v(7),20,v(11),13+t,v(16),10+t,v(16),17+t,v(12),20+t)
      oval(rose,v(13),17+t,3);oval(sun,v(13),17+t,2);rect(white,v(13),16+t)
      rect(glint,v(16),10+t,1,2)
      poly(ink,v(2),14,v(4),7,v(8),3,v(8),6,v(6),8,v(4),15)
      oval(ink,v(8),4,2);oval(gold,v(8),4,1)
    }
    oval(ink,19,29,6,9)
    oval(shade,19,29,5,8)
    oval(light,18,29,4,7)
    rect(deep,15,32,9,2);rect(deep,15,28,9,2)
    oval(ink,19,25,9,5);oval(cream,19,25,8,4);oval(milk,18,24,7,4)
    face(19,18,9,8)
    eye(14,18);eye(23,18)
    rect(ink,17,22,3);rect(rose,18,23)
    rect(blush,11,22,3);rect(blush,24,22,3)
    star(18,12)
  } else if(id===4) {
    const t=frame*3
    paws(14,35,gold,gold);paws(24,35,gold,gold)
    poly(ink,25,24,30,18,37,16,34,22,39,23,31,31,24,33)
    poly(gold,27,24,32,19,35,18,32,23,37,24,30,30,25,32)
    oval(ink,18,24,13,12)
    oval(shade,18,24,12,11)
    oval(base,17,23,11,10)
    oval(milk,17,28,8,6)
    face(17,19,12,10)
    poly(ink,10,10,8,2,17,6,21,1,21,7,28,5,24,12)
    poly(gold,11,11,10,4,17,8,20,4,20,9,26,7,22,13)
    poly(light,13,11,12,7,18,10,19,8,19,11,22,10,20,14)
    for(const s of [-1,1]){
      const x=18+10*s
      poly(ink,x,24,x+6*s,25-t,x+7*s,28-t,x+5*s,29-t,x+6*s,31-t,x+1*s,32,x-2*s,30)
      poly(base,x,25,x+5*s,26-t,x+6*s,28-t,x+3*s,28-t,x+4*s,30-t,x+1*s,31,x-s,29)
      rect(light,x,26,2)
    }
    eye(10,19);eye(22,19)
    oval(blush,8,23,2,1);oval(blush,24,23,2,1)
    poly(ink,12,22,16,20,20,22,16,26)
    poly('#ff832c',13,22,16,21,19,22,16,25)
    rect(sun,14,22,4)
    poly(gold,15,27,19,26,17,29,20,29,15,33,16,30,13,30)
  } else if(id===5) {
    const t=frame*2
    oval(ink,31,29,6);oval(milk,31,29,5);oval(cream,32,31,3)
    belly(19,30)
    for(const s of [-1,1]){
      const x=17+s*8
      oval(ink,x,11,5,10)
      oval(light,x,11,4,9)
      oval(shade,x,12,2,7)
      oval(blush,x,12,1,6)
      rect(glint,x-2,5,1,4)
    }
    face(17,22,12,9)
    oval(milk,16,26,8,4)
    eye(10,22);eye(22,22)
    rect(rose,6,26,4);rect(rose,23,26,4)
    smile(16,25)
    poly('#217864',21,15,27,9,34,10+t,31,14+t,24,16)
    poly('#6ed786',24,14,28,10,33,11+t,30,13+t)
    flower(23,13+t)
    rect(rose,15,25,3)
  } else if(id===6) {
    const t=frame*3
    for(const s of [-1,1]){
      for(let i=0;i<3;i++){
        const x=19+s*(8+i*3)
        oval(ink,x,34-i*2,3,4)
        oval('#ef6c59',x,34-i*2,2,3)
        rect('#ffc48b',x-1,31-i*2,2,2)
      }
    }
    oval(ink,19,21,13,13);oval(deep,19,21,12,12)
    oval(base,19,20,11,11);oval(light,18,18,9,9)
    oval(shade,19,18,6,6);oval(glint,19,18,5,5);oval(deep,20,19,3,4)
    oval(light,19,20,2,2);rect(white,13,12,3);rect(white,12,13,2)
    poly(ink,14,10,16,2,20,5,22,1,25,8,22,12)
    poly(gold,15,9,17,4,20,7,22,3,24,8,21,11)
    rect(sun,17,6,1,3)
    oval(ink,18,27,12,8);oval('#dc4a51',18,27,11,7);oval('#ff8662',17,26,10,6)
    oval(cream,17,30,7,3);oval(milk,17,29,6,3)
    for(const s of [-1,1]){
      const x=19+s*14, y=21+(s>0?t:3-t)
      oval(ink,x,y,5,6)
      oval('#dc4a51',x,y,4,5)
      oval('#ff8662',x-1,y-1,3,4)
      poly(ink,x-4,y-7,x+3,y-7,x+1,y)
      poly('#ff8662',x-4,y-5,x-2,y-5,x-1,y-2)
      poly('#ff8662',x+2,y-4,x+3,y-5,x+2,y-1)
      rect('#ffc18c',x-3,y-2,2)
      rect(rose,x-1,y+3,3)
    }
    for(const x of [12,23]){
      oval(ink,x,23,4,5);oval('#ffac74',x,23,3,4);eye(x,23)
    }
    smile(17,28)
  } else {
    const t=frame*3
    for(const s of [-1,1]){
      const v=d=>19+s*d
      poly(ink,v(6),24,v(13),11+t,v(19),7+t,v(17),16+t,v(19),26+t,v(14),25+t,v(13),32,v(8),29)
      poly(shade,v(7),24,v(14),12+t,v(18),9+t,v(16),16+t,v(18),25+t,v(14),23+t,v(12),30,v(8),28)
      poly(light,v(9),23,v(14),13+t,v(17),11+t,v(15),15+t,v(17),23+t,v(13),20+t,v(12),27)
      poly(deep,v(8),27,v(15),15+t,v(14),21+t,v(12),29)
      rect(sun,v(16),19+t)
    }
    belly(20,30)
    for(const s of [-1,1]){
      const x=18+8*s
      poly(ink,x-4*s,13,x-3*s,6,x+1*s,7,x+5*s,1,x+5*s,9,x+2*s,16)
      poly('#f3844a',x-3*s,13,x-2*s,8,x+1*s,9,x+4*s,4,x+4*s,9,x+1*s,15)
      poly(sun,x-s,11,x+4*s,4,x+3*s,9,x+1*s,12)
    }
    face(18,19,11,10)
    for(const s of [-1,1]){
      const x=18+8*s
      poly(ink,x,15,x+7*s,12,x+5*s,20,x+8*s,21,x+2*s,26,x,27)
      poly(base,x,16,x+6*s,14,x+3*s,21,x+6*s,22,x+s,25,x,25)
      poly(glint,x,17,x+5*s,15,x,20)
    }
    oval('#a799ff',17,24,8,4); oval('#e2d4ff',17,23,7,4)
    eye(12,20,gold);eye(22,20,gold)
    rect(ink,15,24,1);rect(ink,19,24,1)
    rect(ink,15,26,5);rect(ink,14,25);rect(ink,20,25);rect(white,14,26,1,2);rect(white,20,26,1,2)
    oval(deep,17,13,4,4)
    star(17,13)
    star(18,32,gold)
    star(35,5+t)
    star(4,9-t)
  }
  sprites.set(key,canvas)
  return canvas
}
