import {travelButton,ink6} from './atlas.mjs'
import {valuesOf} from './temper.mjs'
const nightScenes=[
 ['第一夜 · 开坊','坊门第一次彻夜敞开。油铺掌柜送你五壶灯油，想知道长安人会先照亮哪里。','摆一排夜摊','给夜学点灯','照亮桥阶'],
 ['第二夜 · 夜雨','雨水灌进灯罩。桥上撑伞的人挤成一团，卖纸的学徒还在等顾客。','借屋檐开市','把学堂搬进纸坊','搭挡雨棚'],
 ['第三夜 · 回访','','','',''],
 ['第四夜 · 河风','一条纸船漂到脚边。上面画着旧渡口和一座消失的灯楼。','卖纸船筹油','教孩子读旧地名','和船夫探路'],
 ['第五夜 · 账本','油铺收到一封没署名的欠据。有人愿意用一晚上工钱换一堂算学课。','开夜工摊','教掌柜算账','请街坊认笔迹'],
 ['第六夜 · 迎客','隔壁坊递来联合灯会的请帖。只能赶制一种礼物。','做桂花糖','刻识字灯谜','搭一座彩桥'],
 ['第七夜 · 元夕','最后一次巡街。孩子们提着纸灯，等你选灯会的起点。','从百味摊出发','从书院出发','从两坊交界出发']
]
const errands=[
 ['第三夜 · 汤摊的回礼','第一夜摆摊的阿婆带来一口热锅。她想把没卖完的汤送到街对岸。','摆义卖摊','写一张汤单','送汤过河'],
 ['第三夜 · 第一封手书','第一夜来学认字的摊主写了一页新账本。他想给每家铺子做一块灯牌。','请店家订牌','给学徒教字','沿桥挂灯牌'],
 ['第三夜 · 守桥人的信','第一夜摸黑回家的人组成了巡桥队。他们找到一箱旧灯芯。','修好后义卖','在夜学教编灯芯','交给巡桥队']
]
const venues=['西市','夜学','桥头']
export function lamps(log=[]){
 const stats=[5,0,0],moves=[]
 for(const x of Array.isArray(log)?log.slice(0,7):[]){
  if(!Number.isInteger(x)||x<0||x>2||stats[0]<[0,2,1][x])break
  const delta=x===0?[2,0,0]:x===1?[-2,2,0]:[-1,0,2]
  if(moves.length===2)delta[moves[0]]++
  if(x===0&&stats[1]>=4)delta[0]++
  if(x===1&&stats[2]>=4)delta[1]++
  delta.forEach((d,i)=>stats[i]+=d)
  moves.push(x)
 }
 const [oil,learning,links]=stats
 const end=learning>=4&&links>=4?['满城灯谜','孩子们把第一次写好的字挂上桥。对岸的人一边猜谜，一边把自己的灯传回来。']:
 learning>=5?['夜学常明','打烊之后，摊主们坐在一起，轮流念完了整本故事。']:
 links>=5?['桥上人家','渡口挂满熟人的姓氏。每一位晚归人，都等得到一盏护送的灯。']:['百味长街','从巷头到巷尾飘着热汤的香气，省下的灯油足够再开一次夜市。']
 return {stats,moves,end,scene:moves.length===2?errands[moves[0]]:nightScenes[moves.length]}
}
export function loadLantern(v){
 return {open:v?.open===true,log:lamps(v?.log).moves}
}
export function lampAction(s,a,i){
 const l=s.lantern
 if(a==='lamp')l.open=!l.open
 if(a==='light')l.log=lamps([...l.log,i]).moves
 if(a==='lampReset'&&l.log.length===7)l.log=[]
}
export function lampPanel(s){
 const {log,open}=s.lantern
 const {stats,moves,end,scene}=lamps(log)
 const steps=Array.from({length:7},(_,k)=>`<span class="${k<moves.length?'vx-lit':''}">${k<moves.length?venues[moves[k]]:k+1}</span>`).join('')
 const next=valuesOf(s)[3]
 const pick=stats[0] < [0,2,1][next]?0:next
 return `<section class="vx-quest"><div class="vx-tools"><b>长安夜驿 · 七夜灯会</b>${travelButton('lamp',open?'回短篇':'七夜灯会　'+log.length+'/7','','vx-link')}</div>
 ${open?`<div class="vx-nights">${steps}</div>
 <div class="vx-tools"><b>灯油　${stats[0]} 壶</b><b>识字　${stats[1]} 人</b><b>街坊往来　${stats[2]}</b></div>
 ${scene?`<h2>${scene[0]}</h2><p>${scene[1]}</p><p class="vx-desc">${ink6(s.studio.buddy)}想去${venues[pick]}。识字满 4 后，西市每夜多赚 1 壶油。往来满 4 后，每次夜学多教一人。第三夜会收到首夜的回礼。</p>
 ${scene.slice(2).map((label,i)=>{
  const future=lamps([...log,i]),diff=future.stats.map((v,k)=>v-stats[k])
  const txt=['灯油','识字','往来'].map((n,k)=>diff[k]?n+(diff[k]>0?'+':'')+diff[k]:'').filter(Boolean).join(' · ')
  return future.moves.length===log.length?`<small>${label} · 灯油不足</small>`:travelButton('light','<b>'+label+'</b><small>'+txt+'</small>',i,'vx-act')
 }).join('')}`:`<div class="vx-letter"><small>第七夜 · 来信</small><h2>${end[0]}</h2><p>${end[1]}</p><b>${ink6(s.studio.buddy)}</b></div>${travelButton('lampReset','再过七夜','','qx-ghost')}`}`:''}</section>`
}
