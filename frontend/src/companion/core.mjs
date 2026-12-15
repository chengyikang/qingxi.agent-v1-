import {restoreLibrary} from './library.mjs'
import {readCabin} from './cabin.mjs'
import {loadRail} from './rail.mjs'
import {loadLantern} from './lantern.mjs'
import {tunedLine,readStudio,renameLine} from './temper.mjs'
import {readVoyage,askHome} from './voyage.mjs'
import {startJournal,loadJournal,cardTurn} from './journal.mjs'
import {sweetLine} from './spring.mjs'
import {initialDay,loadDay,dailyReply} from './daily.mjs'
import {chapters, souvenir} from './story.mjs'
import {styles,newCast,restoreCast,characterTurn} from './personalities.mjs'

export const tones = ['随便聊聊','听我说说','一起想想']
export const stage = score => score>=600?'知己':score>=300?'朋友':score>=100?'熟悉':'初识'
export const keyFor = user => user ? 'qingxi.v10.server.'+user : 'qingxi.v10.local'
const clean = (s,n)=> typeof s==='string' ? s.slice(0,n) : ''
const validIndex = i=> Number.isInteger(i) && i>=0 && i<3
export function fresh(){
  return {...initialDay(),studio:readStudio(),voyage:readVoyage(),...startJournal(),v:6, rail:loadRail(),books:[],cabin:readCabin(),lantern:loadLantern(),cast:newCast(), since:Date.now(), name:'', seed:3, tone:0, route:[], messages:[], notes:[], trust:10, rounds:0}
}
export function restore(value,remote=false){
  const x=JSON.parse(value)
  if(!x || ![2,3,4,5,6].includes(x.v) || !Array.isArray(x.route) || x.route.length>chapters.length || !x.route.every(validIndex)
    || !Array.isArray(x.notes) || !x.notes.every(n=>typeof n==='string')
    || !Array.isArray(x.messages) || !x.messages.every(m=>m && ['user','assistant'].includes(m.role) && typeof m.content==='string' && Number.isFinite(m.time))
    || !validIndex(x.tone)||!Number.isInteger(x.seed)||x.seed<0||x.seed>=(x.v>=4?styles.length:3)) throw Error('存档格式有误')
  const voyage=readVoyage(x.v===6?x.voyage:null)
  return {...loadDay(x),books:restoreLibrary(x.books),cabin:readCabin(voyage,x.cabin),studio:readStudio(x.v===6?x.studio:null),voyage,...loadJournal(x),v:6,rail:loadRail(x.rail),lantern:loadLantern(x.lantern),cast:restoreCast(x),name:clean(x.name,16),since:Number.isFinite(x.since)&&x.since>0&&x.since<=Date.now()?x.since:Date.now(),
    seed:x.seed,tone:x.tone,route:x.route,notes:x.notes.slice(0,60).map(n=>clean(n,240)),
    messages:remote?[]:x.messages.slice(-200).map(m=>({role:m.role,content:clean(m.content,5000),time:m.time,...(m.role==='assistant'&&Number.isInteger(m.seed)&&styles[m.seed]?{seed:m.seed,phase:validIndex(m.phase)?m.phase:0}:{})})),
    trust:Number.isInteger(x.trust)?Math.min(1000,Math.max(10,x.trust)):10,
    rounds:Number.isSafeInteger(x.rounds)&&x.rounds>=0?x.rounds:0}
}
export function serialize(state,remote=false){
  return JSON.stringify({...state,messages:remote?[]:state.messages.slice(-200)})
}
export function pin(state,text){
  text=text.trim().slice(0,240)
  if (!text || state.notes.includes(text)) return 'already'
  if (state.notes.length>=60) return 'full'
  state.notes.unshift(text)
  return 'added'
}
export function expression(text){
  if(/不开心|不高兴|不快乐|难过|难受|委屈|失望|想哭|sad|伤心|孤独|低落|没考好|害怕|很累|好累|好烦|生气|压力|紧张|焦虑|烦躁|担心|崩溃/.test(text)) return 'care'
  if(/高兴|开心|好耶|快乐|太好了|成功|哈哈|通过|好棒|好消息|喜欢|太棒/.test(text)) return 'smile'
  if(/睡|晚安|困了/.test(text)) return 'sleep'
  return 'still'
}
// 离线聊天仅匹配本地意图和明确收藏的内容，不推断用户身份。
export function reply(state,raw){
  const t=raw.trim().toLowerCase(), who=state.name ? state.name+'，' : ''
  const command=raw.trim()
  const local=askHome(state,raw)||tunedLine(state,raw)
  if(local)return local
  const follow=sweetLine(state,command)||(/^((请|帮我)?(记下|存卡))/.test(command)?cardTurn(state,command):
    dailyReply(state,command)||(!/^(?:请|帮我)?记住|《|我叫什么/.test(command)&&cardTurn(state,command))||characterTurn(state,raw))
  if(follow){
    const known=Object.values(styles[state.seed]).flat().includes(follow)||follow.startsWith('它叫小芽')||follow.startsWith('我是青矖')
    return known?renameLine(state,follow):follow
  }
  const pick=a=>a[(state.seed+state.rounds)%a.length]
  const mood=expression(t), last=souvenir(state.route)
  const keep=raw.trim().match(/^(?:请|帮我)?记住[：:，,\s]*(.{1,240})$/u)
  if(/^(?:请|帮我)?记住/.test(t) && raw.length>242)return '便签最多能放 240 个字。挑最想留住的一句告诉我吧。'
  if(keep){
    const result=pin(state,keep[1])
    return result==='full'?'回忆簿已经放满 60 张便签了。先取下一张，再来记这件事吧。':
      result==='already'?'这张便签已经在回忆簿里啦。':'我把“'+keep[1].trim()+'”夹进回忆簿了。你随时可以把它取下来。'
  }
  if(/我叫(什么|啥)|我的名字|我是谁/.test(t)) return state.name?'你让我叫你'+state.name+'。':'还不知道怎么称呼你呢，可以告诉我“叫我小雨”。'
  const named=raw.match(/^(?:以后)?(?:请)?叫我\s*([^，。！？!?,\n]{1,16})[。！!]?$/u)
  if(named){state.name=named[1].trim();return '好，'+state.name+'。下次也这么叫你。'}
  const chapter=chapters.findIndex(c=>t.includes('《'+c.title+'》'))
  if(chapter>=0 && chapter<state.route.length){
    const path=chapters[chapter].paths[state.route[chapter]]
    return '记得。你当时选了“'+path[0]+'”。'+path[1]+' 现在还会这么选吗？'
  }
  if(/放学|纪念物|故事|车站|晚霞|那天/.test(t)) return last?'还记得'+last+'吗？'+chapters[state.route.length-1].paths[state.route.at(-1)][1]:'校门外有个小站。点「放学后」，我们赶在电车开走之前去吧。'
  if(/记得|记住了什么|回忆|便签|还记/.test(t)){
    const note=state.notes.find(n=>Array.from(t.matchAll(/[\u4e00-\u9fff]{2,}/g)).some(m=>[...m[0]].some((_,i)=>i>0&&n.includes(m[0].slice(i-1,i+1)))))
    if(note) return '你留过这张便签：“'+note+'”。'
    if(state.notes.length) return '我翻到的便签上写着：“'+state.notes[0]+'”。'
    if(last) return '回忆簿里还有'+last+'。'
    return '回忆簿还是空的。说“记住我喜欢雨天”，或点消息旁的书签，就能留下一张便签。'
  }
  if(/晚安|想睡|困了/.test(t)) return who+styles[state.seed].night
  if(/早安|早上好|早呀/.test(t)) return who+styles[state.seed].morning
  if(/^(你好|在吗|嗨|哈喽|hi\b|hello|青矖)/.test(t)) return who+styles[state.seed].hello
  if(/谢谢|多谢|感谢/.test(t)) return who+styles[state.seed].thanks
  if(state.tone===1 || /别给建议|只想说|只想聊|听我说/.test(t)) return who+styles[state.seed].listen
  if(/考试|复习|作业|论文|期末|学习|答辩/.test(t)) {
    if(state.tone===2||/怎么|建议|计划/.test(t)) return '先只挑最卡的一处。给自己十分钟，写下已经会的、还缺的和可以问谁。你想先从哪一项开始？'
    return mood==='care'?'听起来这段时间挺绷的。是怕来不及，还是已经花了很多时间，却感觉没把握？':mood==='smile'?'好耶！哪一刻让你觉得之前的努力值了？':'最近在忙学习的事呀。今天最花精力的是哪一部分？'
  }
  if(state.tone===2||/怎么办|帮我想|给点建议/.test(t)) return who+pick(['先把它分成今天能做的和暂时决定不了的。前一栏里，哪件事最容易动手？','假设只给这件事五分钟，你觉得能先做完哪一步？','要不先说两个选项？各挑一个最在意的得失，我们从那里开始。'])
  if(mood==='care')return who+styles[state.seed].tired
  if(mood==='smile')return styles[state.seed].joy
  if(/无聊|没事干|玩什么/.test(t)) return state.route.length===6?'不如去回忆簿看看我们的结局？也可以重新走一条放学路。':'要不要一起去'+chapters[state.route.length].place+'？点「放学后」就能出发。'
  if(/你是谁|你能|介绍一下/.test(t))return '我是青矖，'+styles[state.seed].welcome+'这里是离线模式，会按关键词接话。你可以叫我记住一句话，或一起去走放学路。'
  if(/[?？]|帮我|写一|查询|计算/.test(t)) return '这个问题我在离线模式里答不好。这里可以聊聊近况、收好便签，或者一起去车站。需要自由问答时，可以用接入模型的完整版。'
  const r=styles[state.seed]
  return who+renameLine(state,pick([r.chat,r.coda,r.listen]))
}
