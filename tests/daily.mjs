import assert from 'node:assert/strict'
import {fresh,restore,serialize,reply} from '../frontend/src/companion/core.mjs'
import {checkIn,localDate,nextPlan,makePlan,week,startStudy,toggleStudy,finishStudy,remaining,timeText} from '../frontend/src/companion/daily.mjs'
import {letter} from '../frontend/src/companion/letters.mjs'

const fixture={v:2,name:'小舟',seed:1,tone:0,route:[0,2],notes:['桂花茶'],messages:[{role:'user',content:'明天见',time:12345}],trust:33,since:111,rounds:2}
const s=restore(JSON.stringify(fixture))
assert.equal(s.v,4)
for(const k of Object.keys(fixture).filter(k=>k!=='v')) assert.deepEqual(s[k],fixture[k])
assert.equal(s.study,null)
assert.equal(s.plans.length,0)
assert.deepEqual(restore(serialize(s)),s)
assert.deepEqual(restore(serialize(s,true)).messages,[])
assert.match(reply(s,'明天问我答辩怎么样'),/说好/)
assert.equal(nextPlan(s).due,localDate(Date.now(),1))
assert.match(reply(s,'明天问我答辩怎么样'),/已经约好/)
assert.match(makePlan(s,'日期错误','2026-02-29'),/日期/)
assert.equal(makePlan(s,'今天的事情',localDate()),'')
assert.equal(nextPlan(s).text,'今天的事情')
nextPlan(s).done=localDate()
assert.equal(nextPlan(s).text,'答辩怎么样')
assert.match(reply(s,'我在复习线代'),/复习线代/)
assert.match(reply(restore(serialize(s)),'卡住了'),/复习线代/)
const time=new Date(2026,11,31,23,59,30).getTime()
checkIn(s,1,localDate(time))
checkIn(s,3,localDate(time))
assert.equal(s.checkins.length,1)
assert.equal(localDate(time,1),'2027-01-01')
for (const m of [0,121,-1,1.5,NaN])assert.equal(startStudy(s,'test',m,time),false)
assert.equal(startStudy(s,'复习线代',1,time),true)
assert.equal(startStudy(s,'重复',1,time),false)
assert.equal(timeText(remaining(s,time+1001)),'00:59')
assert.equal(toggleStudy(s,time+20000),true)
const paused=restore(serialize(s))
assert.equal(remaining(paused,time+400000),40000)
assert.equal(finishStudy(paused,time+400000),null)
assert.equal(toggleStudy(paused,time+400000),true)
const resumed=restore(serialize(paused))
assert.equal(finishStudy(resumed,time+439999),null)
assert.deepEqual(finishStudy(resumed,time+440000),{task:'复习线代',mins:1,end:time+440000})
assert.equal(finishStudy(resumed,time+440001),null)
assert.equal(resumed.sessions.length,1)
assert.equal(week(resumed,time+440000)[5].mood,3)
assert.equal(week(resumed,time+440000)[6].mins,1)
assert.equal(week(resumed,time+440000+8*86400000).reduce((n,d)=>n+d.mins,0),0)
assert.match(reply(resumed,'上次学的什么'),/复习线代/)
for(const bad of [{place:4},{study:{mins:1,task:'test',end:0,left:999999}},{checkins:[{date:'2026-02-29',mood:1}]},{plans:[{text:'',due:'2025-12-13',done:''}]},{sessions:[{task:'test',mins:125,end:-1}]}]){
  assert.throws(()=>restore(JSON.stringify({...s,...bad})))
}
for(let k=0;k<3;k++){
  const stories=new Set()
  const t=fresh()
  for(let i=0;i<9;i++){
    t.route=[...Array(2*k).fill(1),Math.floor(i/3)]
    assert.equal(letter(t,k),null)
    t.route.push(i%3)
    const l=letter(t,k)
    assert.ok(l.first&&l.last)
    stories.add(l.first+l.last)
  }
  assert.equal(stories.size,9)
}
console.log('PASS V2 migration, plans, follow-up, check-in, midnight, pause, reload, weekly totals, invalid data, 27 letter variants')
