// Original 32 × 40 pixel sprites. The separate layers let boots and hands
// swing independently while the upper body bobs by a single pixel.
const colors = {
  X: '#251d36', x: '#473044', a: '#6d3941', b: '#9d5237', c: '#cf8148',
  d: '#f5b465', e: '#ffe2a3', w: '#fff9e4',
  R: '#a53138', r: '#d84430', o: '#fa7126', O: '#ff9d32', Y: '#ffd265',
  S: '#ba5d48', s: '#ed925c', p: '#ffbf82', P: '#ffe1a5', f: '#f88168',
  N: '#253650', n: '#265474', t: '#2188a0', T: '#32bec1', u: '#76e2d3', U: '#cef9e2',
  G: '#2b5252', g: '#2a8275', m: '#51b796', M: '#89e2b4', L: '#d0f6c8',
  A: '#58647d', B: '#9babbe', C: '#d4e0e0', W: '#fff8e8',
  V: '#ae5169', F: '#ff9d89',
}
const cache = new Map()

function sprite(key, draw, flip = false) {
  if (cache.has(key)) return cache.get(key)
  const canvas = document.createElement('canvas')
  canvas.width = 32
  canvas.height = 40
  const ctx = canvas.getContext('2d')
  if (flip) {
    ctx.translate(32, 0)
    ctx.scale(-1, 1)
  }
  draw((x, y, bitmap) => {
    bitmap.trim().split(/\s+/).forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '.') continue
        ctx.fillStyle = colors[row[i]]
        ctx.fillRect(x + i, y + j, 1, 1)
      }
    })
  })
  cache.set(key, canvas)
  return canvas
}

const face = `
...XXXXXXXXXXXXXXXXXX...
..XabbbbbbbbbbbbbbaaaX..
.XabcbbbbbaabbbaaaaxaX..
.XbbbaaabaaaXaaaaaaxaX..
.XaaaxsxaaasXXasxaaaxX..
.XaaxxpsxxsppXpsxxaaxX..
XXaxXssxaaxsssxxssXxaXX.
XSxXPXXPPxPPPPxXXPpXxSX.
XspXPXwPPPPPPPPXwPpXpsX.
.XsXPXXPPPPPPPPXXPpXsX..
..XXPXXPPPPPPPPXXPpXX...
...XffpPPPPPPPPpffpX....
....XpppppSSpppppsX.....
.....xxsspppppssxx......
.......XXXXXXXXXX.......`
const profile = `
...XXXXXXXXXXXXXXXXXXX..
..XabbbbbbbbbbbbaaaaaX..
.XbbcabbbbbbaaaaaaaaxaX.
.XbbaaabaaabbbbaaaaxxaX.
.XaXpssXaaxabaaaaaxxxaX.
.XxpppppXxpxaaaaaxaxxxX.
..XPPPPPpspXxaaxxaaaaX..
..XPXXPPPPppXxXppxaaaX..
..XPXwPPPPPPpXpspSxaX...
.XPPXXPPPPPPpxpppSxaX...
.XPPXXPPPPPPpssxSxxxX...
..XpfffPPPPppssxaaxX....
..XpppppppppssxxaxX.....
...xxsspppsssxXXXX......
.....XXXXXXXX...........`
const back = `
...XXXXXXXXXXXXXXXXXX...
..XabbbbbbbbbbbbaaaaaX..
.XbbbbbbbbbbbbbaaaaaxaX.
.XbbabbbbaabaaaaaaaaxaX.
.XaaaXaaabaabaaxaaaaxaX.
.XaaaaxaaabbaaaxaaaaaX..
XXaaXaaxaaaaxaaxXaaaxXX.
XSxaXaaaxaaaxaaaXxaaxSX.
XspXxxaaxXaaaxaaXxaxpsX.
.XsXaxxaxxaaxxaxxXaxsX..
..XXXaxxxaxxXxxXxxaXX...
....XXxXxxaxxxaxXxX.....
......XXXXxxxxxXX.......
..........XXXXX.........`

const hat = `
..........XXXXXXXX..........
.......XXXYYYYOOOOXXX.......
.....XXYOOOOOOOOoooooXX.....
....XYOOOOOOOOOooooooorX....
...XYOYYOOOOOOOOoooooorrX...
...XOYYOOOOOOOOOoooooorrX...
..XOOOOOOOOOOOOoooooorrRRX..
..XOOOOOOOOOooooooorrrRRRX..
..XrOOooooooooooorrrrrRRRX..
.XrrrrrrrrrrrrrrrrrrRRRRRRX.
.XRRXxaaaaaaaaaaaaaaaaxRRRX.
XXaxrrrrrrrrrrrrrrrrrrrraxXX
XarOOOOOOOOOooooooooooorrRaX
XooYYYYOOOOOOOOooooooorrrRRX
.XorrroooooooooooooorrrRRRX.
..XXXXrrrrrrrrrrrrrrrRXXXX..
......XXXXXXXXXXXXXXX.......`
const goggles = `
....XXXXXX....XXXXXX....
...XeeYYddXXXXeeYYddX...
XXXeXXXXXXdYYeXXXXXXdXXX
XadeXuwuTnXddXuwuTnXdbbX
XbdeXwuTTnXbbXwuTTnXdbbX
XxbaXuuTtnXxxXuuTtnXabxX
.XXaXttnnNX..XttnnNXaXX.
...XbXXXXXa..bXXXXXaX...
....XbbbbbXXXXbbbbbX....
.....XXXXX....XXXXX.....`
const feather = `
.....XXX
...XXewX
..XewwX.
.XewweX.
XewweX..
XewXX...
XeX.....
XX......`
function head(put, dir, y) {
  put(4, y + 11, dir === 'down' ? face : dir === 'up' ? back : profile)
  if (dir === 'side') {
    put(1, y, `
............XXXXXXXX........
.........XXXYYYYOOOOXXX.....
.......XXYOOOOOOOOoooooXX...
......XYOOOOOOOOOooooooorX..
.....XYOYOOOOOOOOoooooorrX..
....XYOOYOOOOOOOOoooooorrRX.
....XOOYOOOOOOOOoooooorrRRX.
....XOOOOOOOOooooooorrrRRRX.
...XrrrrrrrrrrrrrrrrrRRRRRX.
...XRRXxaaaaaaaaaaaaaaxRRRX.
..XrrrraaaaaaaaaaaaaaaaaaaX.
.XrOOOOOOorrrrraaaaaxaaaaaX.
XoYYYOOOOOOOoorrrrRRRxxxxxX.
XrooOOOOOOOOOOoorrRRRRRRRX..
.XXXXrrrrrrrrrrrrrRRRRRRX...
.....XXXXXXXrrrrrrRXXXXX....
............XXXXXXX.........`)
    put(4, y + 4, `
..XX...XXXXX.............
.XddX.XeeYddX............
XeXaXXdXXXXXbXXXXXXXXXXX.
XdXnddeXuwunXdedcccbbbaaX
XbXtxaeXwuTnXbXaXaaaaxxxX
.XaaXabXuTtnXbXaXxxXXXXX.
..XX.XaXtnnNXaXXXXXX.....
.....XbbXXXXaX...........
......XbbbaaX............
.......XXXXX.............`)
    put(17, y + 1, feather)
    put(15, y + 8, 'XXX XYeX XobX .XX')
  } else {
    put(2, y, hat)
    if (dir === 'down') {
      put(24, y, feather)
      put(4, y + 4, goggles)
    } else {
      put(0, y, `
XXX.....
XweXX...
.XwweX..
.XewweX.
..XewweX
...XXweX
.....XeX
......XX`)
      put(4, y + 7, `
.XXXXXXXXXXXXXXXXXXXXXX.
XbcccccbbbbbbbbbbcccccbX
XbbaaaaaaXeYYeXaaaaaabbX
XxxxxxxxxXdxxdXxxxxxxxxX
.XXXXXXXXXeYYeXXXXXXXXX.
.XrrrrrrrrXXXXrrrrrrrrX.
.XorrrooooooooooorrrrRX.
..XRRrrrrrrrrrrrrrRRRX..
...XXRRRRRRRRRRRRRRXX...
.....XXXXXXXXXXXXXX.....`)
    }
  }
}

const pack = `
...XXXXXXXX...
..XdeeeeeddX..
.XcbXaaaaXbcX.
.XbXXXXXXXXbX.
XbXcdddddccXbX
XdXcccccbbbXcX
XcXbbXeeXbbXbX
XbXaaXddXaaXaX
XbXbcXaaXcbXaX
XXbXbbbbbbXaXX
..XaaaaaaaX...
...XXXXXXX....`
const front = `
...XXXXXXXXXX...
..XcTtttttttcX..
.XbcTuutttuucbX.
.XbcTTuYYuTTcbX.
.XbcTttddtttcbX.
.XddTttXXtttddX.
.XbbttteetttbbX.
.XntTttXXttTtnX.
.XttuntddtntttX.
.XnnnnnXXnnnnnX.
..XXXXNnnNXXXX..`
const glove = `
.XXX.
XuttX
XTttX
XttnX
XnnnX
XYYdX
XpppX
XssaX
.XXX.`
const scarf = `
.XXXXXXXXXXXXXXXX.
XoorrrooooorrrrRRX
XroooooooooorrrRRX
.XRrrrrrrrrrrrRRX.
...XXRRRRRRRRXX...
.....XXXXXXXX.....`
const foot = `
.XnnnX.
.XNNNX.
.XddcX.
.XbbbX.
XccbaX.
XaaaxX.
.XXXX..`
const step = `
.XnnnX.
.XNNNX.
.XddcX.
.XbbbX.
XddbbX.
XbaaaxX
XxxxxXX
.XXXX..`
const heel = `
.XnnnX.
.XddcX.
.XbbaX.
.XaaxX.
..XXX..`

function body(put, dir, frame, y) {
  const swing = frame === 1 ? 1 : frame === 2 ? -1 : 0
  if (dir === 'side') {
    const stride = swing ? 2 : 0
    put(8 - stride, frame ? 32 : 33, swing === 1 ? step : foot)
    put(15 + stride, frame ? 32 : 33, swing === -1 ? step : foot)
    if (swing) {
      put(10, 32, 'XnnnNNnnnNX XnnnNNnnnNX .XX.....XX.')
    }
    put(7 + swing * 3, y + 24, glove)
    put(8, y + 23, front)
    put(19, y + 22, `
.XXXXXX.
XdddddX.
XcccbbcX
XbbbbbaX
XaXeeXaX
XbXddXaX
XcXaaXaX
XcbbbbaX
XcbbbbaX
XbaaaaxX
.XXXXXX.`)
    put(11 - swing * 4, y + 24 - Math.abs(swing), glove)
    put(19, y + 21, `
.XXXXX......
XorrrrXXX...
.XRrooorXXX.
..XRRrooorX.
...XXRrrrX..
.....XXXXX..`)
    put(7, y + 22, scarf)
  } else {
    const l = swing === 1 ? step : swing === -1 ? heel : foot
    const r = swing === -1 ? step : swing === 1 ? heel : foot
    put(9, frame ? 32 : 33, l)
    put(16, frame ? 32 : 33, r.replace(/\S+/g, row => [...row].reverse().join('')))
    put(8, y + 23, front)
    put(5, y + 24 - swing, glove)
    put(22, y + 24 + swing, glove)
    put(6, y + 23, `
..XXXX.
.XoroX.
.XrroX.
.XrrRX.
XrrrRX.
XrrRX..
XRRX...
.XX....`)
    put(7, y + 22, scarf)
    if (dir === 'up') put(9, y + 22, pack)
  }
}

export function hero(direction = 'down', frame = 0) {
  const dir = ['left', 'right'].includes(direction) ? 'side' : direction
  return sprite(direction + frame, put => {
    const y = frame ? 0 : 1
    body(put, dir, frame, y)
    head(put, dir, y)
  }, direction === 'right')
}

export function ranger() {
  return sprite('ranger', put => {
    put(9, 31, `
.XXXXXXXXXXXX.
.XnnnX..XnnnX.
.XNNNX..XNNNX.
.XCCBX..XCCBX.
.XCCCX..XCCCX.
.XbbbX..XbbbX.
XccbaX..XabccX
XaaaxX..XxaaaX
.XXXX....XXXX.`)
    put(5, 21, `
....XXXXXXXXXXXXXX....
..XXWWCBCGGGCBCCWWXX..
.XWWWBCWCMgmCWCBCWWCX.
.XWWWXBWCTmtCWBXCWCCX.
XWWWXXCWWCTCWWCXXCWCX.
XWWCXWCBCWtWCBCWXCCCX.
XWCCXWWCWWtWWCWWXBBCX.
XCBBXWWWCtntCWWWXCBAX.
.XXXWWWWCtntCWWCWXXX..
.XsXWCWWCNnNCWWBCXpsX.
.XXCWWWWCNnNCWWWCXssX.
..XCCCWCBXXXBCCCBXXX..
...XXBBBX...XBBXX.....
.....XXX.....XX.......`)
    put(22, 13, `
..XXXXX..
.XgMMmmX.
.XgmmmmX.
.XGgggmX.
.XGMmgGX.
XgMMMgGX.
XgMmmgGX.
.XggggGX.
.XgmmgGX.
XgMMgmX..
XgmmggX..
.XgggGX..
.XgmgGX..
..XmgGX..
..XFFVX..
..XVVVX..
..XgmGX..
..XgggX..
.XgGGGX..
.XGXXX...
.XX......`)
    put(4, 10, face)
    put(2, 0, `
...........XXXXXXXX.........
........XXXMMMMMMmmXXX......
......XXMLLLLMMMMMmmmmXX....
.....XMMMLLMMMMMMMmmmmmmX...
....XmMMMMMMMMMMMmmmmmmgmX..
...XmMMMMMMmmMMmmmmmmmmggX..
...XMMMMLMMmmmmmmmggmmggggX.
..XMMLLMMLMMmmmgmgggmmggggX.
..XMMMMMMMMmmmmgmmgggggggGX.
.XmMMmmmMMmmmmgggggggggggGX.
.XmMmmmmmmmmmgggggGggggggGX.
.XmmmmmmmmmggggggGgggggGggX.
.XmmmmmgggggggGgGggggggGggX.
.XgmmmggggggGGgGggggggGGgGX.
.XgggggggGGGgGsGgggggGGGgGX.
.XgggggGXssgGsssXggGGssGGGX.
.XgGGGGXsssXsssssXXssssXGGX.
.XGGGXpppppppppppppppppXGGX.
.XXGXPPPPPPPPPPPPPPPPpXGGX..
..XGXPPPPPPPPPPPPPPPPpXGGX..
...XXPPPPPPPPPPPPPPPPpXX....
....XppPPPPPPPPPPPPpppX.....
.....XffpppppppppppffX......
......XpppppSSpppppsX.......
.......XXsssssssssXX........
.........XXXXXXXXX..........`)
    put(5, 17, `
..GGGGGGG....GGGGGGG..
.GwPPPpppG..GwPPPpppG.
GGPPXXPPPpGGpPPXXPppGG
.GPPXwPPPpGGpPPXwPppG.
.GppXXPPppG.GppXXPppG.
..GppppppG...GpppppG..
...GGGGGG.....GGGGG...`)
    put(21, 8, `
...XX...
..XWWX..
XXYWWYXX
XWWYdWWX
XWWddWWX
.XXWWXX.
..XWWX..
...XX...`)
    put(4, 24, `
.XXXXXXXX.
XcdXXeeXX.
XbWCCCCCX.
XbWWWWWWX.
XbWBBBBWX.
XbWWWWWWX.
XbWBppppX.
XbWWXppssX
XaaaXsssX.
.XXXXXXX..`)
  })
}
