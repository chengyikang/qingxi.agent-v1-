import assert from 'node:assert/strict'
import {fresh,reply,restore,serialize} from '../frontend/src/companion/core.mjs'
import {currentPhase,styles,characterTurn,castOrder} from '../frontend/src/companion/personalities.mjs'
import {letter} from '../frontend/src/companion/letters.mjs'

const scripts=[
 ['我想陪你折纸','打开纸船'],
 ['一起找线索','小芽'],
 ['喵','请她翻译'],
 ['你是不是在等我？','对不起，别生气了'],
 ['我可以坐这里吗？','我们做朋友吧'],
 ['伸出手','击掌']
]
for(const text of ['你喜欢什么？','今天过得怎么样','早上好','谢谢','可以听我说吗']){
  const replies=styles.map((_,seed)=>reply({...fresh(),seed},text))
  assert.equal(new Set(replies).size,6,text)
}
const s=fresh()
assert.equal(s.seed,3)
assert.deepEqual(castOrder,[3,4,5,0,1,2])
assert.equal(new Set(styles.map(p=>p.look)).size,6)
const openings=new Set(),comfort=new Set(),signatures=new Set()
for(let i=0;i<6;i++){
  s.seed=i
  openings.add(reply(s,'你好'))
  comfort.add(reply(s,'今天有点累'))
  signatures.add(letter({...s,route:[0,1]},0).sign)
  assert.equal(currentPhase(s),0)
  assert.equal(reply(s,scripts[i][0]),styles[i].scene[0])
  assert.equal(currentPhase(s),1)
  assert.equal(reply(s,scripts[i][1]),styles[i].scene[1])
  assert.equal(currentPhase(s),2)
  assert.equal(s.cast[i].times,1)
  assert.deepEqual(restore(serialize(s)),s)
}
assert.equal(openings.size,6);assert.equal(comfort.size,6);assert.equal(signatures.size,6)
assert.equal(s.cast.filter(v=>v.times).length,6)
s.seed=4
assert.match(reply(s,'你好'),/老位置/)
assert.match(reply(s,'我想坐这里'),/书包放这里/)
assert.equal(s.cast[4].times,1)
const q=fresh()
for(const comfort of ['哄哄你','哄一哄','好啦，我错了','对不起','你别生气了','给你一杯茶']){
  reply(q,'笨蛋！')
  assert.equal(currentPhase(q),1)
  assert.equal(currentPhase(q,q.cast[3].at+600001),0)
  assert.match(reply(q,comfort),/原谅你/)
  assert.equal(currentPhase(q),2)
}
const r=fresh()
reply(r,'我不讨厌你')
reply(r,'你讨厌我吗')
reply(r,'记住我要逗你')
reply(r,'明天问我你是不是在等我')
assert.equal(currentPhase(r),0)
assert.equal(r.notes.length,1);assert.equal(r.plans.length,1)
r.seed=4;characterTurn(r,'我不想做朋友')
assert.equal(currentPhase(r),0)
assert.match(reply(r,'我想做你的朋友'),/朋友/)
const legacy={...s,v:3,seed:1,name:'阿柠',route:[2,1],notes:['桂花茶'],plans:r.plans}
delete legacy.cast
const updated=restore(JSON.stringify(legacy))
assert.equal(updated.seed,1);assert.equal(updated.v,5)
assert.deepEqual(updated.notes,legacy.notes)
assert.deepEqual(updated.plans,legacy.plans)
assert.deepEqual(updated.route,legacy.route)
assert.equal(updated.cast.length,6)
for(const bad of [{seed:6},{seed:-1},{tone:3},{cast:{}},{cast:s.cast.slice(0,5)},{cast:s.cast.map(e=>({...e,phase:9}))}]){
 assert.throws(()=>restore(JSON.stringify({...s,...bad})))
}
console.log('PASS 6 distinct characters, 6 dialogue arcs, gifts, comfort, friendship, cooling, switching, V3 migration and validation')
