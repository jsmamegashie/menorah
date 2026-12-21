'use client';
import React,{useState} from 'react';
import {Send,MessageCircle,Trash2} from 'lucide-react';
import type {BirthdayWish} from '@/lib/types';
import {Cake,Gift,Bell,ChevronRight,Lock,Megaphone,RefreshCw,CalendarHeart,PartyPopper} from 'lucide-react';
import {service,uid} from '@/lib/service';
import {celebrants,birthdayMessage,firstName,defaultBirthdaySettings,runDailyAutomations,todayISO} from '@/lib/menorah3';
import type {Database,Role} from '@/lib/types';

type Go=(name:string,id?:string)=>void;
const whenLabel=(n:number)=>n===0?'Today':n===1?'Tomorrow':'In '+n+' days';
const dateLabel=(mmdd:string)=>new Date('2000-'+mmdd+'T12:00:00').toLocaleDateString('en-GH',{month:'short',day:'numeric'});
const initials=(n:string)=>n.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();

/** Home card. Appears automatically on days when someone is celebrating. */
export function CelebrationsToday({db,go}:{db:Database;go:Go}){
 const today=celebrants(db,0).filter(c=>c.visible);
 if(!today.length)return null;
 const me=today.find(c=>c.isMe);
 return <button className="m3-celebrate" onClick={()=>go('birthday')}>
  <span className="m3-celebrate-icon"><PartyPopper size={22}/></span>
  <span className="grow"><small>{me?'HAPPY BIRTHDAY':'CELEBRATING TODAY'}</small><strong>{me?'Happy birthday, '+firstName(me.name)+'!':today.map(c=>firstName(c.name)).join(', ')}</strong><span>{me?birthdayMessage(db,me.name):'Tap to celebrate with the family.'}</span></span>
  <ChevronRight size={18}/>
 </button>
}

/** Member celebrations page: today and upcoming birthdays. */
const year=()=>new Date().getFullYear();
const who=(db:Database,id:string)=>id==='me'?(db.user.name==='Demo Guest'?'You':db.user.name):db.members.find(m=>m.id===id)?.name||'Member';
/** Birthday wishes: members write to the celebrant, and anyone (including the celebrant) can reply. */
function Wishes({db,celebrant,name,isMe}:{db:Database;celebrant:string;name:string;isMe:boolean}){
 const list=(db.birthdayWishes||[]).filter(w=>w.celebrant===celebrant&&w.year===year());
 const [text,setText]=useState(''),[open,setOpen]=useState(isMe||list.length<3),[replyTo,setReplyTo]=useState<string|null>(null),[reply,setReply]=useState('');
 const admin=service.role()==='Admin';
 const send=()=>{const t=text.trim();if(!t)return;const id=uid();service.mutate(d=>{d.birthdayWishes=[...(d.birthdayWishes||[]),{id,celebrant,year:year(),author:'me',text:t,date:new Date().toISOString(),replies:[]}]});setText('');
  if(!isMe)setTimeout(()=>service.mutate(d=>{const w=d.birthdayWishes?.find(x=>x.id===id);if(w&&!w.replies.some(r=>r.author===celebrant))w.replies.push({id:uid(),author:celebrant,text:'Thank you so much! God bless you. 🙏',date:new Date().toISOString()})}),2500)};
 const sendReply=(w:BirthdayWish)=>{const t=reply.trim();if(!t)return;service.mutate(d=>{const x=d.birthdayWishes?.find(y=>y.id===w.id);if(x)x.replies.push({id:uid(),author:'me',text:t,date:new Date().toISOString()})});setReply('');setReplyTo(null)};
 return <div className="m3-wishes">
  {list.length>0&&<button className="m3-wish-toggle" onClick={()=>setOpen(o=>!o)}><MessageCircle size={14}/> {list.length} wish{list.length===1?'':'es'} {open?'· Hide':'· View'}</button>}
  {open&&list.map(w=><div className="m3-wish" key={w.id}><span className="m3-avatar small">{initials(who(db,w.author))}</span><div className="grow"><small>{who(db,w.author)}</small><p>{w.text}</p>
   {w.replies.map(r=><div className={'m3-wish-reply'+(r.author===celebrant?' celebrant':'')} key={r.id}><small>{who(db,r.author)}{r.author===celebrant?' · celebrating':''}</small><p>{r.text}</p></div>)}
   <div className="m3-wish-actions"><button onClick={()=>{setReplyTo(replyTo===w.id?null:w.id);setReply('')}}>Reply</button>{(admin||w.author==='me')&&<button aria-label="Delete wish" onClick={()=>{if(confirm('Delete this wish?'))service.mutate(d=>{d.birthdayWishes=(d.birthdayWishes||[]).filter(x=>x.id!==w.id)})}}><Trash2 size={13}/></button>}</div>
   {replyTo===w.id&&<form className="m3-wish-input" onSubmit={e=>{e.preventDefault();sendReply(w)}}><input autoFocus value={reply} maxLength={300} onChange={e=>setReply(e.target.value)} placeholder="Write a reply"/><button aria-label="Send reply" disabled={!reply.trim()}><Send size={16}/></button></form>}
  </div></div>)}
  {!isMe&&<form className="m3-wish-input" onSubmit={e=>{e.preventDefault();send()}}><input value={text} maxLength={300} onChange={e=>setText(e.target.value)} placeholder={'Write a birthday wish to '+firstName(name)}/><button aria-label="Send wish" disabled={!text.trim()}><Send size={16}/></button></form>}
  {isMe&&!list.length&&<p className="muted small">Wishes from the church family will appear here.</p>}
 </div>
}

export function Celebrations({db}:{db:Database}){
 const all=celebrants(db,366).filter(c=>c.visible),today=all.filter(c=>c.inDays===0),upcoming=all.filter(c=>c.inDays>0).slice(0,30);
 const settings=db.birthdaySettings||defaultBirthdaySettings,mine=db.user.journey.birthday;
 return <div className="m3-page">
  <div className="v2-heading"><h1>Celebrations</h1><p>The Menorah family celebrates every birthday.</p></div>
  {today.length>0&&<section className="m3-card m3-today-card"><h2><PartyPopper size={19}/> Celebrating today</h2>
   {today.map(c=><div key={c.id} className="m3-celebrant"><div className="m3-person today"><span className="m3-avatar">{initials(c.name)}</span><span className="grow"><strong>{c.isMe?'You! Happy birthday':c.name}</strong><small>{birthdayMessage(db,c.name)}</small><small className="m3-scripture">{settings.scripture}</small></span></div><Wishes db={db} celebrant={c.id} name={c.isMe?db.user.name:c.name} isMe={c.isMe}/></div>)}</section>}
  <section className="m3-card"><h2><CalendarHeart size={19}/> Upcoming celebrations</h2>
   {upcoming.length?upcoming.map(c=><div className="m3-person" key={c.id}><span className="m3-avatar">{initials(c.name)}</span><span className="grow"><strong>{c.isMe?'You':c.name}</strong><small>{dateLabel(c.date)}</small></span><span className={'m3-when'+(c.inDays>7?' later':'')}>{whenLabel(c.inDays)}</span></div>):<p className="muted">No upcoming birthdays.</p>}
  </section>
  {!mine&&<section className="m3-card"><h2><Gift size={19}/> Add your birthday</h2><label>Birthday<input type="date" onChange={e=>service.profile(u=>{u.journey.birthday=e.target.value})}/></label><p className="muted small">Only the day and month are shown.</p></section>}
 </div>
}

/** Admin: automation settings, every member's birthday, announcements and reminders. */
export function BirthdayAdmin({db,notify}:{db:Database;notify:(s:string)=>void}){
 const s=db.birthdaySettings||defaultBirthdaySettings;
 const set=(fn:(x:typeof s)=>void)=>service.mutate(d=>{d.birthdaySettings=d.birthdaySettings||{...defaultBirthdaySettings};fn(d.birthdaySettings)});
 const upcoming=celebrants(db,30);
 const [query,setQuery]=useState('');
 const members=db.members.filter(m=>m.name.toLowerCase().includes(query.toLowerCase()));
 const announce=(names:string[])=>{if(service.role()!=='Admin')return;const title=names.length===1?'Happy birthday, '+names[0]+'!':'Celebrating '+names.join(', ');service.publish('announcements',{id:uid(),title,body:birthdayMessage(db,names.length===1?names[0]:'family')+' ('+s.scripture+')',date:todayISO(),published:true});notify('Announcement published')};
 const remind=()=>{const soon=celebrants(db,7).filter(c=>c.inDays>0&&c.visible);if(!soon.length)return notify('No birthdays in the next 7 days');service.mutate(d=>{d.notifications=[{id:'reminder:'+uid(),kind:'reminder',title:'Upcoming birthdays this week',body:soon.map(c=>firstName(c.name)+' · '+whenLabel(c.inDays)).join(' · '),audience:'Everyone',date:new Date().toISOString(),read:[],link:{name:'birthday'}},...(d.notifications||[])]});notify('Reminder sent to members')};
 const rerun=()=>{service.mutate(d=>{if(d.birthdaySettings)d.birthdaySettings.lastRun=undefined;runDailyAutomations(d)});notify('Today’s celebrations checked')};
 const todays=celebrants(db,0).filter(c=>!c.isMe);
 return <div className="m3-admin-block">
  <h2>Birthdays</h2>
  <div className="m3-card">
   <label className="setting-row">Celebrate birthdays automatically<input type="checkbox" checked={s.automatic} onChange={e=>set(x=>{x.automatic=e.target.checked})}/></label>
   <p className="muted small">When on, the app posts a celebration notification and a Home banner every morning for each member whose birthday it is, and reminds admins {s.remindAdminsDaysBefore} days ahead. Members who keep their birthday private are celebrated only to themselves. Last checked: {s.lastRun||'not yet'}.</p>
   <label>Birthday message (use {'{name}'} for the first name)<textarea value={s.message} onChange={e=>set(x=>{x.message=e.target.value})}/></label>
   <div className="form-grid"><label>Scripture<input value={s.scripture} onChange={e=>set(x=>{x.scripture=e.target.value})}/></label><label>Remind admins (days before)<input type="number" min={0} max={14} value={s.remindAdminsDaysBefore} onChange={e=>set(x=>{x.remindAdminsDaysBefore=Math.max(0,Math.min(14,+e.target.value||0))})}/></label></div>
   <div className="m3-dialog-actions"><button className="btn secondary" onClick={rerun}><RefreshCw size={16}/> Run today’s check now</button><button className="btn secondary" onClick={remind}><Bell size={16}/> Send week reminder</button>{todays.length>0&&<button className="btn" onClick={()=>announce(todays.map(c=>firstName(c.name)))}><Megaphone size={16}/> Announce today’s birthdays</button>}</div>
  </div>
  <h3>Next 30 days</h3>
  {upcoming.length?upcoming.map(c=><div className="m3-row" key={c.id}><span className="m3-avatar">{initials(c.name)}</span><span className="grow"><strong>{c.isMe?'You (demo user)':c.name}</strong><small>{dateLabel(c.date)} · {whenLabel(c.inDays)}{!c.visible&&' · private'}</small></span>{!c.visible&&<Lock size={16} aria-label="Private"/>}<button className="text-button" onClick={()=>announce([firstName(c.name)])}>Announce</button></div>):<p className="muted">No birthdays in the next 30 days.</p>}
  <h3>Member birthdays</h3>
  <input className="m3-search" placeholder="Search members" value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search members"/>
  {members.map(m=><div className="m3-row" key={m.id}><span className="m3-avatar">{initials(m.name)}</span><span className="grow"><strong>{m.name}</strong><small>{m.birthday?dateLabel(m.birthday.slice(-5)):'No birthday saved'}</small></span>
   <input aria-label={'Birthday for '+m.name} className="m3-mmdd" type="date" value={m.birthday?'2000-'+m.birthday.slice(-5):''} onChange={e=>service.mutate(d=>{const x=d.members.find(y=>y.id===m.id);if(x)x.birthday=e.target.value?e.target.value.slice(5):undefined})}/>
   <label className="m3-inline-check"><input type="checkbox" checked={m.showBirthday!==false} onChange={e=>service.mutate(d=>{const x=d.members.find(y=>y.id===m.id);if(x)x.showBirthday=e.target.checked})}/> Public</label></div>)}
 </div>
}

export function NotificationList({db,role,go}:{db:Database;role:Role|null;go:Go}){
 const items=(db.notifications||[]).filter(n=>n.audience==='Everyone'||(n.audience==='Admins'&&role==='Admin')||n.audience==='me');
 if(!items.length)return null;
 return <section className="m3-card"><h2><Bell size={18}/> For you</h2>{items.slice(0,20).map(n=><button key={n.id} className={'m3-note'+(n.read.includes('me')?'':' unread')} onClick={()=>{service.mutate(d=>{const x=d.notifications?.find(y=>y.id===n.id);if(x&&!x.read.includes('me'))x.read.push('me')});if(n.link)go(n.link.name==='admin'&&role!=='Admin'?'notifications':n.link.name,n.link.id)}}><span className="m3-avatar gift">{n.kind==='birthday'?<Cake size={16}/>:n.kind==='podcast'?<Bell size={16}/>:<Bell size={16}/>}</span><span className="grow"><strong>{n.title}</strong><small>{n.body}</small></span>{!n.read.includes('me')&&<i className="m3-dot" aria-label="Unread"/>}</button>)}</section>
}
