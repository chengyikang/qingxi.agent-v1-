// Numeric traits also form the only V6 extension sent to an optional model.
export const traits=[
 ['语气','含蓄','坦率','嘴硬'],
 ['陪伴','倾听','提问','建议'],
 ['主动','等你问','先观察','带头做'],
 ['决策','稳妥','求证','奇想'],
 ['表达','简短','自然','热烈'],
 ['距离','留空间','在身边','邀同行'],
 ['玩笑','认真','偶尔','爱逗趣'],
 ['消气','慢一点','自然','很快']
]
// V5 seed order (slow, curious, playful, tsundere, quiet, energetic).
export const bases=[
 [0,0,1,0,1,1,1,1],[1,1,1,1,1,1,1,1],[2,1,2,2,2,2,2,1],
 [2,2,1,0,1,1,1,2],[0,0,0,1,0,0,0,1],[1,2,2,2,2,2,1,2]
]
export const isTrait=n=>Number.isInteger(n)&&n>=0&&n<3
export const validTraits=row=>Array.isArray(row)&&row.length===8&&row.every(isTrait)
export const temperOf=s=>s.studio.cards[s.seed]
export const valuesOf=s=>temperOf(s).values
export const trimmed=(v,n)=>typeof v==='string'?v.trim().slice(0,n):''
export const renameLine=(s,t)=>String(t).replace(/青矖|小芽/g,w=>w==='青矖'?s.studio.buddy:s.studio.cat)
export const isTuned=s=>valuesOf(s).some((n,i)=>n!==bases[s.seed][i])
export function readStudio(x){
 const cards=bases.map((row,i)=>{
   const c=x?.cards?.[i], values=validTraits(c?.values)?c.values.slice():row.slice()
   const lock=c?.lock===true
   const count=!lock&&[1,2].includes(c?.count)&&isTrait(c?.request)&&c.request!==values[1]?c.count:0
   const locks=bases[i].map((_,k)=>c?.locks?.[k]===true)
   const log=(Array.isArray(c?.log)?c.log:[]).filter(h=>validTraits(h?.values)).slice(0,12).map(h=>({values:h.values.slice(),why:trimmed(h.why,12)}))
   return {values,locks,log,lock,count,request:count?c.request:-1,undo:isTrait(c?.undo)?c.undo:-1}
 })
 return {buddy:trimmed(x?.buddy,10)||'青矖',cat:trimmed(x?.cat,10)||'小芽',cards}
}
export function recordRequest(s,n){
 const c=temperOf(s)
 if(!isTrait(n)||c.lock||c.locks[1]||n===c.values[1]){
   c.request=-1;c.count=0
   return
 }
 c.count=n===c.request?Math.min(2,c.count+1):1
 c.request=n
}
export function resolveRequest(s,decision){
 const c=temperOf(s)
 if(c.locks[1])return
 if(decision==='undo'&&c.undo!==-1){
   c.values[1]=c.undo;c.undo=-1
 }else if(c.locks[1])return
 if(decision==='accept'&&c.count===2&&!c.lock){
   c.log.unshift({values:c.values.slice(),why:'磨合'});c.log=c.log.slice(0,12);c.undo=c.values[1];c.values[1]=c.request
 }
 c.request=-1;c.count=0
}
export function wantsCare(t){
 if(/^(?:今天|现在|这次|我)?(?:请|想让你|能不能|你)?(?:只想让你|只想|先|只|就)?(?:听我说|听我讲|听我聊|别给建议|不用给建议)/.test(t))return 0
 if(/^(?:请|你|能不能|可以|先)?(?:问我一个问题|问问我|帮我理一理)/.test(t))return 1
 if(/^(?:请|你|能不能|可以|先)?(?:给我点建议|给点建议|给我一个建议|帮我想想办法)/.test(t))return 2
 return -1
}
export const rehearsals=['今天有点搞砸了。','刚才我语气重了，对不起。','我终于考过了！','我们去哪里玩？']
export function speak(v,k,pet,care=v[1]){
 const [tone,,init,method,warm,space,jokes,cool]=v
 const ends=['我把茶放这儿，想说再叫我。','我在旁边。','要不要一起去窗边坐坐？'][space]
 if(k===0){
   const open=['……嗯，我在听。','今天一定挺难熬的。','哼，谁说一次搞砸就算输了。'][tone]
   const focus=['慢慢说，我先听着。','哪一刻最让你难受？','先挑一件还能补救的小事，其他的等一等。'][care]
   return (warm===0?['……','嗯。','哼。'][tone]:open)+focus+(warm===0?'':ends)+(warm===2?'今天已经很努力啦。':'')
 }
 if(k===1){
   const line=['……嗯，谢谢你愿意说。','谢谢你道歉，我听到了。','哼，就原谅你这一次。'][tone]
   return line+['让我再缓一小会儿，待会儿就好。','心里轻松多了。','已经不生气啦。'][cool]+(warm===0?'':ends)
 }
 if(k===2){
   const line=['……太好了。忍不住笑了。','我好替你高兴！','我就知道你行，才没偷偷替你紧张。'][tone]
   const fun=['我记得你花了多少心思。','连'+pet+'都抬头了。',pet+'宣布，你今天享有双份猫爪击掌。'][jokes]
   return (warm===0?'过了！':line)+fun+(warm===2?'今晚一起庆祝吧！':'')
 }
 return ['你挑地方吧。','我看了看今天的来信。','我把行李收拾好啦！'][init]+['去长安，先看看桥头的灯。','去十三站，查一查反着走的钟。','去借梦书店，把呼噜声做成唱片。'][method]
}
export function tunedLine(s,raw){
 const t=raw.trim(),c=temperOf(s),wish=wantsCare(t)
 if(/^(?:记住|记下|叫我|帮我记|请记|明天|今天提醒|存卡|还记得)/.test(t))return ''
 const who=s.name?s.name+'，':''
 const v=c.values,pet=s.studio.cat
 if(wish>=0){
   recordRequest(s,wish)
   return who+['好，这次我先听你说。慢慢来，不用急着找答案。','那我只问一个。你最想让哪件事变得不一样？','先把眼下能做的一小步写下来，给它五分钟。'][wish]
 }
 if(/^(?:你叫什么|你的名字|你是谁|介绍一下自己)/.test(t))return '我叫'+s.studio.buddy+'。这是'+pet+'，我们是你的 AI 同桌搭档。'
 if(/^(?:小猫叫什么|猫叫什么|猫的名字)/.test(t)||t===pet+'是谁')return '它叫'+pet+'，头顶那两片小叶子是真的。'
 if(t===s.studio.buddy||t===s.studio.buddy+'！')return ['……我在。','嗯，叫我吗？','听到了啦。'][v[0]]
 if(t==='摸摸'+pet||t==='摸'+pet)return pet+'把头靠在你手心里，悄悄打了个哈欠。'
 if(/^(?:刚才我语气重了，对不起。|抱歉|对不起|我错了)[！!。]?$/.test(t)&&!(s.seed===3&&s.cast[3].phase===1))return who+speak(v,1,pet)
 if(/^(?:我们|今天|一起)?(?:去哪里玩|去哪玩|玩什么|去哪个世界)/.test(t))return speak(v,3,pet)
 const low=/累了|有点累|好累|难过|搞砸|不开心|没考好|失落|压力|失望|很累|想哭|难受|心情不好/.test(t)
 if(low&&(isTuned(s)||s.tone!==0||/搞砸/.test(t)))return who+speak(v,0,pet,s.tone===1?0:s.tone===2?2:v[1])
 if(/考过|通过了|我成功|好开心|好消息|太棒啦/.test(t)&&!low)return who+speak(v,2,pet)
 if(/^(?:你好|早啊|在吗|嗨)[啊！!。？?]*$/.test(t)&&isTuned(s))return who+['……你好。','来啦，今天怎么样？','我才没在等你。'][v[0]]+(v[4]===0?'':['想聊就叫我。','我刚给你倒了杯水。','走，去拆信！'][v[2]])
 return ''
}
export function makeCard(s){
 return {kind:'qingxi.persona.1',seed:s.seed,values:valuesOf(s).slice()}
}
export function parseCard(x){
 if(x?.kind!=='qingxi.persona.1'||!Number.isInteger(x.seed)||!bases[x.seed]||!validTraits(x.values))throw Error('Invalid persona')
 return {seed:x.seed,values:x.values.slice()}
}
