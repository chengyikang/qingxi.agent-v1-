// Node 22.18+ (native TypeScript stripping). No network or package install.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
const source=readFileSync(new URL('../frontend/src/services/api.ts',import.meta.url),'utf8')
delete process.env.NEXT_PUBLIC_USE_MOCK
delete process.env.NEXT_PUBLIC_API_URL
const api=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(source)).toString('base64'))
const fixture=(data,status=200)=>{globalThis.fetch=async()=>new Response(JSON.stringify({ok:true,data}),{status})}
fixture({user_id:'alpha'})
assert.equal((await api.getUserProfile('alpha')).id,'alpha')
fixture({id:'alpha'})
assert.equal((await api.getUserProfile('alpha')).id,'alpha')
fixture({},404)
await assert.rejects(api.getUserProfile('alpha'),/USER_NOT_FOUND/)
fixture({},503)
await assert.rejects(api.getUserProfile('alpha'),/获取用户资料失败/)
fixture({trust_score:125,relationship_stage:'familiar'})
assert.equal((await api.getTrust('alpha')).relationship_stage,'acquaintance')
fixture({trust_score:777,relationship_stage:'close_friend'})
assert.deepEqual((await api.getDashboard('alpha')).trust_growth_curve,[])
assert.equal((await api.getDashboard('alpha')).relationship_stage,'confidant')
globalThis.fetch=async (url,opts)=>{
  assert.equal(url,'/api/chat')
  assert.deepEqual(JSON.parse(opts.body),{message:'Hi',user_id:'alpha',tone:2,seed:1})
  return new Response(JSON.stringify({ok:true,data:{response:'Hello',trust_update:{growth:3,new_trust:45}}}))
}
const chat=await api.sendMessage('alpha','Hi',{tone:2,seed:1})
assert.equal(chat.reply,'Hello')
assert.equal(chat.score,45)
globalThis.fetch=async()=>new Response(JSON.stringify({ok:false,error:'model unavailable'}))
await assert.rejects(api.sendMessage('alpha','Hi'))
console.log('PASS frontend API contract: V1/V2 IDs, 404 vs outage, relationship mapping, chat preferences and rejected messages')
