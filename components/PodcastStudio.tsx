'use client';
import {Portal} from './Portal';
import React,{useEffect,useRef,useState} from 'react';
import {Radio,Square,Plus,X,CalendarClock,Users,MessageCircle,Gift,Mic,Headphones,BookUp,Trash2,Bell,BellRing,Info,ChevronRight,ArrowLeft,Play,Settings2,SunMedium,Globe,Check} from 'lucide-react';
import {service,uid} from '@/lib/service';
import {GIFT_CATALOG} from '@/lib/podcast-gifts';
import {brand} from '@/config/brand';
import RoomBackgroundPicker from './RoomBackgroundPicker';
import type {Database,PodcastSession,Content} from '@/lib/types';

type Go=(name:string,id?:string)=>void;
const COVERS=['/art/podcast.webp','/art/podcast-lunch.webp','/art/podcast-prophetic.webp','/art/podcast-priesthood.webp','/art/prayer.webp','/art/worship.webp'];
const when=(iso:string)=>new Date(iso).toLocaleString('en-GH',{weekday:'short',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
const local=(iso:string)=>{const d=new Date(iso);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)};
const minutesBetween=(a?:string,b?:string)=>a&&b?Math.max(1,Math.round((+new Date(b)-+new Date(a))/60000)):0;
const tokensFor=(giftId:string)=>GIFT_CATALOG.find(g=>g.id===giftId)?.tokens||0;
const admin=()=>{if(service.role()!=='Admin')throw Error('Admin role required')};
const update=(id:string,fn:(p:PodcastSession)=>void)=>service.mutate(d=>{const p=d.podcastSessions?.find(x=>x.id===id);if(p)fn(p)});

export function goLive(session:PodcastSession){admin();const now=new Date().toISOString();service.mutate(d=>{
 for(const p of d.podcastSessions||[])if(p.status==='Live'&&p.id!==session.id){p.status='Ended';p.endedAt=now;p.recording=p.recording||{id:uid(),minutes:minutesBetween(p.startedAt,now),date:now.slice(0,10)}}
 const p=d.podcastSessions?.find(x=>x.id===session.id);if(!p)return;p.status='Live';p.startedAt=now;p.endedAt=undefined;p.recording=undefined;
 const room=d.rooms.find(r=>r.id==='live');if(room){room.name=p.title;room.messages=[];room.gifts=[];room.raised=[];room.reactions=0;if(!room.speakers.includes('me'))room.speakers=['me',...room.speakers.filter(s=>s!=='me')].slice(0,10)}
 if(p.visibility!=='Unlisted')d.notifications=[{id:'podcast-live:'+p.id+':'+now,kind:'podcast',title:p.title+' is live now',body:'Tap to join the conversation.',audience:'Everyone',date:now,read:['me'],link:{name:'room',id:'live'}},...(d.notifications||[])];
})}
export function endLive(session:PodcastSession){admin();const now=new Date().toISOString();service.mutate(d=>{const p=d.podcastSessions?.find(x=>x.id===session.id);if(!p)return;const room=d.rooms.find(r=>r.id==='live');p.status='Ended';p.endedAt=now;p.peakListeners=Math.max(p.peakListeners,room?.listeners.length||0);p.recording={id:uid(),minutes:minutesBetween(p.startedAt,now),date:now.slice(0,10)};if(room)room.speakers=room.speakers.filter(s=>s!=='me')})}

/** Admin podcast studio. */
export function PodcastStudio({db,go,notify}:{db:Database;go:Go;notify:(s:string)=>void}){
 const sessions=[...(db.podcastSessions||[])].sort((a,b)=>(a.status==='Live'?-1:0)-(b.status==='Live'?-1:0)||a.scheduledFor.localeCompare(b.scheduledFor));
 const live=sessions.find(s=>s.status==='Live'),room=db.rooms.find(r=>r.id==='live');
 const [editing,setEditing]=useState<PodcastSession|null|'new'>(null),[setup,setSetup]=useState(false);
 const [now,setNow]=useState(Date.now());useEffect(()=>{if(!live)return;const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t)},[live]);
 const elapsed=live?.startedAt?Math.max(0,Math.floor((now-+new Date(live.startedAt))/1000)):0;
 const giftTokens=(room?.gifts||[]).reduce((n,g)=>n+(g.tokens||tokensFor(g.giftId)),0);
 const next=sessions.find(s=>s.status==='Scheduled'||s.status==='Draft');
 const publishRecording=(s:PodcastSession)=>{if(!s.recording)return;admin();const item:Content={id:'podrec-'+s.id+'-'+s.recording.id,title:s.title,body:(s.description||'')+' Recorded live on '+new Date(s.startedAt||s.scheduledFor).toLocaleDateString('en-GH')+'. Prototype: this plays a demo tone until a real recording service is connected.',date:new Date().toISOString().slice(0,10),published:true,series:'Podcast recordings',speaker:db.members.find(m=>m.id===s.host)?.name||brand.name,topic:'Podcast',artwork:s.cover,duration:s.recording.minutes*60,parts:['Full session']};service.publish('sermons',item);update(s.id,p=>{if(p.recording)p.recording.publishedContentId=item.id});notify('Recording published to the Library')};
 return <div className="m3-admin-block studio-admin">
  <div className="ps-head"><div><small>Admin</small><h2>Podcast Studio</h2></div><button className="ps-new" onClick={()=>setEditing('new')}><Plus size={17}/> New session</button></div>
  {live?<div className="studio-live-card">
   <div className="studio-live-top"><span className="studio-on-air"><i/> LIVE</span><strong>{String(Math.floor(elapsed/3600)).padStart(2,'0')}:{String(Math.floor(elapsed/60)%60).padStart(2,'0')}:{String(elapsed%60).padStart(2,'0')}</strong></div>
   <h3>{live.title}</h3>
   <div className="studio-stats"><span><Users size={16}/><b>{room?.listeners.length||0}</b> listening</span><span><Mic size={16}/><b>{room?.speakers.length||0}</b> on stage</span><span><MessageCircle size={16}/><b>{room?.messages.length||0}</b> comments</span><span><Gift size={16}/><b>{giftTokens}</b> tokens</span></div>
   <div className="studio-live-actions"><button className="btn" onClick={()=>go('room','live')}><Headphones size={18}/> Open live room</button><button className="studio-end" onClick={()=>{if(confirm('End this live podcast for everyone?')){endLive(live);notify('Podcast ended. Recording saved.')}}}><Square size={16} fill="currentColor"/> End podcast</button></div>
   <div className="studio-toggles"><label className="setting-row">Comments<input type="checkbox" checked={live.commentsEnabled} onChange={e=>update(live.id,p=>{p.commentsEnabled=e.target.checked})}/></label><label className="setting-row">Gifts & tokens<input type="checkbox" checked={live.giftsEnabled} onChange={e=>update(live.id,p=>{p.giftsEnabled=e.target.checked})}/></label></div>
   {room&&room.messages.length>0&&<details className="m3-more" open><summary>Comments ({room.messages.length})</summary>{room.messages.slice(-12).reverse().map(m=><div className="m3-row" key={m.id}><span className="grow"><strong>{m.author==='me'?db.user.name:db.members.find(x=>x.id===m.author)?.name||'Guest'}</strong><small>{m.text}</small></span><button className="icon-button" aria-label="Remove comment" onClick={()=>service.mutate(d=>{const r=d.rooms.find(x=>x.id==='live');if(r)r.messages=r.messages.filter(x=>x.id!==m.id)})}><Trash2 size={16}/></button></div>)}</details>}
   {room&&(room.gifts||[]).length>0&&<details className="m3-more"><summary>Gifts received ({room.gifts!.length})</summary>{room.gifts!.slice(-12).reverse().map(g=><div className="m3-row" key={g.id}><span className="grow"><strong>{g.sender==='me'?db.user.name:db.members.find(x=>x.id===g.sender)?.name||'Guest'}</strong><small>{GIFT_CATALOG.find(x=>x.id===g.giftId)?.name||'Gift'} · {g.tokens||tokensFor(g.giftId)} tokens</small></span></div>)}</details>}
  </div>
  :<button className="studio-go-live" onClick={()=>go('golive')}>
   <span className="studio-go-icon"><Radio size={26}/></span><span className="grow"><strong>Go live now</strong><small>Start a podcast or livestream</small></span><ChevronRight size={20}/>
  </button>}
  {!live&&next&&<div className="ps-next"><img src={next.cover} alt=""/><span className="grow"><small>Next up</small><strong>{next.title}</strong><em>{when(next.scheduledFor)}</em></span><button onClick={()=>{goLive(next);notify(next.title+' is live');go('room','live')}}><Radio size={15}/> Start</button></div>}
  {setup&&<LiveSetup suggested={next} onClose={()=>setSetup(false)} onStarted={()=>{setSetup(false);go('room','live')}} notify={notify}/>}
  <details className="m3-card studio-bg" open={!!live}><summary><strong>Live room background</strong><small>Change what listeners see behind the room</small></summary>{room&&<RoomBackgroundPicker value={room.background} onChange={background=>{try{admin()}catch{return}service.mutate(d=>{const r=d.rooms.find(x=>x.id==='live');if(r)r.background=background});notify(background?'Background updated for everyone in the room':'Default background restored')}}/>}</details>
  <div className="ps-h"><h3>Sessions</h3><small>{sessions.length}</small></div>
  {sessions.map(s=><div className={'studio-session '+s.status.toLowerCase()} key={s.id}>
   <img src={s.cover} alt="" loading="lazy"/>
   <div className="grow"><span className={'ps-pill '+s.status.toLowerCase()}>{s.status}</span><strong>{s.title}</strong><small>{s.status==='Ended'?(s.recording?s.recording.minutes+' min · '+s.peakListeners+' peak listeners':'Ended'):when(s.scheduledFor)}</small>
    <div className="studio-session-actions">
     {(s.status==='Scheduled'||s.status==='Draft')&&!live&&<button className="text-button strong" onClick={()=>{goLive(s);notify(s.title+' is live');go('room','live')}}><Radio size={15}/> Go live</button>}{s.visibility==='Unlisted'&&<span className="m3-status">Unlisted</span>}
     {s.status!=='Live'&&<button className="text-button" onClick={()=>setEditing(s)}>Edit</button>}
     {s.status==='Ended'&&s.recording&&(s.recording.publishedContentId?<button className="text-button" onClick={()=>go('sermon',s.recording!.publishedContentId)}>View in Library</button>:<button className="text-button strong" onClick={()=>publishRecording(s)}><BookUp size={15}/> Publish recording</button>)}
     {s.status==='Ended'&&s.recording&&<button className="text-button" onClick={()=>{if(confirm('Delete this recording?'))update(s.id,p=>{p.recording=undefined})}}>Delete recording</button>}
    </div>
   </div>
  </div>)}
  {editing&&<SessionEditor session={editing==='new'?null:editing} onClose={()=>setEditing(null)} notify={notify}/>}
 </div>
}

function SessionEditor({session,onClose,notify}:{session:PodcastSession|null;onClose:()=>void;notify:(s:string)=>void}){
 const tomorrow=new Date(Date.now()+86400000);tomorrow.setMinutes(0,0,0);
 const [title,setTitle]=useState(session?.title||''),[description,setDescription]=useState(session?.description||''),[cover,setCover]=useState(session?.cover||COVERS[0]),[at,setAt]=useState(local(session?.scheduledFor||tomorrow.toISOString())),[draft,setDraft]=useState(session?.status==='Draft'),[error,setError]=useState('');
 const dialog=useRef<HTMLDialogElement>(null);useEffect(()=>{dialog.current?.showModal()},[]);
 const upload=(f?:File)=>{if(!f)return;if(!f.type.startsWith('image/'))return setError('Choose an image file.');if(f.size>3*1024*1024)return setError('Cover images must be 3 MB or smaller.');const r=new FileReader();r.onload=()=>setCover(String(r.result));r.readAsDataURL(f)};
 const save=()=>{if(!title.trim())return setError('Add a title.');const date=new Date(at);if(isNaN(+date))return setError('Choose a valid date and time.');try{admin()}catch{return setError('Only admins can manage podcasts.')}
  const next:PodcastSession={id:session?.id||'pod-'+uid(),title:title.trim(),description:description.trim(),cover,host:session?.host||'me',status:draft?'Draft':session?.status==='Ended'?'Ended':'Scheduled',scheduledFor:date.toISOString(),peakListeners:session?.peakListeners||0,recording:session?.recording,startedAt:session?.startedAt,endedAt:session?.endedAt,giftsEnabled:session?.giftsEnabled??true,commentsEnabled:session?.commentsEnabled??true};
  service.mutate(d=>{d.podcastSessions=[next,...(d.podcastSessions||[]).filter(p=>p.id!==next.id)]});notify(session?'Session updated':draft?'Draft saved':'Session scheduled');onClose()};
 const remove=()=>{if(!session||!confirm('Delete this session?'))return;service.mutate(d=>{d.podcastSessions=(d.podcastSessions||[]).filter(p=>p.id!==session.id)});notify('Session deleted');onClose()};
 return <dialog ref={dialog} className="m3-dialog" onClose={onClose} aria-label={session?'Edit podcast session':'New podcast session'}>
  <div className="m3-dialog-head"><h2>{session?'Edit session':'New podcast session'}</h2><button aria-label="Close" onClick={onClose}><X size={20}/></button></div>
  <label>Title<input value={title} maxLength={80} onChange={e=>setTitle(e.target.value)}/></label>
  <label>Description<textarea value={description} maxLength={500} onChange={e=>setDescription(e.target.value)}/></label>
  <label>Date & time<input type="datetime-local" value={at} onChange={e=>setAt(e.target.value)}/></label>
  <fieldset className="studio-covers"><legend>Cover artwork</legend>{COVERS.map(c=><button key={c} type="button" className={cover===c?'selected':''} onClick={()=>setCover(c)} aria-label="Choose cover"><img src={c} alt=""/></button>)}<label className="studio-cover-upload">Upload<input type="file" accept="image/*" onChange={e=>upload(e.target.files?.[0])}/></label></fieldset>
  {!COVERS.includes(cover)&&<img className="studio-cover-preview" src={cover} alt="Cover preview"/>}
  <label className="choice"><input type="checkbox" checked={draft} onChange={e=>setDraft(e.target.checked)}/> Save as draft (hidden from members)</label>
  {error&&<p className="m3-error" role="alert">{error}</p>}
  <div className="m3-dialog-actions">{session&&<button className="btn secondary danger-text" onClick={remove}><Trash2 size={16}/> Delete</button>}<button className="btn" onClick={save}>{session?'Save':'Schedule'}</button></div>
 </dialog>
}

/** Member view: live session, upcoming schedule with reminders, and recordings. Rendered at the top of the podcast hub. */
export function PodcastSessions({db,go,isAdmin}:{db:Database;go:Go;isAdmin:boolean}){
 const list=(db.podcastSessions||[]).filter(s=>s.status!=='Draft'&&(isAdmin||s.visibility!=='Unlisted'));
 const live=list.find(s=>s.status==='Live');
 const upcoming=list.filter(s=>s.status==='Scheduled').sort((a,b)=>a.scheduledFor.localeCompare(b.scheduledFor));
 const recordings=db.content.sermons.filter(c=>c.series==='Podcast recordings'&&c.published);
 const reminded=(id:string)=>db.user.rsvps.includes('podcast:'+id);
 return <div className="podcast-sessions">
  {isAdmin&&<><button className="ld-main" onClick={()=>go((db.podcastSessions||[]).some(p=>p.status==='Live')?'room':'golive',(db.podcastSessions||[]).some(p=>p.status==='Live')?'live':undefined)}>{(db.podcastSessions||[]).some(p=>p.status==='Live')?'Return to your live':'Start a live podcast'} <Mic size={19}/></button><button className="studio-shortcut" onClick={()=>go('admin','Podcast Studio')}>Schedule and recordings <ChevronRight size={16}/></button></>}
  {live&&<button className="session-live" onClick={()=>go('room','live')}><img src={live.cover} alt=""/><span className="session-live-body"><span className="studio-on-air"><i/> LIVE NOW</span><strong>{live.title}</strong><small>{db.rooms.find(r=>r.id==='live')?.listeners.length||0} listening · Simulated audio</small><span className="session-join"><Headphones size={16}/> Join</span></span></button>}
  {upcoming.length>0&&<section><h2>Upcoming sessions</h2>{upcoming.map(s=><div className="session-row" key={s.id}><img src={s.cover} alt="" loading="lazy"/><span className="grow"><strong>{s.title}</strong><small><CalendarClock size={13}/> {when(s.scheduledFor)}</small></span><button className={'session-remind'+(reminded(s.id)?' on':'')} aria-pressed={reminded(s.id)} aria-label={reminded(s.id)?'Cancel reminder':'Remind me'} onClick={()=>service.profile(u=>{const k='podcast:'+s.id;u.rsvps=u.rsvps.includes(k)?u.rsvps.filter(x=>x!==k):[...u.rsvps,k]})}>{reminded(s.id)?<BellRing size={17}/>:<Bell size={17}/>}</button></div>)}</section>}
  {recordings.length>0&&<section><h2>Recordings</h2>{recordings.map(r=><button className="session-row" key={r.id} onClick={()=>go('sermon',r.id)}><img src={r.artwork||'/art/podcast.webp'} alt="" loading="lazy"/><span className="grow"><strong>{r.title}</strong><small>{Math.round((r.duration||0)/60)} min · Recording</small></span><Headphones size={18}/></button>)}</section>}
 </div>
}

/** Admin "Start New Livestream" flow: information, visibility, then Start Now. */
export function LiveSetup({suggested,onClose,onStarted,notify}:{suggested?:PodcastSession;onClose:()=>void;onStarted:()=>void;notify:(s:string)=>void}){
 const [step,setStep]=useState<'start'|'menu'|'info'|'visibility'>('menu');
 const [title,setTitle]=useState(suggested?.title||''),[about,setAbout]=useState(suggested?.description||''),[visibility,setVisibility]=useState<'Public'|'Unlisted'>(suggested?.visibility||'Public');
 const start=()=>{if(!title.trim()){setStep('info');return notify('Add a live title')}try{admin()}catch{return notify('Only admins can go live')}
  const s:PodcastSession=suggested?{...suggested,title:title.trim(),description:about.trim(),visibility}:{id:'pod-'+uid(),title:title.trim(),description:about.trim(),cover:COVERS[0],host:'me',status:'Scheduled',scheduledFor:new Date().toISOString(),peakListeners:0,giftsEnabled:true,commentsEnabled:true,visibility};
  service.mutate(d=>{d.podcastSessions=[s,...(d.podcastSessions||[]).filter(p=>p.id!==s.id)]});goLive(s);notify(s.title+' is live'+(visibility==='Unlisted'?' (unlisted)':''));onStarted()};
 const head=(t:string)=><div className="lr-sheet-head"><button aria-label="Back" onClick={()=>setStep('menu')}><ArrowLeft size={22}/></button><h2>{t}</h2><span/></div>;
 return <Portal><div className="lr-modal-wrap sheet" role="dialog" aria-modal="true" aria-label="Start a livestream" onClick={onClose}><div className="lr-sheet" onClick={e=>e.stopPropagation()}><span className="lr-grip"/>
  {step==='start'&&<button className="ls-start" onClick={()=>setStep('menu')}>Start New Livestream<span className="ls-start-icon"><Play size={20} fill="currentColor"/><Settings2 size={13}/></span></button>}
  {step==='menu'&&<><div className="ls-title"><span className="ls-title-icon"><Radio size={22}/></span><span><h2>Go live</h2><small>Check the details, then start.</small></span></div><button className="ls-row" onClick={()=>setStep('info')}><Radio size={30}/><span className="grow"><strong>Live Stream Information</strong><small>{title||'Add a title'}</small></span><ChevronRight size={22}/></button>
   <button className="ls-row" onClick={()=>setStep('visibility')}><SunMedium size={30}/><span className="grow"><strong>Visibility</strong><small>{visibility}</small></span><ChevronRight size={22}/></button>
   <button className="ls-go" onClick={start}>Start Now</button></>}
  {step==='info'&&<>{head('Livestream Information')}<label className="ls-field"><span>Live Title</span><input value={title} maxLength={80} placeholder="Live Title" onChange={e=>setTitle(e.target.value)}/></label><label className="ls-field"><span>About this livestream</span><textarea value={about} maxLength={500} placeholder="About this livestream" onChange={e=>setAbout(e.target.value)}/></label><button className="ls-go" onClick={start}>Start Now</button></>}
  {step==='visibility'&&<>{head('Visibility')}{([['Public',Globe,'Everyone can join the livestream.'],['Unlisted',Users,'Only those with the shared link can join the livestream.']] as const).map(([v,Icon,desc])=><button key={v} className="ls-option" role="radio" aria-checked={visibility===v} onClick={()=>setVisibility(v)}><Icon size={30}/><span className="grow"><strong>{v}</strong><small>{desc}</small></span><span className={'ls-check'+(visibility===v?' on':'')}>{visibility===v&&<Check size={16}/>}</span></button>)}<button className="ls-go" onClick={()=>setStep('menu')}>Done</button></>}
 </div></div></Portal>
}
