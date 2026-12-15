import {localDate,moods} from './daily.mjs'

export const layers=['身份','偏好','关系','事件','情绪','成长']
export const periods=['周','月','年']
const sourceNames=['手写','聊天','便签','文本']
const cardDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&d>='1900-01-01'&&d<=localDate()&&localDate(d+'T12:00:00')===d
const cardIndex=i=>Number.isInteger(i)&&!!layers[i]
export function startJournal(){
  return {cards:[],heart:false,keepsakes:Array(6).fill(null)}
}
export function loadJournal(x){
  if(x.v<5)return startJournal()
  function ensure(ok){if(!ok)throw Error('时光册存档有误')}
  ensure(typeof x.heart==='boolean'&&Array.isArray(x.keepsakes)&&x.keepsakes.length===6)
  const keepsakes=x.keepsakes.map(item=>{
    if(item===null)return null
    ensure(cardDate(item.date)&&[0,1].includes(item.pick))
    return {date:item.date,pick:item.pick}
  })
  ensure(Array.isArray(x.cards)&&x.cards.length<=300)
  const seen=new Set()
  const cards=x.cards.map(({text,date,layer,source,private:personal})=>{
    ensure(typeof text==='string'&&text.trim()===text&&text.length>0&&text.length<=240&&!seen.has(text))
    ensure(cardDate(date)&&cardIndex(layer)&&sourceNames.includes(source)&&typeof personal==='boolean')
    seen.add(text)
    return {text,date,layer,source,private:personal}
  })
  return {cards,heart:x.heart,keepsakes}
}
function classify(text){
  return [/我叫|我的名字|我是|我的专业|我住|我来自/,/喜欢|爱吃|偏爱|不爱|讨厌|最爱|习惯/,/朋友|同学|家人|爸|妈|室友|同桌|老师/,null,/心情|开心|紧张|高兴|累|难过|难受|焦虑|期待/,/学会|进步|坚持|突破|掌握|终于|打算|目标|第一次/].findIndex(re=>re?.test(text))
}
export const guessLayer=t=>{const i=classify(t);return i<0?3:i}
export function storeCard(s,entry,i=-1){
  const {date=localDate(),source='手写',layer=guessLayer(entry.text),private:personal=false}=entry
  const text=entry.text.trim()
  if(!text||text.length>240)return '请写下 1 到 240 个字。'
  if(!cardDate(date))return '请选择 1900 年以来、截至今天的日期。'
  if(!cardIndex(layer)||!sourceNames.includes(source)||typeof personal!=='boolean')return '请选择分类。'
  if(s.cards.some((c,n)=>n!==i&&c.text===text))return '这句话已经有一张卡片了。'
  const card={text,date,layer,source,private:personal}
  if(i!==-1){
    if(!s.cards[i])return '找不到这张卡片。'
    s.cards[i]=card
  }else{
    if(s.cards.length>=300)return '已满 300 张，请先整理一下。'
    s.cards.unshift(card)
  }
  return ''
}
// Import is always a preview. Store only the lines the user selects, never the source file.
export function candidates(s,lines){
  const seen=new Set(s.cards.map(c=>c.text)),items=[]
  for(const line of lines.split(/\r?\n/)){
    const text=line.trim().replace(/^(?:[-*+] |#{1,6} )/,'').trim()
    if(!text||text.length>240||seen.has(text))continue
    seen.add(text);items.push({text,layer:guessLayer(text)})
    if(items.length===30)break
  }
  return items
}
export function cardTurn(s,raw){
  const add=raw.match(/^(?:请|帮我)?(?:记下|存卡)[：:，,\s]*([\s\S]*)$/u)
  if(add){
    const error=storeCard(s,{source:'聊天',text:add[1]})
    return error||'放进「时光册 · '+layers[s.cards[0].layer]+'」了。点卡片可以改分类，或者设为仅自己看。'
  }
  if(!/记得|还记|记忆卡|上次提到|我喜欢什么|我最爱什么|我叫什么|我的专业|我的目标|我学会了什么/.test(raw))return ''
  const t=raw.toLowerCase().replace(/你还记得|记忆卡|你记得|还记得|记得|上次提到|什么|之前|那件事|[，,。？?！!吗呢呀啊\s]/gu,'')
  const category=layers.findIndex(k=>t.includes(k))
  const layer=category>=0?category:classify(t)
  const keys=t.replace(/我最爱|我喜欢|我学会了|我叫|我的|关于|那次|说过|的事|身份|偏好|关系|事件|情绪|成长/g,'').match(/[\p{L}\p{N}]/gu)||[]
  const words=keys.length<2?keys:keys.slice(1).map((k,i)=>keys[i]+k)
  const wantsTaste=/我喜欢什么|我最爱什么/.test(raw)
  const visible=s.cards.filter(c=>!c.private&&(!wantsTaste||
    (c.layer===1&&/喜欢|最爱|爱吃|偏爱/.test(c.text)&&!/(?:不|没那么|讨厌|从不)喜欢|不爱/.test(c.text))))
  const best=visible.map(c=>{
    const hits=words.filter(k=>c.text.toLowerCase().includes(k)).length
    const score=words.length?hits*10+(hits&&layer===c.layer?1:0):layer<0||c.layer===layer?1:0
    return {c,score}
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||b.c.date.localeCompare(a.c.date))[0]?.c
  if(!best)return wantsTaste?'还没找到你喜欢的东西。可以说「记下我喜欢桂花茶」。':/记忆卡/.test(raw)?'没找到相符的记忆卡。试试发「记下我喜欢桂花茶」。':''
  return '我翻到了你留下的这句话：“'+best.text+'”\n'+best.date+' · '+layers[best.layer]+' · '+best.source+'记忆卡'
}
export function timeline(s){
  const list=[]
  s.cards.forEach((c,i)=>{if(!c.private)list.push({date:c.date,kind:0,title:layers[c.layer],text:c.text,index:i})})
  for(const c of s.checkins)list.push({date:c.date,kind:1,title:'心情',text:moods[c.mood]})
  for(const c of s.sessions)list.push({date:localDate(c.end),kind:2,title:'自习',text:c.task+' · '+c.mins+' 分钟',mins:c.mins,task:c.task})
  for(const p of s.plans)if(p.done)list.push({date:p.done,kind:3,title:'赴约',text:p.text+(p.outcome?' · '+p.outcome:'')})
  return list.sort((a,b)=>b.date.localeCompare(a.date))
}
// Calendar boundaries in the browser's timezone, using noon for daylight-saving changes.
export function bounds(date,period,step=0){
  const d=new Date(date+'T12:00:00')
  if(period===0)d.setDate(d.getDate()-(d.getDay()+6)%7+step*7)
  else if(period===1)d.setMonth(d.getMonth()+step,1)
  else d.setFullYear(d.getFullYear()+step,0,1)
  const start=localDate(d)
  if(period===0)d.setDate(d.getDate()+7)
  else if(period===1)d.setMonth(d.getMonth()+1)
  else d.setFullYear(d.getFullYear()+1)
  return {start,end:localDate(d,-1)}
}
const inPeriod=(items,range)=>items.filter(x=>x.date>=range.start&&x.date<=range.end)
const totalTime=rows=>rows.reduce((a,x)=>a+(x.mins||0),0)
function topCounts(values){
  const counts=new Map()
  for(const v of values)counts.set(v,(counts.get(v)||0)+1)
  const max=Math.max(0,...counts.values())
  return {max,names:[...counts.keys()].filter(v=>counts.get(v)===max)}
}
const signoffs=['我把这页折了个角，下次从这里翻起。','如果只留下一条线索，你想选哪一件？','小芽提议给这页盖一枚梅花爪印。我投赞成票！','我才没有把每一行都读了两遍呢。……好吧，有。','……这一页，我想和你再看一会儿。','下一圈，按你舒服的速度跑吧。']
export function review(s,period=0,step=0,today=localDate(),items=timeline(s)){
  const range=bounds(today,period,step)
  const rows=inPeriod(items,range),prev=inPeriod(items,bounds(today,period,step-1))
  const of=kind=>rows.filter(r=>r.kind===kind)
  const days=new Set(rows.map(r=>r.date)).size,minutes=totalTime(rows),done=of(3).length
  const fragments=[]
  if(rows.length){
    const topic=topCounts(of(2).map(r=>r.task)),mood=topCounts(of(1).map(r=>r.text))
    fragments.push('这'+periods[period]+'有 '+days+' 天留下了记录，共 '+rows.length+' 条。')
    if(topic.max>1)fragments.push('专注过的主题有「'+topic.names[0]+'」，共 '+topic.max+' 次。')
    if(step<0&&prev.some(x=>x.mins)&&of(2).length){
      const delta=minutes-totalTime(prev)
      fragments.push('记录到的专注时间'+(delta===0?'与上一'+periods[period]+'持平。':'比上一'+periods[period]+(delta>0?'多 ':'少 ')+Math.abs(delta)+' 分钟。'))
    }
    if(mood.max)fragments.push('你记录了 '+of(1).length+' 次心情，其中「'+mood.names.join('」「')+'」'+(mood.names.length>1?'各':'有')+mood.max+' 次。')
    const excerpt=of(0)[0]||of(3)[0]
    if(excerpt)fragments.push(excerpt.date.slice(5)+' 这天，你留下了「'+excerpt.text+'」。')
    fragments.push(signoffs[s.seed])
  }
  const bars=Array.from({length:[7,Math.ceil((Number(range.end.slice(-2)))/7),12][period]},()=>0)
  for(const r of rows){
    const index=period===2?Number(r.date.slice(5,7))-1:period===1?Math.floor((Number(r.date.slice(-2))-1)/7):(new Date(r.date+'T12:00:00').getDay()+6)%7
    bars[index]++
  }
  return {...range,days,minutes,done,bars,rows,prose:fragments.join('')}
}
export function latestReviews(s,day=localDate()){
  const records=timeline(s)
  return periods.map((_,p)=>review(s,p,-1,day,records))
}
export function asLetter(r,p){
  return ['青矖 · '+periods[p]+'回顾',r.start+' 至 '+r.end,'',r.days+' 天有记录 · 专注 '+r.minutes+' 分钟 · 完成 '+r.done+' 个约定','',r.prose,'','这一页的记录',...r.rows.map(x=>x.date+'  '+x.title+'  '+x.text)].join('\n')
}
