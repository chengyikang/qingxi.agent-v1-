// Original pixel scenery. Draw at a fixed logical resolution so edges stay crisp.
export function tools(canvas,w,h,seed){
  canvas.width=w;canvas.height=h
  const g=canvas.getContext('2d')
  const box=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))}
  function disk(x,y,r,c,ry=r){
    for(let j=-ry;j<=ry;j++){
      const d=Math.round(r*Math.sqrt(1-j*j/(ry*ry)))
      box(x-d,y+j,2*d+1,1,c)
    }
  }
  const sky=colors=>{
    const grad=g.createLinearGradient(0,0,0,h)
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
    box(0,0,w,h,grad)
  }
  const rng=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
  const star=(x,y,c)=>{box(x-1,y,3,1,c);box(x,y-2,1,5,c)}
  const wire=(x,y,len,drop,c)=>{for(let i=0;i<len;i++)box(x+i,y+Math.sin(i/len*Math.PI)*drop,1,1,c)}
  return {box,disk,sky,rng,star,wire}
}
export function landscape(canvas){
  const {box:b,disk:d,sky,rng,star,wire}=tools(canvas,168,142,74)
  sky(['#1e345d','#5066a3','#eea8b0','#f9ce99'])
  for(let i=0;i<104;i++) b(rng(168),rng(70),1,1,['#fff7ce','#ffffff80','#bce6f6'][rng(3)])
  for(const [x,y] of [[12,17],[52,27],[87,8],[149,45],[105,33],[30,39],[68,47]])star(x,y,'#fff4c8')
  d(126,25,18,'#ffeeae0b');d(126,25,14,'#ffeeae16');d(126,25,10,'#fff2b9');d(130,22,9,'#374d80')
  for(let i=0;i<36;i++){
    const x=rng(188)-14,y=43+rng(30)
    b(x,y,8+rng(25),1+rng(2),'#ffc1c542')
    if(i%3===1)b(x+9,y-2,9,2,'#f6bbd23b')
  }
  for(let k=0;k<3;k++)for(let x=0;x<168;x++){
    const y=72+k*9+Math.sin(x/19+k*4)*8+Math.sin(x/8+k)*4+rng(3)
    b(x,y,1,100,['#67669a','#485985','#2d506d'][k])
  }
  // Lakeside town, distant lit windows and reflections.
  for(let i=0;i<35;i++){
    const x=rng(168),y=80+rng(12),w=4+rng(6)
    b(x,y,w,15,'#34456a')
    for(let j=0;j<6;j++)b(x+1+rng(w-1),y+1+2*rng(5),1,1,rng(3)?'#ffdc9a':'#f19e71')
  }
  b(0,95,168,19,'#5481a0')
  for(let i=0;i<220;i++){
    const x=rng(168)
    b(x,95+rng(17),2+rng(8),1,Math.abs(x-125)<10?'#ffe59996':['#8fbac193','#34558488','#e2afac82'][rng(3)])
  }
  function pine(x,y,h){
    b(x-1,y-h,2,h,'#192f4a')
    for(let a=0;a<h;a++){
      const r=Math.floor(a*.2*(.55+a%9/16))
      b(x-r,y-h+a,1+2*r,1,'#17374a')
      if(r>=2)b(x-r,y-h+a,rng(r)+1,1,'#255263')
    }
  }
  for(let x=-2;x<174;x+=5) if(x<38||x>136) pine(x,113,Math.max(13,60-Math.min(x,168-x)+rng(13)))
  wire(-12,26,60,12,'#193448');wire(48,26,77,16,'#193448');wire(125,26,70,11,'#193448')
  for(const [x,y] of [[7,36],[26,37],[45,28],[61,35],[79,42],[98,41],[115,33],[135,32],[153,37]]){
    b(x,y,1,3,'#243454');d(x,y+4,4,'#ffbc5826');d(x,y+4,2,'#f5af5b');b(x-1,y+3,3,3,'#ffefb3')
  }
  // Wood railing and overgrown hill.
  for(let x=3;x<170;x+=22){b(x,97,4,22,'#192d40');b(x,96,4,1,'#8b7580')}
  b(0,101,168,4,'#253149');b(0,101,168,1,'#a7827b')
  b(0,113,168,29,'#183f43')
  for(let i=0;i<240;i++){
    const x=rng(168),y=112+rng(31)
    d(x,y,1+rng(5),['#255e53','#24635d','#184353','#164147','#307662'][rng(5)],1+rng(4))
  }
  for(let i=0;i<130;i++){
    const x=rng(168),y=111+rng(31)
    b(x,y,1,2,'#74ac76')
    if(i%3===1)b(x-1,y-1,2,2,['#ffe499','#f5a590','#fdf4c5'][rng(3)])
  }
  d(84,120,36,'#122c39b0',5)
}
export function cat(canvas,mood='still',seed=0){
  const {box:b,disk:d,star}=tools(canvas,52,52,10)
  const ink='#192e3e', white='#fffae6',sh='#e8d9c7',rose='#f2a599',green='#4273ac',tint='#94cff1'
  // Tail, feet and scarf.
  d(42,40,7,ink,6);d(45,36,4,ink,6);d(42,40,5,sh,4);d(45,36,2,white,4)
  d(25,40,13,ink,10);d(25,40,11,sh,8);d(25,42,8,white,6)
  for(const x of [17,32]){d(x,47,5,ink,3);d(x,46,4,white,2)}
  b(31,35,6,11,ink);b(32,36,4,9,green);b(32,42,4,1,tint)
  d(25,35,14,ink,5);d(25,35,12,green,3);b(16,36,12,1,tint);d(27,38,2,'#d88638');b(26,37,2,2,'#ffdf77')
  for(const x of [17,33]){d(x,40,3,ink,4);d(x,40,2,white,3)}
  // Two pointed ears.
  for(let j=0;j<14;j++){
    for(const side of [0,1]){
      const l=side?38-j:9-Math.floor(j*.3), w=4+j+Math.floor(j*.3)
      b(l,9+j,w,1,ink)
      if(j>=2)b(l+2,9+j,w-4,1,white)
      if(j>=5)b(l+4,9+j,w-8,1,rose)
    }
  }
  d(25,25,20,ink,13);d(25,25,18,sh,11);d(25,24,18,white,10)
  b(14,14,23,6,white)
  for(const x of [10,35])b(x,28,5,2,rose)
  for(const x of [17,33]){
    if(mood==='smile'){b(x-2,24,5,2,ink);b(x-3,25,2,2,ink);b(x+2,25,2,2,ink)}
    else if(mood==='sleep'||mood==='blink'){b(x-2,26,5,2,ink)}
    else{d(x,25,2,ink,3);b(x-1,23,2,2,'#fff');if(mood==='care')b(x+(x<25?-3:0),20,4,1,ink)}
  }
  b(24,27,3,1,ink);b(25,28,1,2,ink)
  if(mood==='smile'){d(25,30,2,ink,2);b(24,30,3,2,'#e58d80')}
  else{b(22,30,3,1,ink);b(26,30,3,1,ink);b(21,29,1,1,ink);b(29,29,1,1,ink)}
  for(const x of [3,42]){b(x,27,5,1,ink);b(x,30,5,1,ink)}
  b(24,6,3,8,ink);b(25,8,1,5,'#91bc68')
  d(21,7,5,ink,3);d(30,5,6,ink,4);d(21,7,3,'#82bc6c',1);d(30,5,4,'#a4da72',2);b(30,4,3,1,'#e0ee87')
  if(mood==='smile'){star(47,10,'#ffe698');star(4,17,'#fff1a7')}
  if(mood==='sleep'){b(44,6,5,1,ink);b(44,10,5,1,ink);for(let i=1;i<4;i++)b(48-i,6+i,1,1,ink)}
}
export function station(canvas,chapter=0){
  const {box:b,disk:d,sky,rng,wire,star}=tools(canvas,320,90,323+chapter)
  const night=[2,4,6].includes(chapter),rain=chapter===3
  sky(night?['#3c4782','#8d7daf','#f29597','#ffd394']:rain?['#5684a3','#95b4c4','#c3dbdd','#b6d1bc']:['#6895bc','#ffaaa2','#ffcf94','#ffe8ae'])
  if(night)for(let i=0;i<65;i++)b(rng(320),rng(40),1,1,'#ffffff8a')
  for(let i=0;i<60;i++){
    const x=rng(340)-15,y=3+rng(42),w=rng(23)+5
    b(x,y,w,1,'#fff9cd55')
    if(i%3===0){
      for(let n=0;n<5;n++)d(x+n*5,y-rng(3),3+rng(5),night?'#b484aaa8':rain?'#e6efed80':'#ffd1adb0',1+rng(4))
      b(x-1,y+2,w,1,'#fff6c294')
    }
  }
  const sx=[232,257,209,224,241,254,224][chapter]
  if(!rain){d(sx,41,20,'#fff4c342');d(sx,41,15,'#fff2c067');d(sx,41,11,'#fffbd3')}
  for(let i=0;i<22;i++)b(135+rng(200),35+rng(16),5+rng(36),1,'#fff4c187')
  for(let j=0;j<2;j++)for(let x=0;x<320;x++){
    b(x,53+Math.sin(x/23+j*3)*6+Math.sin(x/7)*2+rng(2)+j*7,1,40,['#9c7d94','#6a6888'][j])
  }
  for(let i=0;i<85;i++){
    const x=rng(320),y=54+rng(17)
    b(x,y,4+rng(7),17,'#635877')
    for(let j=0;j<6;j++)b(x+1+rng(5),y+2+rng(13),1,1,'#ffbf85')
  }
  // Interior scenes share the same view across the valley, framed by the school windows.
  if([1,2,4].includes(chapter)){
    const wood='#4c3549',shadow='#292a40',lamp='#ffdc91',paper='#ffebbd'
    b(0,0,320,5,wood)
    for(let x=42;x<320;x+=59){
      b(x,5,4,65,wood);b(x+4,5,1,65,'#f4a584')
      b(x+1,28,59,2,wood)
    }
    b(0,65,320,25,wood);b(0,65,320,2,'#e08e69')
    for(let x=0;x<320;x+=7)b(x,71,1,20,shadow)
    // Curtains
    for(let j=0;j<64;j++){
      const w=21+Math.round(14*Math.cos(j/14))
      for(let x=0;x<w;x++)b(319-x,j,1,1,['#955564','#b9656c','#dc8072','#f39973'][Math.floor((x+j/6)%12/3)])
    }
    b(304,44,16,3,'#f6b661')
    // Shelves of books
    b(0,0,78,90,shadow);b(76,0,4,90,wood);b(79,0,1,90,'#d58268')
    for(const row of [19,42,65,88]){
      for(let x=1;x<71;){
        let w=3+rng(5),h=11+rng(8)
        b(x,row-h,w,h,['#78608a','#a15d67','#496278','#bf7768','#668178'][rng(5)])
        b(x,row-h+3,w,1,lamp);b(x+1,row-3,w-2,1,'#f4a18b')
        x+=w+1
      }
      b(0,row,76,3,wood);b(0,row,76,1,'#b96e5d')
    }
    b(0,81,320,9,shadow);b(0,79,320,3,'#995458');b(0,79,320,1,lamp)
    if(chapter===1){
      // Library table, open notebook, tea, mint pot and hanging light.
      b(103,0,1,29,wood);d(103,29,4,lamp);d(103,26,11,wood,6);b(91,26,25,3,'#674055')
      for(let k=0;k<4;k++){
        const x=74+rng(5), y=75-5*k
        b(x,y,38,5,['#7b5164','#334156'][k%2]);b(x+2,y+1,35,3,paper)
      }
      for(let i=0;i<38;i++){
        const y=70+Math.round(4*Math.pow(i/38,3))
        b(130+i,y,1,79-y,paper);b(205-i,y,1,79-y,paper)
        if(i%15>=3&&i%15<11)b(130+i,y+3,1,1,'#bf796e')
      }
      b(168,75,2,4,'#da8a6f')
      b(184,72,5,9,'#a34143')
      d(229,70,7,wood,6);d(229,70,5,'#ffcb95',4)
      b(211,62,18,16,paper);b(211,62,18,2,'#9d594e');b(213,76,14,3,'#d2855e')
      for(let i=0;i<12;i++)b(217+Math.sin(i/2)*2,47+i,2,1,'#fff7de9e')
      for(let i=0;i<12;i++){
        const x=273+rng(21)-10,y=38+rng(19)
        b(x,y,1,63-y,'#36585a');d(x-3,y,5,i%2?'#6f9954':'#55794c',2);d(x+3,y-4,4,'#90b565',3)
      }
      b(261,60,24,19,'#aa5a49');b(258,59,30,5,'#df8965');b(263,65,4,12,'#cc7659')
    }else if(chapter===2){
      b(86,43,173,43,shadow);b(84,41,177,3,wood);b(86,41,173,1,lamp)
      b(92,48,161,12,wood);b(92,58,161,1,'#996655')
      for(let i=0;i<39;i++){
        const x=95+4*i
        b(x,64,3,8,paper)
        if([0,1,3,4,5].includes(i%7))b(x+2,64,3,5,'#272436')
      }
      b(91,73,165,1,'#965465')
      for(const x of [150,173]){
        b(x,32,22,27,paper)
        for(let j=0;j<3;j++)for(let k=0;k<3;k++)b(x+2,35+j*8+k*2,18,1,'#ad897a')
        for(let i=0;i<14;i++)b(x+3+rng(16),35+rng(21),2,2,wood)
      }
      for(const [x,y] of [[116,23],[131,15],[193,21],[243,30]]){
        d(x,y,2,wood);b(x+2,y-8,1,9,wood);b(x+2,y-8,4,2,wood)
      }
      b(136,83,73,7,'#1d2035');b(138,83,69,1,'#875062')
    }else{
      // School radio desk, signal lamp, mixing desk and headphones.
      b(172,2,33,17,wood);b(174,5,29,11,'#e0675d')
      for(let x=177;x<202;x+=4)b(x,10-rng(3),2,2+rng(4),paper)
      d(150,76,19,shadow,3);b(148,39,4,38,shadow)
      d(150,42,12,shadow,15);d(150,40,10,'#795971',12)
      for(let y=34;y<48;y+=3)b(143,y,14,1,'#342d4a')
      d(150,52,2,lamp)
      b(191,60,86,19,shadow);b(193,61,82,1,'#a06970')
      for(let x=196;x<275;x+=5){b(x,64,2,2,rng(2)?'#f69561':'#58cbbc');b(x,68,2,8,wood);b(x-1,68+rng(7),4,2,paper)}
      d(109,68,17,shadow,15);d(109,68,14,wood,12)
      for(const x of [95,122])d(x,72,5,shadow,8)
    }
    return
  }
  // A local train passing the platform.
  const navy='#26384e'
  for(let x=119+chapter*5;x<291;x+=40){
    b(x,58,39,13,navy);b(x+1,57,37,12,'#fae5b9');b(x+4,56,30,1,'#53546a')
    b(x+1,66,37,2,'#ce5a42')
    for(let j=0;j<6;j++){b(x+2+j*6,60,5,5,'#49566d');b(x+2+j*6,60,4,4,rng(3)?'#ffb473':'#ffe9a4')}
    for(const k of [7,28]){b(x+k,59,5,10,'#485267');b(x+k+1,60,3,5,'#ffb670')}
  }
  b(0,71,320,19,navy);b(0,73,320,2,'#a16569');b(0,76,320,1,'#ffbd7b')
  for(let i=0;i<5;i++){
    const x=171+rng(98),y=9+rng(20)
    b(x,y,2,1,navy);b(x+2,y+1,1,1,navy);b(x+3,y,2,1,navy)
  }
  for(const x of [132,283]){
    b(x,17,3,64,navy);b(x-6,21,16,2,navy);b(x-3,29,12,1,navy);b(x,23,1,53,'#ffb17b')
    for(const y of [18,26]){
      b(x-5,y,2,4,navy);b(x+7,y,2,4,navy)
      wire(x-5,y+1,151,y===18?13:16,navy)
    }
  }
  for(const y of [19,27])wire(278,y,104,10,navy)
  b(257,44,2,36,navy);b(251,43,14,8,navy);b(252,44,12,5,'#ffdf9e');b(254,46,8,1,navy)
  for(let x=0;x<320;x+=12)b(x,69,1,19,navy)
  b(0,70,320,1,navy)
  for(let i=0;i<80;i++){const x=291+rng(39);d(x,78-rng(46)+Math.round((319-x)*.8),rng(6)+1,'#293b4f')}
  for(let x=0;x<320;x++) b(x,80+rng(9),1,10,'#152f40')
  if(rain)for(let i=0;i<155;i++)b(rng(320),rng(90),1,3,'#e7f2fc55')
  if(night)star(233,9,'#fff6c9')
}
