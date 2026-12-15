// Exercise the standalone character picker in a fresh Chrome context with networking disabled.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {join}=require('node:path')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({headless:true,downloadsPath:process.env.QX_SHOTS,executablePath:process.env.CHROME_PATH||undefined})
 try{
  const p=await browser.newPage({viewport:{width:1366,height:820}})
  p.setDefaultTimeout(7500)
  const errors=[],network=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(r.url().startsWith('http'))network.push(r.url())})
  p.on('dialog',d=>d.accept())
  await p.goto(pathToFileURL(join(__dirname,'../offline/Qingxi_v7.1.html')).href)
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('qingxi.v7.1.local')))
  const btn=action=>p.locator('[data-action="'+action+'"]').first()
  const tap=async action=>btn(action).click()
  const pick=async i=>p.click('[data-action="select"][data-i="'+i+'"]')
  const open=async i=>{await p.click('.qx-style');await pick(i)}
  const send=async t=>{await p.fill('textarea',t);await p.press('textarea','Enter');await p.waitForSelector('textarea:enabled')}
  const snapshot=async name=>{if(process.env.QX_SHOTS)await p.screenshot({path:join(process.env.QX_SHOTS,'role-'+name+'.png')})}
  const phase=async n=>p.waitForSelector('.v4-portrait .v4-phase-'+n)
  await phase(0)
  const before=await state()
  assert.equal(before.seed,3)
  await open(4)
  assert.equal(await p.locator('.v4-grid button').count(),6)
  for(const [width,height] of [[320,640],[390,844],[768,900],[1024,768],[1366,820]]){
    await p.setViewportSize({width,height})
    assert.deepEqual(await p.evaluate(()=>{
      const modal=document.querySelector('dialog')
      return [document.body.scrollWidth,modal.scrollWidth<=modal.clientWidth+1]
    }),[width,true])
  }
  const rendered=await p.evaluate(async()=>{
    const sizes=[],pictures=new Set()
    for(let stage=0;stage<3;stage++){
      for(let seed=0;seed<6;seed++){
        const element=document.createElement('div')
        element.innerHTML=portrait(seed,stage)
        document.getElementById('qingxi').append(element)
        const node=element.firstElementChild,style=getComputedStyle(node)
        const src=style.backgroundImage.slice(5,-2)
        pictures.add(src.slice(-100)+style.backgroundPosition)
        if(!seed){
          const image=new Image()
          image.src=src
          await image.decode()
          sizes.push([image.naturalWidth,image.naturalHeight])
        }
        element.remove()
      }
    }
    return {sizes,tiles:pictures.size}
  })
  assert.equal(rendered.tiles,18)
  assert.deepEqual(rendered.sizes,[[1536,1024],[1536,1024],[1536,1024]])
  for(const i of [3,4,5,0,1,2]){
    await pick(i)
    for(const j of [1,2,0]){
      await tap('sample')
      await p.waitForSelector('.v4-frame .v4-phase-'+j)
    }
  }
  await tap('close')
  assert.deepEqual(await state(),before)
  await send('你是不是在等我？')
  await phase(1)
  assert.match(await btn('special').innerText(),/哄一哄/)
  await p.reload()
  await phase(1)
  await send('对不起，别生气了')
  await phase(2)
  assert.match(await p.locator('.qx-bubble').last().innerText(),/原谅你/)
  await tap('special')
  await phase(1)
  await tap('tea')
  await phase(2)
  await p.fill('textarea','我的草稿')
  await open(4)
  await tap('adopt')
  assert.equal(await p.inputValue('textarea'),'我的草稿')
  await send('可以坐这里吗')
  await phase(1)
  await send('我们做朋友吧')
  await phase(2)
  assert.match(await p.locator('.qx-bubble').last().innerText(),/明天/)
  for(const i of [5,2,1,0]){
    await open(i);await tap('adopt');await phase(0)
    await tap('special');await phase(1)
    await tap('special');await phase(2)
  }
  await open(4);await tap('adopt')
  await p.reload()
  assert.equal((await state()).seed,4)
  await phase(2)
  assert.match(await p.innerText('.qx-reaction'),/老位置/)
  await tap('book')
  assert.equal(await p.locator('.v4-lit').count(),6)
  await snapshot('album')
  await tap('remember')
  await p.waitForSelector('.v4-pair .v4-phase-2')
  await tap('close')
  const dl=p.waitForEvent('download')
  await tap('settings');await tap('export')
  const file=await (await dl).path()
  const final=await state()
  await tap('reset')
  await tap('settings')
  await p.setInputFiles('#qx-file',file)
  await p.waitForSelector('dialog[open]',{state:'detached'})
  assert.deepEqual(await state(),final)
  assert.deepEqual(errors,[])
  assert.deepEqual(network,[])
  console.log('PASS Chrome: 18 embedded illustrations, 5 widths, preview isolation, 6 arcs, tea, dialogue, switch, reload, 6 memories, V6 export/import, offline')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
