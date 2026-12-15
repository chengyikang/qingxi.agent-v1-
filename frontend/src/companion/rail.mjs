import {ink6,travelButton} from './atlas.mjs'
const railPlaces=['候车室','第十二节','终点月台']
const railClues=[
 ['检票夹','验票员说，只有补齐车票上的日期才能进站。'],
 ['手写时刻','列车员圈起两行字。钟走到零点前，还差一分钟。'],
 ['未署名的信','一封信没有署名，只画了一只在月台等车的猫。'],
 ['半截车票','长椅下面粘着半张纸，上面缺了出发的时间。'],
 ['猫爪印','车窗内侧印着一个猫爪。车厢里多出一排小小的座位。'],
 ['镜中站牌','水洼里的站牌写着「回家」。猫比人先看清了它。']
]
const railEnds=[
 ['多出来的一分钟','把手写时刻补在半截票上。午夜迟到了一分钟。直到最后一位乘客也上了车，才听见第十三节的门关上。'],
 ['给猫的第十三节','像信上画的那样，把爪子按在车窗上。第十三节亮了，满车都是等小猫回家的人。']
]
const isEvidence=n=>Number.isInteger(n)&&n>=0&&n<6
export function loadRail(x){
 const seen=[...new Set(Array.isArray(x?.seen)?x.seen.filter(isEvidence):[])].slice(0,2)
 const wins=[...new Set(Array.isArray(x?.wins)?x.wins.filter(n=>n===0||n===1):[])]
 const loop=Number.isSafeInteger(x?.loop)&&x.loop>0?Math.min(999,x.loop):1
 return {open:x?.open===true,cat:x?.cat===true,seen,wins,carry:isEvidence(x?.carry)?x.carry:-1,loop}
}
export function railEnding(r){
 if(r.seen.length!==2||r.carry===-1)return -1
 return [[1,3],[2,4]].findIndex(pair=>pair.includes(r.carry)&&pair.some(k=>r.seen.includes(k)))
}
export function railMove(r,a,i){
 if(a==='rail')r.open=!r.open
 if(a==='switch')r.cat=!r.cat
 if(a==='inspect'&&r.seen.length<2&&[0,1,2].includes(i)){
   const k=i+(r.cat?3:0)
   if(k===r.carry||r.seen.includes(k))return
   r.seen.push(k)
   const key=railEnding(r)
   if(key>=0&&!r.wins.includes(key))r.wins.push(key)
 }
 if(a==='loop'&&r.seen.length===2&&[...r.seen,r.carry].includes(i)&&isEvidence(i)){
   r.carry=i;r.seen=[];r.loop=Math.min(999,r.loop+1)
 }
}
export function trainPanel(s){
 const r=s.rail,n=railEnding(r),person=ink6(s.studio.buddy),cat=ink6(s.studio.cat)
 const note=k=>'〈'+railClues[k][0]+'〉'+railClues[k][1]
 return `<section class="vx-quest vx-rail">
 <div class="vx-tools"><b>零点十三站 · 轮回列车</b>${travelButton('rail',r.open?'回短篇':'进入循环　'+r.wins.length+'/2','','vx-link')}</div>
 ${r.open?`<div class="vx-tools"><strong>第 ${r.loop} 周目</strong><b>${['23:58','23:59','00:00'][r.seen.length]}</b></div>
 <p>每轮有两次调查。午夜只能留一件证物。带着上一轮的证物，找到另一种视角下对应的线索。</p>
 <div class="vx-demo">${r.carry<0?'口袋空空。试试找出一张票的日期，或找找信里画的猫。':'跨过午夜　'+note(r.carry)}</div>
 ${r.seen.map(k=>'<p>'+note(k)+'</p>').join('')}
 ${r.seen.length<2?`<div class="vx-tools"><b>${r.cat?cat:person}的视角</b>${travelButton('switch','换成'+(r.cat?person:cat),'','vx-link')}</div>
 ${railPlaces.map((t,i)=>{
  const k=i+(r.cat?3:0)
  if(r.seen.includes(k)||k===r.carry)return '<small>'+t+' · 已取得'+railClues[k][0]+'</small>'
  return travelButton('inspect',t+'　'+['查验票桌','翻值班簿','看信箱','钻到长椅下','跳上窗台','低头看水洼'][k],i,'vx-act')
 }).join('')}`:`${n===-1?'<b>钟声响起。留下你认为最有用的那一件。</b>':'<div class="vx-letter"><h2>'+railEnds[n][0]+'</h2><p>'+railEnds[n][1]+'</p></div><b>可带一件证物再找另一种结局。</b>'}
 <div class="vx-tools">${[...r.seen,r.carry].filter(isEvidence).map(k=>travelButton('loop','保留'+railClues[k][0],k,'qx-ghost')).join('')}</div>`}
 <small>已找到　${r.wins.map(k=>railEnds[k][0]).join(' · ')||'0 / 2'}</small>`:''}</section>`
}