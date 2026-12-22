import express from 'express';
import mammoth from 'mammoth';
import {roles} from './toolkit.js';
import multer from 'multer';
import { PDFParse } from 'pdf-parse';
import { openDatabase } from './database.js';
import { randomUUID } from 'node:crypto';
import { analyze } from './match.js';

import { getFeedback } from './gemini.js';

const app=express();
app.disable('x-powered-by');
app.use('/api', (req,res,next)=>{
  res.set('Cache-Control','no-store');
  const origin=req.get('origin');
  const allowedOrigin=process.env.RENDER_EXTERNAL_URL || req.protocol+'://'+req.get('host');
  if(req.method==='POST' && origin && origin!==allowedOrigin){
    return res.status(403).json({error:'Open the workspace to submit documents.'});
  }
  next();
});
const pool=await openDatabase();
await pool.query('CREATE TABLE IF NOT EXISTS reports (id uuid PRIMARY KEY, created_at timestamptz DEFAULT now(), report jsonb NOT NULL)');
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:3*1024*1024,files:2,fields:4,fieldSize:400000}});
function bad(message){return Object.assign(new Error(message),{status:400});}
async function extract(file, text){
  let result=typeof text==='string'?text:'';
  if(file){
    if(/\.txt$/i.test(file.originalname)) result=file.buffer.toString('utf8');
    else if(/\.docx$/i.test(file.originalname)){
      try{result=(await mammoth.extractRawText({buffer:file.buffer})).value}catch{throw bad('Could not read the Word document. Paste its text or upload a DOCX file.')}
    }else if(/\.pdf$/i.test(file.originalname)){
      const parser=new PDFParse({data:file.buffer,isEvalSupported:false});
      try{
        const info=await parser.getInfo();
        if(info.total>80) throw bad('PDFs can have up to 80 pages. Upload a shorter document.');
        const parsed=await parser.getText();
        result=parsed.pages.map(page=>page.text).join('\n');
      }catch(error){
        if(error.status===400) throw error;
        throw bad('Could not read this PDF. Try pasting the text.');
      }finally{await parser.destroy();}
    }else throw bad('Choose a PDF, DOCX or TXT file.');
  }
  if(!result.trim()) throw bad('Add readable text for both documents. For scanned PDFs, paste the text.');
  if(result.length>100000) throw bad('Each document must be under 100,000 characters.');
  return result.trim();
}
app.get('/api/config',(_req,res)=>res.json({ai:Boolean(process.env.GEMINI_API_KEY),storage:Boolean(pool)}));
app.post('/api/extract',upload.single('resumeFile'),async(req,res)=>res.json({text:await extract(req.file,'')}));
app.post('/api/analyze',upload.fields([{name:'resumeFile',maxCount:1},{name:'jobFile',maxCount:1}]),async(req,res)=>{
  if(!req.is('multipart/form-data')) throw bad('Submit the documents using the upload form.');
  const resume=await extract(req.files?.resumeFile?.[0],req.body.resume);
  const role = req.body.role;
  const usePreset = !req.files?.jobFile && !req.body.job?.trim() && Object.hasOwn(roles, role);
  const job=usePreset ? roles[role] : await extract(req.files?.jobFile?.[0],req.body.job);
  const report=analyze(resume,job);
  report.feedback=null;
  if(usePreset)report.role=role;
  if(req.body.ai==='true' && report.items.length){
    if(!process.env.GEMINI_API_KEY) throw bad('Configure GEMINI_API_KEY to enable AI feedback.');
    try{
      report.feedback=await getFeedback(report.items,process.env.GEMINI_API_KEY);
    }catch{report.aiError='AI feedback is unavailable. Your keyword report is ready.';}
  }
  const id=randomUUID();
  await pool.query('INSERT INTO reports(id,report) VALUES ($1,$2)',[id,report]);
  res.json({...report,id});
});
app.get('/api/reports/:id',async(req,res)=>{
  if(!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(req.params.id)) return res.sendStatus(404);
  const {rows}=await pool.query('SELECT report FROM reports WHERE id=$1',[req.params.id]);
  if(!rows.length)return res.sendStatus(404);
  res.json({...rows[0].report,id:req.params.id});
});
app.use(express.static('dist'));
app.use((err,req,res,next)=>{
  const known=err instanceof multer.MulterError||err.status===400;
  const message=err.code==='LIMIT_FILE_SIZE'?'Each file must be 3 MB or smaller.':err.message;
  res.status(known?400:500).json({error:known?message:'Report processing failed. Please try again.'});
});
const host=process.env.RENDER ? '0.0.0.0' : '127.0.0.1';
app.listen(process.env.PORT||3000,host,()=>console.log('ResumeLens is listening on port '+(process.env.PORT||3000)));
