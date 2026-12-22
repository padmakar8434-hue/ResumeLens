import React,{useEffect,useState} from 'react';
import {contacts,sections,sample,resumeText,simplify} from './toolkit.js';
const storageKey='folio.resume.draft.v1';
export function Home({go}){
 const [after,setAfter]=useState(false);
 return <div className="tool-grid"><section className="card"><h2>Start with your experience</h2><p>Build a résumé section by section, or bring an existing file to compare with a role.</p><div className="tools"><button className="primary" onClick={()=>go('builder')}>Build a résumé</button><button className="example" onClick={()=>go('workspace')}>Check a résumé</button><button className="quiet" onClick={()=>go('sample')}>Explore the sample</button></div></section>
 <section className="card"><h2>Bullet workshop</h2><blockquote>{after?'Built a Python script to flag duplicate rows in weekly CSV exports.':'Worked on a script for checking files.'}</blockquote><button className="example" onClick={()=>setAfter(!after)}>{after?'Show original example':'Show stronger example'}</button></section></div>
}
function Paper({draft}){
 return <article className="paper"><h2>{draft['Full name']||'Your name'}</h2><p>{contacts.slice(1).map(k=>draft[k]).filter(Boolean).join(' · ')}</p>
 {sections.slice(1).filter(k=>draft[k]?.trim()).map(k=><section key={k}><h3>{k}</h3><p>{draft[k]}</p></section>)}</article>
}
export function Sample({go}){return <div className="sample"><Paper draft={sample}/><button className="primary" onClick={()=>go('builder')}>Build my résumé →</button></div>}
export function Builder({onCheck}){
 const [draft,setDraft]=useState(()=>{try{const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');return Object.fromEntries([...contacts,...sections.slice(1)].filter(k=>typeof saved?.[k]==='string').map(k=>[k,saved[k]]))}catch{return {}}});
 const [step,setStep]=useState(0),[saved,setSaved]=useState(true);
 useEffect(()=>{try{if(Object.values(draft).some(Boolean))localStorage.setItem(storageKey,JSON.stringify(draft));else localStorage.removeItem(storageKey);setSaved(true)}catch{setSaved(false)}},[draft]);
 const text=resumeText(draft),done=sections.filter(k=>draft[k==='Details'?'Full name':k]?.trim()).length;
 return <div className="tool-grid"><section className="card editor"><div className="steps">{sections.map((k,i)=><button key={k} className={i===step?'active':''} onClick={()=>setStep(i)}>{k}</button>)}</div>
 {(step?[sections[step]]:contacts).map(k=><label className="paste" key={k}>{k}{step?<textarea rows="7" maxLength={12000} value={draft[k]||''} onChange={e=>setDraft({...draft,[k]:e.target.value})}/>:<input maxLength={200} value={draft[k]||''} onChange={e=>setDraft({...draft,[k]:e.target.value})}/>}</label>)}
 <div className="tools"><button className="example" disabled={!step} onClick={()=>setStep(step-1)}>Back</button><button className="example" disabled={step===5} onClick={()=>setStep(step+1)}>Next</button><button className="quiet" onClick={()=>{if(window.confirm('Clear the résumé draft saved on this device?')){setDraft({});setStep(0)}}}>Clear draft</button></div>
 <p role="status">{done} of 6 sections filled · {saved?'Draft saved on this device':'Browser storage unavailable'}</p></section>
 <div><Paper draft={draft}/><div className="tools"><button disabled={!text.trim()} className="example" onClick={()=>window.print()}>Print / Save PDF</button><button disabled={!text.trim()} className="primary" onClick={()=>onCheck(text)}>Check this résumé →</button></div></div></div>
}
export function Rewrite({value,change,busy}){
 const [backup,setBackup]=useState(null),[note,setNote]=useState('');
 async function rewrite(){
  try{let text=value.text;if(value.file){const form=new FormData();form.set('resumeFile',value.file);const r=await fetch('/api/extract',{method:'POST',body:form});const result=await r.json();if(!r.ok)throw Error(result.error);text=result.text}
   const next=simplify(text);if(next===text){setNote('No supported phrases needed simplifying.');return}
   setBackup({old:value,next});change({text:next,file:null});setNote('Review the edited wording before scoring.');
  }catch(e){setNote(e.message)}
 }
 return <div className="tools"><button type="button" className="example" disabled={busy||(!value.file&&!value.text.trim())} onClick={rewrite}>Simplify wording</button><button type="button" className="quiet" disabled={busy||!backup||value.file||value.text!==backup.next} onClick={()=>{change(backup.old);setBackup(null);setNote('Original restored.')}}>Undo</button><small role="status">{note}</small></div>
}
