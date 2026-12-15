import assert from 'node:assert/strict'
import {loadRail,railMove,railEnding} from '../frontend/src/companion/rail.mjs'
for(const [i,j,k] of [[1,0,0],[2,1,1]]){
 let r=loadRail()
 railMove(r,'inspect',i);railMove(r,'inspect',0);railMove(r,'loop',i)
 assert.deepEqual(r.seen,[]);assert.equal(r.carry,i)
 railMove(r,'switch');railMove(r,'inspect',j);r=loadRail(r);railMove(r,'inspect',2)
 assert.equal(railEnding(r),k);assert.deepEqual(r.wins,[k])
}
console.log('PASS two train endings and carryover')