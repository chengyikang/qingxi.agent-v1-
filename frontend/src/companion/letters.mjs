import {chapters} from './story.mjs'
import {styles} from './personalities.mjs'
import {station,cat} from './art.mjs'
import {room} from './room.mjs'

// A letter connects two specific decisions. No hidden points, random generation or network.
const mail=[
  {
    title:'一张夹在书里的车票',scene:1,
    opening:[
      '那天我们没赶电车。后来我才发现，你坐下来的时候，悄悄把书包挪开了，给我留了一大块位置。',
      '我把车窗里的天空洗成照片了。每一格都是同一片云，只有最后一格，里面还有举着相机的你。',
      '我欠你一盒牛奶。包装上那朵白云也像煎蛋，我在小卖部笑了好一会儿。'
    ],
    close:[
      '我在第 47 页的小躺椅旁边，又画了一把。累了就翻回来，我们有一整页的时间可以浪费。',
      '窗台的薄荷长出新叶子了。下次借书，记得提醒我给你留一片，做张有香味的书签。',
      '我检查了第 46 页。那张会让时间倒流的纸条不见了。大概明天的我们已经来过一次了。'
    ]
  },
  {
    title:'一首只下过一次的雨',scene:3,
    opening:[
      '上台前我没敢抬头，想着台下坐满了一排一排的树。你那天背对着琴的样子，真的很像。',
      '我照你教的，从最后一个音开始练。弹到最开头时，原来最怕的地方已经过去了。',
      '表演有一处差点忘谱，脑海里突然有人接了一声“咚”。我忍住没笑，手指倒是想起来了。'
    ],
    close:[
      '后来你把耳机分给我。雨滴落在屋檐上，刚好替我们补上了最后一拍。',
      '我沿着你发现的连廊又走了一遍。第三个转角的回声最好，下回我们去那儿唱歌。',
      '“晴天一号”还在我书包里。等下一个雨天，我来当船长，你坐头等舱。'
    ]
  },
  {
    title:'下一站还会见面',scene:6,
    opening:[
      '有人写信给广播站，说收拾教室的那晚，听见了我们忘关麦时说的那声“辛苦啦”。',
      '我把操场上那几双手挥出的节奏，编成了广播站新的开场曲。第三拍故意慢了一点。',
      '放学铃又准时返场了。今天我认真听完，觉得它确实值得一首专门点给它的歌。'
    ],
    close:[
      '我把自己的纸船放在窗台上。两只船不一定要拼在一起，顺着同一条河走也好。',
      '信封上多了一片小叶子。没拆开，我保证。只是想让下学期的我们知道，有人惦记着它。',
      '十年后的广播员如果问起收件人，我就写“在同一张长椅上坐过的两个人”。'
    ]
  }
]
export function letter(s,index){
  const m=mail[index], a=s.route[2*index],b=s.route[2*index+1]
  if(!m||a===undefined||b===undefined)return null
  return {title:index===0?['一张夹在书里的车票','藏在底片里的晚霞','小卖部的煎蛋云'][a]:m.title,scene:m.scene,first:m.opening[a],last:m.close[b],
    gifts:[chapters[2*index].paths[a][2],chapters[2*index+1].paths[b][2]],
    sign:styles[s.seed].sign}
}
export function drawLetter(canvas,s,i){
  const item=letter(s,i)
  if(!item)return
  canvas.width=1000;canvas.height=1190
  const g=canvas.getContext('2d'),ink='#25433d',muted='#57736b'
  const say=(text,x,y,size,color=ink,bold=false)=>{
    g.fillStyle=color
    g.font=(bold?'bold ':'')+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
    g.fillText(text,x,y,856)
  }
  const paragraph=(text,y)=>{
    let line=''
    for(const char of text){
      if(g.measureText(line+char).width>840){say(line,75,y,32);y+=52;line=''}
      line+=char
    }
    say(line,75,y,32)
    return y+72
  }
  g.fillStyle='#fff9e9';g.fillRect(0,0,1000,1190)
  g.strokeStyle='#cbd8bf';g.lineWidth=2;g.strokeRect(24,24,952,1142)
  say('青矖  /  放学后',66,90,28,muted,true);say('POSTCARD    0'+(i+1)+'    /    03',644,90,23,muted)
  const art=document.createElement('canvas')
  if(i===2)room(art,0,s.seed,3,s.route);else station(art,item.scene)
  g.imageSmoothingEnabled=false
  g.drawImage(art,63,128,874,276)
  say(item.title,74,490,46,ink,true)
  say('给'+(s.name||'我的同路人')+'，',75,565,32)
  let y=paragraph(item.first,628)
  paragraph(item.last,y)
  say(item.sign,76,970,30,muted)
  say(s.studio?.buddy||'青矖',774,1004,Math.min(30,Math.floor(184/(s.studio?.buddy.length||2))),ink,true)
  cat(art,'smile',s.seed);g.drawImage(art,844,915,92,92)
  g.setLineDash([8,8]);g.beginPath();g.moveTo(65,1048);g.lineTo(935,1048);g.stroke()
  say(item.gifts.join('   ×   '),75,1113,27,muted)
  say('QINGXI    /    '+styles[s.seed].label,666,1113,23,muted)
}
