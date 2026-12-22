import test from 'node:test';
import assert from 'node:assert/strict';
import {resumeText, roles, simplify} from './toolkit.js';
import {analyze} from './match.js';
test('builder preserves section order and omits empty fields',()=>assert.equal(resumeText({'Full name':'Alex',Education:'B.Tech',Skills:'Python'}),'Alex\n\nSkills\nPython\n\nEducation\nB.Tech'));
test('simplification preserves case, numbers and unrecognized wording',()=>assert.equal(simplify('Utilized SQL in order to check 14 rows.'),'Used SQL to check 14 rows.'));
test('each role profile has scoreable requirements',()=>{for(const job of Object.values(roles))assert.equal(analyze(job,job).score,100)});
