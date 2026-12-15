import {ink6,travelButton,outfit6} from './atlas.mjs'
import {journeys} from './journeys.mjs'
import {readDesign} from './voyage.mjs'
export function parseStory(raw){
 if(typeof raw!=='string'||!raw.trim()||raw.length>4500)throw Error('剧本长度应为 1 至 4500 字符')
 const nodes=new Map()
 for(const line of raw.trim().split(/\n/).filter(x=>x.trim())){
  const [id,text,...items]=line.split(/[|｜]/).map(x=>x.trim())
  if(!/^[1-9]\d?$/.test(id)||nodes.has(id)||!text||items.length>4)throw Error('检查场景编号、正文和选项数。编号为 1 至 99，不能重复，每幕最多 4 个选项。')
  const choices=items.map(item=>{
    const parts=item.match(/^([?？]?)([^>＞]+)[>＞]\s*([1-9]\d?)$/)
    if(!parts||!parts[2].trim())throw Error('第 '+id+' 幕的选项格式应为「行动 > 目标编号」')
    return {hint:!!parts[1],label:parts[2].trim(),dest:parts[3]}
  })
  nodes.set(id,{text,choices})
 }
 if(nodes.size<2||nodes.size>24)throw Error('每部作品需要 2 至 24 幕')
 const active=new Set(),seen=new Set()
 function visit(k){
  if(active.has(k))throw Error('第 '+k+' 幕出现循环，请改成通往结局的选项')
  if(seen.has(k))return
  if(!nodes.has(k))throw Error('找不到第 '+k+' 幕')
  active.add(k);nodes.get(k).choices.forEach(c=>visit(c.dest))
  active.delete(k);seen.add(k)
 }
 visit('1')
 if(seen.size!==nodes.size)throw Error('有无法从第 1 幕到达的场景')
 return nodes
}
const draft9={title:'雪城的失物列车',role:'冬夜寻物员',clue:'围巾的另一端沾着桂花糖，卖糖的爷爷就在月台。',art:1,image:'',script:'1 | 一条没有主人的围巾掉在站台。 | 去车厢 > 2 | ?问卖糖的爷爷 > 3\n2 | 座位上有一封来信。 | 读收件人名字 > 4 | 交给站长 > 5\n3 | 爷爷笑了。他把围巾绕在一只等车的雪人脖子上。\n4 | 收件人和你同名。口袋里藏着一张去春天的车票。\n5 | 公告板多了一则招领启事。天亮后，有人送来两杯热牛奶。'}
export function story9(x,play=false){
 const nodes=parseStory(x?.script)
 const str=(v,max)=>{if(typeof v!=='string'||!v.trim()||v.length>max)throw Error('请检查标题、角色或提示');return v.trim()}
 const image=x.image??''
 if(typeof image!=='string'||image.length>137000||image&&!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(image))throw Error('图片格式或大小不符合要求')
 if(!Number.isInteger(x.art)||!journeys[x.art])throw Error('立绘编号有误')
 const base={title:str(x.title,26),role:str(x.role,22),clue:str(x.clue,130),art:x.art,script:x.script.trim(),image}
 if(!play)return base
 return {...base,node:nodes.has(x.node)?x.node:'1',hint:x.hint===true,ends:[...new Set(Array.isArray(x.ends)?x.ends.filter(k=>nodes.has(k)&&!nodes.get(k).choices.length):[])]}
}
export function restoreLibrary(list){
 return Array.isArray(list)?list.slice(0,6).map(x=>story9(x,true)):[]
}
export function step9(x,k){
 const nodes=parseStory(x.script),c=nodes.get(x.node).choices[k]
 if(!c||c.hint&&!x.hint)return
 x.node=c.dest
 if(!nodes.get(x.node).choices.length&&!x.ends.includes(x.node))x.ends.push(x.node)
}
export function legacy9(pack){
 if(pack?.kind==='qingxi.script.1')return story9(pack.story,true)
 if(pack?.kind!=='qingxi.world.1')throw Error('请选择世界包或剧本 JSON')
 const c=readDesign(pack.design),safe=v=>v.replace(/[|\n｜>＞]/g,' ')
 return story9({...c,script:'1 | '+safe(c.rule+' '+c.scene)+' | '+safe(c.a)+' > 2 | '+safe(c.b)+' > 3\n2 | '+safe(c.endA)+'\n3 | '+safe(c.endB)},true)
}
export function libraryActions({$,state,save,blocked,paint,toast}){
 let current=-1,photo=''
 const btn=(a,t,n='',cls='vx-link')=>travelButton('lib'+a,t,n,cls)
 const render=(title,body)=>{
  const d=$('dialog')
  d.innerHTML=`<div class="vx-sheet"><div class="vx-tools"><h2>${title}</h2><button type="button" data-action="close" class="qx-ghost">关闭</button></div>${body}</div>`
  d.setAttribute('aria-label',title);if(!d.open)d.showModal()
  d.scrollTop=0
 }
 const cover=x=>x.image?'<img class="vx-cover" alt="作品封面" src="'+x.image+'">':outfit6(x.art)
 function list(){
  const stories=state().books
  render('故事工坊 · '+stories.length+'/6',`<div class="vx-tools">${btn('New','写一部故事','','qx-primary')}${btn('Load','导入剧本或旧世界包')}<input id="vx-library" type="file" hidden accept=".json"></div>
  ${stories.map((x,i)=>`<div class="vx-shelfrow">${cover(x)}<div><b>${ink6(x.title)}</b> · 已读 ${x.ends.length} 个结局
  <div class="vx-tools">${btn('Read','续读',i)}${btn('Edit','编辑',i)}${btn('Export','导出',i)}${btn('Delete','删除',i)}</div></div></div>`).join('')||'<p>从「写一部故事」打开失物列车样例。你可以直接保存试玩，或修改任何一幕。</p>'}
  <p class="vx-desc">分享文件包括剧本和自带图片，导出前检查内容。每篇故事分别保存进度。</p>`)
 }
 function editor(i){
  const x=state().books[i]||draft9
  photo=x.image;current=i
  render(i===-1?'写一部故事':'编辑故事',`<form class="vx-script">
  <div class="vx-fields">${[['title','故事名',26],['role','搭档职业',22],['clue','猫咪发现的线索',130]].map(([k,t,n])=>`<label class="vx-field">${t}<input name="${k}" maxlength="${n}" value="${ink6(x[k])}" required></label>`).join('')}
  <label class="vx-field">立绘<select name="art">${journeys.map((w,k)=>`<option value="${k}" ${k===x.art?'selected':''}>${w.suit}</option>`).join('')}</select></label></div>
  <label class="vx-field">作品配图 · 选填，PNG / JPEG / WebP，最多 100 KB<input type="file" name="image" accept="image/png,image/jpeg,image/webp"></label>
  ${photo?'<label><input type="checkbox" name="clear"> 移除现有配图</label>':''}
  <label class="vx-field">每行一幕，从 1 开始，最多 24 幕<textarea name="script" rows="8" required maxlength="4500">${ink6(x.script)}</textarea></label>
  <p class="vx-desc">编号 | 正文 | 行动 &gt; 目标编号 | ?找到线索才可选 &gt; 目标编号<br>只写编号和正文即可结束。请为每条路线安排结局。</p>
  <div class="vx-tools">${btn('List','返回书架')}<button type="submit" class="qx-primary">校验并试玩</button></div></form>`)
 }
 function read(i){
  current=i
  const s=state(),x=s.books[i],node=parseStory(x.script).get(x.node)
  render(ink6(x.title),`<div class="vx-shelfrow">${cover(x)}<div><b>${ink6(s.studio.buddy)} · ${ink6(x.role)}</b><p>第 ${x.node} 幕　${node.choices.length?'':'· 结局'}</p></div></div>
  <div class="vx-letter"><p>${ink6(node.text)}</p></div>
  ${x.hint?'<p class="vx-demo">'+ink6(x.clue)+'</p>':node.choices.length?btn('Hint','问问'+ink6(s.studio.cat)):''}
  ${node.choices.map((c,j)=>c.hint&&!x.hint?'<small>隐藏选项 · 先问问猫咪</small>':btn('Go',ink6(c.label),j,'vx-act')).join('')}
  <div class="vx-tools">${btn('List','故事书架')}${btn('Again','从头读')}</div>`)
 }
 async function submit(form){
  if(blocked())return
  const s=state(),d=Object.fromEntries(new FormData(form))
  try{
    const i=current
    if(i<0&&s.books.length>=6)throw Error('书架已满，请先导出并移除不需要的作品。')
    let image=d.clear?'':photo
    if(d.image?.size){
      if(d.image.size>102400||!['image/png','image/jpeg','image/webp'].includes(d.image.type))throw Error('请使用不超过 100 KB 的 PNG、JPEG 或 WebP')
      image=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('读取失败'));reader.readAsDataURL(d.image)})
    }
    const x=story9({...d,art:Number(d.art),image},true)
    if(image){const preview=new Image();preview.src=image;await preview.decode()}
    if(blocked()||s!==state()||!form.isConnected||!$('dialog').open)return
    if(i>=0){
     const old=s.books[i]
     if(old.script!==x.script&&!confirm('修改剧本将重置本篇进度，继续吗？'))return
     s.books[i]=old.script===x.script?{...old,...story9(x)}:x
    }else s.books.push(x)
    save();read(i<0?s.books.length-1:i)
  }catch(e){alert(e.message)}
 }
 async function upload(el){
  const f=el.files?.[0],s=state()
  el.value=''
  if(!f||blocked())return
  try{
    if(f.size>200000)throw Error('文件过大')
    if(s.books.length>=6)throw Error('书架已满，请先移除一篇')
    const x=legacy9(JSON.parse(await f.text()))
    if(x.image){const img=new Image();img.src=x.image;await img.decode()}
    if(!blocked()&&el.isConnected&&s===state()&&$('dialog').open){s.books.push(x);save();list()}
  }catch{alert('导入失败，请检查文件格式、场景连接或书架空位。')}
 }
 function click(btnEl){
  if(blocked())return
  const s=state(),a=btnEl.dataset.action.slice(6),i=Number(btnEl.dataset.i),x=s.books[current]
  if(a==='List')return list()
  if(a==='New')return s.books.length<6?editor(-1):alert('书架已满，先导出并移除一篇。')
  if(a==='Edit')return editor(i)
  if(a==='Read')return read(i)
  if(a==='Load')return $('#vx-library').click()
  if(a==='Delete'){
   if(confirm('删除这部作品与它的进度？')){s.books.splice(i,1);save();list()}
   return
  }
  if(a==='Export'){
   const file=document.createElement('a')
   file.download='Qingxi_story.json'
   file.href=URL.createObjectURL(new Blob([JSON.stringify({kind:'qingxi.script.1',story:story9(s.books[i])})],{type:'application/json'}))
   $('dialog').append(file);file.click();file.remove();setTimeout(()=>URL.revokeObjectURL(file.href),1500)
   return
  }
  if(!x)return
  if(a==='Hint')x.hint=true
  if(a==='Go')step9(x,i)
  if(a==='Again'){x.node='1';x.hint=false}
  save();read(current)
 }
 return {click,upload,submit}
}
