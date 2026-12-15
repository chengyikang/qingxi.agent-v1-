import assert from 'node:assert/strict'
import {fresh,restore,serialize} from '../frontend/src/companion/core.mjs'
import {decorate} from '../frontend/src/companion/cabin.mjs'
const s=fresh()
s.voyage.runs[2].earned=[1,2]
for(const [i,x] of [[0,21],[1,22],[1,21]]){
 decorate(s,'slot',i);decorate(s,'placeItem',x)
}
decorate(s,'lampOn')
assert.deepEqual(s.cabin.slots,[22,21,-1,-1])
assert.deepEqual(restore(serialize(s)),s)
decorate(s,'slot',1);decorate(s,'placeItem',-1)
assert.equal(s.cabin.slots[1],-1)
assert.deepEqual(s.voyage.runs[2].earned,[1,2])
console.log('PASS four furniture slots, swapping, lamp, storage')