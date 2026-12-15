import {compareBox,compareReply,lockRow} from './compare.mjs'
import {traits,bases,temperOf,rehearsals,speak,renameLine} from './temper.mjs'
import {getJourney,suitName,worldFields} from './voyage.mjs'
import {ink6,travelButton,outfit6} from './atlas.mjs'
import {journeys} from './journeys.mjs'
import {styles} from './personalities.mjs'
import {icon} from './icons.mjs'

const field6=(k,label,value,max,hint='',required=false)=>`<label class="vx-field ${max>40?'vx-wide':''}">${label}${max>40?'<textarea rows="2"':'<input type="text"'} name="${k}" placeholder="${ink6(hint)}" maxlength="${max}" ${required?'required':''} ${max>40?'>'+ink6(value)+'</textarea>':'value="'+ink6(value)+'">'}</label>`
const shelfTitle6=(title,inner)=>`<div class="vx-sheet"><div class="vx-tools"><h2>${title}</h2><button type="button" class="qx-icon" data-action="close" aria-label="关闭">${icon('close')}</button></div>${inner}</div>`
const storage6=(kind,button)=>`<div class="vx-tools">${travelButton('load','导入'+button,kind,'vx-link')}<input hidden type="file" id="vx-file" data-kind="${kind}" accept=".json,application/json">${travelButton('share','导出已保存的'+button,kind,'vx-link')}</div>`
export function tryReply6(form){
 const data=new FormData(form),v=traits.map((_,i)=>Number(form.elements.namedItem('d'+i).value))
 traits.forEach((_,i)=>form.querySelectorAll('[name=d'+i+']').forEach(r=>r.disabled=form.elements.namedItem('protect'+i).checked))
 const cat=String(data.get('cat')).trim()||'小芽'
 compareReply(form,v,Number(form.dataset.trial),cat)
 form.querySelector('[data-sample]').textContent=speak(v,Number(form.dataset.trial),cat)
 form.querySelector('[data-line]').textContent='“'+rehearsals[Number(form.dataset.trial)]+'”'
}
export function studioView(s){
 const c=temperOf(s)
 return shelfTitle6('人格工坊',`<form class="vx-studio" data-trial="0">
 <div class="vx-tools"><strong>${styles[s.seed].label} · 单独保存</strong>${travelButton('default','恢复这套预设','','vx-link')}</div>
 <div class="vx-fields vx-names">${field6('buddy','搭档名字',s.studio.buddy,10,'青矖')}${field6('cat','猫咪名字',s.studio.cat,10,'小芽')}${field6('nickname','她怎么称呼你',s.name,16,'选填')}</div>
 <div class="vx-dials">${traits.map(([label,...opts],i)=>`<div role="radiogroup" aria-label="${label}"><b>${label}</b>${opts.map((t,j)=>`<label><input type="radio" name="d${i}" value="${j}" ${c.values[i]===j?'checked':''}><span>${t}</span></label>`).join('')}${lockRow(c,i)}</div>`).join('')}</div>
 <div class="vx-demo"><div class="vx-tools"><b data-line></b>${travelButton('trial','换一句 ↻','','vx-link')}</div><p data-sample aria-live="polite"></p></div>
 ${compareBox(s)}<label class="vx-check"><input type="checkbox" name="lock" ${c.lock?'checked':''}>锁定陪伴偏好，暂停磨合建议</label>
 <p class="vx-desc">本地聊天时，两次提出相同的陪伴需求，她会先征求同意。直接说「先听我说」「问问我」或「给点建议」。</p>
 <div class="vx-tools">${c.undo!==-1?travelButton('undo','撤销上次磨合','','vx-link'):'<small>名字在所有性格间共用</small>'}<button type="submit" class="qx-primary">保存设定</button></div>
 ${storage6('persona','人格卡')}
 <p class="vx-desc">人格卡只包含基础性格与八项选择。模型模式仅额外接收八项选择，不发送自定义名字和世界存档。</p></form>`)
}
export function proposal6(s){
 const c=temperOf(s)
 if(c.count!==2||c.lock||c.locks[1])return ''
 return `<div class="vx-proposal"><p>你已经两次希望我「${traits[1][c.request+1]}」。以后随便聊时，要把它当作默认方式吗？</p><div class="vx-tools">
 ${travelButton('decline','保持并锁定','','vx-link')}${travelButton('once','仅这一次','','vx-link')}${travelButton('accept','以后都这样','','vx-link')}</div></div>`
}
export function closet6(s){
 const v=s.voyage,w=getJourney(v),i=v.index,k=v.fixed>=0?v.fixed:w.art
 return shelfTitle6('旅行衣橱',`<p class="vx-desc">衣服随世界和职业变化。选中一套可在校园和旅行时一直穿。下方可为当前世界和这套衣服命名。</p>
 <div class="vx-rack">${journeys.map((item,j)=>travelButton('wear',outfit6(j)+'<b>'+ink6(suitName(v,j))+'</b><small>'+ink6(v.names[j]||item.title)+'</small>',j,'',v.fixed===j)).join('')}</div>
 <div class="vx-tools"><b>${v.fixed<0?'自动换装':'已锁定 · '+ink6(suitName(v,k))}</b>${travelButton('wear','恢复随世界换装',-1,'vx-link')}</div>
 <p class="vx-desc">${ink6(journeys[k].look)}</p>
 <form class="vx-tailor"><div class="vx-fields">${field6('alias','当前世界',v.names[i]||w.title,20,w.title)}${field6('suit','服装名称',i===6&&v.fixed<0?w.suit:suitName(v,k),18,suitName(v,k))}</div>
 <div class="vx-tools">${travelButton('studio','给搭档和猫起名','','vx-link')}<button class="qx-primary" type="submit">保存命名</button></div></form>`)
}
export function author6(s){
 const d=s.voyage.custom
 return shelfTitle6('我的第七个世界',`<form class="vx-author"><p class="vx-desc">写一封信、两个分支和各自的结尾。改写故事会重置这个世界的收藏，先导出可保留剧本。插画从现有六套中选择。</p>
 <div class="vx-tools"><b>选一套立绘</b>${travelButton('example','试填「雾港拾遗局」','','vx-link')}</div>
 <div class="vx-swatches">${journeys.map((w,i)=>`<label><input type="radio" name="art" value="${i}" ${(d?.art??1)===i?'checked':''}>${outfit6(i)}</label>`).join('')}</div>
 <div class="vx-fields">${worldFields.map(([k,label,n,hint])=>field6(k,label,d?.[k]||'',n,hint,true)).join('')}</div>
 <div class="vx-tools"><small>分享的世界包含这里填写的文字</small><button type="submit" class="qx-primary">保存并进入</button></div>
 ${storage6('world','世界包')}</form>`)
}
export function fillExample(form){
 for(const [k,,,example] of worldFields)form.elements.namedItem(k).value=example
 form.elements.namedItem('art').value='1'
}
export function resetDials(form,seed){
 bases[seed].forEach((n,i)=>{if(!form.elements.namedItem('protect'+i).checked)form.elements.namedItem('d'+i).value=String(n)})
 tryReply6(form)
}
export function voyageNote(s){
 const completed=s.voyage.runs.slice(0,6).map(r=>r.earned.length)
 const cities=completed.filter(Boolean).length,total=completed.reduce((a,b)=>a+b,0)
 if(cities<6)return '<div class="vx-demo"><b>六城手记　'+cities+' / 6</b><p>每个内置世界带回一封信，就能拆开她留在书桌抽屉里的信。</p></div>'
 const a=s.voyage.runs[0].earned[0],b=s.voyage.runs[3].earned[0]
 const post=renameLine(s,journeys[0].paths[a][2]),lantern=renameLine(s,journeys[3].paths[b][2])
 const title=total===30?'写在最后一页的地址':'寄给一起走过六座城的人'
 const body=total===30?'我们试过了三十种走法。那封寄往昨天的信，我终于记起了收件地址。就是我们第一次见面时，你旁边的空座位。':
     '我把'+post+'夹到第一页，把'+lantern+'留在最后一页。中间是列车的汽笛、屋檐的雨、印刷间的纸味，还有海风。'+s.studio.cat+'在封面按了一只爪印。书名我只写了一半，另一半，我想留到你写下自己的世界那天。'
 return '<details class="vx-demo"><summary>'+title+' · 拆信</summary><p>'+ink6((s.name||'同桌')+'，'+body)+'</p><b>'+ink6(s.studio.buddy)+'</b></details>'
}
export function collection6(s){
 const v=s.voyage
 return shelfTitle6('旅行收藏',`<p class="vx-desc">点纪念物重读一封信。进入其他世界时，会保留每一段未完成的旅程。</p>${voyageNote(s)}
 ${v.runs.slice(0,v.custom?7:6).map((r,i)=>{
   const w=getJourney(v,i)
   return `<div class="vx-shelfrow">${outfit6(w.art)}<div><div class="vx-tools"><b>${ink6(w.title)} · ${r.earned.length}/${w.paths.length}</b>${travelButton('go','进入',i,'vx-link')}</div>
   <div class="vx-badges">${r.earned.map(n=>travelButton('read',ink6(i===6?w.paths[n][2]:renameLine(s,w.paths[n][2])),i*10+n,'qx-ghost')).join('')||'<small>等待第一封回信</small>'}</div></div></div>`
 }).join('')}`)
}
