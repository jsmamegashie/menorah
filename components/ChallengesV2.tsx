'use client';
import React,{useState} from 'react';
import {ArrowLeft,BookOpen,Camera,Check,ChevronRight,Flame,HandHeart,HeartHandshake,ImagePlus,ShieldCheck,Trophy,X} from 'lucide-react';
import {service} from '@/lib/service';
import type {Database,CustomChallenge} from '@/lib/types';
import {Plus,Sparkles,Trash2} from 'lucide-react';
import {uid} from '@/lib/service';
import {compressImage} from './Church3';

type Go=(name:string,id?:string)=>void;
const todayKey=()=>new Date().toISOString().slice(0,10);
type Verify='photo'|'in-app'|'none';
type Ch={id:string;title:string;tagline:string;days:number;icon:typeof Flame;tone:string;about:string;steps:string[];daily:(d:number)=>string;proof:string;verse:string;verify:Verify;reading?:(d:number)=>{book:string;chapter:number}};
export const CHALLENGES:Ch[]=[
 {id:'prayer7',title:'Seven days of prayer',tagline:'Build a daily habit of prayer',days:7,icon:HandHeart,tone:'lime',about:'For one week, set aside at least 15 minutes each day to pray with intention. Each day has a focus so you pray beyond your own needs.',steps:['Pick a quiet time and place each day.','Pray for the focus of the day for at least 15 minutes.','Write one line of what God laid on your heart.','Take a photo as proof: your prayer journal, prayer corner or written note.'],daily:d=>['Thanksgiving: list 5 things you are grateful for','Your family and household','Your church and its leaders','Your nation and community','Someone who is sick or struggling','Your work, studies and purpose','Surrender: pray Psalm 23 over your life'][d%7],proof:'A photo of your prayer journal, written prayer or prayer corner.',verse:'“Pray without ceasing.” 1 Thessalonians 5:17',verify:'photo'},
 {id:'reading30',title:'30 days in Scripture',tagline:'One chapter of John and Romans each day',days:30,icon:BookOpen,tone:'gold',about:'Read the Gospel of John (21 chapters) and the first 9 chapters of Romans, one chapter per day. Write down one verse that speaks to you.',steps:['Open today’s chapter right here in the challenge.','Read it to the end. The app checks you reached the last verse.','Note one verse that stood out to you.','Tap complete to record the day.'],daily:d=>d<21?'Read John '+(d+1):'Read Romans '+(d-20),proof:'Read the chapter in the app to the last verse.',verse:'“Your word is a lamp to my feet.” Psalm 119:105',verify:'in-app',reading:d=>d<21?{book:'John',chapter:d+1}:{book:'Romans',chapter:d-20}},
 {id:'fasting3',title:'Three days of spiritual focus',tagline:'A safe fast from distractions',days:3,icon:Flame,tone:'rose',about:'Choose something to set aside for three days (social media, TV, a meal you can safely skip) and use that time for prayer and the Word. Speak to a doctor before any food fast if you have a health condition.',steps:['Decide what you will set aside and tell a friend.','Use that time for prayer and reading.','Write what you sensed from God each day.','Take a photo of your journal or your prayer time as proof.'],daily:d=>['Set it aside and read Isaiah 58','Pray Matthew 6:16–18 and listen','Thank God and write your testimony'][d%3],proof:'A photo of your journal or quiet-time setup.',verse:'“Draw near to God, and he will draw near to you.” James 4:8',verify:'photo'},
 {id:'kindness5',title:'Five acts of kindness',tagline:'Show God’s love in practical ways',days:5,icon:HeartHandshake,tone:'blue',about:'For five days, do one deliberate act of kindness for someone outside your household. Keep it simple and genuine.',steps:['Pray for an opportunity each morning.','Do one act of kindness (help, gift, visit, encouragement).','Do not post people’s faces without permission.','Take a photo of the act (a note, a gift, the place) as proof.'],daily:d=>['Encourage someone with a message','Help a neighbour with a task','Buy or share food with someone','Visit or call someone who is lonely','Bless a stranger anonymously'][d%5],proof:'A photo of the gift, note or place. Avoid faces unless they agree.',verse:'“Let us not love in word only, but in deed and truth.” 1 John 3:18',verify:'photo'},
];
const fromCustom=(x:CustomChallenge):Ch=>({id:x.id,title:x.title,tagline:x.tagline,days:x.days,icon:Sparkles,tone:x.tone,about:x.about,steps:x.steps,daily:()=>x.task,proof:x.proof,verse:x.verse,verify:x.verify});
const allChallenges=(db:Database)=>[...(db.customChallenges||[]).map(fromCustom),...CHALLENGES];
const pretty=(k:string)=>new Date(k+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'});

export function ChallengesV2({db,go}:{db:Database;go:Go}){
 const [open,setOpen]=useState<string|null>(null),[creating,setCreating]=useState(false);
 const j=db.user.journey,admin=service.role()==='Admin',list=allChallenges(db);
 if(creating)return <CreateChallenge back={()=>setCreating(false)} done={id=>{setCreating(false);setOpen(id)}}/>;
 if(open){const c=list.find(x=>x.id===open);if(c)return <ChallengeDetail c={c} db={db} go={go} back={()=>setOpen(null)}/>}
 return <div className="cg-page">
  <div className="cg-head"><h1>Spiritual challenges</h1><p>Join a challenge, follow the daily task and check in with a photo.</p>{admin&&<button className="cg-create" onClick={()=>setCreating(true)}><Plus size={18}/> Create a challenge</button>}</div>
  <div className="cg-list">{list.map(c=>{const days=j.challenges[c.id];const n=days?.length||0;const doneToday=days?.includes(todayKey());return <button key={c.id} className={'cg-card t-'+c.tone} onClick={()=>setOpen(c.id)}>
   <span className="cg-icon"><c.icon size={22}/></span>
   <span className="grow"><strong>{c.title}</strong><small>{c.tagline}</small>
    <span className="cg-meta">{days?<><span className="cg-bar"><i style={{width:Math.min(100,n/c.days*100)+'%'}}/></span><em>{n}/{c.days} days{doneToday?' · today ✓':''}</em></>:<em>{c.days} days · Not joined</em>}</span></span>
   <ChevronRight size={18}/></button>})}</div>
 </div>
}

function ChallengeDetail({c,db,go,back}:{c:Ch;db:Database;go:Go;back:()=>void}){
 const j=db.user.journey,days=j.challenges[c.id],joined=!!days,n=days?.length||0,complete=n>=c.days,t=todayKey(),doneToday=!!days?.includes(t);
 const proofs=j.challengeProofs?.[c.id]||{};
 const [photo,setPhoto]=useState(''),[note,setNote]=useState(''),[busy,setBusy]=useState(false),[err,setErr]=useState(''),[view,setView]=useState('');
 const join=()=>service.profile(u=>{u.journey.challenges[c.id]=[]});
 const leave=()=>{if(!confirm('Leave this challenge? Your check-ins will be removed.'))return;service.profile(u=>{delete u.journey.challenges[c.id];if(u.journey.challengeProofs)delete u.journey.challengeProofs[c.id]})};
 const pick=async(f?:File)=>{if(!f)return;setErr('');if(!f.type.startsWith('image/')){setErr('Please choose a photo.');return}setBusy(true);try{setPhoto(await compressImage(f,720,.7))}catch{setErr('Could not open that photo. Try another.')}finally{setBusy(false)}};
 const checkIn=()=>{if(!photo){setErr('Add a photo to verify today’s task.');return}try{service.recordActivity('Challenge',c.id);service.profile(u=>{const list=u.journey.challenges[c.id]||[];if(!list.includes(t))list.push(t);u.journey.challenges[c.id]=list;u.journey.challengeProofs={...(u.journey.challengeProofs||{})};u.journey.challengeProofs[c.id]={...(u.journey.challengeProofs[c.id]||{}),[t]:{photo,note:note.trim()||undefined,at:new Date().toISOString()}}});setPhoto('');setNote('')}catch{setErr('Storage is full on this device. Remove old photos and try again.')}};
 const undo=()=>service.profile(u=>{u.journey.challenges[c.id]=(u.journey.challenges[c.id]||[]).filter(x=>x!==t);if(u.journey.challengeProofs?.[c.id])delete u.journey.challengeProofs[c.id][t]});
 const dayIndex=Math.min(n,c.days-1);const mode:Verify=db.challengeVerify?.[c.id]||c.verify;const admin=service.role()==='Admin';
 const done=(method:string)=>{service.recordActivity('Challenge',c.id);service.profile(u=>{const list=u.journey.challenges[c.id]||[];if(!list.includes(t))list.push(t);u.journey.challenges[c.id]=list;u.journey.challengeProofs={...(u.journey.challengeProofs||{})};u.journey.challengeProofs[c.id]={...(u.journey.challengeProofs[c.id]||{}),[t]:{note:note.trim()||undefined,at:new Date().toISOString(),method}}});setNote('')};
 return <div className="cg-page">
  <div className="cg-top"><button className="wg-icon" aria-label="Back to challenges" onClick={back}><ArrowLeft size={18}/></button><small>Challenge</small></div>
  <section className={'cg-hero t-'+c.tone}><span className="cg-icon lg"><c.icon size={28}/></span><h1>{c.title}</h1><p>{c.tagline}</p>
   <div className="cg-hero-stats"><span><b>{c.days}</b>days</span><span><b>{n}</b>done</span><span><b>{Math.max(0,c.days-n)}</b>to go</span></div>
   {joined&&<div className="cg-bar lg"><i style={{width:Math.min(100,n/c.days*100)+'%'}}/></div>}</section>
  {admin&&<section className="cg-admin"><small>Admin · verification</small><div className="ac-seg three">{([['photo','Photo proof'],['in-app','In-app reading'],['none','No proof']] as [Verify,string][]).filter(([v])=>v!=='in-app'||!!c.reading).map(([v,l])=><button key={v} className={mode===v?'on':''} onClick={()=>service.mutate(d=>{d.challengeVerify={...(d.challengeVerify||{}),[c.id]:v}})}>{l}</button>)}</div></section>}{admin&&c.id.startsWith('cc-')&&<DeleteChallenge id={c.id} back={back}/>}
  {!joined&&<button className="cg-primary" onClick={join}>Join this challenge</button>}
  {joined&&!complete&&<section className="cg-today"><div className="cg-today-head"><small>Day {doneToday?n:n+1} task</small><strong>{c.daily(doneToday?Math.max(0,n-1):dayIndex)}</strong></div>
   {doneToday?<div className="cg-done-today">{proofs[t]?.photo?<img src={proofs[t]?.photo} alt="Your proof for today"/>:<span className="cg-icon"><Check size={22}/></span>}<div className="grow"><strong><ShieldCheck size={16}/> {proofs[t]?.photo?'Verified with photo':proofs[t]?.method==='read-in-app'?'Read in the app':'Checked in'}</strong><small>Checked in today. Come back tomorrow for the next task.</small><button className="cg-link" onClick={undo}>Undo today’s check-in</button></div></div>:<>
    {mode==='in-app'&&c.reading?<InAppReading key={t} where={c.reading(dayIndex)} onDone={()=>done('read-in-app')}/>:mode==='photo'?<><p className="cg-proof-hint"><Camera size={15}/> Proof needed: {c.proof}</p>
    {photo?<div className="cg-preview"><img src={photo} alt="Proof preview"/><button aria-label="Remove photo" onClick={()=>setPhoto('')}><X size={16}/></button></div>:
    <label className="cg-upload"><ImagePlus size={26}/><strong>{busy?'Preparing photo…':'Add photo proof'}</strong><small>Take a picture or choose from your gallery</small><input type="file" accept="image/*" capture="environment" onChange={e=>{void pick(e.target.files?.[0]);e.target.value=''}}/></label>}
    <textarea value={note} onChange={e=>setNote(e.target.value)} maxLength={280} placeholder="Optional: what did God show you today?" aria-label="Reflection note"/>
    {err&&<p className="st-err">{err}</p>}
    <button className="cg-primary" disabled={!photo||busy} onClick={checkIn}><Check size={18}/> Complete day {n+1}</button></>:<><textarea value={note} onChange={e=>setNote(e.target.value)} maxLength={280} placeholder="Optional: what did God show you today?" aria-label="Reflection note"/><button className="cg-primary" onClick={()=>done('self')}><Check size={18}/> Mark day {n+1} complete</button></>}</>}
  </section>}
  {complete&&<section className="cg-complete"><Trophy size={30}/><strong>Challenge complete!</strong><p>Well done. You finished all {c.days} days.</p></section>}
  <section className="cg-card-plain"><h3>About this challenge</h3><p>{c.about}</p><blockquote>{c.verse}</blockquote></section>
  <section className="cg-card-plain"><h3>What to do</h3><ol className="cg-steps">{c.steps.map((s,i)=><li key={i}><b>{i+1}</b><span>{s}</span></li>)}</ol></section>
  {joined&&<section className="cg-card-plain"><h3>Your progress</h3><div className="cg-days">{Array.from({length:c.days},(_,i)=>{const k=[...(days||[])].sort()[i];const pr=k?proofs[k]:undefined;return <button key={i} className={k?'done':i===n?'next':''} disabled={!pr} onClick={()=>pr&&setView(k)}>{pr?<img src={pr.photo} alt={'Day '+(i+1)+' proof'}/>:k?<Check size={14}/>:<span>{i+1}</span>}</button>})}</div><small className="cg-days-hint">Tap a completed day to see its photo.</small></section>}
  {c.id==='reading30'&&<button className="m3-row m3-row-btn" onClick={()=>go('bible')}><span className="m3-avatar"><BookOpen size={16}/></span><span className="grow"><strong>Open the Bible</strong><small>Read today’s chapter</small></span><ChevronRight size={16}/></button>}
  {joined&&<button className="cg-leave" onClick={leave}>Leave challenge</button>}
  {view&&proofs[view]&&<div className="wa-sheet-wrap" onClick={()=>setView('')}><div className="cg-viewer" onClick={e=>e.stopPropagation()}><img src={proofs[view].photo} alt="Proof"/><strong>{pretty(view)}</strong>{proofs[view].note&&<p>{proofs[view].note}</p>}<button className="cg-primary" onClick={()=>setView('')}>Close</button></div></div>}
 </div>
}

function InAppReading({where,onDone}:{where:{book:string;chapter:number};onDone:()=>void}){
 const [verses,setVerses]=useState<{verse:number;text:string}[]|null>(null),[err,setErr]=useState(false),[reached,setReached]=useState(false);
 const box=React.useRef<HTMLDivElement>(null);
 React.useEffect(()=>{let on=true;service.bible('WEB').then(b=>{if(!on)return;const ch=b.books.find(x=>x.name===where.book)?.chapters.find(x=>x.chapter===where.chapter);setVerses(ch?ch.verses.map(v=>({verse:v.verse,text:v.text})):[])}).catch(()=>on&&setErr(true));return()=>{on=false}},[where.book,where.chapter]);
 const check=()=>{const el=box.current;if(el&&el.scrollTop+el.clientHeight>=el.scrollHeight-24)setReached(true)};
 React.useEffect(()=>{check()},[verses]);
 if(err)return <p className="st-err">Could not load the Bible. Connect to the internet once, then try again.</p>;
 if(!verses)return <p className="cg-proof-hint">Loading {where.book} {where.chapter}…</p>;
 return <div className="cg-read"><div className="cg-read-head"><BookOpen size={16}/> {where.book} {where.chapter} · WEB</div><div className="cg-read-box" ref={box} onScroll={check}>{verses.map(v=><p key={v.verse}><sup>{v.verse}</sup>{v.text}</p>)}<p className="cg-read-end">End of chapter</p></div>
  <button className="cg-primary" disabled={!reached} onClick={onDone}><Check size={18}/> {reached?'I have finished reading':'Scroll to the last verse to finish'}</button></div>
}

function CreateChallenge({back,done}:{back:()=>void;done:(id:string)=>void}){
 const [f,setF]=useState({title:'',tagline:'',days:7,about:'',steps:'',task:'',proof:'',verse:'',verify:'photo' as Verify,tone:'lime'});
 const [err,setErr]=useState('');const set=(k:string,v:string|number)=>setF(o=>({...o,[k]:v}));
 const save=()=>{if(!f.title.trim()||!f.task.trim()){setErr('Add a title and the daily task.');return}const days=Math.max(1,Math.min(90,Number(f.days)||7));const id='cc-'+uid();
  service.mutate(d=>{d.customChallenges=[{id,title:f.title.trim(),tagline:f.tagline.trim()||days+'-day challenge',days,about:f.about.trim()||f.tagline.trim()||f.title.trim(),steps:f.steps.split('\n').map(x=>x.trim()).filter(Boolean),task:f.task.trim(),proof:f.proof.trim()||'Share a photo or note showing what you did today.',verse:f.verse.trim(),verify:f.verify,tone:f.tone,createdAt:new Date().toISOString()},...(d.customChallenges||[])]});done(id)};
 return <div className="cg-page cg-form">
  <button className="cg-back" onClick={back}><ArrowLeft size={18}/> Challenges</button>
  <div className="cg-head"><h1>New challenge</h1><p>Members will see it straight away in Spiritual challenges.</p></div>
  <label>Title<input value={f.title} onChange={e=>set('title',e.target.value)} placeholder="e.g. 21 days of thanksgiving"/></label>
  <label>Short line<input value={f.tagline} onChange={e=>set('tagline',e.target.value)} placeholder="One line members see on the card"/></label>
  <div className="cg-row"><label>Days<input type="number" min={1} max={90} value={f.days} onChange={e=>set('days',e.target.value)}/></label>
   <label>Colour<div className="cg-tones">{['lime','gold','rose','blue'].map(t=><button type="button" key={t} aria-label={t} className={'t-'+t+(f.tone===t?' on':'')} onClick={()=>set('tone',t)}/>)}</div></label></div>
  <label>What is it about?<textarea rows={3} value={f.about} onChange={e=>set('about',e.target.value)}/></label>
  <label>Daily task<textarea rows={2} value={f.task} onChange={e=>set('task',e.target.value)} placeholder="What members do each day"/></label>
  <label>How it works <small>one step per line</small><textarea rows={3} value={f.steps} onChange={e=>set('steps',e.target.value)}/></label>
  <label>Anchor verse<input value={f.verse} onChange={e=>set('verse',e.target.value)} placeholder="e.g. Psalm 100:4"/></label>
  <label>Verification</label>
  <div className="cg-seg">{([['photo','Photo proof'],['none','Self check-in']] as [Verify,string][]).map(([k,l])=><button type="button" key={k} className={f.verify===k?'on':''} onClick={()=>set('verify',k)}>{l}</button>)}</div>
  {f.verify==='photo'&&<label>What should the photo show?<input value={f.proof} onChange={e=>set('proof',e.target.value)}/></label>}
  {err&&<p className="cg-err">{err}</p>}
  <button className="cg-primary" onClick={save}><Check size={18}/> Publish challenge</button>
 </div>
}
export function DeleteChallenge({id,back}:{id:string;back:()=>void}){return <button className="cg-delete" onClick={()=>{if(!confirm('Delete this challenge for everyone?'))return;service.mutate(d=>{d.customChallenges=(d.customChallenges||[]).filter(x=>x.id!==id)});back()}}><Trash2 size={16}/> Delete challenge</button>}
