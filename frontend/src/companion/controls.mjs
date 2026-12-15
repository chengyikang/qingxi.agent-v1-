import {deal,flip,pairBoard} from './pairs.mjs'
import {storeCard,guessLayer,candidates,review,asLetter,bounds,timeline} from './journal.mjs'
import {springDialog} from './spring.mjs'
import {newAlbum,filtered,cardDialog,textDialog,candidateDialog} from './album.mjs'
import {localDate} from './daily.mjs'

export function journalActions({$,album,state,save,paint,toast,setHeart,isBusy,goCards}){
  let game
  function modal(label,markup){
    const dialog=$('dialog')
    dialog.setAttribute('aria-label',label);dialog.innerHTML=markup
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
  }
  function redraw(){ $('#v5-results').innerHTML=filtered(state(),album) }
  function click(action,i){
    const s=state()
    switch(action){
      case 'deal':
        game=deal();modal('小芽翻翻乐',pairBoard(game));break
      case 'flip':{
        if(!game||!flip(game,i))break
        const current=game,dialog=$('dialog')
        const renderBoard=()=>{
          modal('小芽翻翻乐',pairBoard(game))
          const playable=[...dialog.querySelectorAll('[data-action=flip]:enabled')]
          const next=playable.find(b=>Number(b.dataset.i)>i)||playable[0]||dialog.querySelector('[data-action=deal]')
          next.focus({preventScroll:true})
        }
        renderBoard()
        if(game.open.length===2)setTimeout(()=>{
          if(current!==game||!dialog.isConnected||!dialog.open||!dialog.querySelector('.v5-game'))return
          game.open=[];renderBoard()
        },950)
        break
      }
      case 'spring':
        if(isBusy()){toast('请等本次对话结束');break}
        modal('心动模式',springDialog(s));break
      case 'unlockHeart':
      case 'lockHeart':
        setHeart(action==='unlockHeart');save();paint()
        if(s.heart)modal('心动纸条',springDialog(s))
        else toast('已切回同桌模式，默契和故事进度保留。')
        break
      case 'heartChoice':
        if(!s.heart||![0,1].includes(i))break
        s.keepsakes[s.seed]={date:localDate(),pick:i};save()
        modal('心动纸条',springDialog(s,i));break
      case 'leaf':
        Object.assign(album,newAlbum(),{page:i});paint();break
      case 'period':album.period=i;album.step=0;paint();break
      case 'now':album.step=0;paint();break
      case 'lastReport':album.page=2;album.period=i;album.step=-1;paint();break
      case 'shift':album.step=Math.min(0,album.step+i);paint();break
      case 'previousRecord':{
        const start=bounds(localDate(),album.period,album.step).start
        const last=timeline(s).find(x=>x.date<start)
        if(last){
          const d=new Date(last.date+'T12:00:00'),now=new Date()
          const years=d.getFullYear()-now.getFullYear()
          const dateToUTC=day=>Date.parse(day+'T00:00:00Z')
          album.step=album.period===2?years:album.period===1?years*12+d.getMonth()-now.getMonth():
            (dateToUTC(bounds(last.date,0).start)-dateToUTC(bounds(localDate(),0).start))/604800000
          paint()
        }
        break
      }
      case 'downloadReview':{
        const r=review(s,album.period,album.step)
        if(!r.rows.length)break
        const link=document.createElement('a')
        link.download='Qingxi-'+r.start+'-'+r.end+'.txt'
        link.href=URL.createObjectURL(new Blob([asLetter(r,album.period)],{type:'text/plain;charset=utf-8'}))
        link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);break
      }
      case 'clearFilter':album.search='';album.filter=-1;album.limit=25;paint();break
      case 'older':album.limit+=25;redraw();break
      case 'editCard':
      case 'fromNote':
        modal('记忆卡',cardDialog(s,action==='editCard'&&Number.isInteger(i)?i:-1,action==='fromNote'?i:-1))
        break
      case 'dropCard':
        if(s.cards[i]&&confirm('移除这张记忆卡？已保存的聊天、便签和备份会保留。')){
          s.cards.splice(i,1);save();paint();toast('已删除记忆卡')
        }
        break
      case 'readText':modal('从文字中挑选',textDialog());break
      default:return false
    }
    return true
  }
  function input(target){
    if(target.id==='v5-search'){album.search=target.value;album.limit=25;redraw()}
    if(target.matches('.v5-form select'))target.dataset.chosen='1'
    if(target.matches('.v5-form textarea')&&target.form.dataset.index==='-1'){
      const list=target.form.elements.layer
      if(!list.dataset.chosen)list.value=String(guessLayer(target.value))
    }
  }
  async function change(target){
    if(target.id==='v5-filter'){
      album.filter=Number(target.value);album.limit=25;redraw();return
    }
    if(target.id==='v5-file'){
      const form=target.form,file=target.files[0]
      if(!file)return
      form.elements.lines.value=''
      try{
        if(file.size>800000)throw Error()
        const content=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
        if(content.length>200000)throw Error()
        if(target.files[0]===file)form.elements.lines.value=content
        form.querySelector('[role=alert]').textContent=''
      }catch{
        form.querySelector('[role=alert]').textContent='请选择不超过 20 万字的 UTF-8 文本。'
      }
    }
  }
  function submit(form){
    if(!form.matches('.v5-form,.v5-text,.v5-confirm'))return false
    const s=state(),data=new FormData(form)
    const warn=error=>{form.querySelector('[role=alert]').textContent=error;return true}
    if(form.matches('.v5-text')){
      album.selection=candidates(s,form.elements.lines.value)
      if(!album.selection.length)return warn('没有新的可用句子。请检查长度或重复项。')
      modal('逐条确认',candidateDialog(album.selection));return true
    }
    let message='已经收进时光册'
    if(form.matches('.v5-form')){
      const error=storeCard(s,{text:data.get('content'),date:data.get('date'),layer:Number(data.get('layer')),
        source:form.dataset.source,private:data.has('private')},Number(form.dataset.index))
      if(error)return warn(error)
    }else{
      const chosen=data.getAll('take'),staged={cards:s.cards.slice()}
      if(!chosen.length)return warn('请至少勾选一条。')
      for(const idx of chosen){
        const error=storeCard(staged,{text:album.selection[idx].text,layer:Number(data.get('kind'+idx)),source:'文本',private:data.has('private')})
        if(error)return warn(error)
      }
      s.cards=staged.cards;message='已保存 '+chosen.length+' 张记忆卡'
    }
    goCards();save();paint();toast(message)
    return true
  }
  return {click,input,change,submit}
}
