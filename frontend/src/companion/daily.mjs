// Calendar dates follow the browser's local timezone, including across DST changes.
const dailyPad=n=>String(n).padStart(2,'0')
export function localDate(time=Date.now(),offset=0){
  const d=new Date(time)
  d.setDate(d.getDate()+offset)
  return d.getFullYear()+'-'+dailyPad(d.getMonth()+1)+'-'+dailyPad(d.getDate())
}
export function tomorrow(time=Date.now()){return localDate(time,1)}
export function initialDay(){
  return {displayed:-1,plans:[],study:null,sessions:[],place:0,minutes:25,checkins:[],lastTopic:''}
}
const dateOK=t=>typeof t==='string' && /^\d{4}-\d\d-\d\d$/.test(t) && localDate(t+'T12:00:00')===t
const lengthOK=n=>Number.isInteger(n)&&n>=1&&n<=120
const lineOK=(t,n)=>typeof t==='string' && t.length<=n
const validTime=n=>Number.isSafeInteger(n)&&n>0&&n<8640000000000000
const placeOK=i=>[0,1,2].includes(i)
export function loadDay(x){
  if(x.v===2)return initialDay()
  function requireValue(ok){if(!ok)throw Error('自习室或约定存档已损坏')}
  requireValue(Array.isArray(x.plans)&&x.plans.length<=60&&Array.isArray(x.sessions)&&x.sessions.length<=400)
  requireValue(Array.isArray(x.checkins)&&x.checkins.length<=90&&lengthOK(x.minutes)&&placeOK(x.place))
  const {place,minutes}=x
  const plans=x.plans.map(({text,due,done,outcome=''})=>{
    requireValue(lineOK(text,80)&&text.trim()&&dateOK(due)&&(done===''||dateOK(done)))
    requireValue(lineOK(outcome,160))
    return {text,due,done,outcome}
  })
  const sessions=x.sessions.map(({task,mins,end})=>{
    requireValue(lineOK(task,60)&&lengthOK(mins)&&validTime(end))
    return {task,mins,end}
  })
  const checkins=x.checkins.map(({date,mood})=>{
    requireValue(dateOK(date)&&Number.isInteger(mood)&&mood>=0&&mood<=4)
    return {date,mood}
  })
  let study=null
  if(x.study!==null){
    const {task,mins,end,left}=x.study
    requireValue(lineOK(task,60)&&lengthOK(mins)&&((validTime(end)&&left===0)||(end===0&&Number.isInteger(left)&&left>0&&left<=mins*60000)))
    study={task,mins,end,left}
  }
  const displayed=Number.isInteger(x.displayed)&&x.displayed>=0&&x.displayed<x.route.length?x.displayed:-1
  return {displayed,place,minutes,plans,sessions,checkins,study,lastTopic:lineOK(x.lastTopic,60)?x.lastTopic:''}
}
export const moods=['很累','低落','平静','开心','期待']
export const moodLines=['那就把今天的目标切小一点。要不要我陪你坐五分钟？','不用急着把心情变好。想说的话，我在听。','听起来很适合把窗户开一条缝，慢慢做点事。','给今天画一颗星。有什么好事想讲给我听？','明天有什么好事？要不要约好，下次我来问你。']
export function checkIn(s,mood,date=localDate()){
  if(!Number.isInteger(mood)||!moods[mood])return
  s.checkins=[{date,mood},...s.checkins.filter(item=>item.date!==date)].slice(0,90)
}
export function makePlan(s,text,due=tomorrow()){
  text=text.trim()
  if(!text||text.length>80||!dateOK(due))return '请写下 1 到 80 字的约定，并选好日期。'
  if(s.plans.some(p=>!p.done&&p.text===text&&p.due===due))return '这件事已经约好啦。'
  if(s.plans.length>=60)return '约定已满 60 条，请先整理一下回忆簿。'
  s.plans.unshift({text,due,done:'',outcome:''})
  return ''
}
export function nextPlan(s){
  return s.plans.filter(p=>!p.done).sort((a,b)=>a.due.localeCompare(b.due))[0]
}
export function startStudy(s,task,minutes=s.minutes,now=Date.now()){
  if(s.study||!lengthOK(minutes))return false
  s.minutes=minutes
  s.study={task:task.trim().slice(0,60)||'安静自习',mins:minutes,end:now+minutes*60000,left:0}
  return true
}
export function remaining(s,now=Date.now()){
  if(!s.study)return s.minutes*60000
  return s.study.end ? Math.min(s.study.mins*60000,Math.max(0,s.study.end-now)):s.study.left
}
export function toggleStudy(s,now=Date.now()){
  if(!s.study||!remaining(s,now))return false
  if(s.study.end){s.study.left=remaining(s,now);s.study.end=0}
  else{s.study.end=now+s.study.left;s.study.left=0}
  return true
}
export function finishStudy(s,now=Date.now()){
  if(!s.study?.end||s.study.end>now)return null
  const {task,mins,end}=s.study
  s.study=null
  const just={task,mins,end}
  s.sessions.unshift(just)
  s.sessions.length=Math.min(s.sessions.length,400)
  return just
}
export function timeText(ms){
  const n=Math.ceil(ms/1000)
  return dailyPad(Math.floor(n/60))+':'+dailyPad(n%60)
}
export function week(s,now=Date.now()){
  return Array.from({length:7},(_,i)=>{
    const date=localDate(now,i-6)
    const mins=s.sessions.reduce((n,t)=>n+(localDate(t.end)===date?t.mins:0),0)
    return {date,mins,mood:s.checkins.find(c=>c.date===date)?.mood}
  })
}
// Follow-ups are visible only while the app is open. No push or background service.
export function dailyReply(s,text){
  const m=text.trim().match(/^(今天|明天|后天)(?:再)?(?:记得)?(?:问问我|问我|提醒我)[，,：:\s]*(.+?)$/u)
  if(m){
    const due=localDate(Date.now(),['今天','明天','后天'].indexOf(m[1]))
    const error=makePlan(s,m[2],due)
    return error||'说好啦。'+m[1]+'打开聊天页时，我会问你「'+m[2]+'」。页面关掉后不会发通知。'
  }
  if(/约定的结果|上次的结果|上次约定|上次的约定|后来怎么样|上次答辩|上次考试/.test(text)){
    const subject=text.match(/上次(答辩|考试)/)?.[1]
    const last=s.plans.filter(p=>p.done&&p.outcome&&(!subject||p.text.includes(subject))).sort((a,b)=>b.done.localeCompare(a.done))[0]
    return last?'那天约好要聊「'+last.text+'」。你后来写的是「'+last.outcome+'」。':'还没有这条记录。在约定旁点「完成」，就可以给那天留一句话。'
  }
  if(/还有什么约定|我们的约定|有什么安排|之前约好|约了什么/.test(text)){
    const p=nextPlan(s)
    return p?'我们约好 '+p.due+' 聊聊「'+p.text+'」。':'暂时没有待办的约定。可以跟我说“明天问我答辩怎么样”。'
  }
  if(/学了多久|专注多久|自习多久|复习了多久/.test(text)){
    const w=week(s)
    return '今天已经一起专注了 '+w[6].mins+' 分钟，最近七天一共 '+w.reduce((n,d)=>n+d.mins,0)+' 分钟。'+(s.study?'眼下这段还在计时，结束再算进去。':'')
  }
  if(/上次学|上次自习|上次复习/.test(text)){
    const last=s.sessions[0]
    return last?'上次一起做了「'+last.task+'」，用了 '+last.mins+' 分钟。这次想接着做吗？':'我们还没一起自习过。去「自习室」选个座位吧。'
  }
  if(/心情怎么样|上次心情|昨天的心情|最近心情/.test(text)){
    const when=text.includes('昨天')?localDate(Date.now(),-1):text.includes('今天')?localDate():null
    const c=when?s.checkins.find(t=>t.date===when):s.checkins[0]
    return c?c.date+'，你留下的心情是「'+moods[c.mood]+'」。现在有变化吗？':'那天没有留下心情记录。只要你愿意，可以在聊天页记一笔。'
  }
  if(/^(?:我)?(?:做完了|搞定了|完成了|结束了|考完了|还没做完|卡住了|没弄懂)[。！!…]*$/.test(text)){
    const topic=s.lastTopic||s.sessions[0]?.task
    if(topic)return /卡住|没弄懂|还没/.test(text)?'是「'+topic+'」那件事吗？先说说是卡在了哪一步。':'「'+topic+'」告一段落啦？要不要给下次的自己留一句话？'
  }
  if(/(?:我要|我在|我想|准备|打算|正在)(?:去|开始)?(?:学|复习|写|做|看|准备|练)/.test(text)){
    s.lastTopic=text.replace(/^(?:今天|现在)?(?:我要|我在|我想|我准备|我打算|准备|打算|正在)(?:去|开始)?/,'').slice(0,60)
    return s.tone===1?'好，我在听。你现在最想说的是「'+s.lastTopic+'」里的哪一部分？':'「'+s.lastTopic+'」，我给你留了靠窗的位子。想开始时，打开自习室就能接着做。'
  }
  return ''
}
