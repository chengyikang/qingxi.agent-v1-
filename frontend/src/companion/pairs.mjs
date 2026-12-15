import {icon} from './icons.mjs'
import {portrait} from './gallery.mjs'
import {styles} from './personalities.mjs'
import {closeBtn} from './studio.mjs'

export function deal(random=Math.random){
  const deck=Array.from({length:12},(_,i)=>i)
  for(let i=deck.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[deck[i],deck[j]]=[deck[j],deck[i]]
  }
  return {deck,turns:0,open:[],found:[],line:'翻开两张，找出同一性格的日常和笑脸。'}
}
export function flip(game,i){
  if(!Number.isInteger(i)||i<0||i>11||game.open.includes(i)||game.found.includes(i)||game.open.length===2)return false
  game.open.push(i)
  const seed=game.deck[i]%6
  if(game.open.length===1){
    game.line=styles[seed].label+' · '+(game.deck[i]<6?'找找她的笑脸吧。':'哪张是平时的她？')
    return true
  }
  game.turns++
  if(seed===game.deck[game.open[0]]%6){
    game.found.push(...game.open);game.open=[]
    game.line=['纸鹤落在一起了。','两枚猫爪印，对上了。','猫语翻译正确！','哼，眼力还不错嘛。','……找到我了。','漂亮！击个掌！'][seed]
    if(game.found.length===12)game.line=game.turns===6?'刚好六次，全对啦！':'六张笑脸都找到啦，共用了 '+game.turns+' 次。'
  }else game.line='小芽翻错了。记住位置，再试一次。'
  return true
}
export function pairBoard(g){
  return `<section class="v5-game">
  <div class="qx-row"><strong>${icon('grid')} 小芽翻翻乐</strong>${closeBtn}</div>
  <div class="qx-row"><small>已配对 ${g.found.length/2} / 6</small><small>尝试 ${g.turns} 次</small></div>
  <div class="v5-deck">${g.deck.map((id,i)=>{
    const matched=g.found.includes(i),shown=matched||g.open.includes(i)
    return `<button data-action="flip" data-i="${i}" ${shown?'disabled':''} aria-label="第 ${i+1} 张，${shown?styles[id%6].label+(id<6?'日常':'笑脸'):'未翻开'}" class="${matched?'paired':''}">${shown?portrait(id%6,id<6?0:2):icon('leaf',24)}${matched?icon('check',15):''}</button>`
  }).join('')}</div>
  <p aria-live="polite">${g.line}</p>
  <button class="qx-ghost" data-action="deal">${g.found.length===12?'再来一局':'重新洗牌'}</button>
  </section>`
}
