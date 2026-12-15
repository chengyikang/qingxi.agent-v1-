import {ink6,travelButton} from './atlas.mjs'
import {layers} from './journal.mjs'
import {localDate} from './daily.mjs'
import {letterAtHome} from './voyage.mjs'

export function findCards(s,q){
 const text=q.trim().toLowerCase()
 const words=text.match(/[a-z0-9]+|[\u3400-\u9fff]/g)||[]
 const pairs=[...new Set(words.map((w,i)=>w.length===1&&words[i+1]?.length===1?w+words[i+1]:w).filter(k=>k.length>=2||words.length===1))]
 return s.cards.map((c,i)=>{
  const v=c.text.toLowerCase()
  const score=text?(v.includes(text)?500:0)+pairs.filter(k=>v.includes(k)).length:1
  return {...c,i,score}
 }).filter(c=>!c.private&&c.score>0).sort((a,b)=>b.score-a.score||b.date.localeCompare(a.date)||a.i-b.i)
}
export function usable(s,card){
 return card&&!card.private&&s.cards.includes(card)?card:null
}
export const citeCard=c=>c.date+' · '+layers[c.layer]+' · '+c.source+'　'+c.text
export function localReference(s,c,message){
 const h=['……这句话，我收好了。','你那天记下了这件事。','我当然记得，特地翻出来给你看。'][s.studio.cards[s.seed].values[0]]
 const follow=/建议|怎么办|打算|计划/.test(message)?'如果从这个记录里挑一步今天能做的事，你想先试哪一步？':
 /记得|哪天|什么时候|还记/.test(message)?'这是你当时的原话。':'后来有变化吗？愿意的话，慢慢讲给我听。'
 return h+'\n「'+c.text+'」\n'+follow
}
export function openRecall(dialog,s,draft,connected){
 dialog.setAttribute('aria-label','为这一轮选记忆')
 dialog.innerHTML=`<div class="vx-sheet"><div class="vx-tools"><h2>为这一轮选记忆</h2><button class="qx-ghost" data-action="close">关闭</button></div>
 <p class="vx-desc">只显示时光册中可用于对话的卡片。${connected?'发送前会再次确认。回复可能会引用内容，并留在对话中。':'当前在本机引用。你可以在时光册中添加、修改或设为私密。'}</p>
 <div class="vx-tools"><input type="search" id="mx-query" placeholder="按关键词查找" aria-label="查找记忆" maxlength="120">${draft.trim()?travelButton('findDraft','用草稿查找','','vx-link'):''}</div>
 <div id="mx-found"></div></div>`
 dialog.showModal();drawRecall(dialog,s)
 dialog.querySelector('#mx-query').focus()
}
export function drawRecall(dialog,s){
 const all=findCards(s,dialog.querySelector('#mx-query').value)
 dialog.querySelector('#mx-found').innerHTML=all.slice(0,30).map(c=>travelButton('attach','<small>'+ink6(c.date+' · '+layers[c.layer]+' · '+c.source)+'</small><span>'+ink6(c.text)+'</span>',c.i,'mx-card')).join('')+(all.length>30?'<small>只列出前 30 条，请缩小查找范围。</small>':'')||'<p class="vx-desc">没有找到匹配卡片。可以先在时光册里「写一张」。</p>'
}
export function todayStory(s){
 const now=new Date(),h=now.getHours(),minute=s.sessions.filter(r=>localDate(r.end)===localDate(now)).reduce((v,r)=>v+r.mins,0)
 const entries=s.cards.filter(r=>!r.private&&r.date===localDate(now)).length
 const home=letterAtHome(s)
 const lines=['早餐前，我给花盆转了个方向。','上午的阳光落在书页上。','我把下午的书桌收拾好了。','灯亮起来了。今天翻过的书，慢慢合上吧。'][h<7?0:h<12?1:h<18?2:3]
 const pet=home?'我把「'+home.token+'」摆在了手边。':s.studio.cat+'占了靠窗的座位。'
 return `<div class="vx-demo"><div class="vx-tools"><b>今日手记 · ${ink6(s.studio.buddy)}</b><small>${localDate(now)}</small></div><p>${lines}${ink6(pet)}${minute?'今天一起专注了 '+minute+' 分钟。':''}${entries?'时光册里多了 '+entries+' 张可以一起读的卡片。':''}</p></div>`
}
