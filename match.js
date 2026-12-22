const skills = {
  "JavaScript":["javascript","js"], "TypeScript":["typescript"], "React":["react","react.js","reactjs"],
  "Node.js":["node.js","nodejs","node js"], "PostgreSQL":["postgresql","postgres"],
  "SQL":["sql","structured query language"], "Python":["python"], "Java":["java"],
  "C++":["c++"], "C#":["c#"], "HTML":["html","html5"], "CSS":["css","css3"],
  "Git":["git"], "Docker":["docker"], "Kubernetes":["kubernetes","k8s"], "REST APIs":["rest","restful"],
  "AWS":["aws","amazon web services"], "Azure":["azure"], "Linux":["linux"],
  "Data structures":["data structures"], "Machine learning":["machine learning","scikit-learn"],
  "Pandas":["pandas"], "PyTorch":["pytorch"], "TensorFlow":["tensorflow"], "Redis":["redis"],
  "MongoDB":["mongodb"], "CI/CD":["ci/cd","continuous integration"], "Go":["golang","go programming"],
  "Spring Boot":["spring boot"], "FastAPI":["fastapi"], "Express":["express.js","expressjs","express"],
  "Excel":["excel"], "Power BI":["power bi"], "Tableau":["tableau"], "Statistics":["statistics"]
};
function skillPattern(aliases) {
  const alternatives = aliases.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp("(?<![a-z0-9.])(?:" + alternatives.join("|") + ")(?![a-z0-9])", "i");
}

const vocabulary = Object.entries(skills).map(([skill, aliases]) => ({
  skill,
  pattern: skillPattern(aliases)
}));

function findEvidence(lines, pattern) {
  for (const line of lines) {
    const match = pattern.exec(line);
    if (!match) continue;
    if (line.length <= 450) return line;
    const start = Math.max(0, Math.min(match.index - 160, line.length - 446));
    const end = start + 446;
    return (start ? '…' : '') + line.slice(start, end) + (end < line.length ? '…' : '');
  }
  return null;
}

export function analyze(resume, job) {
  const lines = resume.split(/\r?\n|(?<=[.!?])\s+/).map(line => line.trim()).filter(Boolean);
  const items = vocabulary
    .filter(({pattern}) => pattern.test(job))
    .map(({skill, pattern}) => ({skill, evidence: findEvidence(lines, pattern)}));
  const matched = items.filter(item => item.evidence).length;
  return { score: items.length ? Math.round(100 * matched / items.length) : null, matched, items };
}
