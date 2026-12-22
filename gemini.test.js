import test from 'node:test';
import assert from 'node:assert/strict';
import {getFeedback} from './gemini.js';

test('feedback sends only skill names and match status', async () => {
  const feedback = await getFeedback([{skill:'Docker',evidence:'private excerpt'}], 'sample', async (url, options) => {
    const prompt = JSON.parse(options.body).contents[0].parts[0].text;
    assert.deepEqual(JSON.parse(prompt), [{skill:'Docker',mentioned:true}]);
    assert.ok(!options.body.includes('private excerpt'));
    return Response.json({candidates:[{content:{parts:[{text:'Describe a project.'}]}}]});
  });
  assert.equal(feedback, 'Describe a project.');
});

test('missing feedback is recognized as a provider failure', async () => {
  await assert.rejects(getFeedback([], 'sample', async () => Response.json({candidates:[]})), /no suggestions/);
});
