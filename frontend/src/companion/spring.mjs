import {renameLine} from './temper.mjs'
import {ink6} from './atlas.mjs'
import {portrait} from './gallery.mjs'
import {styles} from './personalities.mjs'
import {icon} from './icons.mjs'
import {closeBtn} from './studio.mjs'

// A short scene for each personality. Declining an invitation never changes trust or progress.
export const scenes=[
  ['折纸的背面','一只纸鹤停在桌角。青矖轻声说，“背面写了句话……可以等我转过去再读吗？”',
    ['轻轻展开纸鹤','纸上写着「风吹过来时，我偷偷看了你一眼」。窗边的人悄悄红了耳朵。','窗边纸鹤'],
    ['折一只纸鹤回信','她把两只纸鹤挨着放好。“嗯……这样，飞走的时候也有个伴。”','成双的纸鹤'],
    '我也喜欢你。这句……这次不用折起来了。','窗边留了一盏小灯。晚安，做个柔软的梦。'],
  ['借书卡上的谜题','书里掉出一张借书卡。“谜面是，见到某个人，心跳会变快。你觉得谜底有几个字？”',
    ['写下「喜欢」','她把答案圈住。“推理正确。还有一道附加题，明天要不要一起去找这本书的下册？”','红笔圈出的答案'],
    ['把卡片翻过来','背面只有你的座位号。“侦探同学，你怎么连底牌都翻到了。”','座位号书签'],
    '我也有同样的感觉。这个谜题，终于有两个人知道答案了。','今晚的最后一个谜底是，梦里见。晚安。'],
  ['猫语的第七个音节','“小芽说喵、喵喵、喵。”青矖一本正经地拿起铅笔当话筒，“这次轮到你翻译。”',
    ['翻译成「一起看星星」','“得分十颗星！”她把椅子拖到你旁边。“现在开始数，第一颗归你。”','一号星星'],
    ['请翻译官公布答案','她凑近话筒，小声说，“我喜欢你。咳，最后这句是翻译官自己加的。”','猫语小抄'],
    '喵！翻译一下，青矖也喜欢你。这句小芽可以作证。','小芽值夜班，我负责送你一颗星星。晚安啦。'],
  ['绕远的那条路','“我今天想绕个远，去看看河边的晚霞。你……顺不顺路？”她把书包换到另一边。',
    ['说「那就一起走吧」','“嗯，慢一点也没关系。”她在第一个路口就停下来，指给你看天上粉红色的云。','粉云车票'],
    ['问她是不是在等我','“等了那么一小会儿。”她举起手比了一下，又笑着把两指拉远了一点。','迟到的夕阳'],
    '……听清楚了。我也喜欢你。好啦，别笑得这么明显嘛。','晚安。我只是刚好也在看月亮，才想到你的。'],
  ['耳机的另一边','她摘下一边耳机，掌心向上。“这首歌，想和你听。可以吗？”',
    ['接过耳机','前奏是一段雨声。副歌响起来时，她轻轻说，“这句，很像我想对你说的话。”','雨声前奏'],
    ['请她哼一小段','她哼错了一个音，低头笑了。“……没练好。不过，想唱给你听。”','跑调的音符'],
    '……我也喜欢你。刚才停了一会儿，是因为高兴。','……晚安。今天有你在，很好。'],
  ['跑道外的四叶草','她从终点线跑回来，手心里躺着一株四叶草。“今天有一份好运，想和你平分！”',
    ['一起许个愿','“我许好了！愿下次看到这么漂亮的天空，还能和你一起。”她忽然捂住嘴，说漏了。','四叶草书签'],
    ['把好运留给接力赛','“那就一人跑一棒！”她在起点回头喊，“我最期待的，还是和你并肩的这一段。”','绿色接力棒'],
    '太好啦！那我也要大声说，我喜欢你！','晚安！把今天最开心的那一秒，带进梦里吧。']
]
export function sweetLine(s,text){
  if(!s.heart)return ''
  const r=scenes[s.seed]
  if(/^(?:青矖[，, ]*)?(?:我)?(?:好|很|也|真的)?(?:喜欢你|想你|想你了|爱你)[呀啊啦哦么吗。！!？?~～\s]*$/.test(text))return renameLine(s,r[4])
  if(/^(?:青矖[，, ]*)?晚安[呀啦哦。！!~～\s]*$/.test(text))return renameLine(s,r[5])
  if(/^(?:还记得|想起)(?:我们的)?心动片段/.test(text)&&s.keepsakes[s.seed])return r[2+s.keepsakes[s.seed].pick][1]
  return ''
}
export function springDialog(s,pick=-1){
  const r=scenes[s.seed],result=pick===0||pick===1,found=s.keepsakes[s.seed]
  const headline=!s.heart?'一封心动邀请':r[0]
  return `<div class="v5-spring">
    <div class="qx-row"><strong>${icon('heart',16)} ${styles[s.seed].label} · ${s.heart?'心动片段':'相处方式'}</strong>${closeBtn}</div>
    <div class="v5-picture">${portrait(s.seed,result?2:s.heart?1:0)}</div>
    <h2>${headline}</h2>
    ${!s.heart?`<p>开启后，${ink6(s.studio.buddy)}会主动递来一张小纸条，也会回应「我喜欢你」。六种性格各有一段校园故事，两个不同的结尾。</p>
      <p class="qx-muted">这是虚构的 AI 互动。你可以跳过邀请或随时切回同桌模式，默契不变。设置对六种性格生效。</p>
      <button class="qx-primary" data-action="unlockHeart">开启心动模式</button><button data-action="close">还是做同桌</button>`:
    result?`<p>${r[2+pick][1]}</p><strong>${icon('bookmark')} ${r[2+pick][2]} · 已收进回忆簿</strong><button class="qx-primary" data-action="close">合上纸条</button><button data-action="spring">换个选择</button>`:
    `<p>${ink6(renameLine(s,r[1]))}</p>${[0,1].map(i=>`<button class="qx-ghost" data-action="heartChoice" data-i="${i}">${r[i+2][0]} ${icon('arrow',15)}</button>`).join('')}
    ${found?'<small>再次选择会替换这段故事的结尾。</small>':''}<div class="qx-row"><button data-action="lockHeart">切回同桌模式</button><button data-action="close">下次吧</button></div>`}
    </div>`
}
export function mementos(s){
  if(!s.heart)return ''
  return `<div class="v5-shelf"><strong>${icon('heart',16)} 心动纸条 · ${s.keepsakes.filter(Boolean).length} / 6</strong>
  ${s.keepsakes.map((c,i)=>c?`<details><summary>${c.date}　${styles[i].label} · ${scenes[i][2+c.pick][2]}</summary><p>${ink6(renameLine(s,scenes[i][1]))}</p><p>${scenes[i][2+c.pick][1]}</p></details>`:'').join('')}
  <button data-action="spring">读一读「${scenes[s.seed][0]}」${icon('arrow',15)}</button></div>`
}
