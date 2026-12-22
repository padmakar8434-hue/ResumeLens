export const roles = {
  'Software developer': 'JavaScript, SQL, Git, REST APIs, data structures',
  'Data analyst': 'SQL, Python, Excel, statistics, Tableau',
  'ML engineer': 'Python, machine learning, PyTorch, Docker, Git',
  'Frontend developer': 'React, TypeScript, CSS, HTML, Git'
};

export function simplify(text) {
  const replacements = {utilized:'used', utilize:'use', utilizing:'using', 'in order to':'to', 'on a daily basis':'daily', 'was responsible for managing':'managed', 'was responsible for developing':'developed'};
  return text.replace(/\b(was responsible for developing|was responsible for managing|on a daily basis|in order to|utilized|utilizing|utilize)\b/gi, match => {
    const word = replacements[match.toLowerCase()];
    return /^[A-Z]/.test(match) ? word[0].toUpperCase()+word.slice(1) : word;
  });
}

export const sections=['Details','Summary','Skills','Experience','Projects','Education'];
export const contacts=['Full name','City','Email','Phone','Portfolio or profile'];
export const sample={
  'Full name':'Mira Anand', City:'Pune', Email:'mira@example.com', 'Portfolio or profile':'github.com/example',
  Summary:'Computer science student building tools for campus teams. Interested in backend engineering and accessible interfaces.',
  Skills:'TypeScript · React · Node.js · PostgreSQL · Git',
  Experience:'Campus technology club · Student developer\nBuilt an accessible event registration form and reviewed changes with the club team.',
  Projects:'Room Finder · React and PostgreSQL\nDesigned a searchable directory of study rooms with filters for capacity and equipment.',
  Education:'B.Tech in Computer Science · Example Institute\nExpected graduation 2027'
};
export function resumeText(draft) {
  return [draft['Full name'],contacts.slice(1).map(k=>draft[k]).filter(Boolean).join(' | '),
    ...sections.slice(1).filter(k=>draft[k]?.trim()).map(k=>k+'\n'+draft[k])].filter(Boolean).join('\n\n');
}
