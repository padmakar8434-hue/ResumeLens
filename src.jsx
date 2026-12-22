import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Home,Sample,Builder,Rewrite} from './builder.jsx';
import {roles} from './toolkit.js';
import './style.css';
import {downloadReport} from './report-export.js';

const example=['Built a React dashboard for tracking campus placements.\nDesigned PostgreSQL tables and REST APIs with Node.js.\nUsed Git to review and merge changes.','Build REST APIs with Node.js and PostgreSQL. Work with React, Git, Docker and AWS.'];
const blank=()=>({text:'',file:null});
const symbols={resume:'▤',job:'▦',workspace:'⊞',report:'▥'};

function Signal(){
 const ref=useRef(null);
 useEffect(()=>{
  const canvas=ref.current, ctx=canvas.getContext('2d');
  function draw(){
   const {width:w,height:h}=canvas.getBoundingClientRect();
   if(!w||!h)return;
   const scale=Math.min(window.devicePixelRatio||1,2);
   canvas.width=w*scale;canvas.height=h*scale;ctx.scale(scale,scale);
   const gradient=ctx.createLinearGradient(0,h,w,0);
   gradient.addColorStop(0,'#2347aa');gradient.addColorStop(.44,'#7768ff');gradient.addColorStop(.7,'#d5abff');gradient.addColorStop(1,'#7c6aec');
   ctx.strokeStyle=gradient;ctx.lineWidth=.85;
   for(let j=0;j<53;j++){
    ctx.beginPath();
    for(let i=0;i<=150;i++){
     const u=i/150,v=j/52;
     const x=w*(.02+u*.96);
     const envelope=Math.pow(Math.sin(Math.PI*u),.8);
     const y=h*(.53+envelope*(.32*Math.sin(u*8.8+v*3.4)+.14*Math.cos(u*12-v*2.8))+(v-.5)*.14);
     if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.stroke();
   }
  }
  const observer=new ResizeObserver(draw);observer.observe(canvas);draw();
  return ()=>observer.disconnect();
 },[]);
 return <canvas className="signal" ref={ref} aria-hidden="true"/>;
}

function DocumentInput({title,kind,value,onChange,busy}){
 return <section className={'card '+kind}><div className="cardhead"><span className="icon" aria-hidden="true">{symbols[kind]}</span><h2>{title}</h2></div>
 <label className="upload"><span className="up" aria-hidden="true">↑</span><b>{value.file?.name||'Upload a document'}</b><small>PDF, Word or TXT · up to 3 MB</small>
 <input type="file" accept=".pdf,.docx,.txt" aria-label={'Upload '+title} disabled={busy} onChange={e=>{if(e.target.files[0])onChange({...value,file:e.target.files[0]});e.target.value=''}}/></label>
 {value.file?<button type="button" className="quiet" disabled={busy} onClick={()=>onChange({...value,file:null})}>Remove file</button>:
 <label className="paste">Or paste text<textarea aria-label={title+" text"} maxLength={100000} disabled={busy} placeholder={'Paste your '+title.toLowerCase()+' here…'} value={value.text} onChange={e=>onChange({...value,text:e.target.value})}/></label>}{kind==='resume'&&<Rewrite value={value} change={onChange} busy={busy}/>}</section>;
}
function Report({r}){
 const gaps=r.items.filter(x=>!x.evidence);
 return <article className="report"><div className="report-actions"><button className="example" type="button" onClick={()=>downloadReport(r)}>Download report <small>(HTML)</small> ↓</button></div><div className="summary"><div className="gauge" style={{'--coverage':(r.score||0)+'%'}}><strong>{r.score??'—'}{r.score!==null&&<small>%</small>}</strong></div><div><h2>Skill coverage</h2>{r.role&&<small>Role profile · {r.role}</small>}<p>{r.score===null?'No recognized skills found in the job description.':r.matched+' of '+r.items.length+' recognized job skills appear in your résumé.'}</p></div></div>
 <section className="evidence"><h2>Match evidence</h2>{r.items.map(x=><div className="row" key={x.skill}><b>{x.skill}</b><span>{x.evidence||'No mention found in the résumé.'}</span><small className={x.evidence?'hit':'gap'}>{x.evidence?'Matched':'Gap'}</small></div>)}</section>
 {gaps.length>0&&<section className="note"><h3>Suggested improvement</h3><p>Review {gaps.map(x=>x.skill).join(', ')}. If you have used these skills, describe where you applied them and what you delivered.</p></section>}
 {r.feedback&&<section className="note"><h3>Gemini feedback</h3><div className="preserve">{r.feedback.split(/(\*\*[^*]+\*\*)/g).map((s,i)=>s.startsWith('**')?<b key={i}>{s.slice(2,-2)}</b>:s)}</div></section>}
 {r.aiError&&<p role="status">{r.aiError}</p>}{r.id&&<a className="quiet" href={'?report='+r.id}>Saved report link ↗</a>}</article>
}
const views={home:['Home','Résumé studio','Draft, refine and match your résumé to your next role.'],sample:['Sample','Sample résumé','Explore a fictional student résumé before writing your own.'],builder:['Builder','Résumé builder','Edit each section and preview the finished page.'],workspace:['Workspace','Résumé match','Compare your experience with a job or role profile.'],report:['Report','Match report','Explore the skills and evidence behind your score.']};
function App(){
 const [role,setRole]=useState('Software developer');
 const [resume,setResume]=useState(blank),[job,setJob]=useState(blank),[config,setConfig]=useState({}),[ai,setAI]=useState(false),[report,setReport]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[view,setView]=useState('home');
 useEffect(()=>{
  fetch('/api/config').then(r=>r.json()).then(setConfig).catch(()=>setError('Could not connect to the server.'));
  const id=new URLSearchParams(location.search).get('report');
  if(id)fetch('/api/reports/'+encodeURIComponent(id)).then(r=>{if(!r.ok)throw Error();return r.json()}).then(r=>{setReport(r);setView('report')}).catch(()=>setError('This saved report could not be opened.'));
 },[]);
 function showView(next, currentReport=report){
  const url=new URL(location.href);
  if(next==='report' && currentReport?.id) url.searchParams.set('report',currentReport.id);
  else url.searchParams.delete('report');
  window.history.replaceState(null,'',url);
  setView(next);
 }
 async function submit(e){
  e.preventDefault();setError('');setBusy(true);
  try{
   const form=new FormData();for(const [name,v] of Object.entries({resume,job})){if(v.file)form.append(name+'File',v.file);else form.append(name,v.text)}
   form.append('role',role);form.append('ai',String(ai));const res=await fetch('/api/analyze',{method:'POST',body:form});const r=await res.json();if(!res.ok)throw Error(r.error);
   setReport(r);showView('report', r);window.scrollTo(0,0);
  }catch(err){setError(err.message||'Analysis failed. Try again.')}finally{setBusy(false)}
 }
 return <><header><div className="bar"><div className="brand"><i aria-hidden="true"><em/><em/><em/></i>ResumeLens</div><nav aria-label="Analysis views">{Object.keys(views).map(v=><button key={v} className={view===v?'selected':''} aria-current={view===v?'page':undefined} disabled={busy||(v==='report'&&!report)} onClick={()=>showView(v)}><span aria-hidden="true">{symbols[v]}</span>{views[v][0]}</button>)}</nav></div></header><main>
 <div className="hero"><div><h1>{views[view][1]}<span>.</span></h1><p>{views[view][2]}</p></div><Signal/></div>
 {error&&<p role="alert">{error}</p>}
 {view==='home'?<Home go={showView}/>:view==='sample'?<Sample go={showView}/>:view==='builder'?<Builder onCheck={text=>{setResume({text,file:null});showView('workspace')}}/>:view==='report'&&report?<Report r={report}/>:<form onSubmit={submit}><div className="sectionhead"><h2>Analysis workspace</h2><button className="example" type="button" disabled={busy} onClick={()=>{setResume({text:example[0],file:null});setJob({text:example[1],file:null});setError('')}}>Load example <span>↗</span></button></div>
 <div className="grid"><DocumentInput title="Résumé" kind="resume" value={resume} onChange={setResume} busy={busy}/><DocumentInput title="Job description" kind="job" value={job} onChange={setJob} busy={busy}/></div>
 <div className="role"><label>Role profile <select value={role} disabled={busy} onChange={e=>setRole(e.target.value)}>{Object.keys(roles).map(k=><option key={k}>{k}</option>)}</select></label><small>{job.file||job.text.trim()?'Your job description takes priority.':'Used when the job description is empty.'}</small></div><div className="controls">{config.ai&&<label className="consent"><input type="checkbox" disabled={busy} checked={ai} onChange={e=>setAI(e.target.checked)}/><span className="switch" aria-hidden="true"/><span><b>Gemini feedback</b><small>Share skill names and match status for suggestions.</small></span></label>}
 <button className="primary" disabled={busy||!(resume.file||resume.text.trim())}>{busy?'Analyzing…':'Analyze match'} <span>→</span></button></div>
 {config.storage&&<small className="storage">Reports are saved. Anyone with a report link can view it.</small>}</form>}</main></>
}
createRoot(document.getElementById('root')).render(<App/>);
