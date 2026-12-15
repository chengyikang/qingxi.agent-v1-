import {todayStory} from './recall.mjs'
import {cabinPanel} from './cabin.mjs'
import {studyShelf} from './atlas.mjs'
import {remaining,timeText,week,localDate,moods,moodLines,nextPlan,tomorrow} from './daily.mjs'
import {icon} from './icons.mjs'
import {styles} from './personalities.mjs'
import {places} from './room.mjs'
import {chapters} from './story.mjs'
import {letter} from './letters.mjs'
export const html=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')
export const closeBtn='<button type="button" data-action="close" class="qx-icon" aria-label="关闭">'+icon('close')+'</button>'
const facePaths=[
  'M5 10h4m6 0h4M9 16h6',
  'M6 10l3-1m6 0 3 1M8 17q4-5 8 0',
  'M8 10v1m8-1v1M9 16h6',
  'M7 10q1-3 3 0m4 0q1-3 3 0M8 15q4 5 8 0',
  'M6 10h4m-2-2v4m6-2h4m-2-2v4M9 15h6q-3 6-6 0'
]
export function feelings(s){
  const current=s.checkins.find(c=>c.date===localDate())
  return `<div class="v3-feel"><div class="qx-row"><strong>今天的心情</strong><small>${current?'可修改':'点一下记录'}</small></div>
    <div class="v3-faces">${moods.map((m,i)=>`<button data-action="mood" aria-pressed="${i===current?.mood}" data-i="${i}" aria-label="${m}"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="${facePaths[i]}"/></svg>${m}</button>`).join('')}</div></div>`
}
export function planLine(s){
  const p=nextPlan(s)
  if(!p)return ''
  const i=s.plans.indexOf(p),due=p.due<=localDate()
  return `<div class="v3-plan ${due?'v3-due':''}">${icon('time',17)}
    <span>${due?'说好要问你的，':p.due.slice(5).replace('-','/')+' · '}${html(p.text)}${due&&!/[?？。！!]$/.test(p.text)?(/怎么样|如何|吗|了吗|怎样|顺利不|好不好/.test(p.text)?'？':'，怎么样了？'):''}</span>
    <button data-action="done" data-i="${i}">完成</button><button data-action="plan" data-i="${i}">${due?'改天':'修改'}</button></div>`
}
export function planForm(s,i){
  const p=s.plans[i]
  return `<form class="qx-options v3-form"><div class="qx-row"><h2>${p?'修改约定':'和'+html(s.studio.buddy)+'约好'}</h2>${closeBtn}</div>
  <label>到那天，想让我问你什么？<input name="text" required type="text" maxlength="80" placeholder="比如，线代考得怎么样" value="${html(p?.text||'')}"></label>
  <label>日期<input type="date" name="due" required min="${localDate()}" max="9999-12-31" value="${p&&p.due>=localDate()?p.due:tomorrow()}"></label>
  <p>到期后打开聊天页就能看见。约定只存在本机，不会发送系统通知。回忆簿里可以查看全部约定。</p>
  <small class="v3-warning" role="alert"></small>
  <input name="index" type="hidden" value="${p?i:-1}">
  <div class="qx-controls">${p?`<button type="button" class="qx-danger" data-action="dropPlan" data-i="${i}">删除</button>`:''}<button class="qx-primary" type="submit">就这么说定了</button></div></form>`
}
export function outcomeForm(s,i){
  const p=s.plans[i]
  return `<form class="qx-options v3-outcome"><div class="qx-row"><h2>后来怎么样了？</h2>${closeBtn}</div>
  <p>${html(p.text)}</p>
  <label>给那天留一句话（可选）<input type="text" name="outcome" maxlength="160" placeholder="比如，虽然很紧张，还是讲完了。" value="${html(p.outcome)}"></label>
  <p>结果放在本机的回忆簿里。用本地模式问我「上次约定的结果」，就能再读到。</p>
  <input type="hidden" name="index" value="${i}">
  <button type="submit" class="qx-primary">${p.done?'保存结果':'完成约定'}</button></form>`
}
export function historyOfPlans(s){
  const order=s.plans.map((p,i)=>({...p,i})).sort((a,b)=>Number(!!a.done)-Number(!!b.done)||a.due.localeCompare(b.due))
  return `<div class="qx-row qx-notes-title"><strong>${icon('time')} 我们的约定</strong><button class="qx-ghost" data-action="plan">${icon('plus',15)} 新约定</button></div>
    ${!order.length?'<p class="qx-muted">约一个日子，等你再打开聊天页，我会问起这件事。</p>':order.map(p=>`<div class="v3-record">
    <button class="qx-icon" data-action="done" data-i="${p.i}" aria-label="${p.done?'重新打开':'标记完成'}">${icon(p.done?'check':'time')}</button>
    <span>${html(p.text)}<small>${p.done?p.done+' 完成':p.due+' 见'}</small>${p.done&&p.outcome?`<small>那天写下了「${html(p.outcome)}」</small>`:''}</span>
    ${p.done?`<button class="qx-icon" data-action="outcome" data-i="${p.i}" aria-label="编辑结果">${icon('edit',16)}</button>`:''}
    <button class="qx-icon" data-action="${p.done?'dropPlan':'plan'}" data-i="${p.i}" aria-label="${p.done?'删除':'修改'}">${icon(p.done?'bin':'edit',16)}</button></div>`).join('')}`
}
export function mailList(s){
  return `<div class="qx-row qx-notes-title"><strong>${icon('mail')} ${html(s.studio.buddy)}的来信</strong><span class="qx-muted">${Math.floor(s.route.length/2)} / 3</span></div>
    <div class="v3-letters">${[0,1,2].map(i=>{
      const m=letter(s,i)
      return `<button data-action="postcard" data-i="${i}" ${m?'':'disabled'}>${icon(m?'mail':'lock',18)}<span>${m?m.title:'完成第 '+(2*i+2)+' 章解锁'}</span>${m?icon('arrow',16):''}</button>`
    }).join('')}</div>`
}
export function welcomeLine(s){
  const who=s.name?s.name+'，':''
  const last=s.sessions[0]
  const feeling=s.checkins.find(c=>c.date===localDate())
  if(feeling)return who+moodLines[feeling.mood]
  if(s.study)return who+'你的「'+s.study.task+'」'+(s.study.end?'还在计时。':'暂停了。')+'我帮你看着时间。'
  if(last)return who+'上次我们一起做了 '+last.mins+' 分钟的「'+last.task+'」。接下来想继续，还是先聊会儿？'
  if(s.lastTopic)return who+'上次聊到「'+s.lastTopic+'」。后来怎么样了？'
  return ''
}
export function invitation(s){
  const ongoing=s.study
  const title=ongoing?(ongoing.end?'我在帮你看时间':'等你回来继续'):s.sessions.length?'给你留了老位置':'要一起自习吗？'
  const line=ongoing?ongoing.task:styles[s.seed].study
  return `<button class="qx-banner v3-banner" data-action="desk"><canvas data-room></canvas><span class="qx-banner-text">
    <small>${icon('desk',17)} ${html(s.studio.buddy)}的自习室</small><b>${title}</b><span class="qx-teaser">${html(line)}</span>
    <span class="qx-go">${ongoing?'回到书桌':'去坐坐'} ${icon('arrow',16)}</span></span></button>`
}
export function deskView(s,task,audio,completed){
  const f=s.study,stats=week(s),total=stats.reduce((n,d)=>n+d.mins,0)
  const days=stats.filter(t=>t.mins).length
  const height=Math.max(...stats.map(d=>d.mins),25)
  const last=s.sessions[0]
  const idx=s.displayed<0?s.route.length-1:s.displayed
  const gift=chapters[idx]?.paths[s.route[idx]]?.[2]
  const pair=Math.min(Math.floor(idx/2),Math.floor(s.route.length/2)-1)
  const story=letter(s,pair)
  return `<section class="qx-paper v3-desk">
    <div class="qx-row v3-heading"><h2>自习室</h2><button class="qx-ghost" data-action="sound" aria-pressed="${audio}">${icon(audio?'sound':'silent',16)}${audio?'关闭雨声':'听雨声'}</button></div>
    <div class="v3-room"><canvas data-room aria-label="${html(s.studio.buddy)}在窗边的书桌旁陪你"></canvas>
      <div class="v3-timer"><span>${f?(f.end?'陪你专注中':'暂停一下'):completed?'这一段完成啦':'准备好了就开始'}</span>
      <b data-tick>${timeText(remaining(s))}</b>
      <div class="v3-progress"><div></div></div></div>
        ${s.voyage.home?'<button class="vx-stand" data-action="vx-read" data-i="'+(s.voyage.home.index*10+s.voyage.home.path)+'" aria-label="打开桌上的旅行回信" title="打开桌上的旅行回信"></button>':''}
        ${gift?`<button data-action="review" data-i="${idx}" title="回看${gift}" aria-label="回看${gift}"></button>`:''}
    </div>
    ${gift?`<div class="v3-keep"><button data-action="review" data-i="${idx}">${icon('bookmark',15)} ${gift}</button>
    ${s.route.length>1?`<button data-action="cycle">换一件</button>`:''}
    ${story?`<button class="v3-read" data-action="postcard" data-i="${pair}">${icon('mail',15)} 读来信</button>`:''}</div>`:''}
    <div class="v3-places">${places.map((name,i)=>`<button data-action="place" data-i="${i}" aria-pressed="${i===s.place}">${icon(['moon','sun','rain'][i],15)}${name}</button>`).join('')}</div>
    ${completed&&last?`<div class="v3-finished">${icon('leaf')}<span>陪你完成了「${html(last.task)}」的 ${last.mins} 分钟。这一朵花送给你。</span><button data-action="again">再来一次</button></div>`:''}
    ${f?`<div class="v3-doing"><b>${html(f.task)}</b><span>本次 ${f.mins} 分钟</span></div><div class="qx-controls">
      <button data-action="stop" class="qx-ghost">放弃本轮</button><button data-action="pause" class="qx-primary">${icon(f.end?'pause':'play',16)}${f.end?'暂停计时':'继续计时'}</button></div>`:
    `<form class="v3-start"><input type="text" name="task" maxlength="60" aria-label="本次任务" placeholder="这段时间想完成什么？" value="${html(task)}">
    <div class="v3-actions"><label><input name="minutes" aria-label="专注分钟" value="${s.minutes}" type="number" required min="1" max="120" step="1">分钟</label>
    ${[5,25,45].map(n=>`<button type="button" data-action="duration" data-i="${n}" aria-pressed="${s.minutes===n}">${n}′</button>`).join('')}
    <button type="submit" class="qx-primary">${icon('play',16)}开始专注</button></div></form>`}
    ${cabinPanel(s)}${todayStory(s)}${studyShelf(s)}
    <div class="v3-report"><div class="qx-row"><strong>这一周的陪伴</strong><span>近 7 天 · ${days} 天 · ${total} 分钟</span></div>
    <div class="v3-week">${stats.map((d,i)=>`<div><small>${d.mins?d.mins+'′':'—'}</small><i style="height:${Math.max(3,Math.round(38*d.mins/height))}px"></i><span>${i===6?'今天':d.date.slice(5).replace('-','/')}</span><small>${moods[d.mood]||'·'}</small></div>`).join('')}</div></div>
    ${last?`<div class="v3-sessions"><strong>最近完成</strong>${s.sessions.slice(0,5).map((r,i)=>`<button data-action="reuse" data-i="${i}" ${f?'disabled':''}><span>${html(r.task)}</span><small>${localDate(r.end).slice(5)} · ${r.mins} 分钟</small>${f?'':icon('arrow',14)}</button>`).join('')}</div>`:''}
    <p class="qx-muted v3-hint">关页后按结束时间结算，回来时自动记录。每完成一轮，窗台的小花就长大一点。</p>
    </section>`
}
