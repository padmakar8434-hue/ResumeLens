export async function getFeedback(items, apiKey, request = fetch) {
  const skills = items.map(({skill, evidence}) => ({skill, mentioned: Boolean(evidence)}));
  const response = await request(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
    {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'x-goog-api-key': apiKey},
      signal: AbortSignal.timeout(25000),
      body: JSON.stringify({
        systemInstruction: {parts: [{text: 'Give up to three short, actionable resume suggestions using only the supplied skill coverage. An absent mention does not prove a lack of experience. Do not invent accomplishments.'}]},
        contents: [{role: 'user', parts: [{text: JSON.stringify(skills)}]}]
      })
    }
  );
  if (!response.ok) throw new Error('Gemini request failed.');
  const body = await response.json();
  const feedback = body.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('').trim();
  if (!feedback) throw new Error('Gemini returned no suggestions.');
  return feedback;
}
