'use client';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,Check,Eye,EyeOff,Mic,Pause,Play,RotateCcw,Square,Trophy} from 'lucide-react';
import {service} from '@/lib/service';
import type {Database} from '@/lib/types';

type Ref={book:string;chapter:number;verse:number};
const norm=(s:string)=>s.toLowerCase().replace(/[^a-z0-9\s']/g,' ').replace(/\s+/g,' ').trim();
const words=(s:string)=>s.replace(/\s+/g,' ').trim().split(' ');
type SR={start:()=>void;stop:()=>void;onresult:(e:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void;onend:()=>void;onerror:(e?:unknown)=>void;continuous:boolean;interimResults:boolean;lang:string};
const getSR=():(new()=>SR)|null=>{const w=window as unknown as {SpeechRecognition?:new()=>SR;webkitSpeechRecognition?:new()=>SR};return w.SpeechRecognition||w.webkitSpeechRecognition||null};

export function MemoryV2({db,refs}:{db:Database;refs:Ref[]}){
 const dayIdx=Math.floor((Date.now()-new Date(new Date().getFullYear(),0,0).getTime())/864e5)%refs.length;const [idx]=useState(dayIdx),[verse,setVerse]=useState(''),[error,setError]=useState(false),[stage,setStage]=useState<'read'|'blanks'|'recite'>('read');
 const ref=refs[idx],key=ref.book+' '+ref.chapter+':'+ref.verse,learned=db.user.journey.memory.includes(key);
 useEffect(()=>{let on=true;setVerse('');setStage('read');service.bible('WEB').then(b=>{if(on){setVerse((b.books.find(x=>x.name===ref.book)?.chapters.find(x=>x.chapter===ref.chapter)?.verses.find(x=>x.verse===ref.verse)?.text||'').replace(/\s+/g,' ').trim());setError(false)}}).catch(()=>{if(on)setError(true)});return()=>{on=false}},[ref]);
 const total=db.user.journey.memory.length;
 return <div className="mm-page">
  <div className="mm-head"><div><h1>Scripture memory</h1><p>Read it, fill the gaps, then hide it and recite out loud.</p></div><span className="mm-badge"><Trophy size={14}/> {total}</span></div>
  <div className="mm-today"><small>Today&apos;s verse</small><strong>{key}</strong>{learned&&<span><Check size={13}/> Learned</span>}</div>
  <div className="mm-steps">{(['read','blanks','recite'] as const).map((s,i)=><button key={s} className={stage===s?'on':''} onClick={()=>verse&&setStage(s)}><b>{i+1}</b>{s==='read'?'Read':s==='blanks'?'Fill gaps':'Recite'}</button>)}</div>
  {error?<p className="mm-card">Scripture unavailable offline until opened online.</p>:!verse?<p className="mm-card">Loading scripture…</p>:
   stage==='read'?<ReadStage verse={verse} keyRef={key} next={()=>setStage('blanks')}/>:
   stage==='blanks'?<BlankStage verse={verse} keyRef={key} next={()=>setStage('recite')}/>:
   <ReciteStage verse={verse} keyRef={key} learned={learned} onLearned={()=>service.profile(u=>{if(!u.journey.memory.includes(key))u.journey.memory.push(key)})} nextVerse={()=>{}}/>}
 </div>
}

function ReadStage({verse,keyRef,next}:{verse:string;keyRef:string;next:()=>void}){
 const [reads,setReads]=useState(0);
 return <section className="mm-card"><small className="mm-ref">{keyRef} · WEB</small><p className="mm-verse">{verse}</p><p className="mm-tip">Read it slowly out loud three times.</p>
  <div className="mm-dots">{[0,1,2].map(i=><i key={i} className={i<reads?'on':''}/>)}</div>
  {reads<3?<button className="mm-primary" onClick={()=>setReads(r=>r+1)}>I read it ({reads+1}/3)</button>:<button className="mm-primary" onClick={next}>Next: fill the gaps <ArrowRight size={16}/></button>}</section>
}

function BlankStage({verse,keyRef,next}:{verse:string;keyRef:string;next:()=>void}){
 const w=useMemo(()=>words(verse),[verse]);
 const blanks=useMemo(()=>{const cand=w.map((x,i)=>({i,len:norm(x).length})).filter(x=>x.len>3);const pick=[...cand].sort(()=>Math.random()-.5).slice(0,Math.min(5,Math.max(2,Math.floor(cand.length/3)))).map(x=>x.i).sort((a,b)=>a-b);return pick},[w]);
 const bank=useMemo(()=>[...blanks].sort(()=>Math.random()-.5),[blanks]);
 const [filled,setFilled]=useState<Record<number,number>>({}),[wrong,setWrong]=useState<number|null>(null);
 const nextBlank=blanks.find(b=>filled[b]===undefined);
 const tap=(wi:number)=>{if(nextBlank===undefined)return;if(norm(w[wi])===norm(w[nextBlank])){setFilled(f=>({...f,[nextBlank]:wi}))}else{setWrong(wi);setTimeout(()=>setWrong(null),500)}};
 const done=nextBlank===undefined;
 return <section className="mm-card"><small className="mm-ref">{keyRef}</small>
  <p className="mm-verse blanks">{w.map((x,i)=>blanks.includes(i)?<span key={i} className={'mm-blank'+(filled[i]!==undefined?' ok':'')+(i===nextBlank?' cur':'')}>{filled[i]!==undefined?x:'\u00a0'.repeat(Math.max(4,x.length))}</span>:<span key={i}>{x} </span>)}</p>
  <div className="mm-bank">{bank.map(bi=><button key={bi} disabled={Object.values(filled).includes(bi)} className={wrong===bi?'bad':''} onClick={()=>tap(bi)}>{w[bi].replace(/[.,;:!?”“"]/g,'')}</button>)}</div>
  {done?<button className="mm-primary" onClick={next}>Next: hide it and recite <ArrowRight size={16}/></button>:<p className="mm-tip">Tap the missing words in order.</p>}</section>
}

function ReciteStage({verse,keyRef,learned,onLearned,nextVerse}:{verse:string;keyRef:string;learned:boolean;onLearned:()=>void;nextVerse:()=>void}){
 const [typed,setTyped]=useState('');const srOK=typeof window!=='undefined'&&!!getSR();const [hidden,setHidden]=useState(true),[rec,setRec]=useState(false),[url,setUrl]=useState(''),[said,setSaid]=useState(''),[score,setScore]=useState<number|null>(null),[msg,setMsg]=useState(''),[playing,setPlaying]=useState(false);
 const mr=useRef<MediaRecorder|null>(null),sr=useRef<SR|null>(null),chunks=useRef<Blob[]>([]),audio=useRef<HTMLAudioElement|null>(null),heard=useRef('');
 useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url]);
 const missedOf=(text:string)=>{const got=new Set(norm(text).split(' '));return Array.from(new Set(norm(verse).split(' ').filter(t=>!got.has(t))))};
 const grade=(text:string)=>{const target=norm(verse).split(' ');const got=new Set(norm(text).split(' '));const hit=target.filter(t=>got.has(t)).length;return Math.round(hit/target.length*100)};
 const live=useRef(false),finals=useRef(''),interim=useRef('');
 const startSR=(S:new()=>SR)=>{const r=new S();r.lang='en-GB';r.continuous=true;r.interimResults=true;
  r.onresult=e=>{let f='',it='';const res=e.results as unknown as ArrayLike<ArrayLike<{transcript:string}>&{isFinal?:boolean}>;for(let k=0;k<res.length;k++){const x=res[k];if(x.isFinal)f+=x[0].transcript+' ';else it+=x[0].transcript+' '}interim.current=it;heard.current=(finals.current+f+it).trim();setSaid(heard.current);(r as unknown as {_f:string})._f=f};
  r.onend=()=>{const f=(r as unknown as {_f?:string})._f||'';finals.current+=f;interim.current='';if(live.current){try{startSR(S)}catch{}}};
  r.onerror=(ev:unknown)=>{const err=(ev as {error?:string})?.error;if(err==='not-allowed'||err==='service-not-allowed'){live.current=false;setRec(false);setMsg('Microphone permission was blocked. Allow the microphone for this site, or type the verse below.')}};
  r.start();sr.current=r};
 const start=async()=>{setMsg('');setSaid('');setScore(null);heard.current='';finals.current='';interim.current='';if(url){URL.revokeObjectURL(url);setUrl('')}
  const S=getSR();
  if(S){try{live.current=true;startSR(S);setRec(true)}catch{live.current=false;setMsg('Could not start listening. Try again.')}return}
  try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});const m=new MediaRecorder(stream);chunks.current=[];m.ondataavailable=e=>{if(e.data.size)chunks.current.push(e.data)};m.onstop=()=>{stream.getTracks().forEach(t=>t.stop());const b=new Blob(chunks.current,{type:m.mimeType||'audio/webm'});setUrl(URL.createObjectURL(b))};m.start();mr.current=m;setRec(true)}catch{setMsg('Microphone permission is needed to record. You can also type the verse below.')}};
 const stop=()=>{live.current=false;mr.current?.state==='recording'&&mr.current.stop();try{sr.current?.stop()}catch{}setRec(false);
  setTimeout(()=>{const text=(heard.current||finals.current).trim();if(text){setSaid(text);const s=grade(text);setScore(s);if(s>=80)onLearned();else setHidden(true)}else if(!getSR())setMsg('Speech checking is not supported on this browser. Type the verse below to be scored.');else setMsg('We did not catch any words. Tap the mic and speak clearly, then tap stop when you finish.')},900)};
 const play=()=>{if(!url)return;if(playing){audio.current?.pause();return}const a=new Audio(url);audio.current=a;a.onended=()=>setPlaying(false);a.onpause=()=>setPlaying(false);setPlaying(true);void a.play()};
 const missed=score!==null&&score<80?missedOf(said):[];
 return <section className="mm-card"><div className="mm-recite-top"><small className="mm-ref">{keyRef}</small><button className="mm-eye" onClick={()=>setHidden(h=>!h)}>{hidden?<><Eye size={15}/> Peek</>:<><EyeOff size={15}/> Hide</>}</button></div>
  <p className={'mm-verse'+(hidden?' veiled':'')}>{hidden?words(verse).map((x,i)=><span key={i}>{x[0]}{'_'.repeat(Math.max(0,x.replace(/[^\w]/g,'').length-1))} </span>):verse}</p>
  <div className="mm-rec">
   <button className={'mm-mic'+(rec?' on':'')} onClick={()=>rec?stop():void start()} aria-label={rec?'Stop recording':'Start recording'}>{rec?<Square size={26} fill="currentColor"/>:<Mic size={30}/>}</button>
   <small>{rec?'Recording… recite the verse, then tap stop':'Tap the mic and recite from memory'}</small>
  </div>
  {(()=>null)()}{rec&&said&&<p className="mm-live">“{said.trim()}”</p>}
  {url&&<div className="mm-playback"><button onClick={play}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pause':'Listen back'}</button><button onClick={()=>void start()}><RotateCcw size={15}/> Try again</button></div>}
  {score!==null&&said&&<p className="mm-heard"><small>We heard</small>“{said}”</p>}
  {score!==null&&<div className={'mm-score '+(score>=80?'good':score>=50?'mid':'low')}><b>{score}%</b><span>{score>=80?'Excellent! Verse learned':score>=50?'Nearly there. Peek, then try again.':'Keep practising. Read it again and retry.'}</span></div>}
  {msg&&<p className="mm-tip">{msg}</p>}
  {score!==null&&score<80&&<div className="mm-missed"><small>Words you missed</small><p>{missed.slice(0,12).join(' · ')}</p><button className="mm-primary" onClick={()=>void start()}><RotateCcw size={16}/> Try again</button></div>}
  {!srOK&&!rec&&<div className="mm-type"><small>Speech checking is not available on this browser. Type the verse from memory instead:</small><textarea value={typed} onChange={e=>setTyped(e.target.value)} placeholder="Type the verse…"/><button className="mm-primary" disabled={!typed.trim()} onClick={()=>{const sc=grade(typed);setScore(sc);setSaid(typed);if(sc>=80)onLearned()}}>Check my answer</button></div>}
  {score!==null&&score>=80&&<div className="mm-donecard"><Trophy size={22}/><strong>Verse learned!</strong><small>Come back tomorrow for a new verse.</small></div>}
 </section>
}
