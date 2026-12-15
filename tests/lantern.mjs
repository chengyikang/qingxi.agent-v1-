import assert from 'node:assert/strict'
import {lamps} from '../frontend/src/companion/lantern.mjs'
const endings=new Set()
let paths=0
for(let n=0;n<2187;n++){
 const r=lamps(n.toString(3).padStart(7,'0').split('').map(Number))
 assert.ok(r.stats[0]>=0)
 if(r.moves.length===7){endings.add(r.end[0]);paths++}
}
assert.equal(endings.size,4);assert.match(lamps([1,2]).scene[1],/账本/)
console.log('PASS seven nights',paths,'valid paths')
