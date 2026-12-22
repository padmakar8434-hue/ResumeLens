import test from 'node:test';
import assert from 'node:assert/strict';
import {analyze} from './match.js';
test('normalizes aliases and preserves source evidence',()=>{const r=analyze('Built APIs in nodejs.','Node.js and Docker');assert.equal(r.score,50);assert.equal(r.items.find(x=>x.skill==='Node.js').evidence,'Built APIs in nodejs.');});
test('does not match Java inside JavaScript',()=>assert.equal(analyze('JavaScript','Java').score,0));
test('handles unknown requirements',()=>assert.equal(analyze('student','Be curious').score,null));
test('preserves punctuation in skill names',()=>assert.equal(analyze('Built in C++','C++ and C#').score,50));

test('long paragraphs retain the skill in the displayed excerpt', () => {
  const {items} = analyze('Experience '.repeat(110) + 'with Docker.', 'Docker');
  assert.match(items[0].evidence, /Docker/);
  assert.ok(items[0].evidence.length <= 450);
});
