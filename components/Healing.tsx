'use client';
import React,{useState} from 'react';
import {CalendarDays,Check,Clock,HeartHandshake,MessageCircle,Phone,Sparkles,UsersRound,X} from 'lucide-react';
import {service} from '@/lib/service';
import type {Database,Role} from '@/lib/types';

const SESSIONS=[{id:'Healing prayer',sub:'Prayer for sickness and recovery'},{id:'Miracle prayer',sub:'Breakthrough, provision, family'},{id:'Counsel & prayer',sub:'Talk and pray with a minister'}];
const MODES=[{id:'Phone call',icon:Phone},{id:'WhatsApp',icon:MessageCircle},{id:'In person',icon:UsersRound}];
const SLOTS=['09:00','10:00','11:00','12:00','14:00','15:00','16:00','17:00','18:00'];
const uid=()=>Math.random().toString(36).slice(2)+Date.now().toString(36);
const iso=(d:Date)=>d.toISOString().slice(0,10);
const days=()=>Array.from({length:10},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i+1);return d}).filter(d=>d.getDay()!==0);
const pretty=(s:string)=>new Date(s+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});

export function HealingLine({db,role}:{db:Database;role:Role|null}){
 const all=db.user.journey.requests.filter(r=>r.type==='Healing & miracle'||r.type==='Pastoral care');
 const dates=days();
 const [session,setSession]=useState(SESSIONS[0].id),[mode,setMode]=useState(MODES[0].id),[date,setDate]=useState(iso(dates[0])),[slot,setSlot]=useState(''),[name,setName]=useState(db.user.name==='Demo Guest'?'':db.user.name),[phone,setPhone]=useState(''),[detail,setDetail]=useState(''),[done,setDone]=useState('');
 const taken=new Set(all.filter(r=>r.status!=='Completed'&&r.slot?.startsWith(date)).map(r=>r.slot!.slice(11)));
 const ready=!!(slot&&name.trim()&&detail.trim());
 const book=(e:React.FormEvent)=>{e.preventDefault();if(!ready)return;const when=date+' '+slot;service.profile(u=>{u.journey.requests.unshift({id:uid(),type:'Healing & miracle',name:name.trim(),detail:detail.trim(),date:iso(new Date()),status:'Submitted',slot:when,mode,session,phone:phone.trim()})});setDone(when);setSlot('');setDetail('')};
 const setStatus=(id:string,status:'Submitted'|'Contacted'|'Completed')=>service.profile(u=>{const r=u.journey.requests.find(x=>x.id===id);if(r)r.status=status});
 const cancel=(id:string)=>service.profile(u=>{u.journey.requests=u.journey.requests.filter(x=>x.id!==id)});
 const label=(s:string)=>s==='Submitted'?'Pending':s==='Contacted'?'Confirmed':'Completed';
 return <div className="hl-page">
  <header className="hl-hero"><span className="hl-kicker"><Sparkles size={13}/> HEALING & MIRACLE LINE</span><h1>Book a prayer session</h1><p>Choose a time and a minister will pray with you by phone, WhatsApp or in person.</p><blockquote>“He sent his word and healed them.” Psalm 107:20</blockquote></header>
  {done&&<div className="hl-done"><Check size={20}/><span className="grow"><strong>Session requested</strong><small>{pretty(done.slice(0,10))} at {done.slice(11)}. You will see it confirmed below.</small></span><button aria-label="Dismiss" onClick={()=>setDone('')}><X size={18}/></button></div>}
  <form className="hl-form" onSubmit={book}>
   <h3><span>1</span> What do you need prayer for?</h3>
   <div className="hl-sessions">{SESSIONS.map(s=><button type="button" key={s.id} className={session===s.id?'on':''} onClick={()=>setSession(s.id)}><strong>{s.id}</strong><small>{s.sub}</small></button>)}</div>
   <h3><span>2</span> How should we reach you?</h3>
   <div className="hl-modes">{MODES.map(m=><button type="button" key={m.id} className={mode===m.id?'on':''} onClick={()=>setMode(m.id)}><m.icon size={18}/>{m.id}</button>)}</div>
   <h3><span>3</span> Pick a day and time</h3>
   <div className="hl-days">{dates.map(d=>{const v=iso(d);return <button type="button" key={v} className={date===v?'on':''} onClick={()=>{setDate(v);setSlot('')}}><small>{d.toLocaleDateString('en-GB',{weekday:'short'})}</small><strong>{d.getDate()}</strong><small>{d.toLocaleDateString('en-GB',{month:'short'})}</small></button>})}</div>
   <div className="hl-slots">{SLOTS.map(t=><button type="button" key={t} disabled={taken.has(t)} className={slot===t?'on':''} onClick={()=>setSlot(t)}>{t}</button>)}</div>
   <h3><span>4</span> Your details</h3>
   <div className="hl-fields"><input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" aria-label="Your name"/><input value={phone} onChange={e=>setPhone(e.target.value)} inputMode="tel" placeholder="Phone or WhatsApp (optional)" aria-label="Phone number"/></div>
   <textarea value={detail} onChange={e=>setDetail(e.target.value)} maxLength={600} placeholder="Briefly share what you would like prayer for" aria-label="Prayer need"/>
   <button className="hl-book" type="submit" disabled={!ready}><CalendarDays size={18}/> {slot?'Book '+pretty(date)+' · '+slot:'Choose a time to book'}</button>
   <p className="hl-note">Demo booking. Times are in GMT. In an emergency, contact a doctor or emergency services first.</p>
  </form>
  <section className="hl-mine"><h2>{role==='Admin'?'All bookings':'My bookings'} <b>{all.length}</b></h2>
   {all.length?all.map(r=><article className={'hl-booking s-'+r.status.toLowerCase()} key={r.id}>
    <div className="hl-when">{r.slot?<><strong>{new Date(r.slot.slice(0,10)+'T12:00:00').getDate()}</strong><small>{new Date(r.slot.slice(0,10)+'T12:00:00').toLocaleDateString('en-GB',{month:'short'})}</small></>:<HeartHandshake size={20}/>}</div>
    <div className="grow"><strong>{r.session||r.type}</strong><small>{r.slot?<><Clock size={12}/> {r.slot.slice(11)} · {r.mode}</>:r.date}{role==='Admin'?' · '+r.name+(r.phone?' · '+r.phone:''):''}</small><p>{r.detail}</p></div>
    <div className="hl-side"><span className="hl-status">{label(r.status)}</span>{role==='Admin'?<select aria-label="Booking status" value={r.status} onChange={e=>setStatus(r.id,e.target.value as 'Submitted')}><option value="Submitted">Pending</option><option value="Contacted">Confirmed</option><option value="Completed">Completed</option></select>:r.status==='Submitted'&&<button onClick={()=>cancel(r.id)}>Cancel</button>}</div>
   </article>):<p className="hl-empty">No bookings yet.</p>}
  </section>
 </div>
}
