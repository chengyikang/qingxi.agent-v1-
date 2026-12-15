import {decorate,readCabin} from './cabin.mjs'
import {railMove} from './rail.mjs'
import {lampAction} from './lantern.mjs'
import {track} from './compare.mjs'
import {traits,valuesOf,temperOf,makeCard,parseCard,resolveRequest,trimmed,renameLine} from './temper.mjs'
import {getJourney,worldFields,readDesign,moveTravel,setCustom} from './voyage.mjs'
import {playNote} from './trials.mjs'
import {journeys} from './journeys.mjs'
import {author6,closet6,studioView,tryReply6,resetDials,fillExample,collection6} from './workshop.mjs'
import {travelButton,ink6} from './atlas.mjs'
import {styles} from './personalities.mjs'

export function travelControls({$,state,save,paint,toast,showAtlas,changed,blocked}){
 function openPanel(title,body){
   const d=$('dialog')
   d.setAttribute('aria-label',title)
   d.innerHTML=body
   if(!d.open)d.showModal()
   d.scrollTop=0
 }
 function share(kind){
   const s=state(),card=kind==='persona'
   if(!card&&!s.voyage.custom)return alert('请先保存第七个世界。')
   const data=card?makeCard(s):{kind:'qingxi.world.1',design:s.voyage.custom}
   const a=document.createElement('a')
   a.download=card?'Qingxi_persona.json':'Qingxi_world.json'
   a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
   $('dialog').append(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 function createWorld(design){
   const v=state().voyage
   const diff=v.custom&&worldFields.slice(4).some(([k])=>design[k]!==v.custom[k])
   if(diff&&!confirm('替换自创故事会清空该故事的进度和两件收藏，是否继续？'))return
   setCustom(v,design)
   state().cabin=readCabin(v,state().cabin)
   showAtlas();save();paint();toast('可以开始你的故事了')
 }
 async function loadFile(el){
   const file=el.files?.[0],s=state()
   el.value=''
   if(!file||blocked())return
   try{
     if(file.size>32000)throw Error()
     const obj=JSON.parse(await file.text())
     if(blocked()||s!==state()||!el.isConnected)return
     if(el.dataset.kind==='world'&&obj?.kind==='qingxi.world.1'){
       const d=readDesign(obj.design)
       if(confirm('导入「'+d.title+'」？未保存的修改将被替换。'))createWorld(d)
     }else if(el.dataset.kind==='persona'){
       const p=parseCard(obj)
       if(!confirm('导入「'+styles[p.seed].label+'」并替换这套人格的八项设置？名字、锁定选择和其他人格不变。'))return
       s.seed=p.seed
       track(temperOf(s),p.values,'人格导入');Object.assign(temperOf(s),{request:-1,count:0,undo:-1})
       changed();save();paint();toast('已应用人格卡')
     }else throw Error()
   }catch{alert('文件与这里的格式不匹配，请选择对应的 V6 人格卡或世界包 JSON。')}
 }
 function readBack(s,a,b){
   const v=s.voyage,w=getJourney(v,a)
   if(!v.runs[a]?.earned.includes(b))return
   const p=w.paths[b],line=t=>ink6(a===6?t:renameLine(s,t))
   openPanel('收藏的来信',`<div class="vx-sheet"><div class="vx-tools"><b>${ink6(w.title)}</b><button class="qx-ghost" data-action="close">关闭</button></div>
    <div class="vx-letter"><small>${line(p[0])}</small><h2>${line(p[2])}</h2>${a===6?'':'<p>'+line(p[1])+'</p>'}<p>${line(p[3])}</p><b>${ink6(s.studio.buddy)}</b></div>
    <div class="vx-tools">${travelButton('album','全部收藏','','vx-link')}${travelButton('carry','带回书桌',a*10+b,'qx-primary')}</div></div>`)
 }
 function click(btn){
   const s=state(),v=s.voyage,action=btn.dataset.action.slice(3),n=Number(btn.dataset.i)
   if(blocked()){toast('请等本次对话完成或刷新存档');return}
   switch(action){
     case 'studio':openPanel('人格工坊',studioView(s));tryReply6($('.vx-studio'));return
     case 'freeze':{
       const f=$('.vx-studio')
       f.querySelector('[data-compare]').dataset.values=JSON.stringify(traits.map((_,i)=>Number(f.elements.namedItem('d'+i).value)))
       tryReply6(f);return
     }
     case 'eraseLog':
       if(confirm('清空当前人格的调整历史？')){temperOf(s).log=[];temperOf(s).undo=-1;save();paint()}
       return
     case 'revert':{
       const c=temperOf(s)
       if(c.log[n]){track(c,c.log[n].values,'恢复');c.undo=-1;c.request=-1;c.count=0;changed();save();paint();toast('已恢复未锁定的偏好')}
       return
     }
     case 'default':resetDials($('.vx-studio'),s.seed);return
     case 'trial':{
       const form=$('.vx-studio')
       form.dataset.trial=(Number(form.dataset.trial)+1)%4;tryReply6(form);return
     }
     case 'closet':return openPanel('旅行衣橱',closet6(s))
     case 'author':return openPanel('我的第七个世界',author6(s))
     case 'example':return fillExample($('.vx-author'))
     case 'album':return openPanel('旅行收藏',collection6(s))
     case 'share':return share(btn.dataset.i)
     case 'load':return $('#vx-file').click()
     case 'read':return readBack(s,Math.floor(n/10),n%10)
     case 'carry':{
       const index=Math.floor(n/10),path=n%10
       if(v.runs[index]?.earned.includes(path))v.home={index,path}
       save();paint();toast('已摆到自习室的书桌上');return
     }
     case 'wear':
       if(n===-1||Number.isInteger(n)&&journeys[n])v.fixed=n
       save();paint();toast(n===-1?'已恢复随世界换装':'已锁定这套衣服');return
     case 'decline':case 'accept':case 'once':case 'undo':
       resolveRequest(s,action)
       if(action==='decline')temperOf(s).lock=true
       changed();save();paint()
       toast(({accept:'已调整，可在人格工坊撤销',decline:'已保留原样，并暂停磨合建议',once:'仅这次，下次照旧',undo:'已撤销上次调整'})[action]);return
   }
   if(['lamp','light','lampReset'].includes(action))lampAction(s,action,n)
   if(action==='tile'&&v.index===2&&!v.runs[2].moves.includes(n))playNote(n)
   if(['lampOn','slot','placeItem'].includes(action)){decorate(s,action,n);save();paint();return}
   railMove(s.rail,action,n)
   const message=moveTravel(s,action,n)
   showAtlas();save();paint()
   if(message)toast(message)
   else if(action==='check'&&v.runs[v.index].done)toast('已收好这封信')
   else if(action==='shelf')toast('已摆到自习室的书桌上')
   else if(action==='away')toast('已收回旅行收藏')
   if(action==='tile'||action==='peek')$('.vx-page [data-action="vx-'+action+'"][data-i="'+btn.dataset.i+'"]')?.focus({preventScroll:true})
   if(['choose','go','replay','check'].includes(action)&&!message&&window.innerWidth<761)$('.vx-page').scrollIntoView({block:'start'})
 }
 function submit(form){
   if(!form.matches('.vx-studio,.vx-author,.vx-tailor'))return false
   if(blocked())return true
   const data=new FormData(form),s=state(),v=s.voyage
   if(form.matches('.vx-studio')){
     s.studio.buddy=trimmed(data.get('buddy'),10)||'青矖'
     s.studio.cat=trimmed(data.get('cat'),10)||'小芽'
     s.name=trimmed(data.get('nickname'),16)
     const c=temperOf(s)
     const vals=traits.map((_,i)=>Number(form.elements.namedItem('d'+i).value))
     if(vals[1]!==valuesOf(s)[1])c.undo=-1
     if(data.has('lock')||vals[1]!==valuesOf(s)[1]){c.count=0;c.request=-1}
     track(c,vals,'手动调整')
     c.locks=traits.map((_,i)=>data.has('protect'+i))
     if(c.locks[1]){c.count=0;c.request=-1}
     c.lock=data.has('lock')
     changed();save();paint();toast('已保存当前人格和名字')
   }else if(form.matches('.vx-tailor')){
     const i=v.index,k=v.fixed>=0?v.fixed:getJourney(v).art
     const alias=trimmed(data.get('alias'),20),suit=trimmed(data.get('suit'),18)
     if(i===6)v.custom.title=alias||v.custom.title
     else v.names[i]=alias===journeys[i].title?'':alias
     if(i===6&&v.fixed===-1)v.custom.suit=suit||v.custom.suit
     else v.clothes[k]=suit===journeys[k].suit?'':suit
     save();paint();toast('已保存命名')
   }else{
     try{createWorld(readDesign({...Object.fromEntries(data),art:Number(data.get('art'))}))}
     catch(e){alert(e.message)}
   }
   return true
 }
 return {click,submit,loadFile}
}
