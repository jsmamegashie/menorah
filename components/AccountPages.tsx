'use client';
import React,{useState} from 'react';
import {Bell,Camera,Download,Gauge,HandHeart,LogOut,RefreshCcw,Shield,Trash2,UserRound,Check,Coins} from 'lucide-react';
import {service} from '@/lib/service';
import type {Database,Role} from '@/lib/types';
import {compressImage} from './Church3';

type Go=(n:string,id?:string)=>void;
const ghs=(n:number)=>'GH₵ '+n.toLocaleString('en-GH',{minimumFractionDigits:0,maximumFractionDigits:2});

export function AccountPage({db}:{db:Database}){
 const me=(db.members||[]).find(m=>m.id==='me');
 const [name,setName]=useState(db.user.name==='Demo Guest'?'':db.user.name),[phone,setPhone]=useState(me?.phone||''),[email,setEmail]=useState(me?.email||''),[bday,setBday]=useState(me?.birthday||''),[show,setShow]=useState(me?.showBirthday??true),[saved,setSaved]=useState(false);
 const initials=(db.user.name||'M').split(' ').filter(Boolean).slice(0,2).map(x=>x[0]).join('');
 const save=()=>{service.mutate(d=>{d.user.name=name.trim()||'Demo Guest';const m=(d.members||[]).find(x=>x.id==='me');if(m){m.name=name.trim()||m.name;m.phone=phone.trim()||undefined;m.email=email.trim()||undefined;m.birthday=bday||undefined;m.showBirthday=show}});setSaved(true);setTimeout(()=>setSaved(false),1600)};
 return <div className="ac-page"><h1>My account</h1>
  <section className="ac-card ac-id"><label className="ac-photo">{db.user.photo?<img src={db.user.photo} alt=""/>:<span>{initials}</span>}<i><Camera size={14}/></i><input type="file" accept="image/*" aria-label="Change profile photo" onChange={async e=>{const f=e.target.files?.[0];if(!f)return;try{const src=await compressImage(f,320,.75);service.profile(u=>{u.photo=src})}catch{}e.target.value=''}}/></label><div><strong>{db.user.name==='Demo Guest'?'Guest':db.user.name}</strong><small>Tap the photo to change it</small></div></section>
  <section className="ac-card"><h3>Personal details</h3>
   <label>Full name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" autoComplete="name"/></label>
   <label>Phone<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="024 000 0000" inputMode="tel" autoComplete="tel"/></label>
   <label>Email<input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" inputMode="email" autoComplete="email"/></label>
   <label>Birthday (day and month)<input type="text" value={bday} onChange={e=>setBday(e.target.value.replace(/[^\d-]/g,'').slice(0,5))} placeholder="MM-DD e.g. 11-01" inputMode="numeric"/></label>
   <label className="ac-switch"><span><strong>Show my birthday</strong><small>Let the church family celebrate you</small></span><input type="checkbox" checked={show} onChange={e=>setShow(e.target.checked)}/></label>
  </section>
  <button className="ac-save" onClick={save}>{saved?<><Check size={17}/> Saved</>:'Save changes'}</button>
 </div>
}

export function SettingsPage({db,go,role,switchRole}:{db:Database;go:Go;role:Role|null;switchRole:(r:Role|null)=>void}){
 const j=db.user.journey;
 return <div className="ac-page"><h1>Settings</h1>
  <section className="ac-card ac-list">
   <label className="ac-switch"><span className="ac-ico"><Bell size={17}/></span><span><strong>Notifications</strong><small>Reminders, birthdays and live alerts</small></span><input type="checkbox" checked={db.user.notifications} onChange={e=>service.profile(u=>{u.notifications=e.target.checked})}/></label>
   <label className="ac-switch"><span className="ac-ico"><Gauge size={17}/></span><span><strong>Data saver</strong><small>Hide large images to use less data</small></span><input type="checkbox" checked={!!j.lowData} onChange={e=>service.profile(u=>{u.journey.lowData=e.target.checked})}/></label>
   <label className="ac-switch"><span className="ac-ico"><Download size={17}/></span><span><strong>Download on Wi-Fi only</strong><small>Avoid downloads on mobile data</small></span><input type="checkbox" checked={!!j.saverWifiOnly} onChange={e=>service.profile(u=>{u.journey.saverWifiOnly=e.target.checked})}/></label>
   <button className="ac-row" onClick={()=>go('downloads')}><span className="ac-ico"><Download size={17}/></span><span><strong>Offline downloads</strong><small>Manage saved teachings</small></span></button>
  </section>
  <section className="ac-card"><h3>Demo role</h3><div className="ac-seg">{(['Member','Admin'] as Role[]).map(r=><button key={r} className={role===r?'on':''} onClick={()=>switchRole(r)}>{r}</button>)}</div></section>
  <section className="ac-card ac-list">
   <button className="ac-row" onClick={()=>{if(confirm('Reset all demo data on this device?'))service.reset()}}><span className="ac-ico"><RefreshCcw size={17}/></span><span><strong>Reset demo data</strong><small>Start the prototype fresh</small></span></button>
   <button className="ac-row danger" onClick={()=>{if(confirm('Delete everything saved on this device?')){service.reset();switchRole(null)}}}><span className="ac-ico"><Trash2 size={17}/></span><span><strong>Delete my data</strong><small>Removes your data from this device</small></span></button>
   <button className="ac-row" onClick={()=>switchRole(null)}><span className="ac-ico"><LogOut size={17}/></span><span><strong>Log out</strong></span></button>
  </section>
 </div>
}

export function GivingHistory({db,go}:{db:Database;go:Go}){
 const gifts=[...(db.giving||[])].sort((a,b)=>b.date.localeCompare(a.date));const tokens=[...(db.user.tokenTransactions||[])].reverse();
 const [tab,setTab]=useState<'giving'|'tokens'>('giving');
 const total=gifts.filter(g=>g.status==='Success').reduce((t,g)=>t+g.amount,0);
 const year=new Date().getFullYear().toString();const yearTotal=gifts.filter(g=>g.status==='Success'&&g.date.startsWith(year)).reduce((t,g)=>t+g.amount,0);
 return <div className="ac-page"><h1>Giving history</h1>
  <section className="gh-summary"><div><small>Given in {year}</small><strong>{ghs(yearTotal)}</strong></div><div><small>All time</small><strong>{ghs(total)}</strong></div></section>
  <div className="ac-seg"><button className={tab==='giving'?'on':''} onClick={()=>setTab('giving')}>Tithes & offerings</button><button className={tab==='tokens'?'on':''} onClick={()=>setTab('tokens')}>Gift tokens</button></div>
  {tab==='giving'?(gifts.length?<div className="gh-list">{gifts.map(g=><div className="gh-row" key={g.id}><span className="ac-ico"><HandHeart size={17}/></span><span className="grow"><strong>{g.fund}</strong><small>{new Date(g.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})} · {g.method}{g.frequency&&g.frequency!=='One time'?' · '+g.frequency:''}</small></span><span className="gh-amt"><b>{ghs(g.amount)}</b><i className={'s-'+g.status.toLowerCase()}>{g.status}</i></span></div>)}</div>:<div className="ac-empty"><HandHeart size={28}/><p>No giving yet.</p><button onClick={()=>go('giving')}>Give now</button></div>)
  :(tokens.length?<div className="gh-list">{tokens.map(t=>{const plus=t.kind==='purchase';return <div className="gh-row" key={t.id}><span className="ac-ico"><Coins size={17}/></span><span className="grow"><strong>{t.kind==='purchase'?'Bought tokens':t.kind==='gift'?'Sent a gift'+(t.recipient?' to '+t.recipient:''):'Priority message'}</strong><small>{new Date(t.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}</small></span><span className={'gh-amt'+(plus?' plus':'')}><b>{plus?'+':'−'}{Math.abs(t.tokens)}</b><i>tokens</i></span></div>})}</div>:<div className="ac-empty"><Coins size={28}/><p>No token activity yet.</p></div>)}
 </div>
}
