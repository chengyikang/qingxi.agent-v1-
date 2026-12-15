import {voyageNote} from '../frontend/src/companion/workshop.mjs'
import assert from 'node:assert/strict'
import {fresh,reply,restore,serialize} from '../frontend/src/companion/core.mjs'
import {getJourney,worldFields,moveTravel,setCustom,letterAtHome} from '../frontend/src/companion/voyage.mjs'
import {valuesOf,temperOf,recordRequest,resolveRequest,makeCard,parseCard} from '../frontend/src/companion/temper.mjs'
import {tasksByWorld} from '../frontend/src/companion/trials.mjs'
import {atlasView} from '../frontend/src/companion/atlas.mjs'
import {currentPhase} from '../frontend/src/companion/personalities.mjs'
let s=fresh()
const legacy={...s,v:5,name:'瑶',notes:['保留'],heart:true}
delete legacy.studio;delete legacy.voyage
s=restore(JSON.stringify(legacy))
assert.equal(s.v,6)
assert.equal(s.heart,true)
assert.deepEqual(s.notes,legacy.notes)
const act=(name,n)=>moveTravel(s,name,n)
const prizes=new Set()
for(let i=0;i<6;i++){
 act('go',i)
 const t=tasksByWorld[i]
 for(let path=0;path<5;path++){
  valuesOf(s)[2]=0
  valuesOf(s)[3]=Math.max(0,path-2)
  const r=s.voyage.runs[i]
  act('replay')
  act('choose',valuesOf(s)[3]+2)
  assert.equal(r.path,-1)
  act('peek')
  assert.match(atlasView(s),/vx-third/)
  act('choose',path)
  assert.equal(r.path,path)
  assert.match(atlasView(s),/vx-tiles/)
  assert.ok(act('check'))
  assert.equal(r.done,false)
  act('peek')
  assert.match(atlasView(s),/vx-hint/)
  const moves=t.jobs[path][1].slice()
  if(!t.ordered)moves.reverse()
  for(const n of moves)act('tile',n)
  const loaded=restore(serialize(s))
  assert.deepEqual(loaded,s)
  act('check');act('shelf')
  assert.equal(r.done,true)
  assert.equal(r.earned.length,path+1)
  const h=letterAtHome(s)
  assert.ok(reply(s,'读读回信').includes(h.token))
  prizes.add(h.token)
  assert.match(atlasView(s),/vx-letter/)
  assert.deepEqual(restore(serialize(s)),s)
 }
}
assert.equal(prizes.size,30)
assert.match(voyageNote(s),/写在最后一页/)
assert.match(voyageNote(fresh()),/0 \/ 6/)
s.studio.buddy='阿月';s.studio.cat='汤圆'
const d={...Object.fromEntries(worldFields.map(([k,,,hint])=>[k,hint])),art:1}
setCustom(s.voyage,d)
for(const n of [0,1]){
 act('choose',n);act('shelf')
 assert.ok(letterAtHome(s).message.includes(n?d.endB:d.endA))
 act('replay')
}
setCustom(s.voyage,{...d,title:'夜雨'})
assert.equal(getJourney(s.voyage).title,'夜雨')
assert.deepEqual(s.voyage.runs[6].earned,[0,1])
setCustom(s.voyage,{...d,scene:'新的故事'})
assert.equal(s.voyage.home,null)
assert.deepEqual(s.voyage.runs[6].earned,[])
assert.equal(s.voyage.runs[1].earned.length,5)
assert.deepEqual(restore(serialize(s)),s)
assert.throws(()=>setCustom(s.voyage,{...d,a:d.b}))
assert.throws(()=>parseCard({...makeCard(s),seed:99}))
assert.throws(()=>parseCard({...makeCard(s),values:[false,0,0,0,0,0,0,0]}))
assert.deepEqual(Object.keys(makeCard(s)),['kind','seed','values'])
const c=temperOf(s)
reply(s,'先听我说')
reply(s,'先听我说')
assert.equal(c.count,2)
assert.equal(c.values[1],2)
resolveRequest(s,'accept')
assert.equal(c.values[1],0)
assert.match(reply(s,'今天有点累'),/慢慢说/)
resolveRequest(s,'undo')
assert.equal(c.values[1],2)
c.lock=true
recordRequest(s,0);recordRequest(s,0)
assert.equal(c.count,0)
s.cast[3].phase=1;s.cast[3].at=10000
c.values[7]=0
assert.equal(currentPhase(s,700000),1)
c.values[7]=2
assert.equal(currentPhase(s,700000),0)
const bad=fresh()
bad.voyage.index=55;bad.voyage.fixed=50;bad.voyage.home={index:5,path:0}
assert.equal(restore(serialize(bad)).voyage.index,0)
assert.equal(restore(serialize(bad)).voyage.fixed,-1)
assert.equal(restore(serialize(bad)).voyage.home,null)
console.log('PASS V5 migration, 30 journeys, 2 user endings, saves at each step, souvenir, consent, locks, cooldown, card isolation')
