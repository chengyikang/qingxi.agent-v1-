import {journeys} from './journeys.mjs'
import {tasksByWorld,matchesTask} from './trials.mjs'
import {trimmed,valuesOf,renameLine} from './temper.mjs'

export const worldFields=[
 ['title','世界名',20,'雾港拾遗局'],['role','她的职业',18,'失物招领官'],
 ['suit','服装名',18,'雨夜巡游'],['look','服饰与随身物',65,'雾蓝短斗篷，袖口缝一排铜钥匙'],
 ['rule','这里有一条什么规则？',100,'每件失物在下雨的时候，都会说一句话。'],
 ['quest','第一封信的标题',30,'谁在等一把透明的伞？'],
 ['scene','两个人面临的选择',180,'寄来的伞说，主人会在今晚的末班船上，旧码头却熄了灯。'],
 ['clue','小芽闻到了什么？',100,'一股新鲜的海盐味，上面还有一张皱巴巴的船票。'],
 ['a','行动 A',35,'去码头等最后一班船'],['endA','回信 A',140,'她撑开了伞，头顶落下一场只属于她的星雨。'],
 ['b','行动 B',35,'让伞自己决定方向'],['endB','回信 B',140,'伞带我们走到旧街，卖船票的爷爷认出了它。']
]
export function readDesign(d){
 if(!d||!Number.isInteger(d.art)||!journeys[d.art])throw Error('请选择服装')
 const obj={art:d.art}
 for(const [key,title,n] of worldFields){
   const val=trimmed(d[key],n)
   if(!val||val!==d[key].trim())throw Error('请检查「'+title+'」')
   obj[key]=val
 }
 if(obj.a===obj.b)throw Error('请写两个不同的行动')
 return obj
}
export function getJourney(v,i=v.index){
 if(i===6&&v.custom){
   const c=v.custom
   return {...c,game:'自创故事',tab:c.title,paths:[
    [c.a,c.endA,'雾银书签',c.endA],[c.b,c.endB,'晚霞邮票',c.endB]]}
 }
 const base=journeys[i]||journeys[0]
 return {...base,title:v.names[i]||base.title,suit:v.clothes[i]||base.suit}
}
export const appearance=(v,inStory)=>v.fixed>=0?v.fixed:inStory?getJourney(v).art:-1
export const suitName=(v,i)=>v.clothes[i]||journeys[i].suit
export function readVoyage(raw){
 const v={custom:null,index:0,fixed:-1,names:[],clothes:[],home:null,runs:[]}
 if(raw?.custom)v.custom=readDesign(raw.custom)
 const indexOK=n=>Number.isInteger(n)&&n>=0&&n<(v.custom?7:6)
 if(indexOK(raw?.index))v.index=raw.index
 if(Number.isInteger(raw?.fixed)&&journeys[raw.fixed])v.fixed=raw.fixed
 for(let i=0;i<7;i++){
  if(i<6){
   v.names.push(trimmed(raw?.names?.[i],20))
   v.clothes.push(trimmed(raw?.clothes?.[i],18))
  }
  const run=raw?.runs?.[i],task=tasksByWorld[i]
  const valid=n=>Number.isInteger(n)&&n>=0&&n<(i===6?2:5)
  const earned=indexOK(i)&&Array.isArray(run?.earned)?[...new Set(run.earned.filter(valid))]:[]
  const path=indexOK(i)&&valid(run?.path)?run.path:-1
  const done=path!==-1&&earned.includes(path)&&run.done===true
  let moves=[]
  if(task&&path!==-1&&!done&&Array.isArray(run.moves)&&run.moves.length<=task.jobs[path][1].length&&
     run.moves.every(k=>Number.isInteger(k)&&task.items[k])&&new Set(run.moves).size===run.moves.length)moves=run.moves.slice()
  v.runs.push({path,earned,done,moves,peek:run?.peek===true})
 }
 const h=raw?.home
 if(indexOK(h?.index)&&v.runs[h.index].earned.includes(h.path))v.home={index:h.index,path:h.path}
 return v
}
export function setCustom(v,design){
 const previous=v.custom
 v.custom=readDesign(design)
 v.index=6
 // Cosmetic edits preserve collections, changing the authored story starts a new one.
 if(!previous||worldFields.slice(4).some(([k])=>previous[k]!==v.custom[k])){
   v.runs[6]=readVoyage().runs[6]
   if(v.home?.index===6)v.home=null
 }
}
export function moveTravel(s,action,n){
 const v=s.voyage,i=v.index,r=v.runs[i],task=tasksByWorld[i],w=getJourney(v)
 if(action==='go'&&Number.isInteger(n)&&n>=0&&n<(v.custom?7:6))v.index=n
 if(action==='peek')r.peek=!r.peek
 if(action==='choose'&&r.path<0&&w.paths[n]&&Number.isInteger(n)){
   if(n>1&&(n!==2+valuesOf(s)[3]||(!valuesOf(s)[2]&&!r.peek)))return
   r.path=n;r.peek=false
   if(i===6){r.done=true;if(!r.earned.includes(n))r.earned.push(n)}
 }
 if(action==='replay')Object.assign(r,{path:-1,moves:[],peek:false,done:false})
 if(action==='shelf'&&r.done)v.home={index:i,path:r.path}
 if(action==='away')v.home=null
 if(action==='review'&&r.earned.includes(n))Object.assign(r,{path:n,done:true,moves:[],peek:false})
 if(!task||r.path<0||r.done)return
 if(action==='clear')r.moves=[]
 if(action==='tile'&&Number.isInteger(n)&&task.items[n]){
   if(r.moves.includes(n))r.moves=r.moves.filter(k=>k!==n)
   else if(r.moves.length<task.jobs[r.path][1].length)r.moves.push(n)
 }
 if(action==='check'){
   if(!matchesTask(task,r.path,r.moves))return '还差一点。可以撤下选错的，或看看小猫的提示。'
   r.done=true;r.moves=[];r.peek=false
   if(!r.earned.includes(r.path))r.earned.push(r.path)
 }
}
export function letterAtHome(s){
 const h=s.voyage.home
 if(!h)return null
 const w=getJourney(s.voyage,h.index),p=w.paths[h.path],line=t=>h.index===6?t:renameLine(s,t)
 return {index:h.index,path:h.path,title:w.title,token:line(p[2]),choice:line(p[0]),message:line(p[3])}
}
export function askHome(s,raw){
 if(!/^(?:还记得|记得|聊聊|说说|看看|读读|念念|你还记得)?(?:我们|那封|这封|那件|带回来的|上次的|桌上的)*(?:平行来信|异世界|旅行纪念物|旅行|回信|世界来信|旅途)[吗呀呢？?！!。]*$/.test(raw.trim()))return ''
 const h=letterAtHome(s)
 if(!h)return '桌上还没有旅行纪念物。打开「平行世界」，收到回信后点「带回书桌」，我们就能在这里聊它。'
 return '《'+h.title+'》里，我们选了「'+h.choice+'」。你带回了'+h.token+'。'+h.message
}
export const studioGoals=['描鲸群的路线','修一张老车票','收集屋檐雨声','画一份灯市地图','校对桥头来信','给船帆补上海浪纹']
export function studyGoal(s){
 const n=s.sessions.length
 const topic=studioGoals[(s.voyage.home?.index??s.voyage.index)%6]
 return {topic,steps:n%3,books:Math.floor(n/3)}
}
