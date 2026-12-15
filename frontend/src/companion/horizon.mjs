import {tools} from './art.mjs'

export 
function scenery(canvas,i){
 const {box:b,disk:d,rng:r,sky,wire,star}=tools(canvas,288,76,717+i*91)
 const palettes=[['#3b638b','#75ced5','#ffdb9c'],['#201944','#564687','#bc8bb9'],['#433766','#ad7394','#ffc792'],['#282245','#a1505c','#ffaf6d'],['#37515d','#98b5a4','#ffdaa0'],['#1d4462','#568da1','#ffb277']]
 sky(palettes[i])
 const ink=['#163a55','#19172c','#45253e','#37243b','#243c45','#163248'][i],gold='#ffdf97',lit='#fff4d1'
 for(let j=0;j<86;j++)b(r(288),r(39),1,1,'#fffadc96')
 for(let j=0;j<10;j++)star(r(284),r(34)+3,'#ffefb9')
 const sun=i===0?249:228,sy=i===5?35:23
 d(sun,sy,21,'#ffecb818');d(sun,sy,15,'#ffe49c22');d(sun,sy,11,lit)
 for(let j=0;j<24;j++){let x=r(283),y=r(22)+20;b(x,y,12+r(36),1,'#fff2c357');b(x+5,y-1,3+r(23),1,'#fff6d447')}
 const peak=(y,col,k)=>{for(let x=0;x<288;x++)b(x,y+6*Math.sin(x/19+k)+2*Math.sin(x/5)+r(3),1,62,col)}
 peak(43,'#3b436c56',3);peak(52,'#33405f8f',1)
 function windows(x,y,n,m,dx=4,dy=5){for(let k=0;k<m;k++)for(let j=0;j<n;j++)if(r(5))b(x+j*dx,y+k*dy,2,3,r(3)?gold:'#e88b53')}
 function lantern(x,y){b(x,y-6,1,6,ink);d(x,y,6,'#ff93371c');d(x,y,4,'#ff923633');b(x-2,y-2,5,5,'#f47a41');b(x-1,y-2,3,4,gold);b(x,y+3,1,3,'#ffa75e')}
 function house(x,y,w,h,c){
  b(x-w,y,2*w,h,c);windows(x-w+2,y+2,Math.floor((2*w-2)/4),1)
  b(x-w-2,y-1,w*2+5,2,'#ad5846')
  for(let k=-w-3;k<=w+3;k++){const t=Math.abs(k);let a=t>w?1+t-w:2+Math.floor((w-t)*.67);b(x+k,y-a,1,a,c)}
  b(x-1,y-Math.floor(w*.67)-4,3,4,c)
 }
 function town(){
  for(let x=0;x<288;x+=10+r(7)){let h=r(14)+7;b(x,60-h,11,h,'#394159');windows(x+2,62-h,2,Math.floor(h/6))}
 }
 function water(y){
  b(0,y,288,76-y,i===5?'#225975':'#30435b')
  for(let k=0;k<460;k++){let x=r(288);b(x,y+r(76-y),1+r(6),1,Math.abs(x-sun)<10+r(7)?'#ffcb829c':r(4)?'#bbedf02c':'#0b1d3790')}
 }
 if(i===0){
   for(let k=0;k<50;k++){const x=r(288),y=60+r(18);d(x,y,18+r(13),'#b0d4d9',6);d(x+6,y-3,17,lit,4)}
   const whale=(x,y,q,col)=>{
     const p=(u,v,w,h,c=col)=>b(x+u*q,y+v*q,w*q,h*q,c)
     for(let k=0;k<43;k++){let f=k<16?Math.sqrt(1-Math.pow((k-16)/17,2)):1-(k-16)/31;let h=Math.round(f*7),t=-Math.floor(Math.pow(k/43,5)*5);p(k,t-h,1,2*h,col);p(k,t+h-2,1,2,'#98d8d4')}
     for(let z=0;z<10;z++){p(41+z,-5-z/2,1,3-z/4);p(40-z,-6-z/2,1,2)}
     p(4,0,2,1,lit);p(5,0,1,1,'#152939');p(8,4,7,1,lit)
     for(let j=0;j<12;j++)p(14+j,1+j/2,1,4-j*.3,'#225470')
     for(let k=0;k<8;k++)p(4+r(14),-r(3)-1,1,1,'#50a4b2')
   }
   whale(246,53,.76,'#426d87');whale(168,43,1.89,'#1d4868')
   house(193,23,7,9,'#584052');house(210,26,5,6,'#754457')
   b(183,11,1,18,ink);b(184,11,7,4,'#e85f49');b(184,11,2,4,'#ffeab2')
   for(let k=0;k<5;k++)d(173-r(7),33-r(11),1,'#fffbd4')
   for(let k=0;k<8;k++)b(189+r(31),58,1,4+r(9),'#f6f8db77')
 }else if(i===1){
   town();b(0,60,288,16,ink);b(0,62,288,1,'#c58686')
   for(let j=0;j<6;j++){let x=135+27*j;b(x,41,26,15,'#274867');b(x,40,26,2,'#e8c5b3');b(x,51,26,2,'#dc7366');windows(x+2,45,6,1);b(x+10,43,5,13,ink);b(x+11,44,3,5,lit);b(x,56,26,3,ink)}
   for(let x of [162,266]){b(x,2,2,70,ink);wire(x-103,5,104,10,ink);b(x-7,8,16,2,ink);b(x-6,10,12,1,gold)}
   b(204,22,2,49,ink);d(205,29,9,ink);d(205,29,7,'#fff1bb');b(205,24,1,6,ink);b(205,29,5,1,ink)
   b(120,67,168,2,gold);for(let x=121;x<288;x+=12)b(x,68,3,1,ink)
 }else if(i===2){
   town()
   for(let x of [115,258]){b(x,0,34,76,'#36263e');for(let j=0;j<5;j++){let y=j*16;for(let k=x+2;k<x+31;k+=4){let h=6+r(7);b(k,y+13-h,3,h,['#cf7058','#d99965','#7594a0','#f5c68d'][r(4)]);b(k,y+10,3,1,gold)}b(x,y+13,34,2,'#9b5655')}}
   b(126,64,162,12,'#713d49');b(140,63,145,2,'#fbc58b')
   for(let k=0;k<4;k++){b(161-r(3),59-k*4,24,4,ink);b(162,60-k*4,22,2,lit)}
   for(let x of [204,225,245]){let h=9+r(7);b(x-4,55-h,8,6,'#e6d2ac');d(x,55-h,4,ink,1);d(x,55,9,'#e3c4c6',8);d(x,55,8,'#65436d',7);d(x,57,7,['#e5a362','#56a5be','#ed8da4'][(x===204?0:x===225?1:2)],5);star(x,54,lit);b(x-5,50,2,4,'#fffcf0')}
   wire(144,2,115,10,ink);for(let x=155;x<257;x+=22)lantern(x,8+Math.sin((x-144)/115*Math.PI)*10)
 }else if(i===3||i===4){
   for(let x=7;x<290;x+=17)house(x,49+r(7),9,16,'#4f4656')
   for(let j=0;j<5;j++)house(i===3?193:253,51-j*9,13-j*2,12,ink)
   for(let x of [151,167,240,279])house(x,49+r(7),12,15,ink)
   water(58)
   if(i===3){wire(110,2,184,21,ink);for(let x=126;x<290;x+=18)lantern(x,8+Math.sin((x-110)/184*Math.PI)*21)}
   else{for(let j=0;j<96;j++){let x=157+j,k=(j-47)/48,y=48+17*k*k;b(x,y,1,5,ink);b(x,y-1,1,1,gold);if(j%8===0)b(x,y-4,1,5,ink);b(x,y-5,1,1,ink)}
     for(let x of [162,220,274]){b(x,42,1,14,ink);b(x+1,42,4,8,'#c95f48')}
   }
 }else{
   water(47)
   function sail(x,y,scale){
     const p=(u,v,w,h,c)=>b(x+u*scale,y+v*scale,w*scale,h*scale,c)
     for(let j=0;j<6;j++)p(-19+j,-6+j,38-j*2,1.2,ink)
     for(let j of [-9,1,11]){
      let h=j===1?31:23;p(j,-h,1,h,ink);p(j+1,-h,5,2,'#ff8b62')
      for(let k=0;k<h-11;k++){let w=4+k*.31; p(j-w+2, k-h+4,w,1.3,k%4===0?'#844448':j===1?'#d76842':'#f4ac5e')}
     }
     p(-15,-4,30,1,gold);p(-7,1,24,1,'#ffdaa76b')
   }
   sail(267,50,.6);sail(178,49,.5);sail(214,65,1.37)
 }
 b(0,74,288,2,'#24334644')
}
