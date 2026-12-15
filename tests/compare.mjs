import assert from 'node:assert/strict'
import {fresh,restore,serialize} from '../frontend/src/companion/core.mjs'
import {track} from '../frontend/src/companion/compare.mjs'
import {temperOf} from '../frontend/src/companion/temper.mjs'
const s=fresh(),c=temperOf(s)
c.locks[0]=true
for(let i=0;i<16;i++)track(c,Array(8).fill(i%3),'调整')
assert.equal(c.values[0],2);assert.equal(c.log.length,12)
assert.deepEqual(s,restore(serialize(s)))
console.log('PASS compare locks and history')
