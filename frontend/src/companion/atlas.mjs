import {trainPanel} from './rail.mjs'
import {lampPanel} from './lantern.mjs'
import {icon} from './icons.mjs'
import {journeys} from './journeys.mjs'
import {tasksByWorld} from './trials.mjs'
import {valuesOf,traits,renameLine} from './temper.mjs'
import {appearance,getJourney,letterAtHome,studyGoal,suitName} from './voyage.mjs'

export const ink6=t=>String(t).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]))
export function travelButton(action,text,i='',style='',active=null){
 return `<button type="button" data-action="vx-${action}" data-i="${i}" class="${style}" ${active===null?'':'aria-pressed="'+active+'"'}>${text}</button>`
}
export const outfit6=(i,label='')=>`<span class="v4-art vx-outfit" role="img" aria-label="${ink6(label||journeys[i].suit)}" style="background-position:${i%3*50}% ${i<3?0:100}%"></span>`
export function worn(s,story,otherwise){
 const v=s.voyage,n=appearance(v,story)
 return n===-1?otherwise:outfit6(n,s.studio.buddy+'抱着'+s.studio.cat+' · '+suitName(v,n))
}
export function travelLook(s){
 const v=s.voyage
 return v.fixed<0?getJourney(v).look:journeys[v.fixed].look
}
export function accessory(s,story){
 const v=s.voyage,n=appearance(v,story)
 const label=n<0?'旅行衣橱':v.fixed>=0?'已锁定 · '+suitName(v,n):getJourney(v).suit
 return `<div class="vx-bar">${travelButton('studio',icon('edit',14)+'人格工坊')}${travelButton('closet',icon('grid',14)+'<span>'+ink6(label)+'</span>')}</div>`
}
export function portal(s){
 const v=s.voyage,w=getJourney(v),run=v.runs[v.index]
 return `<button class="vx-land vx-door" data-action="atlas"><canvas aria-hidden="true" data-sky="${w.art}"></canvas><span><small>${icon('mail',15)} 平行来信　/　${run.done?'已收信':run.path<0?'待拆封':'待续写'}</small><b>${ink6(w.title)}</b><em>${ink6(run.done?'回到故事，读另一种结局':run.path<0?w.quest:tasksByWorld[v.index].title)} ${icon('arrow',17)}</em></span></button>`
}
function choice6(n,label,meta=''){
 return travelButton('choose',`<b>${'ABCDE'[n>1?2:n]}</b><span>${label}</span>${meta?'<small>'+meta+'</small>':''}${icon('arrow',16)}`,n,'vx-choice'+(meta?' vx-third':''))
}
function companion6(s,w,run,line){
 const v=valuesOf(s)
 const lead=['……我想到一个办法。','我有个想法。','先说好，我可没有特地去查。'][v[0]]
 const lead2=['等你问我，我就说。','我刚刚发现了一件事。','我已经去看过啦！'][v[2]]
 const intro=v[4]===0?'':lead
 const clue=run.peek?line(w.clue):lead2
 return `<div class="vx-voice">${worn(s,true,'')}<div><b>${ink6(s.studio.buddy)}　·　${ink6(w.role)}</b><p>${intro}${clue}</p></div></div>`
}
function opening6(s,w,r,line){
 const [,,init,method]=valuesOf(s),catName=ink6(s.studio.cat)
 const special=w.paths[method+2]
 return `<h2>${ink6(w.quest)}</h2>
 <p>${line(w.scene)}</p>
 ${companion6(s,w,r,line)}
 <div class="vx-options">
 ${choice6(0,line(w.paths[0][0]))}${choice6(1,line(w.paths[1][0]))}
 ${special&&(init||r.peek)?choice6(method+2,line(special[0]),traits[3][method+1]+'路线'):''}
 </div>
 <div class="vx-tools">${travelButton('peek',icon('leaf',15)+(r.peek?'收起线索':'和'+catName+'找线索'),'','vx-link')}
 ${special?(init||r.peek?travelButton('studio','调整她的决策风格','','vx-link'):'<small>先找线索可解锁第三条路</small>'):''}</div>`
}
function puzzle6(s,w,r,line){
 const t=tasksByWorld[s.voyage.index],p=w.paths[r.path],job=t.jobs[r.path]
 const label=s.voyage.index===2?'试听音色并排列':'已选'
 return `<div class="vx-chosen">${icon('check',15)}<div><b>${line(p[0])}</b><p>${line(p[1])}</p></div></div>
 <h2>${t.title}</h2><p>${job[0]}</p>
 <div class="vx-board"><div class="vx-tools"><b>${t.prompt}</b><small>${label}　${r.moves.length} / ${job[1].length}</small></div>
 <div class="vx-tiles">${t.items.map((v,i)=>{
   const n=r.moves.indexOf(i)
   return travelButton('tile',`<span>${n<0?icon(['moon','time','sound','sun','book','leaf'][s.voyage.index],16):n+1}</span>${v}`,i,'',n>=0)
 }).join('')}</div>
 <div class="vx-slots">${job[1].map((_,i)=>t.items[r.moves[i]]||'待选').join(t.ordered?'　→　':'　＋　')}</div></div>
 ${r.peek?`<p class="vx-hint">${ink6(s.studio.cat)}　/　${line(job[2])}</p>`:''}
 <div class="vx-tools">${travelButton('peek',icon('leaf',15)+(r.peek?'收起提示':ink6(s.studio.cat)+'的视角'),'','vx-link')}
 ${travelButton('replay','重选路线','','vx-link')}${travelButton('clear','清空重排','','vx-link')}
 ${travelButton('check','确认答案 '+icon('arrow',15),'','qx-primary')}</div>`
}
function ending6(s,w,r,line){
 const p=w.paths[r.path],v=s.voyage
 const taken=v.home?.index===v.index&&v.home?.path===r.path
 return `<div class="vx-letter">
 <small>${ink6(w.title)}　/　${line(p[0])}</small>
 <h2>${ink6(s.name||'同桌')}，展信好。</h2>
 ${v.index<6?'<p>'+line(p[1])+'</p>':''}<p>${line(p[3])}</p>
 <b>${ink6(s.studio.buddy)}　✧</b></div>
 <div class="vx-tools"><strong>${icon('bookmark')}${line(p[2])}</strong>
 ${travelButton(taken?'away':'shelf',taken?'已在书桌 · 收起':'带回书桌','','qx-ghost')}</div>
 <p class="vx-desc">${taken?'在本地聊天里说「读读回信」，她会提起这段旅程。':'带回后替换桌上那一件，其他纪念物留在收藏里。'}</p>
 <div class="vx-tools">${travelButton('replay','换个选择','','qx-ghost')}${travelButton('go','下个世界 '+icon('arrow'),(v.index+1)%(v.custom?7:6),'qx-primary')}</div>`
}
export function atlasView(s){
 const v=s.voyage,w=getJourney(v),i=v.index,r=v.runs[i]
 const line=t=>ink6(i===6?t:renameLine(s,t))
 const total=v.runs.slice(0,6).reduce((sum,a)=>sum+a.earned.length,0)
 return `<section class="vx-page">
 <div class="vx-tools"><strong>${icon('mail')}平行来信</strong>${travelButton('libList','故事工坊','','vx-link')}${travelButton('album','旅行收藏　'+total+' / 30','','vx-link')}</div>
 <div class="vx-map">${journeys.map((base,k)=>travelButton('go','<small>'+(k<3?'异世界':'架空史')+'</small><b>'+ink6(v.names[k]||base.tab)+'</b>'+(v.runs[k].earned.length?'<i></i>':''),k,'',k===i)).join('')}</div>
 <div class="vx-land"><canvas data-sky="${w.art}" aria-hidden="true"></canvas><div>
 <small>${r.done?'回信':r.path<0?'第一幕':'第二幕'}　/　${w.game}</small><b>${ink6(w.title)}</b>
 <p>${ink6(w.rule)}</p></div></div>
 ${i===3?lampPanel(s):i===1?trainPanel(s):''}
 ${(i===3&&s.lantern.open||i===1&&s.rail.open)?'':r.done?ending6(s,w,r,line):r.path<0?opening6(s,w,r,line):puzzle6(s,w,r,line)}
 <div class="vx-tools vx-footer">
 ${v.custom?travelButton('go',icon('spark',15)+ink6(v.custom.title),6,'vx-link',i===6):''}
 ${travelButton('author',icon('edit',15)+(v.custom?'编辑自创世界':'创造第七个世界'),'','vx-link')}
 ${travelButton('closet','服装与命名','','vx-link')}</div></section>`
}
export function studyShelf(s,showGoal=true){
 const home=letterAtHome(s),goal=studyGoal(s)
 if(!showGoal&&!home)return ''
 return `<div class="vx-home">${showGoal?`<div><strong>${icon('leaf',15)}${ink6(s.studio.buddy)}的自习计划</strong><p>${goal.topic} · 每轮自习收一页，三页成册。已装订 ${goal.books} 册，下一册 ${goal.steps} / 3。</p></div>`:''}
 ${home?`<div><b>${icon('bookmark',14)} ${ink6(home.title+' / '+home.token)}</b><p>${ink6(home.message)}</p></div>`:''}
 ${travelButton('album','旅行收藏 '+icon('arrow',14),'','vx-link')}</div>`
}
