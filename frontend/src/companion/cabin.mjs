import {getJourney} from './voyage.mjs'
import {ink6,travelButton} from './atlas.mjs'
import {renameLine} from './temper.mjs'
export function readCabin(v,saved){
 const slots=Array(4).fill(-1)
 for(let i=0;i<4;i++){
   const x=saved?.slots?.[i]
   if(Number.isInteger(x)&&x>=0&&x<62&&!slots.includes(x)&&v.runs[Math.floor(x/10)]?.earned.includes(x%10))slots[i]=x
 }
 return {slots,light:saved?.light!==false,selected:-1}
}
export function decorate(s,action,n){
 const c=s.cabin
 if(action==='lampOn')c.light=!c.light
 if(action==='slot'&&Number.isInteger(n)&&n>=0&&n<4)c.selected=n===c.selected?-1:n
 if(action==='placeItem'&&c.selected!==-1){
  if(n!==-1&&!s.voyage.runs[Math.floor(n/10)]?.earned.includes(n%10))return
  const from=c.slots.indexOf(n)
  if(n!==-1&&from!==-1)c.slots[from]=c.slots[c.selected]
  c.slots[c.selected]=n;c.selected=-1
 }
}
export function cabinPanel(s){
 const v=s.voyage,c=s.cabin
 const names=['窗边','书架','桌角','床头']
 const token=x=>ink6(renameLine(s,getJourney(v,Math.floor(x/10)).paths[x%10][2]))
 const goods=v.runs.slice(0,v.custom?7:6).flatMap((r,i)=>r.earned.map(n=>i*10+n))
 return `<section class="vx-cabin ${c.light?'lit':''}"><div class="vx-tools"><strong>共同家园</strong>${travelButton('lampOn',c.light?'熄灯看星星':'点亮窗灯','','vx-link')}</div>
 <div class="vx-case">${c.slots.map((x,i)=>travelButton('slot','<small>'+names[i]+'</small>'+(x===-1?'<i>＋</i>':'<canvas data-stamp="'+x+'" width="32" height="24"></canvas>')+'<b>'+(x===-1?'摆放':token(x))+'</b>',i,'',c.selected===i)).join('')}</div>
 ${c.selected<0?'<small>点一个位置布置房间。选择已经摆好的物件，可以交换两个位置。</small>':
 `<div class="vx-badges">${goods.map(x=>travelButton('placeItem',token(x),x,'qx-ghost')).join('')||'到平行世界收一封回信，就能得到第一件摆件。'}
 ${c.slots[c.selected]>=0?travelButton('read','读它的信',c.slots[c.selected],'qx-ghost')+travelButton('placeItem','收起摆件',-1,'qx-ghost'):''}</div>`}
 <div class="vx-goals">${v.runs.slice(0,6).map((r,i)=>travelButton('go',ink6(getJourney(v,i).title)+' · '+(r.earned.length===5?'已集齐':r.earned.length+'/5'),i,'')).join('')}</div>
 <small>${goods.length>=6?'书架里有六封以上的信了。看看哪座城的故事还没读完？':'房间小目标　收集 6 封不同的信　'+goods.length+' / 6'}</small>
 </section>`
}
