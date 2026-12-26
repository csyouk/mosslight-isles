import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,mon,bond,damage,gain} from '../rules.js'
import {route} from '../navigation.js'

test('one starter skill puts the two nearby spirits at guaranteed capture HP',()=>{
  const hero=fresh().team[0]
  for(const id of [4,5]){
    const foe=mon(id,2)
    foe.hp-=damage(hero,foe,true)
    assert.ok(foe.hp>0)
    assert.equal(bond(foe.hp,foe.max),100)
    assert.ok(bond(foe.hp+1,foe.max)<100)
  }
})
test('special moves respect elemental strengths',()=>{
  const hero=mon(0,4)
  assert.ok(damage(hero,mon(2,3),true)>damage(hero,mon(4,3),true))
})
test('level-up carries experience and caps healing',()=>{
  const hero=mon(0,4)
  assert.equal(gain(hero,5),false)
  assert.equal(gain(hero,8),true)
  assert.deepEqual([hero.lv,hero.hp,hero.max,hero.xp],[5,47,47,3])
})
test('navigation crosses a channel only on the bridge',()=>{
  const pass=(x,z)=>x>=0&&x<=6&&z>=0&&z<=6&&(x<2||x>4||z>4)
  const path=route(pass,0,0,6,0,.2)
  assert.deepEqual(path.at(-1),[6,0])
  assert.ok(path.every(([x,z])=>pass(x,z)))
})
