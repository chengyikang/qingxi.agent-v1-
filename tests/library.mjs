import assert from 'node:assert/strict'
import {parseStory,story9,step9} from '../frontend/src/companion/library.mjs'
for(const bad of ['1|missing|a>9\n2|end','1|loop|a>1\n2|end','1|alone\n2|end','1|dup\n1|dup'])assert.throws(()=>parseStory(bad))
const s=story9({title:'abc',role:'r',clue:'c',script:'1|go|?hidden>2|regular>3\n2|ok\n3|end',art:0},true)
step9(s,0);assert.equal(s.node,'1');s.hint=true;step9(s,0);assert.deepEqual(s.ends,['2'])
assert.throws(()=>story9({...s,image:'https://invalid/'}))
assert.ok(!('node' in story9(s)))
console.log('PASS graph validation, gated options and portable stories')