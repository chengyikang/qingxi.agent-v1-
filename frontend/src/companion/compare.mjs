import {traits,temperOf,validTraits,speak} from './temper.mjs'
import {ink6,travelButton} from './atlas.mjs'
export function track(c,values,why){
 const next=values.map((n,i)=>c.locks[i]?c.values[i]:n)
 if(next.some((n,i)=>n!==c.values[i])){
   c.log.unshift({values:c.values.slice(),why})
   c.log.length=Math.min(c.log.length,12)
   c.values=next
 }
}
export function compareBox(s){
 const c=temperOf(s)
 return `<div class="vx-tools">${travelButton('freeze','记为对照','','vx-link')}<small>锁定的项目不会被覆盖</small></div><div class="vx-demo" hidden data-compare></div>
 <details class="vx-demo"><summary>调整记录 · ${c.log.length} / 12</summary>
 ${c.log.map(({values,why},i)=>`<div class="vx-tools"><small>${ink6(why)}前 · ${values.map((v,j)=>traits[j][v+1]).join(' / ')}</small>${travelButton('revert','恢复',i,'vx-link')}</div>`).join('')}
 ${c.log.length?travelButton('eraseLog','清空记录','','vx-link'):'<p>保存一次调整后可以在这里恢复。</p>'}</details>`
}
export function compareReply(form,v,k,cat){
 const e=form.querySelector('[data-compare]')
 if(!e.dataset.values)return
 e.hidden=false
 e.textContent='对照回复　'+speak(JSON.parse(e.dataset.values),k,cat)
}
export function lockRow(c,i){
 return `<label class="vx-lock" title="锁定${traits[i][0]}"><input type="checkbox" name="protect${i}" aria-label="锁定${traits[i][0]}" ${c.locks[i]?'checked':''}><span>锁</span></label>`
}
