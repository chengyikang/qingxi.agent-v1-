import {tools,cat} from './art.mjs'

export const places=['月光窗边','落日书房','雨天阁楼']
export function room(canvas,place=0,seed=0,flowers=0,route=[],awake=false,displayed=-1,home=null){
  const {box:b,disk:d,sky,star,rng,wire}=tools(canvas,352,132,339+place)
  const g=canvas.getContext('2d')
  const night=place===0, rain=place===2
  const wood='#593337',dark='#221f36',edge='#98504b',gold='#ffb960',cream='#ffedb1'
  sky([['#152558','#355394','#9284c1','#ebaa97','#372751'],
       ['#785c9a','#ec8a8c','#ffb47b','#f1a25f','#634465'],
       ['#293d60','#526c92','#8bb0bf','#537e98','#263950']][place])
  for(let i=0;i<105;i++)b(125+rng(227),rng(65),1,1,night?'#fff3c6bb':'#ffffff40')
  if(!rain){
    const x=night?267:265,y=night?35:55
    for(let r=4;r>0;r--)d(x,y,10+r*4,'#ffeca917')
    d(x,y,11,cream)
    if(night){d(x+4,y-3,9,'#455b9a');star(241,25,cream);star(285,45,cream);star(177,21,cream)}
  }
  for(let i=0;i<36;i++){
    const x=130+rng(225),y=33+rng(36)
    b(x,y,6+rng(28),1+rng(2),night?'#f3bed92c':rain?'#bfdbe728':'#fff1bf80')
    if(i%2)b(x+6,y-2,6+rng(12),2,night?'#ffc2ea25':'#fff6d329')
  }
  for(let j=0;j<2;j++)for(let x=93;x<352;x++)b(x,70+6*j+4*Math.sin(x/17+j)+3*Math.sin(x/6)+rng(3),1,50,j?'#444465':'#53598099')
  for(let x=135;x<354;){
    const h=12+rng(22),w=6+rng(18)
    b(x,97-h,w,h,'#2e385c');b(x+2,93-h,4,5,'#2e385c')
    for(let i=0;i<w-4;i+=4)for(let j=0;j<h-3;j+=5)b(x+2+i,99-h+j,2,2,rng(3)?'#586496':rng(2)?'#feb978':'#fff1b4')
    x+=w+2
  }
  if(rain)for(let i=0;i<210;i++){const x=rng(352),y=rng(95);b(x,y,1,2+rng(4),'#ceebff4f');b(x-1,y+4,1,3,'#e0edfc40')}
  // Window panes, reflections and curtain.
  for(let x=156;x<352;x+=69){b(x,0,5,98,dark);b(x+5,0,1,94,edge);b(x+2,8,1,86,'#6a4954')}
  b(0,94,352,10,dark);b(0,94,352,2,'#a36559');b(0,0,352,7,dark);b(0,7,352,2,wood)
  for(let y=10;y<92;y++){b(331-y*.5,y,6,1,'#ffffff0b');b(341-y*.5,y,2,1,'#ffffff0c')}
  for(let y=0;y<102;y++){
    const w=10+Math.round((Math.cos(y/20)+1)*11)
    for(let x=0;x<w;x++)b(351-x,y,1,1,['#47334e','#64435e','#805067','#734056'][Math.floor((x+y/9)%16/4)])
  }
  b(337,63,15,5,'#bb6d56')
  // Books, keepsakes and fairy lights.
  b(0,0,145,132,'#271f36')
  for(const y of [36,72,106]){
    for(let x=1;x<139;){
      const h=18+rng(14),w=4+rng(5)
      b(x,y-h,w,h,['#6f4652','#524373','#4f526a','#475767','#95564e','#3a6768'][rng(6)])
      b(x+1,y-h+1,1,h-2,'#ffeeb12d');b(x+1,y-h+4,w-2,1,gold);b(x+1,y-4,w-2,1,'#b7785b')
      x+=w+1
    }
    b(0,y,146,5,wood);b(0,y,146,1,edge)
  }
  b(142,0,10,108,dark);b(148,0,2,108,edge)
  for(let x=139;x<345;x+=67){
    wire(x,5,67,12,dark)
    for(let j=6;j<67;j+=16){
      const y=7+Math.round(12*Math.sin(j/67*Math.PI))
      d(x+j,y,6,'#ffbd4928');d(x+j,y,3,'#ffa95252');d(x+j,y,1,cream);b(x+j,y+1,1,2,gold)
    }
  }
  // Wooden desk and desk lamp.
  b(0,103,352,29,'#714040');b(0,104,352,3,'#b36449');b(0,125,352,7,dark);b(0,124,352,2,edge)
  for(let i=0;i<120;i++)b(rng(352),107+rng(16),4+rng(16),1,['#eb976635','#2e173a48','#ffbc8231'][rng(3)])
  for(let y=52;y<112;y++)b(195-(y-52)*.55,y,(y-52)*1.1,1,'#ffcf6027')
  for(let i=0;i<44;i++)b(157+i*.06,100-i,4,1,dark)
  for(let i=0;i<34;i++)b(159+i,57-i*.73,4,3,dark)
  d(158,56,4,wood);d(158,56,2,gold);d(159,104,13,dark,3);b(149,102,20,1,gold)
  d(194,51,12,'#ffb33b38');d(194,51,6,cream)
  d(194,44,8,'#ba5940')
  for(let j=0;j<11;j++)b(188-j,40+j,13+j*2,1,j>7?'#d97545':'#bd523d')
  b(176,50,36,2,gold);b(182,49,5,1,cream)
  const light=g.createRadialGradient(195,60,3,195,70,65)
  light.addColorStop(0,'#ffe2823b');light.addColorStop(1,'#ffc56700');b(127,0,134,118,light)
  // A teacup and an open notebook.
  d(177,105,12,dark,2);d(171,97,5,cream);d(171,97,3,wood)
  b(174,90,15,14,'#eeaa73');b(174,90,11,12,cream);b(175,91,12,2,'#b06548');b(180,95,2,4,'#46736b')
  for(let j=0;j<10;j++)b(180+Math.sin(j/2)*2,77+j,2,1,'#ffefc195')
  d(246,108,33,'#432639b0',5)
  const pet=document.createElement('canvas')
  cat(pet,awake?'smile':'sleep',seed)
  g.imageSmoothingEnabled=false
  g.drawImage(pet,215,48,62,62)
  for(let j=0;j<14;j++){
    b(194-j*.48,109+j,60+j,1,'#422238')
    b(195-j*.48,108+j,58+j,1,'#ffdc97')
    b(223,108+j,2,1,'#dc935e')
    if(j%3===1){b(199-j*.48,108+j,14+rng(6),1,'#bf8062');b(228,108+j,16+rng(7),1,'#bf8062')}
  }
  for(let i=0;i<19;i++)b(249-i,112+i*.46,3,2,i<4?'#d9705a':'#486271')
  for(let i=0;i<3;i++){b(276+i*2,102-i*6,33,6,[dark,edge,'#3d5265'][i]);b(277+i*2,103-i*6,31,3,'#e39865')}
  // More leaves and blossoms after complete study sessions.
  const leaves=Math.min(5,flowers)
  for(let i=0;i<leaves+2;i++){
    const x=316+((i%3)-1)*7,y=84-i*4
    b(x,y,2,9+i*4,'#356053')
    d(x+(i%2?3:-3),y,5,i%2?'#77a961':'#54936b',3)
    if(i>=2){d(x,y-3,3,['#ffc387','#ff9a8d','#ffe188'][i%3]);d(x,y-3,1,cream)}
  }
  b(304,93,24,16,'#a65545');b(306,93,15,15,'#dd8058');b(302,91,28,5,'#f3a263')
  if(home)travelStand(b,d,home)
  if(route.length){
    const index=displayed<0?route.length-1:displayed
    b(275,65,23,25,dark);b(276,66,21,23,cream)
    b(278,68,17,17,['#356777','#79517a','#475797'][route[index]])
    g.save();g.translate(278,68)
    keepsake(b,d,3*index+route[index])
    g.restore()
  }
}
export function rainSound(){
  let ctx=null
  return {
    async start(){
      if(ctx)return
      ctx=new AudioContext()
      const audio=ctx
      const buffer=audio.createBuffer(1,audio.sampleRate*9,audio.sampleRate)
      const data=buffer.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
      const src=audio.createBufferSource(), filter=audio.createBiquadFilter(),gain=audio.createGain()
      src.buffer=buffer;src.loop=true
      filter.type='lowpass';filter.frequency.value=1900
      gain.gain.value=0;gain.gain.linearRampToValueAtTime(.119,audio.currentTime+.65)
      src.connect(filter);filter.connect(gain);gain.connect(audio.destination)
      src.start();await audio.resume()
    },
    stop(){if(ctx){ctx.close().catch(()=>{});ctx=null}}
  }
}


 // The 18 miniature keepsakes use the same chapter/choice order as story.mjs.
function keepsake(b,d,id){
  const paper='#fff1c9', gold='#ffc353', blush='#f88d77', ink='#392c4d', green='#89db81'
  const leaf=(x,y)=>{
    for(let j=0;j<8;j++){const w=[5,7,8,9,9,8,7,5][j];b(x-j*.5,y+j,w,1,green)}
    for(let j=0;j<8;j++)b(x+5-j,y+1+j,1,1,'#428e72')
  }
  const note=(x,y)=>{
    d(x,y,2,gold,1);b(x+1,y-8,2,9,gold);b(x+3,y-7,2,3,gold)
  }
  switch(id){
    case 0: // tickets
      b(1,3,12,8,blush);b(3,6,13,8,paper);b(5,8,5,2,ink)
      for(let y=6;y<14;y+=2)b(12,y,1,1,blush)
      break
    case 1:
      b(1,2,15,13,ink);b(3,5,11,7,blush);d(9,8,2,gold)
      for(let x=2;x<15;x+=3){b(x,3,2,1,paper);b(x,13,2,1,paper)}
      break
    case 2:
      d(6,9,5,paper,4);d(9,7,4,paper);d(12,10,3,paper);d(8,8,3,gold);break
    case 3:
      for(let x=0;x<6;x++)b(2+x,4+x,2,2,blush)
      b(7,9,8,2,paper);b(5,11,2,3,gold);b(12,11,2,3,gold);break
    case 4:
      b(5,2,7,13,paper);b(8,11,1,4,blush);leaf(6,3);break
    case 5:
      b(3,2,11,13,paper);d(8,8,4,ink);d(8,8,3,paper);b(8,3,5,4,paper)
      b(8,2,1,5,blush);b(9,3,1,3,blush);b(10,4,1,1,blush);break
    case 6: leaf(6,4);b(3,12,2,2,gold);break
    case 7:
      b(1,2,15,13,paper);for(let y=4;y<13;y+=2)b(2,y,13,1,'#a47978')
      for(let x=0;x<3;x++)b(3+4*x,5+x*3,3,2,ink)
      break
    case 8: note(4,13);note(11,11);b(6,4,7,2,gold);break
    case 9:
      d(8,8,6,paper);d(8,8,4,'#356777');b(3,9,11,7,'#356777')
      b(2,8,4,6,blush);b(11,8,4,6,blush);break
    case 10:
      b(1,3,15,11,paper);b(6,4,5,10,green);b(10,4,1,7,blush);b(2,10,9,1,blush);d(10,5,2,ink);break
    case 11:
      d(8,8,7,gold);d(8,8,6,ink);d(8,5,2,paper);b(8,6,1,7,paper)
      b(5,8,7,1,paper);b(5,12,7,1,paper);b(4,10,1,2,paper);b(12,10,1,2,paper);break
    case 12:
      d(8,10,5,gold,4);for(let x=3;x<14;x+=3)b(x,3+Math.abs(x-8)*.6,2,6,gold)
      b(1,8,3,2,gold);b(13,1,1,2,paper);b(15,4,1,1,paper);break
    case 13:
      for(let x=0;x<5;x++){const h=[4,9,13,6,10][x];b(x*3+1,8-h/2,2,h,x%2?paper:gold)}
      break
    case 14:
      d(8,13,2,blush);d(8,4,2,paper);d(8,8,4,gold);b(4,8,9,4,gold);b(2,11,13,2,gold);b(6,6,1,3,paper);break
    case 15:
      for(let y=0;y<5;y++){b(1+y,9+y,15-2*y,1,paper);b(8-y,4+y,y+1,1,blush)}
      b(9,5,1,4,gold);break
    case 16:
      b(1,4,15,10,paper);for(let j=0;j<6;j++){b(1+j,4+j,2,1,blush);b(14-j,4+j,2,1,blush)}
      d(8,9,3,'#439879');b(7,8,3,2,green);break
    case 17:
      b(2,1,13,15,paper);b(4,3,9,11,blush);d(8,7,3,gold);b(4,11,9,3,ink)
      for(let y=1;y<16;y+=3){b(2,y,1,1,ink);b(14,y,1,1,ink)}
      break
  }
}

// Pixel travel stamps on the desk. The five edge notches reflect the chosen route.
function travelStand(b,d,home){
 const x=268,y=98,ink='#382a3a',paper='#fff0ba'
 const hue=['#327884','#4a4672','#985c7f','#b65241','#487561','#2d628f','#795889'][home.index]
 const stamp=(a,c,w,h,color=paper)=>b(x+a,y+c,w,h,color)
 stamp(-3,17,30,3,ink);stamp(-2,17,28,1,'#e49c5e')
 stamp(0,-1,24,19,ink);stamp(1,0,22,17);stamp(2,1,20,15,hue)
 for(let i=0;i<=home.path;i++)stamp(4+i*3,15,2,1)
 switch(home.index){
  case 0:
   d(x+11,y+8,5,paper,3);stamp(15,8,4,1);stamp(18,6,2,2)
   stamp(8,7,1,1,ink);stamp(9,3,1,2);stamp(7,2,2,1);break
  case 1:
   d(x+12,y+8,6,paper);d(x+12,y+8,5,hue);stamp(12,4,1,5);stamp(12,8,4,1);break
  case 2:
   d(x+9,y+8,5,paper);d(x+11,y+6,5,hue);stamp(15,6,1,5);stamp(13,8,5,1);break
  case 3:
   stamp(8,2,8,2);stamp(6,5,12,6,'#ffb15f');stamp(8,4,8,8,'#ffcc88');stamp(11,4,2,10);break
  case 4:
   stamp(5,4,14,9);stamp(6,5,4,4,hue)
   for(let k=0;k<3;k++)stamp(11,6+k*2,6,1,hue)
   stamp(6,10,4,1,hue);break
  case 5:
   for(let k=0;k<7;k++)stamp(12-k,3+k,k+1,1)
   stamp(5,11,14,1);stamp(7,12,10,1);break
  case 6:
   stamp(5,4,14,9)
   for(let k=0;k<6;k++){stamp(6+k,5+k,1,1,hue);stamp(17-k,5+k,1,1,hue)}
 }
}

export function renderStamp(canvas,x){
 const {box,disk}=tools(canvas,32,24,117)
 const g=canvas.getContext('2d')
 g.translate(-264,-95)
 travelStand(box,disk,{index:Math.floor(x/10),path:x%10})
}
