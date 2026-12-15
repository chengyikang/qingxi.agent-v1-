import {localDate} from './daily.mjs'
import {layers,periods,guessLayer,timeline,review} from './journal.mjs'
import {icon} from './icons.mjs'
import {html,closeBtn} from './studio.mjs'
import {portrait} from './gallery.mjs'

export function newAlbum(){
  return {page:0,filter:-1,period:0,step:0,search:'',limit:25,selection:[]}
}
const kindNames=['记忆卡','心情','自习','赴约']
const kindIcons=['bookmark','smile','desk','check']
function segmented(action,names,selected){
  return `<div class="v5-pick">${names.map((n,i)=>`<button data-action="${action}" data-i="${i}" aria-pressed="${i===selected}">${n}</button>`).join('')}</div>`
}
function filterOptions(list,selected){
  return list.map((n,i)=>`<option value="${i}" ${selected===i?'selected':''}>${n}</option>`).join('')
}
function rowView(r){
  const tag=r.kind===0?'button':'div'
  return `<${tag} class="v5-entry" ${r.kind===0?'data-action="editCard" data-i="'+r.index+'"':''}>
    <span class="v5-type v5-k${r.kind}">${icon(kindIcons[r.kind],15)} ${r.title}</span><span>${html(r.text)}</span>
    ${r.kind===0?icon('edit',14):''}</${tag}>`
}
export function filtered(s,a){
  const cards=a.page===1,match=text=>text.toLowerCase().includes(a.search.trim().toLowerCase())
  const list=cards?s.cards.map((c,index)=>({...c,index})).sort((x,y)=>y.date.localeCompare(x.date)):timeline(s)
  const rows=list.filter(x=>(a.filter===-1||(cards?x.layer:x.kind)===a.filter)&&match(x.text))
  if(!rows.length){
    if(a.search||a.filter!==-1)return '<div class="v5-empty">没有匹配的记录。<button data-action="clearFilter">清除筛选</button></div>'
    return `<div class="v5-empty">${icon(cards?'bookmark':'leaf',25)}<b>${cards?'留一件想让'+html(s.studio.buddy)+'记得的小事':'今天有什么值得留下？'}</b>
    <span>${cards?'可以写一张卡，也可以从便签或日记里挑几句话。':'记一张卡、选个心情，或完成一次自习和约定。'}</span>
    <button class="qx-ghost" data-action="editCard">${icon('plus',15)}写第一张卡</button></div>`
  }
  let prev=''
  return `<div class="${cards?'v5-cards':'v5-track'}">${rows.slice(0,a.limit).map(r=>{
    if(cards)return `<button data-action="editCard" data-i="${r.index}" class="v5-card">
      <span class="qx-row"><b>${layers[r.layer]}</b>${r.private?'<small>'+icon('lock',13)+' 仅自己看</small>':icon('edit',15)}</span>
      <span>${html(r.text)}</span><small>${r.date} · ${r.source} · 已确认</small></button>`
    const date=r.date===prev?'':`<h3>${r.date===localDate()?'今天　':''}${r.date}</h3>`
    prev=r.date
    return date+rowView(r)
  }).join('')}</div>${rows.length>a.limit?'<button class="qx-ghost v5-more" data-action="older">再看一些 · 剩余 '+(rows.length-a.limit)+' 条</button>':''}`
}
function chart(r,p){
  const max=Math.max(1,...r.bars)
  return `<div class="v5-chart">${r.bars.map((n,i)=>{
    const label=p===0?'一二三四五六日'[i]:p===1?(i*7+1)+'日':String(i+1)
    return `<span title="${label} · ${n} 条记录"><small>${n||'·'}</small><i style="height:${n?Math.max(5,Math.round(n*64/max)):2}px"></i>${label}</span>`
  }).join('')}</div><small>${['每天的记录数 · 周一至周日','从标注日期起每 7 天的记录数 · 末段截至月底','每月的记录数 · 1 至 12 月'][p]}</small>`
}
function report(s,a,latest){
  const p=a.period,r=a.step===-1?latest[p]:review(s,p,a.step)
  const previous=timeline(s).filter(x=>x.date<r.start).at(0)
  return `<div class="v5-review"><div class="qx-row">${segmented('period',periods,p)}
    <button data-action="now" class="v5-link">回到本${periods[p]}</button></div>
    <div class="qx-row v5-range"><button class="qx-icon" aria-label="上一${periods[p]}" data-action="shift" data-i="-1" ${!previous?'disabled':''}>${icon('back',17)}</button>
    <strong>${r.start.replaceAll('-','.')} – ${r.end.replaceAll('-','.')}</strong><button class="qx-icon" aria-label="下一${periods[p]}" data-action="shift" data-i="1" ${a.step===0?'disabled':''}>${icon('arrow',17)}</button></div>
    ${r.rows.length?`<div class="v5-stats">${[[r.days,'记录天数'],[r.minutes,'专注分钟'],[r.done,'已赴约']].map(([n,l])=>`<div><b>${n}</b>${l}</div>`).join('')}</div>
    ${chart(r,p)}
    <div class="v5-letter">${portrait(s.seed,2)}<div><strong>${html(s.studio.buddy)}写给${html(s.name||'你')}的${periods[p]}记</strong><p>${html(r.prose)}</p></div></div>
    <div class="qx-row"><strong>依据 · ${r.rows.length} 条</strong><button class="qx-ghost" data-action="downloadReview">${icon('download',15)}保存回顾</button></div>
    <div class="v5-basis">${r.rows.map(x=>`<div><small>${x.date.slice(5)} · ${x.title}</small><span>${html(x.text)}</span></div>`).join('')}</div>`:
    `<div class="v5-empty">${icon('mail',25)}<b>这一${periods[p]}还没有记录</b>有记录时，${html(s.studio.buddy)}就能写一封回顾。${previous?'<button data-action="previousRecord">上次有记录的日期 · '+previous.date+'</button>':''}</div>`}
    <div class="v5-hint">按本地日历整理，打开应用时自动汇总上一周、月和年。只统计仍保留的记录，当前周期随记录更新。</div>
  </div>`
}
export function albumView(s,a,latest){
  const isCard=a.page===1,prev=latest.findIndex(x=>x.rows.length)
  return `<section class="qx-paper v5-album">
  <div class="qx-row v5-head"><h2>时光册</h2><button class="qx-ghost" data-action="readText">导入文字</button><button class="qx-primary" data-action="editCard">${icon('plus',16)}写一张</button></div>
  <div class="v5-cover"><canvas data-scene="${[4,1,5][a.page]}" aria-hidden="true"></canvas>
    <span>${icon(a.page===2?'mail':'time',15)} ${['一起走过的日子','你愿意留下的事','写给这段时光'][a.page]}</span>
  </div>
  ${segmented('leaf',['时间轴','记忆卡','回顾'],a.page)}
  ${a.page===2?report(s,a,latest):`
    ${!isCard&&prev>=0?`<button class="v5-notice" data-action="lastReport" data-i="${prev}">${icon('mail',16)} 上${periods[prev]}的回顾已写好 · ${latest[prev].days} 天有记录 ${icon('arrow',15)}</button>`:''}
    ${isCard?`<div class="v5-hint">${s.cards.length} / 300 张 · 只收下你确认的内容。本地聊天可问「我喜欢什么？」<br>仅自己看的卡片只出现在这里和明文备份中。</div>`:''}
    <div class="v5-search"><input type="search" id="v5-search" aria-label="搜索记录" placeholder="搜索${isCard?'卡片':'这段时光'}…" value="${html(a.search)}" maxlength="100">
    <select id="v5-filter" aria-label="筛选记录"><option value="-1">全部${isCard?'分类':'记录'}</option>${filterOptions(isCard?layers:kindNames,a.filter)}</select></div>
    <div id="v5-results">${filtered(s,a)}</div>`}
  </section>`
}
export function cardDialog(s,index,note){
  const c=s.cards[index],text=c?.text??s.notes[note]??'',source=c?.source??(text?'便签':'手写')
  return `<form class="qx-options v5-form" data-index="${index}" data-source="${source}">
  <div class="qx-row"><h2>${c?'编辑':'新建'}记忆卡</h2>${closeBtn}</div>
  <textarea name="content" rows="4" maxlength="240" aria-label="想记住的事" placeholder="比如，我喜欢桂花茶，少糖。" required>${html(text)}</textarea>
  <div class="v5-fields"><label>分类<select name="layer">${filterOptions(layers,c?.layer??guessLayer(text))}</select></label>
    <label>日期<input type="date" name="date" value="${c?.date??localDate()}" min="1900-01-01" max="${localDate()}" required></label></div>
  <label class="v5-check"><input name="private" type="checkbox" ${c?.private?'checked':''}>仅自己看</label>
  <p>来源 · ${source}。仅自己看的卡片不用于聊天、时间轴和回顾。${['聊天','便签'].includes(source)?'原消息或便签会单独保留。':''}本机存档和导出的备份都是明文。</p>
  <span role="alert"></span>
  <div class="qx-controls">${c?'<button type="button" class="qx-ghost" data-action="dropCard" data-i="'+index+'">删除卡片</button>':'<span></span>'}
  <button class="qx-primary" type="submit">确认保存</button></div></form>`
}
export function textDialog(){
  return `<form class="qx-options v5-text"><div class="qx-row"><h2>从文字中挑选</h2>${closeBtn}</div>
  <p>粘贴日记或选取 UTF-8 的 TXT、Markdown 文件。每行一张卡，跳过空行、重复内容和超过 240 字的行，每次预览前 30 条。</p>
  <input id="v5-file" type="file" accept=".txt,.md,text/plain,text/markdown">
  <textarea name="lines" maxlength="200000" rows="6" aria-label="要导入的文字" placeholder="只选自己的话，每句话占一行。" required></textarea>
  <p>只在本机处理，不保存原文件。请跳过他人的隐私信息。</p>
  <span role="alert"></span><button class="qx-primary">预览卡片</button></form>`
}
export function candidateDialog(items){
  return `<form class="qx-options v5-confirm"><div class="qx-row"><h2>逐条确认</h2>${closeBtn}</div>
  <p>仅勾选要保存的句子。分类由关键词推荐，可以手动更改。记录日期为今天。</p>
  <div class="v5-choices">${items.map((x,i)=>`<div><label><input type="checkbox" name="take" value="${i}"> ${html(x.text)}</label>
  <select aria-label="第${i+1}条的分类" name="kind${i}">${filterOptions(layers,x.layer)}</select></div>`).join('')}</div>
  <label class="v5-check"><input type="checkbox" name="private">所选卡片仅自己看</label>
  <span role="alert"></span><button class="qx-primary">保存选中项</button></form>`
}
