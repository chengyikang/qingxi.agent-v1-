import assert from 'node:assert/strict'
import {chapters, choose, ending, endings, prologue} from '../frontend/src/companion/story.mjs'
import {fresh,reply,restore,serialize,expression,stage,keyFor} from '../frontend/src/companion/core.mjs'

let paths=0
const endCounts=[0,0,0]
function visit(s) {
  if(s.route.length === chapters.length){
    const result=ending(s.route)
    assert.ok(result)
    paths++
    endCounts[endings.indexOf(result)]++
    assert.equal(choose(s,6,0),false)
    return
  }
  const n=s.route.length
  for(const i of [0,1,2]){
    const next=restore(serialize(s))
    assert.equal(choose(next,n,i),true)
    assert.equal(choose(next,n,i),false)
    assert.equal(next.route.length,n+1)
    assert.ok(prologue(next.route))
    visit(next)
  }
}
visit(fresh())
assert.equal(paths,729)
assert.deepEqual(endCounts,[243,243,243])
const s=fresh()
assert.equal(choose(s,0,-1),false)
assert.equal(choose(s,1,2),false)
assert.equal(expression('今天不开心'),'care')
assert.equal(expression('开心'),'smile')
assert.deepEqual([10,100,300,600,1000].map(stage),['初识','熟悉','朋友','知己','知己'])
reply(s,'记住我喜欢雨天')
reply(s,'记住我喜欢雨天')
assert.equal(s.notes.length,1)
assert.ok(reply(s,'还记得什么？').includes('雨天'))
reply(s,'叫我小鹿')
assert.ok(reply(s,'我叫什么').includes('小鹿'))
assert.throws(()=>restore('{"v":2}'))
assert.throws(()=>restore(serialize({...s,route:[0,3]})))
assert.notEqual(keyFor(), keyFor('abc'))
s.messages=[{role:'user',time:1,content:'local secret'}]
assert.equal(serialize(s,true).includes('local secret'),false)
console.log('PASS 729 paths, 3 endings, replay protection, storage validation, recall & privacy')
