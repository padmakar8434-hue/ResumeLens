import test from 'node:test';
import assert from 'node:assert/strict';
import {reportDocument} from './report-export.js';

test('offline report includes score, gaps and safely rendered feedback', () => {
  const html=reportDocument({score:50,matched:1,items:[{skill:'React',evidence:'Built <Demo>.'},{skill:'Docker',evidence:null}],feedback:'**Practice** with <examples>.'});
  for(const text of ['50%','Built &lt;Demo&gt;.','Review Docker','<strong>Practice</strong>','&lt;examples&gt;']) assert.ok(html.includes(text));
});
test('offline export supports an unscored report without AI feedback', () => {
  const html=reportDocument({score:null,matched:0,items:[],feedback:null});
  assert.match(html,/Unscored/);
  assert.doesNotMatch(html,/<table>|Gemini feedback/);
});
