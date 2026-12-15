import assert from 'node:assert/strict'
import {fresh,reply,restore,serialize} from '../frontend/src/companion/core.mjs'
import {bounds,review,timeline,latestReviews,asLetter,storeCard,candidates,guessLayer} from '../frontend/src/companion/journal.mjs'
import {deal,flip} from '../frontend/src/companion/pairs.mjs'
import {scenes,sweetLine} from '../frontend/src/companion/spring.mjs'

const s=fresh()
assert.deepEqual(bounds('2025-01-01',0),{start:'2024-12-30',end:'2025-01-05'})
assert.deepEqual(bounds('2024-03-31',1,-1),{start:'2024-02-01',end:'2024-02-29'})
assert.deepEqual(bounds('2024-02-29',2,-1),{start:'2023-01-01',end:'2023-12-31'})
assert.deepEqual(bounds('2024-03-10',0),{start:'2024-03-04',end:'2024-03-10'})
assert.deepEqual(['我叫青矖','喜欢咖啡','朋友来了','看了晚霞','我很高兴','我学会了做饭'].map(guessLayer),[0,1,2,3,4,5])
const sample={text:'我喜欢雨天',date:'2024-02-29'}
assert.equal(storeCard(s,sample),'')
assert.ok(storeCard(s,sample))
assert.ok(storeCard(s,{...sample,text:'错误',date:'2024-02-30'}))
assert.equal(storeCard(s,{...sample,text:'我喜欢私藏的照片',private:true}),'')
assert.equal(storeCard(s,{...sample,text:'我不喜欢浓咖啡'}),'')
assert.match(reply(s,'我喜欢什么？'),/雨天/)
assert.doesNotMatch(reply(s,'还记得私藏的照片吗？'),/私藏的照片/)
assert.deepEqual(candidates(s,'我喜欢雨天\n\n- 我喜欢柚子\n我喜欢柚子\n'+'a'.repeat(241)),[{text:'我喜欢柚子',layer:1}])
s.checkins=[{date:'2024-02-29',mood:4},{date:'2024-03-01',mood:1}]
s.plans=[{text:'上课',due:'2024-02-12',done:'2024-02-13',outcome:'去了'},{text:'未完成',due:'2024-02-12',done:'',outcome:''}]
s.sessions=['2024-02-29','2024-01-30','2024-03-01'].map((d,i)=>({task:'练琴',mins:[25,40,50][i],end:+new Date(d+'T12:00:00')}))
const r=latestReviews(s,'2024-03-01')[1]
assert.deepEqual([r.rows.length,r.days,r.minutes,r.done,r.bars],[5,2,25,1,[0,1,0,0,4]])
assert.match(r.prose,/少 15 分钟/)
assert.doesNotMatch(asLetter(r,1),/私藏|未完成|低落/)
assert.equal(timeline(s).length,8)
assert.equal(review(s,2,-1,'2024-03-01').prose,'')
assert.equal(s.heart,false)
for(let seed=0;seed<6;seed++){
  s.seed=seed;s.heart=false
  assert.equal(sweetLine(s,'我喜欢你'),'')
  s.heart=true
  assert.equal(reply(s,'我喜欢你'),scenes[seed][4])
  assert.equal(reply(s,'晚安'),scenes[seed][5])
  for(const pick of [0,1]){
    s.keepsakes[seed]={pick,date:'2024-02-29'}
    assert.equal(reply(s,'还记得我们的心动片段'),scenes[seed][pick+2][1])
  }
}
assert.deepEqual(restore(serialize(s)),s)
for(const v of [{heart:'true'},{cards:[{...s.cards[0],layer:10}]},{cards:[{...s.cards[0],private:1}]},{keepsakes:[]}])
  assert.throws(()=>restore(serialize({...s,...v})))
for(let n=0;n<50;n++){
  const g=deal()
  assert.equal(new Set(g.deck).size,12)
  for(let i=0;i<6;i++){
    assert.ok(flip(g,g.deck.indexOf(i)))
    assert.equal(flip(g,g.deck.indexOf(i)),false)
    assert.ok(flip(g,g.deck.indexOf(i+6)))
  }
  assert.equal(g.turns,6);assert.equal(g.found.length,12)
}
console.log('PASS V5 calendar, leap year, privacy, validation, six personalities, 12 endings, 50 decks')
