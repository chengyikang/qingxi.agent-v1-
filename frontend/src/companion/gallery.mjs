import {renameLine} from './temper.mjs'
import {ink6} from './atlas.mjs'
import {styles,castOrder} from './personalities.mjs'
import {icon} from './icons.mjs'

// A portrait is a viewport into one of the three 3x2 sheets. Never resample the artwork in storage.
export function portrait(index,phase=0){
  const n=castOrder.indexOf(index)
  return `<span class="v4-art v4-phase-${phase}" role="img" aria-label="${styles[index].look}的青矖抱着小芽，${styles[index].states[phase]}" style="background-position:${(n%3)*50}% ${n<3?0:100}%"></span>`
}

export function strip(s){
  return `<div class="v4-strip" role="group" aria-label="预览不同性格">${castOrder.map(i=>
    `<button data-action="gallery" data-i="${i}" aria-label="预览${styles[i].label}" aria-pressed="${s.seed===i}" title="${styles[i].label}" style="--accent:${styles[i].color}">${portrait(i)}</button>`
  ).join('')}</div>`
}

export function gallery(s,index,phase=0,lite=false){
  const role=styles[index]
  const preview=phase===0?role.welcome:role.scene[phase-1]
  return `<div class="v4-gallery" style="--accent:${role.color}">
    <div class="qx-row v4-head"><h2>选择${ink6(s.studio.buddy)}的性格</h2><button class="qx-icon" data-action="close" aria-label="关闭">${icon('close')}</button></div>
    <div class="v4-column">
      <div class="v4-preview">
        <div class="v4-frame">${portrait(index,phase)}<span class="v4-location">${icon('leaf',14)}${role.place}</span></div>
        <div class="v4-sample" aria-live="polite"><strong>${role.states[phase]}</strong><p>${ink6(renameLine(s,preview))}</p>
        <button data-action="sample">${icon(phase===1?'heart':'play',14)} ${phase===2?'重新预览':role.actions[phase]}</button></div>
      </div>
      <div class="v4-pick">
        <div class="v4-grid">${castOrder.map(i=>`<button aria-pressed="${index===i}" data-action="select" data-i="${i}" style="--accent:${styles[i].color}">${portrait(i)}<span>${styles[i].label}</span>${i===s.seed?'<i>当前</i>':''}</button>`).join('')}</div>
        <div class="v4-detail"><h3>${role.title}</h3><p>${role.about}</p></div>
      </div>
    </div>
    <div class="v4-foot"><p>聊天和进度共享，互动分别记录。<br>${lite?'预览不存档。换性格后，轻量 AI 重新开始对话。':'点立绘旁的互动按钮可试一试，预览不存档。'}</p>
    <button class="qx-primary" data-action="adopt">${index===s.seed?'继续陪伴':'选择'+role.label} ${icon('check',16)}</button></div>
  </div>`
}

export function memories(s){
  const found=s.cast.filter(it=>it.times>0).length
  return `<div class="qx-row qx-notes-title"><strong>${icon('heart')} 同桌片段</strong><span class="qx-muted">${found} / 6</span></div>
    <p class="qx-muted">${found?'点亮的片段可以重温，未点亮的可以预览。':'在'+ink6(s.studio.buddy)+'的立绘下，试试每种性格独有的互动。'}</p>
    <div class="v4-stamps">${castOrder.map(i=>{
      const met=s.cast[i].times>0
      return `<button class="${met?'v4-lit':''}" data-action="${met?'remember':'gallery'}" data-i="${i}">${portrait(i,met?2:0)}<span><small>${styles[i].label}</small>${met?styles[i].souvenir:styles[i].actions[0]}</span>${icon(met?'arrow':'lock',14)}</button>`
    }).join('')}</div>`
}
export function recollect(i,s){
  const r=styles[i]
  return `<div class="v4-recall" style="--accent:${r.color}"><div class="qx-row"><h2>${r.souvenir}</h2><button class="qx-icon" data-action="close" aria-label="关闭">${icon('close')}</button></div>
    <div class="v4-pair">${portrait(i,1)}${portrait(i,2)}</div>
    <p>${ink6(renameLine(s,r.scene[0]))}</p><p>${ink6(renameLine(s,r.scene[1]))}</p><strong>${ink6(renameLine(s,r.memory))}</strong></div>`
}
