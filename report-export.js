function escapeHtml(value) {
  const entities = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'};
  return String(value).replace(/[&<>"']/g, character => entities[character]);
}

export function reportDocument(report) {
  const score = report.score === null ? 'Unscored' : report.score + '%';
  const rows = report.items.map(({skill, evidence}) =>
    '<tr><th scope="row">' + escapeHtml(skill) + '</th><td>' +
    (evidence ? 'Matched' : 'Gap') + '</td><td>' +
    escapeHtml(evidence || 'No mention found in the résumé.') + '</td></tr>'
  ).join('');
  const gaps = report.items.filter(item => !item.evidence).map(item => escapeHtml(item.skill));
  const advice = gaps.length ? '<h2>Suggested improvement</h2><p>Review ' + gaps.join(', ') +
    '. If you have used these skills, describe where you applied them and what you delivered.</p>' : '';
  const feedback = report.feedback
    ? '<h2>Gemini feedback</h2><div class="feedback">' +
      escapeHtml(report.feedback).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>') + '</div>'
    : '';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>ResumeLens · Résumé match report</title>
<style>*{box-sizing:border-box}body{font:16px/1.55 system-ui,sans-serif;color:#202532;max-width:850px;margin:40px auto;padding:0 20px}h1{line-height:1.15}h2{font-size:1.22rem;margin-top:2rem}strong.score{color:#52408c;font-size:2rem}table{border-collapse:collapse;width:100%}td,th{padding:8px;text-align:left;border-bottom:1px solid #ccd0da;vertical-align:top;overflow-wrap:anywhere}.feedback{white-space:pre-wrap}tr{break-inside:avoid}@media print{body{margin:0}h2{break-after:avoid}}</style>
</head><body><header>ResumeLens</header><main><h1>Résumé match report</h1><strong class="score">${score}</strong>
<p>${report.role ? 'Role profile · ' + escapeHtml(report.role) : ''}</p><p>${report.score === null ? 'No recognized skills found in the job description.' : report.matched + ' of ' + report.items.length + ' recognized job skills appear in your résumé.'}</p>
${rows ? '<h2>Match evidence</h2><table><thead><tr><th>Skill</th><th>Status</th><th>Evidence</th></tr></thead><tbody>' + rows + '</tbody></table>' : ''}
${advice}${feedback}${report.aiError ? '<p>' + escapeHtml(report.aiError) + '</p>' : ''}</main></body></html>`;
}

export function downloadReport(report) {
  const blob = new Blob([reportDocument(report)], {type: 'text/html;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'resumelens-match-report' + (report.id ? '-' + report.id.slice(0, 8) : '') + '.html';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
