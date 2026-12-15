import assert from 'node:assert/strict'
import {fresh} from '../frontend/src/companion/core.mjs'
import {storeCard} from '../frontend/src/companion/journal.mjs'
import {findCards,usable} from '../frontend/src/companion/recall.mjs'
const s=fresh()
storeCard(s,{text:'我爱桂花茶'})
storeCard(s,{text:'秘密桂花茶',private:true})
const card=s.cards[1]
assert.equal(findCards(s,'桂花茶').length,1)
assert.equal(usable(s,card),card)
card.private=true;assert.equal(usable(s,card),null)
card.private=false;s.cards.pop();assert.equal(usable(s,card),null)
assert.equal(findCards(s,'').length,0)
console.log('PASS memory relevance, deletion and private cards')