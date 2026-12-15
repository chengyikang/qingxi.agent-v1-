import {usable,citeCard,openRecall,drawRecall,localReference} from './recall.mjs'
import {libraryActions} from './library.mjs'
import {valuesOf,renameLine,isTuned} from './temper.mjs'
import {getJourney} from './voyage.mjs'
import {travelLook,atlasView,worn,portal,accessory,studyShelf} from './atlas.mjs'
import {scenery} from './horizon.mjs'
import {tryReply6,proposal6} from './workshop.mjs'
import {travelControls} from './travel-controls.mjs'
import {layers,latestReviews} from './journal.mjs'
import {mementos} from './spring.mjs'
import {newAlbum,albumView} from './album.mjs'
import {journalActions} from './controls.mjs'
import {nextPlan,localDate,makePlan,remaining,finishStudy,startStudy,toggleStudy,timeText,checkIn,moodLines,moods} from './daily.mjs'
import {room,rainSound,renderStamp} from './room.mjs'
import {letter,drawLetter} from './letters.mjs'
import {feelings,planForm,outcomeForm,planLine,mailList,historyOfPlans,invitation,welcomeLine,deskView,closeBtn} from './studio.mjs'
import {styles,currentPhase,moment,characterTurn} from './personalities.mjs'
import {portrait,strip,gallery,memories,recollect} from './gallery.mjs'
import {chapters,choose,prologue,ending} from './story.mjs'
import {tones,stage,keyFor,fresh,restore,serialize,pin,expression,reply} from './core.mjs'
import {cat,station} from './art.mjs'
import {icon} from './icons.mjs'

const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')
const pad=n=>String(n).padStart(2,'0')
const clock=t=>new Date(t).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})
const stamp=t=>new Date(t).toLocaleDateString('zh-CN',{month:'long',day:'numeric'})
const day=t=>{const d=new Date(t);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const smallBtn=(action,label,symbol)=>'<button type="button" class="qx-icon" data-action="'+action+'" aria-label="'+label+'" title="'+label+'">'+icon(symbol)+'</button>'
const actions=['chat','train','book','desk','time','atlas']
const tabs=['聊天','放学后','回忆簿','自习室','时光册','平行世界']

/** Shared UI for Next.js and the self-contained offline edition.
 * remote has userId, history(), trust() and send(text, settings). No key reaches the UI.
 */
export function mount(root,remote=null,provider=null){
  const $=selector=>root.querySelector(selector)
  const key=keyFor(remote?.userId)
  let s=fresh(), status='', blocked=false
  try{
    const value=["10","9","8","7.1","7","6.1",6,5,4,3,2].map(v=>localStorage.getItem(key.replace('.v10.','.v'+v+'.'))).find(v=>v!==null)
    if(value)s=restore(value,!!remote)
  }catch(e){blocked=true;status=e?.name==='SecurityError'?'当前为临时预览，进度不会自动保存。下载后用浏览器打开可保存。':'无法读取本地存档。当前仅临时使用，可在设置中导出或重置。'}
  let tab=0,view=-1, busy=false,loading=!!remote,failed=false, disposed=false
  let sending=null,draft='',mood='still',reaction='',toastTimer,faceTimer,blinkTimer,blinkEnd
  let currentDate=localDate(),audio=false,completed=!!finishStudy(s),task='',timer,postIndex=-1
  let preview=s.seed,samplePhase=0,spontaneous='',announcedPhase=currentPhase(s)
  let lastVisit=!!s.messages.length, useAI=false, recent=[],stale=false
  let selectedCard=null
  const album=newAlbum()
  let latest=latestReviews(s)
  const player=rainSound()
  const greeting=()=>spontaneous||welcomeLine(s)||(currentPhase(s)===2?styles[s.seed].memory:'')||[s.route.length?'还记得“'+chapters[s.route.length-1].paths[s.route.at(-1)][2]+'”吗？':'', '你回来了。上次的话题，还想接着聊吗？'].filter(Boolean)[0]
  const updateAcrossTabs=event=>{
    if(event.key!==key || !event.newValue || event.newValue===serialize(s,!!remote))return
    stale=true;blocked=true;status='另一个窗口更新了存档。请刷新后再继续，避免覆盖新进度。'
    if($('.qx-alert'))$('.qx-alert').textContent=status
  }
  function save(){
    latest=latestReviews(s)
    if(blocked)return
    try{localStorage.setItem(key,serialize(s,!!remote))}
    catch{status='浏览器无法保存。关闭前请从设置导出存档。';if($('.qx-alert'))$('.qx-alert').textContent=status}
  }
  function toast(text){
    if(disposed)return
    const el=$('.qx-toast')
    el.textContent=text;el.hidden=false
    clearTimeout(toastTimer)
    toastTimer=setTimeout(()=>{el.hidden=true},2600)
  }
  function face(kind=mood){
    const logo=$('.qx-logo canvas')
    if(logo)cat(logo,kind,s.seed)
  }
  function react(line,kind='smile'){
    line=renameLine(s,line);reaction=line;mood=kind;face()
    $('.qx-reaction').textContent=line
    const pet=$('.v4-status')
    pet.classList.remove('qx-hop');void pet.offsetWidth;pet.classList.add('qx-hop')
    clearTimeout(faceTimer)
    faceTimer=setTimeout(()=>{
      mood='still';reaction='';face()
      $('.qx-reaction').textContent=tab===5?travelLook(s):renameLine(s,quiet())
    },4500)
  }
  function petEffect(symbol){
    const parent=$('.v4-portrait')
    if(!parent)return
    parent.querySelector('.v4-effect')?.remove()
    const pop=document.createElement('span')
    pop.className='v4-effect';pop.setAttribute('aria-hidden','true')
    pop.innerHTML=icon(symbol,22)
    parent.append(pop)
    setTimeout(()=>pop.remove(),1100)
  }
  function quiet(){
    if(s.heart&&currentPhase(s)===0&&!s.study)return ['我在纸鹤里藏了句话。','有一道谜题，只给你猜。','请你当一次猫语翻译官！','今天……要不要一起绕个远？','……一起听首歌？','我找到一株四叶草！'][s.seed]
    const phase=currentPhase(s),r=styles[s.seed]
    if(phase===1)return ['船底藏了一句话。','白毛、印泥，还有五个小圆点。','猫语翻译官，准备就绪。','哼。……你倒是哄哄我呀。','……那，明天呢？','三、二、一，就等你啦！'][s.seed]
    if(s.study)return r.study
    if(phase===2)return r.memory
    return s.route.length?'「'+chapters[s.route.length-1].paths[s.route.at(-1)][2]+'」，我收好啦。':r.quiet
  }
  function profile(){
    const role=styles[s.seed],phase=currentPhase(s),petName=esc(s.studio.cat)
    announcedPhase=phase
    const count=s.route.length
    const bond=Math.min(1000,s.trust+count*8)
    const days=Math.max(1,Math.floor((day(Date.now())-day(s.since))/86400000)+1)
    const next=[100,300,600,1000].find(n=>n>bond)||1000
    const min=next===100?0:next===300?100:next===600?300:600
    const perc=(bond-min)/(next-min)*100
    return `<aside class="qx-profile" style="--accent:${role.color}">
      <div class="qx-world">
        <button class="v4-portrait" data-action="pet" title="摸摸${petName}" aria-label="摸摸${petName}猫">${worn(s,tab===5,portrait(s.seed,phase))}</button>
        <span class="qx-day">${icon('moon',14)} 相遇第 ${days} 天</span>
        <span class="v4-status" aria-live="polite">${icon(phase===2?'heart':phase===1?'spark':'leaf',14)} ${tab===5?esc(getJourney(s.voyage).role):role.states[phase]}</span>
      </div>
      <div class="qx-about">
        <div class="qx-row v4-name"><h2 title="${esc(s.studio.buddy)}">${esc(s.studio.buddy)}</h2><span>${role.label}</span><button class="qx-style" data-action="gallery">${icon('grid',14)} 换性格</button></div>
        ${accessory(s,tab===5)}
        ${strip(s)}
        <div class="qx-reaction" aria-live="polite">${esc(reaction||(tab===5?travelLook(s):renameLine(s,quiet())))}</div>
        <div class="qx-pats">
          <button data-action="special" class="v4-special" ${busy||loading?'disabled':''}>${icon(phase===1?'heart':'spark',16)}${role.actions[phase]}</button>
          <button data-action="pet" aria-label="摸摸${petName}" title="摸摸${petName}">${icon('heart',16)}<span>${s.studio.cat.length<=3?'摸'+petName:'摸猫'}</span></button>
          <button data-action="tea" aria-label="递杯茶" title="递杯茶">${icon('coffee',16)}<span>递杯茶</span></button>
        </div>
        <div class="qx-bond"><div class="qx-row"><strong>${icon('heart',16)} 默契 · ${stage(bond)}</strong><span>${bond} / ${next}</span></div>
          <div class="qx-meter" role="meter" aria-label="默契" aria-valuemin="${min}" aria-valuemax="${next}" aria-valuenow="${bond}"><div style="width:${perc}%"></div></div>
        </div>
        <button class="qx-count" data-action="book"><span>${icon('bookmark',16)} 共同纪念物</span><span>${count} / 6 ${icon('arrow',15)}</span></button>
        ${feelings(s)}
      </div>
    </aside>`
  }
  function bubble(msg,i){
    const mine=msg.role==='user', kept=s.notes.includes(msg.content.trim().slice(0,240))
    return `<div class="qx-msg ${mine?'qx-mine':''}">
      ${mine?'':'<span class="qx-avatar">'+worn(s,false,portrait(msg.seed??s.seed,msg.phase??currentPhase(s)))+'</span>'}
      <div class="qx-msg-body"><small>${esc(mine?s.name||'我':s.studio.buddy)} <time>${clock(msg.time)}</time></small><div class="qx-bubble">${esc(msg.content)}</div></div>
      ${i<0?'':`<button class="qx-icon qx-pin ${kept?'qx-on':''}" data-action="pin" data-i="${i}" aria-label="${kept?'取消收藏':'收藏到回忆簿'}" title="${kept?'取消收藏':'收藏到回忆簿（最多 240 字）'}">${icon('bookmark',16)}</button>`}
    </div>`
  }
  function chat(){
    selectedCard=usable(s,selectedCard)
    let body='',lastDay
    if(loading)body='<p class="qx-muted">正在读取最近的对话…</p>'
    else if(!s.messages.length && !failed) {
      const line=s.name?s.name+'，欢迎回来。':'我是'+s.studio.buddy+'，这是'+s.studio.cat+'。'
      body=bubble({role:'assistant',content:spontaneous||welcomeLine(s)||(currentPhase(s)===2?styles[s.seed].memory:line+'\n'+renameLine(s,styles[s.seed].welcome)),time:Date.now()},-1)
    }else s.messages.forEach((m,i)=>{
      if(day(m.time)!==lastDay && day(m.time)!==day(Date.now()))body+='<div class="qx-date">'+stamp(m.time)+'</div>'
      lastDay=day(m.time);body+=bubble(m,i)
    })
    if(lastVisit&&s.messages.length&&!busy&&!failed)body+='<div class="v3-welcome">'+icon('leaf',15)+'<span>'+esc(greeting())+'</span></div>'
    if(sending)body+=bubble(sending,-1)
    if(busy)body+='<div class="qx-typing">'+esc(s.studio.buddy)+'正在想<span> · · ·</span></div>'
    if(failed)body+='<button data-action="retry" class="qx-ghost">读取失败，点此重试</button>'
    return `<section class="qx-chat">
      ${!s.messages.length&&!loading&&!failed&&!nextPlan(s)?(s.study?invitation(s):portal(s)):''}
      ${planLine(s)}
      <div class="qx-dialog-head"><strong>${icon('chat',17)} <span>和${esc(s.studio.buddy)}聊聊</span></strong>
        <button class="v5-invite" data-action="spring" aria-label="${s.heart?'查看心动纸条':'了解心动模式'}" aria-pressed="${s.heart}">${icon('heart',14)} ${s.heart?'纸条':'心动'}</button>
        <button class="v3-newplan" data-action="plan">${icon('plus',14)} 约定</button>
        <label class="qx-tone">${icon('leaf',15)}<select aria-label="聊天方式" id="qx-mode">${tones.map((t,i)=>`<option value="${i}" ${i===s.tone?'selected':''}>${t}</option>`).join('')}</select>${icon('chevron',14)}</label>
      </div>
      <div class="qx-log" role="log" aria-live="polite">${body}</div>
      ${!busy&&!failed&&!loading?`<div class="qx-suggest">${['今天有点累','你喜欢什么？',remote||useAI?'翻开回忆簿':s.voyage.home?'读读回信':'还记得什么？'].map((v,i)=>`<button data-action="chip" data-i="${i}">${icon(['moon','smile','spark'][i],15)} ${v}</button>`).join('')}</div>`:''}
      ${!remote&&!useAI&&!busy?proposal6(s):''}
      ${selectedCard?'<div class="mx-preview"><span>仅本轮 · '+esc(citeCard(selectedCard))+'</span><button type="button" data-action="vx-removeRef">移除</button></div>':''}
      <form class="qx-compose">
        <textarea rows="1" aria-label="聊天消息" placeholder="想说什么都可以…" maxlength="5000" ${busy||loading||failed?'disabled':''}>${esc(draft)}</textarea>
        <button class="qx-send" type="submit" aria-label="发送消息" title="发送消息" disabled>${icon('send',21)}</button>
      </form>
      <div class="qx-caption">${remote?'模型对话 · 消息与性格会交给配置的服务商':useAI?'AI 对话 · 本段最近 6 轮、当前输入与角色设置':'本地回复 · 试试「记下我喜欢桂花茶」'}<button class="vx-link" data-action="vx-memory" ${busy||loading?'disabled':''}>${icon('book',13)}选记忆</button></div>
    </section>`
  }
  function storyView(){
    const n=s.route.length, review=view>=0&&view<n, idx=review?view:n
    const item=chapters[idx]
    const head=`<div class="qx-row"><strong class="qx-over">${icon('train')} 放学后　/　${item?pad(idx+1)+' 　·　 '+item.place:'尾声'}</strong>
       <span class="qx-muted">${item?.time||'17:46'}</span></div>
       <div class="qx-photo v5-storyphoto"><button class="v5-gamebtn" data-action="deal">${icon("grid",15)} ${esc(s.studio.cat)}翻翻乐</button><canvas data-scene="${idx}" aria-hidden="true"></canvas></div>`
    let body
    if(!item){
      const [title,words]=ending(s.route)
      body=`<h2>${title}</h2><p>致${esc(s.name||'我的同路人')}，</p><p>我把${chapters[0].paths[s.route[0]][3]}和${chapters[5].paths[s.route[5]][3]}收在了一起。谢谢你陪我多走了这段路。</p><p>${words}</p><p class="qx-sign">${esc(s.studio.buddy)}　✧</p>
        <div class="qx-controls"><button class="qx-ghost" data-action="resetStory">重新出发</button><button class="qx-primary" data-action="book">看纪念物 ${icon('book')}</button></div>`
    }else if(review){
      const [choice,words,gift]=item.paths[s.route[idx]]
      body=`<h2>${item.title}</h2><p class="qx-muted">你选择了「${choice}」</p><p>${words}</p>
        <div class="qx-reward">${icon('bookmark')} ${gift} <span>默契 +8</span></div>
        ${idx%2===1?`<button class="v3-mail" data-i="${Math.floor(idx/2)}" data-action="postcard">${icon('mail')} ${esc(s.studio.buddy)}给你写了一封信 ${icon('arrow',15)}</button>`:''}
        <div class="qx-controls"><button class="qx-ghost" data-action="discuss"  data-i="${idx}">聊聊这一幕</button><button class="qx-primary" data-action="train">${n===6?'读结局':'下一章'} ${icon('arrow')}</button></div>`
    }else{
      body=`<h2>${item.title}</h2>${n?'<p class="qx-muted">'+prologue(s.route)+'</p>':''}<p>${item.intro}</p>
      <div class="qx-paths">${item.paths.map(([choice],i)=>`<button data-action="choose" data-i="${i}" data-idx="${idx}"><span>${'ABC'[i]}</span>${choice} ${icon('arrow',16)}</button>`).join('')}</div>`
    }
    return `<section class="qx-paper">${head}${body}</section>`
  }
  function book(){
    return `<section class="qx-paper">
      <div class="qx-row"><h2>回忆簿</h2><span class="qx-muted">${s.route.length} / 6 章</span></div>
      <div class="qx-gifts">${chapters.map((ch,i)=>i<s.route.length?
        `<button data-action="review" data-i="${i}"><canvas data-scene="${i}"></canvas><span><small>${pad(i+1)} · ${ch.title}</small><strong>${ch.paths[s.route[i]][2]}</strong></span></button>`:
        `<button data-action="train" ${i>s.route.length?'disabled':''}>${icon(i===s.route.length?'arrow':'lock',16)}<span>${pad(i+1)} · ${i===s.route.length?'去解锁':ch.title}</span></button>`).join('')}</div>
      ${s.route.length===6?'<button class="qx-primary" data-action="train">重读结局 '+icon('arrow')+'</button>':''}
      ${studyShelf(s,false)}
      ${memories(s)}
      ${mementos(s)}
      ${mailList(s)}
      ${historyOfPlans(s)}
      <div class="qx-row qx-notes-title"><strong>${icon('bookmark')} 我的便签</strong><span class="qx-muted">${s.notes.length} / 60</span></div>
      <p class="qx-muted">${remote||useAI?'便签与故事保存在本机，不会自动发送给模型。':'点聊天消息旁的书签收藏原话，问「还记得什么？」可以回想。'}</p>
      <form class="qx-new"><input aria-label="新便签" maxlength="240" placeholder="留一句想记住的话…" required><button class="qx-primary" type="submit">收好</button></form>
      ${s.notes.map((note,i)=>`<div class="qx-note"><span>${esc(note)}</span><button data-action="fromNote" title="复制为记忆卡" aria-label="复制为记忆卡" data-i="${i}" class="qx-icon">${icon('plus',15)}</button><button type="button" class="qx-icon" data-action="unpin" data-i="${i}" title="移除便签" aria-label="移除便签">${icon('bin',16)}</button></div>`).join('')}
    </section>`
  }
  function settings(){
    const dialog=$('dialog')
    dialog.innerHTML=`<form class="qx-options">
      <div class="qx-row"><h2>陪伴设置</h2>${smallBtn('close','关闭','close')}</div>
      <label>你的本地昵称<input name="name" value="${esc(s.name)}" placeholder="你的昵称" maxlength="16"></label>
      <fieldset><legend>${esc(s.studio.buddy)}的性格</legend><div class="qx-styles">${styles.map((p,i)=>`<label><input type="radio" name="seed" value="${i}" ${i===s.seed?'checked':''}><span>${p.label}</span></label>`).join('')}</div></fieldset>
      <p>在头像旁点「换性格」可预览立绘和互动。不同性格共用聊天、故事、约定和自习，分别记录小互动。每章首次选择增加 8 点本地默契。</p>
      <label class="v5-check"><input type="checkbox" name="heart" ${s.heart?'checked':''}>心动模式 · 六种性格共用</label>
      <p>允许${esc(s.studio.buddy)}表达好感和邀请你读纸条。关闭后隐藏纸条，保留结尾和过去的聊天。记忆卡最多 300 张，含私密卡，均存于本机和明文备份中。</p>
      <button class="qx-primary" type="submit">保存设置</button>
      <hr><strong>本地存档 · 支持 V2 至 V10</strong>
      <p>${remote?'导出本机偏好、剧情、便签、自习、心情与约定。服务器聊天和信任记录独立保留。':'本机保留最近 200 条消息、60 张便签、60 条约定、90 天心情和 400 次自习。换浏览器或移动文件前请先导出，备份是明文。'}</p>
      <div class="qx-controls"><button class="qx-ghost" data-action="export" type="button">${icon('download',16)}导出</button><button class="qx-ghost" type="button" data-action="import">导入</button><button type="button" data-action="reset" class="qx-danger">清除本地</button></div>
      <input hidden type="file" accept=".json" id="qx-file"></form>`
    dialog.showModal()
  }
  function showGallery(index,phase=0,focus=''){
    if(busy||loading){toast('等这次对话结束再换性格吧。');return}
    preview=Number.isInteger(index)&&styles[index]?index:s.seed
    samplePhase=phase
    const d=$('dialog')
    d.setAttribute('aria-label','选择青矖的性格')
    d.innerHTML=gallery(s,preview,samplePhase,!!provider)
    if(!d.open)d.showModal()
    const target=focus==='sample'?'[data-action=sample]':'[data-action=select][aria-pressed=true]'
    d.querySelector(target)?.focus({preventScroll:true})
  }
  function changeStyle(index){
    if(!styles[index]||busy||loading||stale)return
    const switched=index!==s.seed
    clearTimeout(faceTimer)
    if(switched){
      recent=[];s.seed=index;reaction='';mood='still'
      spontaneous=renameLine(s,currentPhase(s)===2?styles[index].memory:currentPhase(s)===1?quiet():styles[index].welcome)
      lastVisit=!!s.messages.length
    }
    save();paint()
    if(switched){
      react(quiet())
      toast('已选择'+styles[index].label+' · '+styles[index].title)
    }
  }
  function interact(tea=false){
    if(busy||loading||stale)return
    const i=s.seed,r=styles[i],before=currentPhase(s),first=!s.cast[i].times
    const action=tea?'递杯茶':r.actions[before]
    const words=renameLine(s,moment(s,before===1||i===4&&before===2?2:1))
    const phase=currentPhase(s)
    // These buttons are always free. Only typed chat goes into the model's context.
    if(remote){
      lastVisit=!!s.messages.length;spontaneous=words
    }else{
      const time=Date.now()
      s.messages.push({role:'user',content:'「'+action+'」',time},{role:'assistant',content:words,time,seed:i,phase})
      s.messages=s.messages.slice(-200);spontaneous='';lastVisit=false
    }
    save();paint();react(quiet(),phase===2?'smile':'still')
    if(tab!==0)toast(words)
    else if(first&&phase===2)toast('回忆簿已收录「'+r.souvenir+'」')
  }
  function planDialog(index){
    $('dialog').innerHTML=planForm(s,index)
    $('dialog').showModal()
  }
  function postcard(index){
    const msg=letter(s,index)
    if(!msg)return
    postIndex=index
    $('dialog').innerHTML=`<div class="v3-postcard"><div class="qx-row"><strong>${icon('mail')} 来自${esc(s.studio.buddy)}的信</strong>${closeBtn}</div>
    <canvas aria-label="${esc(msg.first+msg.last)}" role="img"></canvas>
    <button data-action="savecard" class="qx-primary">${icon('download')}保存明信片</button></div>`
    drawLetter($('dialog canvas'),s,index)
    $('dialog').showModal()
  }
  function rememberCompletion(){
    if(finishStudy(s)){
      completed=true
      save()
      return true
    }
    return false
  }
  function tick(){
    if(disposed||stale)return
    const changed=localDate()!==currentDate
    currentDate=localDate()
    if(changed)latest=latestReviews(s)
    if(rememberCompletion()||changed||announcedPhase!==currentPhase(s)){
      if(!$('dialog[open]')&&!$('form:focus-within:not(.qx-compose)')){
        paint()
        if(completed)toast('专注完成，窗台开花了。休息一会儿吧。')
        return
      }
      if(completed)toast('专注完成，已记录。')
    }
    updateClock()
  }
  function updateClock(){
    const left=remaining(s)
    const timerView=$('[data-tick]')
    if(timerView)timerView.textContent=timeText(left)
    const progress=$('.v3-progress div')
    if(progress)progress.style.width=(s.study?100-left/(s.study.mins*600):0)+'%'
    const nav=$('nav [data-action="desk"] span')
    if(nav)nav.textContent=s.study?timeText(left):'自习室'
  }
  function paint(){
    if(disposed)return
    album.selection=[]
    root.innerHTML=`<div class="qx-shell">
      <header class="qx-bar"><div class="qx-logo"><canvas aria-hidden="true"></canvas><b>青矖</b><span>Qingxi · V10</span></div>
      <nav aria-label="主导航">${tabs.map((v,i)=>`<button data-action="${actions[i]}" aria-pressed="${tab===i}">${icon(actions[i])}<span>${v}</span></button>`).join('')}</nav>
      <div class="qx-end">${remote?'<button data-action="more" class="qx-more">'+icon('grid',17)+' <span>更多</span></button>':provider?'<button class="qx-status v3-ai" data-action="model"><i></i>'+(useAI?'AI 对话':'启用 AI')+'</button>':'<span class="qx-status"><i></i>本地模式</span>'}${smallBtn('settings','陪伴设置','gear')}</div></header>
      <div class="qx-alert" role="status">${esc(status)}</div>
      <main class="qx-wrap">${profile()}<div class="qx-main">${tab===5?atlasView(s):tab===4?albumView(s,album,latest):tab===3?deskView(s,task||s.lastTopic,audio,completed):[chat,storyView,book][tab]()}</div></main>
      <dialog aria-label="青矖设置"></dialog><div class="qx-toast" role="status" hidden></div>
      </div>`
    face()
    root.querySelectorAll('[data-stamp]').forEach(c=>renderStamp(c,Number(c.dataset.stamp)))
    root.querySelectorAll('[data-sky]').forEach(c=>scenery(c,Number(c.dataset.sky)))
    if($('[data-room]'))room($('[data-room]'),s.place,s.seed,s.sessions.length,s.route,completed,s.displayed,s.voyage.home)
    updateClock()
    root.querySelectorAll('[data-scene]').forEach(c=>station(c,Number(c.dataset.scene)))
    $('dialog').addEventListener('cancel',()=>{queueMicrotask(()=>paint())},{once:true})
    if(!tab){
      const log=$('.qx-log')
      log.scrollTop=log.scrollHeight
      resize()
    }
  }
  function resize(){
    const box=$('textarea')
    if(!box)return
    box.style.height='auto';box.style.height=Math.min(112,box.scrollHeight)+'px'
    $('.qx-send').disabled=box.disabled||!box.value.trim()
  }
  async function send(text){
    const value=text.trim()
    if(!value||busy||loading||failed||stale)return
    const ref=usable(s,selectedCard)
    const online=remote||useAI
    if(online&&ref&&!confirm('仅为本次回复将下面的卡片发送给所选模型？模型可能在回复中引用它，引用可能留在聊天记录和备份中。取消将保留草稿。\n\n'+citeCard(ref)))return
    const reference=ref?{reference:citeCard(ref)}:{}
    selectedCard=null
    busy=true;draft='';lastVisit=false;spontaneous=''
    const own={role:'user',content:value,time:Date.now()}
    const tone=s.tone,seed=s.seed,announcedAtSend=currentPhase(s)
    sending=own;paint()
    let error=''
    try{
      let answer
      let nextCast,phase=currentPhase(s)
      if(remote||useAI){
        // Stage a state change until the upstream response has succeeded.
        const staged={...s,cast:s.cast.map(it=>({...it}))}
        characterTurn(staged,value)
        nextCast=staged.cast
        phase=currentPhase(staged)
      }
      if(remote){
        const data=await remote.send(value,{tone,seed,phase,...reference,...(isTuned(s)?{traits:valuesOf(s).slice()}:{}),...(s.heart?{heart:true}:{})})
        if(!data?.reply)throw Error('empty')
        answer=data.reply
        if(Number.isFinite(data.score))s.trust=data.score
      }else{
        await wait(160)
        if(disposed)return
        if(useAI){
          // Only the explicitly started conversation is sent. Never attach previous local chats.
          const res=await fetch('/chat',{method:'POST',headers:{'Content-Type':'application/json'},
            body:JSON.stringify({seed,tone,phase,...reference,...(isTuned(s)?{traits:valuesOf(s).slice()}:{}),...(s.heart?{heart:true}:{}),text:value,history:recent.slice(-12)}),signal:AbortSignal.timeout(50000)})
          if(!res.ok)throw Error('model')
          answer=(await res.json()).reply
          if(typeof answer!=='string'||!answer.trim())throw Error('empty')
          recent=[...recent,{role:'user',content:value},{role:'assistant',content:answer}].slice(-12)
        }else{
          const prev=s.lastTopic
          answer=ref?localReference(s,ref,value):reply(s,value)
          if(prev!==s.lastTopic)task=s.lastTopic
        }
        if(s.messages.at(-2)?.content!==value)s.trust=Math.min(1000,s.trust+(value.length>=12?4:2))
      }
      if(disposed)return
      if(ref)answer+='\n\n引用　'+ref.date+' · '+layers[ref.layer]+' · '+ref.source
      if(nextCast)s.cast=nextCast
      s.rounds++;s.messages.push(own,{role:'assistant',content:answer,time:Date.now(),seed,phase:currentPhase(s)})
      s.messages=s.messages.slice(-200);save()
      mood=expression(value)
    }catch(e){
      draft=value
      error='没收到回复，已保留草稿。请检查模型配置或网络。'
    }finally{
      sending=null;busy=false
      if(!disposed){
        paint()
        if(error)toast(error)
        else if(currentPhase(s)!==announcedAtSend)react(quiet(),currentPhase(s)===2?'smile':'still')
        else react(({care:'我在这里，慢慢说。',smile:'小芽好像长高了一点！',sleep:'把今天轻轻合上吧。'})[mood]||quiet(),mood)
        if(!tab&&window.innerWidth>720)$('textarea').focus()
      }
    }
  }
  async function load(){
    loading=true;failed=false;paint()
    try{
      const [items,info]=await Promise.all([remote.history(),remote.trust()])
      if(disposed)return
      s.messages=items.map(m=>({role:m.role,content:m.content,time:Date.parse(m.created_at)||Date.now()}))
      s.trust=info.trust_score;lastVisit=!!s.messages.length
      s.since=Date.parse(remote.since)||s.since
      save()
    }catch{failed=true}
    finally{loading=false;paint()}
  }
  function showMore(){
    const d=$('dialog')
    d.innerHTML=`<div class="qx-options"><div class="qx-row"><h2>更多功能</h2>${smallBtn('close','关闭','close')}</div><p>服务器信任值 ${s.trust} / 1000 · ${stage(s.trust)}。本地故事奖励单独计算。</p>
    ${['dashboard','timeline','insight','reflection','import'].map((url,i)=>`<a class="qx-ghost" href="/${url}">${['数据面板','时间轴','洞察','回顾','资料导入'][i]} ${icon('arrow',16)}</a>`).join('')}</div>`
    d.showModal()
  }
  function keep(text,remove=false){
    const note=text.trim().slice(0,240)
    if(!note)return
    let message
    if(remove){
      if(!confirm('移除这张便签？原聊天记录会保留。'))return
      s.notes=s.notes.filter(v=>v!==note);message='已移除便签'
    }else message={full:'便签已满，请先移除一张',already:'这张便签已经收好啦',added:text.length>240?'已收藏前 240 个字':'已收进回忆簿'}[pin(s,note)]
    const log=$('.qx-log'),pos=log?.scrollTop
    save();paint();if(log)$('.qx-log').scrollTop=pos;toast(message)
  }
  function setHeart(next){
    s.heart=next;recent=[];reaction='';spontaneous=''
  }
  const bookActions=journalActions({$,album,state:()=>s,save,paint,toast,setHeart,
    isBusy:()=>busy||loading,goCards:()=>{tab=4;Object.assign(album,newAlbum(),{page:1})}})
  const library=libraryActions({$,state:()=>s,save,paint,toast,blocked:()=>disposed||busy||loading||stale})
  const travel=travelControls({$,state:()=>s,save,paint,toast,
    blocked:()=>disposed||busy||loading||stale,
    changed:()=>{recent=[];reaction='';spontaneous='';lastVisit=false;clearTimeout(faceTimer)},
    showAtlas:()=>{if(audio){player.stop();audio=false}tab=5;view=-1}
  })
  const clicks=e=>{
    const btn=e.target.closest('[data-action]')
    if(!btn||btn.disabled)return
    const action=btn.dataset.action,i=Number(btn.dataset.i)
    if(stale && !['close','export','settings'].includes(action)){toast('存档有更新，请刷新页面。');return}
    if(action==='vx-memory'){if(!busy&&!loading)openRecall($('dialog'),s,draft,!!remote||useAI);return}
    if(action==='vx-findDraft'){$('#mx-query').value=draft.slice(0,120);drawRecall($('dialog'),s);return}
    if(action==='vx-attach'){selectedCard=usable(s,s.cards[i]);paint();$('.qx-compose textarea')?.focus();return}
    if(action==='vx-removeRef'){selectedCard=null;paint();return}
    if(action.startsWith('vx-lib'))return library.click(btn)
    if(action.startsWith('vx-'))return travel.click(btn)
    if(action==='chat')lastVisit=!!s.messages.length
    if(actions.includes(action)){
      tab=actions.indexOf(action);view=-1
      if(tab!==3&&audio){player.stop();audio=false}
      paint();return
    }
    if(bookActions.click(action,i))return
    switch(action){
      case 'gallery':showGallery(i);break
      case 'select':showGallery(i);break
      case 'sample':showGallery(preview,(samplePhase+1)%3,'sample');break
      case 'adopt':changeStyle(preview);break
      case 'special':interact();break
      case 'remember':
        $('dialog').setAttribute('aria-label','同桌片段')
        $('dialog').innerHTML=recollect(i,s)
        $('dialog').showModal()
        break
      case 'model':
        if(!provider||busy)return
        if(useAI){
          useAI=false;recent=[];paint();toast('已切回本地，下次启用会从空白上下文开始。')
        }else if(confirm('启用 '+provider+'？本次启用后，新发送的消息及本段最近 6 轮会发送给配置的模型，可能产生费用。同时携带选择的性格和八项微调、当前互动阶段、心动开关和语气。旧聊天、约定和便签不会自动发送。刷新后关闭。')){
          useAI=true;recent=[];paint();toast('已启用模型。点击「AI 对话」可关闭。')
        }
        break
      case 'postcard':postcard(i);break
      case 'savecard':{
        const link=document.createElement('a')
        link.download='Qingxi-letter-0'+(postIndex+1)+'.png'
        link.href=$('dialog canvas').toDataURL('image/png')
        link.click();break
      }
      case 'plan':planDialog(i);break
      case 'dropPlan':
        if(s.plans[i]&&confirm('删除这条约定？')){s.plans.splice(i,1);save();paint()}
        break
      case 'outcome':
      case 'done':{
        const plan=s.plans[i]
        if(!plan)break
        if(action==='done'&&plan.done){
          plan.done='';save();paint();react('好，到时候我再问你。')
        }else{
          $('dialog').innerHTML=outcomeForm(s,i)
          $('dialog').showModal()
        }
        break
      }
      case 'mood':{
        checkIn(s,i);save()
        lastVisit=true;paint()
        react(moodLines[i],i<2?'care':'smile')
        break
      }
      case 'place':
        s.place=i;save();paint();break
      case 'sound':
        if(audio){player.stop();audio=false}
        else{
          audio=true
          player.start().catch(()=>{audio=false;player.stop();paint();toast('这个浏览器暂时无法播放声音。')})
        }
        paint()
        break
      case 'duration':
        if(!s.study){s.minutes=i;save();paint()}
        break
      case 'pause':
        if(!rememberCompletion())toggleStudy(s)
        save();paint();break
      case 'stop':
        if(confirm('放弃这一轮？未完成的时间不会计入记录。')){
          task=s.study?.task||''
          if(!rememberCompletion())s.study=null
          save();paint()
        }
        break
      case 'reuse':
        if(!s.study&&s.sessions[i]){
          task=s.sessions[i].task;s.minutes=s.sessions[i].mins;completed=false
          save();paint();$('.v3-start input').focus()
        }
        break
      case 'again':
        if(s.sessions[0]&&!s.study){
          completed=false;task=s.sessions[0].task;startStudy(s,task,s.sessions[0].mins)
          save();paint()
        }
        break
      case 'tea':
        if(s.seed===3&&currentPhase(s)===1)interact(true)
        else {react(styles[s.seed].tea);petEffect('coffee')}
        break
      case 'pet':react(reaction===renameLine(s,styles[s.seed].poke)?'小芽呼噜呼噜地蹭了蹭你的手。':styles[s.seed].poke);petEffect('heart');break
      case 'chip':
        if((remote||useAI)&&i===2){tab=2;paint();break}
        draft=['今天有点累，想让你听我说说。','你喜欢什么？',s.voyage.home?'读读回信':'你还记得什么？'][i];$('textarea').value=draft;resize();$('textarea').focus();break
      case 'choose':
        view=Number(btn.dataset.idx)
        if(choose(s,view,i)){s.displayed=-1;save();paint();react('我把它收进回忆簿啦。')}
        break
      case 'discuss':{
        if(busy||loading||failed){toast('请等聊天连接就绪');break}
        if(draft.trim()&&!confirm('用这个话题替换未发送的草稿？'))break
        const chapter=chapters[i],choice=chapter.paths[s.route[i]]
        draft=(remote||useAI)?'刚才我们在校园故事《'+chapter.title+'》里，我选了“'+choice[0]+'”。'+choice[1]+' 你还想说点什么？':'还记得《'+chapter.title+'》吗？'
        tab=0;paint();$('textarea').focus();break
      }
      case 'cycle':{
        const selected=s.displayed<0?s.route.length-1:s.displayed
        s.displayed=(selected+s.route.length-1)%s.route.length
        save();paint();break
      }
      case 'review':
        if(audio){player.stop();audio=false}
        view=i;tab=1;paint();break
      case 'resetStory':
        if(confirm('重新出发将清空本轮的纪念物、来信和故事默契。聊天和便签会保留。')){s.route=[];s.displayed=-1;view=-1;save();paint()}
        break
      case 'pin':keep(s.messages[i].content,btn.classList.contains('qx-on'));break
      case 'unpin':keep(s.notes[i],true);break
      case 'retry':load();break
      case 'more':showMore();break
      case 'settings':if(busy||loading){toast('请等本次对话完成');return}settings();break
      case 'close':$('dialog').close();paint();break
      case 'export':{
        const link=document.createElement('a')
        link.download='Qingxi-v10-'+new Date().toISOString().slice(0,10)+'.json'
        link.href=URL.createObjectURL(new Blob([serialize(s,!!remote)],{type:'application/json'}))
        link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);break
      }
      case 'import':$('#qx-file').click();break
      case 'reset':
        if(confirm('清除这个浏览器里的青矖本地存档？建议先导出备份。')){
          reset(fresh(),true)
        }
        break
    }
  }
  function reset(next,erase=false){
    if(remote)Object.assign(next,{messages:s.messages,trust:s.trust,since:Date.parse(remote.since)||s.since})
    if(erase){try{localStorage.removeItem(key)}catch{alert('浏览器禁止清除存档');return}}
    Object.assign(album,newAlbum());s=next;selectedCard=null;spontaneous='';completed=!!finishStudy(s);audio=false;player.stop();task='';lastVisit=!!s.messages.length;recent=[];useAI=false;draft='';tab=0;view=-1;blocked=false;status='';reaction='';mood='still'
    save();paint()
  }
  async function change(e){
    if(e.target.id==='vx-library')return library.upload(e.target)
    if(e.target.id==='vx-file')return travel.loadFile(e.target)
    if(e.target.id.startsWith("v5-"))return bookActions.change(e.target)
    if(e.target.id==='qx-mode'){s.tone=Number(e.target.value);save();return}
    if(e.target.id!=='qx-file')return
    const file=e.target.files[0];e.target.value=''
    if(!file)return
    try{
      if(file.size>5000000)throw Error()
      const next=restore(await file.text(),!!remote)
      if(!disposed&&!busy&&confirm('用这个存档覆盖当前的本地数据？'))reset(next)
    }catch{alert('无法读取这个存档，请选择青矖 V2 至 V10 导出的 JSON。')}
  }
  function submit(e){
    e.preventDefault()
    const form=e.target
    if(stale){toast('请先刷新，读取最新存档。');return}
    if(form.matches('.vx-script'))return library.submit(form)
    if(travel.submit(form))return
    if(bookActions.submit(form))return
    if(form.matches('.v3-start')){
      const data=new FormData(form)
      task=String(data.get('task')).trim().slice(0,60)
      if(startStudy(s,task,Number(data.get('minutes')))){
        completed=false;save();paint();react('开始啦。你安心做，我来看时间。','sleep')
      }
      return
    }
    if(form.matches('.v3-outcome')){
      const data=new FormData(form)
      const plan=s.plans[Number(data.get('index'))]
      if(!plan)return
      plan.done=plan.done||localDate()
      plan.outcome=String(data.get('outcome')).trim().slice(0,160)
      save();paint()
      const kind=expression(plan.outcome)
      react(kind==='care'?'不容易吧。我陪你坐一会儿。':kind==='smile'?'值得庆祝的一天！我记下来啦。':'约好的这件事，我放进回忆簿了。',kind)
      toast('已存入回忆簿 · 我们的约定')
      return
    }
    if(form.matches('.v3-form')){
      const data=new FormData(form),index=Number(data.get('index'))
      const prior=s.plans.slice()
      if(index>=0)s.plans.splice(index,1)
      const error=makePlan(s,String(data.get('text')),String(data.get('due')))
      if(error){s.plans=prior;$('.v3-warning').textContent=error;return}
      if(index>=0)s.plans[0].outcome=prior[index].outcome
      save();paint();toast('约好啦，到那天打开聊天页就能看到。');return
    }
    if(form.matches('.qx-compose'))send($('textarea').value)
    if(form.matches('.qx-new'))keep(form.querySelector('input').value)
    if(form.matches('.qx-options')){
      const data=new FormData(form);s.name=String(data.get('name')).trim().slice(0,16)
      if(s.heart!==data.has('heart'))setHeart(data.has('heart'))
      changeStyle(Number(data.get('seed')))
    }
  }
  function type(e){
    if(e.target.id==='mx-query')return drawRecall($('dialog'),s)
    if(e.target.closest('.vx-studio')){tryReply6(e.target.form);return}
    bookActions.input(e.target)
    if(e.target.name==='task')task=e.target.value
    if(e.target.name==='minutes'&&e.target.validity.valid){s.minutes=Number(e.target.value);updateClock();root.querySelectorAll('[data-action="duration"]').forEach(x=>x.setAttribute('aria-pressed',String(Number(x.dataset.i)===s.minutes)))}
    if(e.target.matches('.qx-compose textarea')){draft=e.target.value;resize()}}
  function keydown(e){
    if(e.target.matches('.qx-compose textarea')&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){
      e.preventDefault();send(e.target.value)
    }
  }
  const events={click:clicks,input:type,change,submit,keydown}
  for(const [name,fn] of Object.entries(events))root.addEventListener(name,fn)
  if(remote)load();else{save();paint()}
  window.addEventListener('storage',updateAcrossTabs)
  timer=setInterval(tick,500)
  document.addEventListener('visibilitychange',tick)
  if(!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){
    blinkTimer=setInterval(()=>{if(mood==='still'&&!document.hidden){face('blink');blinkEnd=setTimeout(()=>face(),150)}},4700)
  }
  return ()=>{
    disposed=true;clearInterval(timer);player.stop()
    window.removeEventListener('storage',updateAcrossTabs)
    document.removeEventListener('visibilitychange',tick)
    clearTimeout(faceTimer);clearTimeout(toastTimer);clearInterval(blinkTimer);clearTimeout(blinkEnd)
    for(const [name,fn] of Object.entries(events))root.removeEventListener(name,fn)
    root.replaceChildren()
  }
}
