'use client';
import React,{useMemo,useState} from 'react';
import {Users,BookOpen,Radio,CalendarDays,Megaphone,Heart,Search,X,Plus,Eye,EyeOff,Pin,Tv,Square,Activity,Cake,ChevronRight,Trash2,Check,HandCoins,Sparkles,MessageCircle,Images,Mic,TrendingUp,Smile} from 'lucide-react';
import {service,uid,visible} from '@/lib/service';
import {youtubeIdFrom} from './Reels';
import {ChatPicker} from './ChatExtras';
import {AttachMenu,AttachmentStrip,VersePicker,MessageExtras} from './Attachments';
import {celebrants} from '@/lib/menorah3';
import type {Database,Member,MemberStatus,Role,Content,Livestream} from '@/lib/types';

const STATUSES:MemberStatus[]=['Active','Visitor','Inactive','Suspended'];
const fmt=(iso:string)=>new Date(iso).toLocaleString('en-GH',{weekday:'short',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
const initials=(n:string)=>n.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
const admin=()=>{if(service.role()!=='Admin')throw Error('Admin role required')};

export function AdminDashboard({db,open}:{db:Database;open:(section:string)=>void}){
 const members=db.members.length,active=db.members.filter(m=>(m.status||'Active')==='Active').length,visitors=db.members.filter(m=>m.status==='Visitor').length;
 const live=(db.podcastSessions||[]).find(p=>p.status==='Live'),nextPod=(db.podcastSessions||[]).filter(p=>p.status==='Scheduled').sort((a,b)=>a.scheduledFor.localeCompare(b.scheduledFor))[0];
 const nextStream=(db.livestreams||[]).filter(l=>l.status!=='Ended').sort((a,b)=>a.scheduledFor.localeCompare(b.scheduledFor))[0];
 const events=db.content.events.filter(e=>e.published&&e.date>=new Date().toISOString().slice(0,10)).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
 const pending=db.testimonies.filter(t=>!t.approved).length,reports=db.reports.filter(r=>!r.resolved).length;
 const bdays=celebrants(db,7).filter(c=>!c.isMe);
 const recent=useMemo(()=>[
  ...db.testimonies.filter(t=>!t.approved).map(t=>({t:'Testimony awaiting approval',s:t.title,go:'Testimonies'})),
  ...db.reports.filter(r=>!r.resolved).map(r=>({t:'Message reported in '+r.group,s:r.reason,go:'Reports'})),
  ...db.giving.slice(-3).reverse().map(g=>({t:'Test gift · '+g.fund,s:'GH₵ '+g.amount.toFixed(2)+' · '+g.status,go:'Giving'})),
  ...(db.notifications||[]).slice(0,4).map(n=>({t:n.title,s:n.body,go:n.kind==='birthday'?'Birthdays':n.kind==='podcast'?'Podcast Studio':'Dashboard'})),
 ].slice(0,8),[db]);
 const tiles:[string,string|number,string,typeof Users,string][]=[['Members',members,active+' active · '+visitors+' visitors',Users,'Members'],['Teachings',db.content.sermons.length,visible(db.content.sermons).length+' published',BookOpen,'Content'],['Testimonies',db.testimonies.length,pending+' awaiting approval',Heart,'Testimonies']];
 const waitingQs=(db.pastorQuestions||[]).filter(q=>!q.answer).length,bookings=db.user.journey.requests.filter(r=>(r.type==='Healing & miracle'||r.type==='Pastoral care')&&r.status==='Submitted').length;
 const month=new Date().toISOString().slice(0,7),given=db.giving.filter(g=>g.status==='Success'&&g.date.startsWith(month)).reduce((t,g)=>t+g.amount,0);
 const todo=[{t:'Approve testimonies',s:pending?pending+' waiting':'All approved',done:!pending,go:'Testimonies'},{t:'Answer questions for Rev. Dr. Seth',s:waitingQs?waitingQs+' in queue':'Queue clear',done:!waitingQs,go:'Ask Rev. Dr. Seth'},{t:'Confirm healing line bookings',s:bookings?bookings+' pending':'All confirmed',done:!bookings,go:'Activities'},{t:'Review reported messages',s:reports?reports+' open':'Nothing reported',done:!reports,go:'Reports'},{t:'Schedule the next podcast',s:nextPod?fmt(nextPod.scheduledFor):'Nothing scheduled',done:!!nextPod||!!live,go:'Podcast Studio'}];
 const doneN=todo.filter(x=>x.done).length,pct=Math.round(doneN/todo.length*100);
 const week=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const k=d.toISOString().slice(0,10);return {k,l:d.toLocaleDateString('en-GB',{weekday:'short'}).slice(0,3),n:db.user.journey.activity.filter(a=>a.date.slice(0,10)===k).length+db.prayers.filter(p=>(p as {date?:string}).date?.slice(0,10)===k).length}});
 const max=Math.max(1,...week.map(w=>w.n)),pts=week.map((w,i)=>[10+i*(280/6),88-w.n/max*70] as const),line=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
 const hr=new Date().getHours(),greet=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
 const stats:[string,string|number,typeof Users,string,string][]=[['Members',members,Users,'Members','c1'],['Given this month','GH₵ '+given.toLocaleString('en-GH',{maximumFractionDigits:0}),HandCoins,'Giving','c2'],['Healing bookings',bookings,Sparkles,'Activities','c3'],['Questions waiting',waitingQs,MessageCircle,'Ask Rev. Dr. Seth','c4']];
 const quick:[string,typeof Users,string][]=[['Go live',Mic,'Podcast Studio'],['New post',Megaphone,'Posts'],['Add event',CalendarDays,'Activities'],['Gallery',Images,'Gallery'],['Members',Users,'Members']];
 return <div className="ad-dash">
  <header className="ad-hello"><div><small>{greet},</small><h2>Admin 👋</h2><p>Here&apos;s what&apos;s happening at EMI today.</p></div>{live&&<button className="ad-live" onClick={()=>open('Podcast Studio')}><i/> Live now</button>}</header>
  <button className="ad-progress" onClick={()=>open(todo.find(x=>!x.done)?.go||'Dashboard')}><span className="ad-ring" style={{['--p' as string]:pct+'%'} as React.CSSProperties}><b>{pct}%</b></span><span className="grow"><small>Today&apos;s ministry progress</small><strong>{doneN} of {todo.length} tasks done</strong><em>{pct===100?'Everything is in order. Well done!':'Keep going, you are doing great!'}</em></span><ChevronRight size={18}/></button>
  <div className="ad-stats">{stats.map(([l,v,I,go,c])=><button key={l} className={'ad-stat '+c} onClick={()=>open(go)}><span className="ad-chip"><I size={18}/></span><span><small>{l}</small><strong>{v}</strong></span></button>)}</div>
  <h3 className="ad-h">Quick actions</h3>
  <div className="ad-quick">{quick.map(([l,I,go],k)=><button key={l} onClick={()=>open(go)}><span className={'ad-qi q'+k}><I size={20}/></span>{l}</button>)}</div>
  <div className="ad-h-row"><h3 className="ad-h">Today&apos;s tasks</h3><small>{doneN}/{todo.length}</small></div>
  <div className="ad-tasks">{todo.map(x=><button key={x.t} className={x.done?'done':''} onClick={()=>open(x.go)}><span className="ad-tick">{x.done&&<Check size={14}/>}</span><span className="grow"><strong>{x.t}</strong><small>{x.s}</small></span><ChevronRight size={16}/></button>)}</div>
  <section className="ad-chart"><div className="ad-h-row"><h3 className="ad-h">Member engagement</h3><small>This week</small></div>
   <svg viewBox="0 0 300 110" role="img" aria-label="Member activity over the last seven days"><defs><linearGradient id="adg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ccfa35" stopOpacity=".35"/><stop offset="1" stopColor="#ccfa35" stopOpacity="0"/></linearGradient></defs>{[18,53,88].map(y=><line key={y} x1="10" x2="290" y1={y} y2={y} stroke="#ffffff12"/>)}<path d={line+' L290 88 L10 88 Z'} fill="url(#adg)"/><path d={line} fill="none" stroke="#ccfa35" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>{pts.map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r="3.5" fill="#132a1e" stroke="#ccfa35" strokeWidth="2"/>)}{week.map((w,i)=><text key={w.k} x={10+i*(280/6)} y="104" textAnchor="middle" fontSize="9" fill="#9fb59a">{w.l}</text>)}</svg>
   <p className="ad-trend"><TrendingUp size={15}/> {week.reduce((t,w)=>t+w.n,0)} interactions recorded this week</p>
  </section>
  <div className="m3-admin-block">
  <div className="m3-tiles">{tiles.map(([label,value,sub,Icon,to])=><button key={label} className="m3-tile" onClick={()=>open(to)}><Icon size={19}/><strong>{value}</strong><span>{label}</span><small>{sub}</small></button>)}</div>
  <div className="m3-grid2">
   <section className="m3-card"><h3><Radio size={17}/> Podcasts & livestreams</h3>
    {live?<button className="m3-row-main live" onClick={()=>open('Podcast Studio')}><strong><i className="m3-live-dot"/> {live.title} is live</strong><small>{db.rooms.find(r=>r.id==='live')?.listeners.length||0} listening</small></button>:nextPod?<button className="m3-row-main" onClick={()=>open('Podcast Studio')}><strong>Next podcast: {nextPod.title}</strong><small>{fmt(nextPod.scheduledFor)}</small></button>:<p className="muted">No podcasts scheduled.</p>}
    {nextStream&&<button className="m3-row-main" onClick={()=>open('Livestreams')}><strong>{nextStream.status==='Live'?'Live now: ':'Next livestream: '}{nextStream.title}</strong><small>{fmt(nextStream.scheduledFor)}</small></button>}
   </section>
   <section className="m3-card"><h3><CalendarDays size={17}/> Upcoming events</h3>{events.length?events.map(e=><button className="m3-row-main" key={e.id} onClick={()=>open('Activities')}><strong>{e.title}</strong><small>{new Date(e.date+'T12:00:00').toLocaleDateString('en-GH',{weekday:'short',month:'short',day:'numeric'})} · {e.time||'10:00'}</small></button>):<p className="muted">No upcoming events.</p>}</section>
   <section className="m3-card"><h3><Cake size={17}/> Birthdays this week</h3>{bdays.length?bdays.map(c=><button className="m3-row-main" key={c.id} onClick={()=>open('Birthdays')}><strong>{c.name}</strong><small>{c.inDays===0?'Today':c.inDays===1?'Tomorrow':'In '+c.inDays+' days'}{!c.visible?' · private':''}</small></button>):<p className="muted">No birthdays this week.</p>}</section>
   <section className="m3-card"><h3><Activity size={17}/> Recent activity</h3>{recent.length?recent.map((r,i)=><button className="m3-row-main" key={i} onClick={()=>open(r.go)}><strong>{r.t}</strong><small>{r.s}</small></button>):<p className="muted">Nothing new.</p>}{reports>0&&<p className="m3-error">{reports} report{reports>1?'s':''} need review.</p>}</section>
  </div>
 </div>
 </div>
}

export function AdminMembers({db,notify}:{db:Database;notify:(s:string)=>void}){
 const [q,setQ]=useState(''),[status,setStatus]=useState('All'),[role,setRole]=useState('All'),[open,setOpen]=useState<string|null>(null);
 const list=db.members.filter(m=>(m.name+' '+(m.email||'')+' '+(m.phone||'')).toLowerCase().includes(q.toLowerCase())&&(status==='All'||(m.status||'Active')===status)&&(role==='All'||m.role===role));
 const set=(id:string,fn:(m:Member)=>void)=>{try{admin()}catch{return notify('Only admins can edit members')}service.mutate(d=>{const m=d.members.find(x=>x.id===id);if(m)fn(m)})};
 const m=db.members.find(x=>x.id===open);
 return <div className="m3-admin-block">
  <div className="am-head"><div><h2>Members</h2><small>{db.members.length} signed up in the app</small></div></div>
  <div className="m3-filters"><label className="m3-searchbox"><Search size={16}/><input placeholder="Search name, email or phone" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search members"/></label>
   <select aria-label="Filter by status" value={status} onChange={e=>setStatus(e.target.value)}><option value="All">All statuses</option>{STATUSES.map(s=><option key={s}>{s}</option>)}</select>
   <select aria-label="Filter by role" value={role} onChange={e=>setRole(e.target.value)}><option value="All">All roles</option><option>Member</option><option>Admin</option></select></div>
  <p className="muted small">{list.length} shown</p>
  {list.map(x=><button className="m3-row m3-row-btn" key={x.id} onClick={()=>setOpen(x.id)}><span className="m3-avatar">{initials(x.name)}</span><span className="grow"><strong>{x.name}</strong><small>{x.role} · {x.status||'Active'}{x.birthday?' · 🎂 '+new Date('2000-'+x.birthday.slice(-5)+'T12:00:00').toLocaleDateString('en-GH',{month:'short',day:'numeric'}):''}</small></span><span className={'m3-status '+(x.status||'Active').toLowerCase()}>{x.status||'Active'}</span><ChevronRight size={16}/></button>)}
  {m&&<div className="m3-sheet" role="dialog" aria-label={'Member profile: '+m.name}><div className="m3-sheet-body">
   <div className="m3-dialog-head"><h2>{m.name}</h2><button aria-label="Close" onClick={()=>setOpen(null)}><X size={20}/></button></div>
   <div className="m3-profile-head"><span className="m3-avatar big">{initials(m.name)}</span><div><strong>{m.role}</strong><small>Joined {m.joined||'—'}</small></div></div>
   <label>Full name<input value={m.name} onChange={e=>set(m.id,x=>{x.name=e.target.value})}/></label>
   <div className="form-grid"><label>Email<input type="email" value={m.email||''} onChange={e=>set(m.id,x=>{x.email=e.target.value})}/></label><label>Phone<input type="tel" value={m.phone||''} onChange={e=>set(m.id,x=>{x.phone=e.target.value})}/></label></div>
   <div className="form-grid"><label>Role<select value={m.role} onChange={e=>set(m.id,x=>{x.role=e.target.value as Role})}><option>Member</option><option>Admin</option></select></label><label>Status<select value={m.status||'Active'} onChange={e=>set(m.id,x=>{x.status=e.target.value as MemberStatus})}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></label></div>
   <div className="form-grid"><label>Birthday<input type="date" value={m.birthday?'2000-'+m.birthday.slice(-5):''} onChange={e=>set(m.id,x=>{x.birthday=e.target.value?e.target.value.slice(5):undefined})}/></label><label>Branch<input value={m.branch||''} onChange={e=>set(m.id,x=>{x.branch=e.target.value})}/></label></div>
   <label className="choice"><input type="checkbox" checked={m.showBirthday!==false} onChange={e=>set(m.id,x=>{x.showBirthday=e.target.checked})}/> Celebrate birthday publicly</label>
   <p className="muted small">Demo data only. Use fictional details.</p>
   <div className="m3-dialog-actions"><button className="btn secondary danger-text" onClick={()=>{if(confirm('Remove '+m.name+' from the member list?')){service.mutate(d=>{d.members=d.members.filter(x=>x.id!==m.id)});setOpen(null);notify('Member removed')}}}><Trash2 size={16}/> Remove</button><button className="btn" onClick={()=>{setOpen(null);notify('Member saved')}}>Done</button></div>
  </div></div>}
 </div>
}

/** Posts = announcements shown in Notifications and on Home. Pinned posts stay at the top of Home. */
export function AdminPosts({db,notify}:{db:Database;notify:(s:string)=>void}){
 const [edit,setEdit]=useState<Content|null>(null),[emoji,setEmoji]=useState(false),[verseOpen,setVerseOpen]=useState(false);const bodyRef=React.useRef<HTMLTextAreaElement>(null);
 const insertBody=(t:string)=>{if(!edit)return;const el=bodyRef.current;const p=el?.selectionStart??edit.body.length;setEdit({...edit,body:edit.body.slice(0,p)+t+edit.body.slice(p)});requestAnimationFrame(()=>{el?.focus();el?.setSelectionRange(p+t.length,p+t.length)})};
 const posts=[...db.content.announcements].sort((a,b)=>Number(!!b.featured)-Number(!!a.featured)||b.date.localeCompare(a.date));
 const save=()=>{if(!edit)return;if(!edit.title.trim()||!edit.body.trim())return notify('Add a title and message');try{service.publish('announcements',{...edit,title:edit.title.trim(),body:edit.body.trim()})}catch{return notify('Only admins can post')}setEdit(null);notify('Post saved')};
 const toggle=(c:Content,key:'published'|'featured')=>{try{service.publish('announcements',{...c,[key]:!c[key]})}catch{notify('Only admins can post')}};
 return <div className="m3-admin-block">
  <div className="between"><h2>Posts</h2><button className="btn" onClick={()=>setEdit({id:uid(),title:'',body:'',date:new Date().toISOString().slice(0,10),published:true})}><Plus size={17}/> New post</button></div>
  <p className="muted small">Posts appear in members’ notifications and the Church updates section on Home. Pin a post to keep it at the top. Schedule a post by choosing a future date.</p>
  {edit&&<div className="m3-card"><label>Title<input value={edit.title} onChange={e=>setEdit({...edit,title:e.target.value})}/></label><label>Message<textarea ref={bodyRef} value={edit.body} onChange={e=>setEdit({...edit,body:e.target.value})}/></label><div className="ap-tools"><button type="button" className="ap-tool" aria-expanded={emoji} onClick={()=>setEmoji(v=>!v)}><Smile size={18}/> Emoji</button><AttachMenu className="ap-tool" size={18} label="Attach" onAttach={a=>setEdit(e=>e?{...e,attachments:[...(e.attachments||[]),a]}:e)} onVerse={()=>setVerseOpen(true)} onError={notify}/><small>Add photos, PDFs, links or a Bible verse</small></div>{emoji&&<ChatPicker emojiOnly onEmoji={insertBody}/>}<AttachmentStrip items={edit.attachments||[]} onRemove={id=>setEdit({...edit,attachments:(edit.attachments||[]).filter(a=>a.id!==id)})}/>{verseOpen&&<VersePicker title="Add a verse" shareLabel="Add to post" onClose={()=>setVerseOpen(false)} onShare={v=>{insertBody((edit.body?'\n\n':'')+'“'+v.text+'” — '+v.ref+' ('+v.version+')');setVerseOpen(false)}}/>}<div className="form-grid"><label>Publish date<input type="date" value={edit.date} onChange={e=>setEdit({...edit,date:e.target.value})}/></label><label className="choice"><input type="checkbox" checked={!!edit.featured} onChange={e=>setEdit({...edit,featured:e.target.checked})}/> Pin to Home</label></div><label className="choice"><input type="checkbox" checked={edit.published} onChange={e=>setEdit({...edit,published:e.target.checked})}/> Published</label><div className="m3-dialog-actions"><button className="btn secondary" onClick={()=>setEdit(null)}>Cancel</button><button className="btn" onClick={save}>Save post</button></div></div>}
  {posts.map(c=><div className="m3-row" key={c.id}><span className="m3-avatar"><Megaphone size={16}/></span><span className="grow"><strong>{c.featured&&<Pin size={13}/>} {c.title}</strong><small>{c.attachments?.length?'📎 '+c.attachments.length+' · ':''}{c.published?(c.date>new Date().toISOString().slice(0,10)?'Scheduled for '+c.date:'Live · '+c.date):'Unpublished'}</small></span>
   <button className="icon-button" aria-label={c.featured?'Unpin':'Pin to Home'} onClick={()=>toggle(c,'featured')}><Pin size={16} fill={c.featured?'currentColor':'none'}/></button>
   <button className="icon-button" aria-label={c.published?'Unpublish':'Publish'} onClick={()=>toggle(c,'published')}>{c.published?<Eye size={17}/>:<EyeOff size={17}/>}</button>
   <button className="text-button" onClick={()=>setEdit(c)}>Edit</button>
   <button className="icon-button" aria-label={'Delete '+c.title} onClick={()=>{if(confirm('Delete this post?'))service.deleteContent('announcements',c.id)}}><Trash2 size={16}/></button></div>)}
 </div>
}

/** Church activities: events, ministry requests (volunteer, pastoral care, new believers) and outreach. */
export function AdminActivities({db,notify,openContent}:{db:Database;notify:(s:string)=>void;openContent:()=>void}){
 const today=new Date().toISOString().slice(0,10);
 const upcoming=db.content.events.filter(e=>e.date>=today).sort((a,b)=>a.date.localeCompare(b.date)),past=db.content.events.filter(e=>e.date<today);
 const requests=db.user.journey.requests,outreach=db.user.journey.outreach;
 const rsvps=(id:string)=>(db.user.rsvps.includes(id)?1:0)+((id.charCodeAt(id.length-1)*7)%23);
 return <div className="m3-admin-block">
  <div className="between"><h2>Church activities</h2><button className="btn" onClick={openContent}><Plus size={17}/> New event</button></div>
  <h3>Upcoming events ({upcoming.length})</h3>
  {upcoming.map(e=><div className="m3-row" key={e.id}><span className="m3-avatar"><CalendarDays size={16}/></span><span className="grow"><strong>{e.title}</strong><small>{e.date} · {e.time||'10:00'} · {e.location||'Location TBC'} · ~{rsvps(e.id)} RSVPs (demo)</small></span><button className="text-button" onClick={()=>{try{service.publish('events',{...e,published:!e.published})}catch{notify('Only admins can edit events')}}}>{e.published?'Unpublish':'Publish'}</button></div>)}
  {past.length>0&&<details className="m3-more"><summary>Past events ({past.length})</summary>{past.map(e=><div className="m3-row" key={e.id}><span className="grow"><strong>{e.title}</strong><small>{e.date}</small></span></div>)}</details>}
  <h3>Healing line bookings &amp; ministry requests ({requests.length})</h3>
  {requests.length?requests.map(r=><div className="m3-row" key={r.id}><span className="grow"><strong>{r.type} · {r.name}</strong><small>{r.slot?r.session+' · '+r.mode+' · '+r.slot+(r.phone?' · '+r.phone:'')+' · ':''}{r.detail} · {r.date}</small></span><select aria-label="Request status" value={r.status} onChange={e=>service.profile(u=>{const x=u.journey.requests.find(y=>y.id===r.id);if(x)x.status=e.target.value as typeof r.status})}><option>Submitted</option><option>Contacted</option><option>Completed</option></select></div>):<p className="muted">No requests yet. Requests and healing &amp; miracle line bookings appear here.</p>}
  <h3>Outreach follow-up ({outreach.filter(o=>o.followed).length}/{outreach.length})</h3>
  {outreach.length?outreach.map(o=><label className="m3-row" key={o.id}><span className="grow"><strong>{o.name}</strong><small>{o.detail}</small></span><input type="checkbox" checked={o.followed} onChange={e=>service.profile(u=>{const x=u.journey.outreach.find(y=>y.id===o.id);if(x)x.followed=e.target.checked})}/> Followed up</label>):<p className="muted">No outreach contacts recorded.</p>}
 </div>
}

/** Livestreams: schedule YouTube services, go live (shows the live banner to everyone), end and keep replays. */
export function AdminLivestreams({db,notify}:{db:Database;notify:(s:string)=>void}){
 const list=[...(db.livestreams||[])].sort((a,b)=>(a.status==='Live'?-1:0)-(b.status==='Live'?-1:0)||a.scheduledFor.localeCompare(b.scheduledFor));
 const [edit,setEdit]=useState<Livestream|null>(null),[link,setLink]=useState('');
 const start=(l:Livestream)=>{const id=l.youtubeId;if(!id)return notify('Add the YouTube live link first (Edit)');try{admin()}catch{return}service.mutate(d=>{for(const x of d.livestreams||[])if(x.status==='Live'&&x.id!==l.id)x.status='Ended';const x=d.livestreams?.find(y=>y.id===l.id);if(x)x.status='Live';d.liveBroadcast={id,title:l.title};d.notifications=[{id:'stream:'+l.id+':'+Date.now(),kind:'general',title:l.title+' is streaming now',body:'Tap to watch the live service.',audience:'Everyone',date:new Date().toISOString(),read:['me'],link:{name:'broadcast'}},...(d.notifications||[])]});notify('Livestream is live')};
 const end=(l:Livestream)=>{service.mutate(d=>{const x=d.livestreams?.find(y=>y.id===l.id);if(x){x.status='Ended';x.replayId=x.replayId||x.youtubeId}if(d.liveBroadcast?.id===l.youtubeId)delete d.liveBroadcast});notify('Livestream ended. Replay kept.')};
 const save=()=>{if(!edit)return;if(!edit.title.trim())return notify('Add a title');const id=link.trim()?youtubeIdFrom(link):edit.youtubeId;if(link.trim()&&!id)return notify('That YouTube link was not recognised');service.mutate(d=>{d.livestreams=[{...edit,title:edit.title.trim(),youtubeId:id||undefined},...(d.livestreams||[]).filter(x=>x.id!==edit.id)]});setEdit(null);setLink('');notify('Livestream saved')};
 return <div className="m3-admin-block">
  <div className="between"><h2>Livestreams</h2><button className="btn" onClick={()=>{const d=new Date(Date.now()+86400000);d.setMinutes(0,0,0);setEdit({id:'ls-'+uid(),title:'',description:'',scheduledFor:d.toISOString(),status:'Scheduled'});setLink('')}}><Plus size={17}/> Schedule livestream</button></div>
  <p className="muted small">Livestreams play from EMI Global’s YouTube channel. Going live shows a live banner and notification to everyone in the app.</p>
  {edit&&<div className="m3-card"><label>Title<input value={edit.title} onChange={e=>setEdit({...edit,title:e.target.value})}/></label><label>Description<textarea value={edit.description} onChange={e=>setEdit({...edit,description:e.target.value})}/></label><label>Date & time<input type="datetime-local" value={(()=>{const d=new Date(edit.scheduledFor);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)})()} onChange={e=>{const d=new Date(e.target.value);if(!isNaN(+d))setEdit({...edit,scheduledFor:d.toISOString()})}}/></label><label>YouTube live link (can be added later)<input value={link||edit.youtubeId||''} onChange={e=>setLink(e.target.value)} placeholder="https://youtube.com/live/…"/></label><div className="m3-dialog-actions"><button className="btn secondary" onClick={()=>setEdit(null)}>Cancel</button><button className="btn" onClick={save}>Save</button></div></div>}
  {list.map(l=><div className={'studio-session '+l.status.toLowerCase()} key={l.id}><span className="m3-avatar"><Tv size={17}/></span><div className="grow"><strong>{l.title}</strong><small>{l.status==='Live'?'LIVE NOW':l.status} · {fmt(l.scheduledFor)}{l.youtubeId?'':' · no YouTube link yet'}</small>
   <div className="studio-session-actions">{l.status==='Scheduled'&&<button className="text-button strong" onClick={()=>start(l)}><Radio size={15}/> Go live</button>}{l.status==='Live'&&<button className="text-button strong" onClick={()=>end(l)}><Square size={13} fill="currentColor"/> End</button>}{l.status==='Ended'&&l.replayId&&<a className="text-button" href={'https://www.youtube.com/watch?v='+l.replayId} target="_blank" rel="noreferrer">Watch replay</a>}<button className="text-button" onClick={()=>{setEdit(l);setLink('')}}>Edit</button><button className="text-button" onClick={()=>{if(confirm('Delete this livestream?'))service.mutate(d=>{d.livestreams=(d.livestreams||[]).filter(x=>x.id!==l.id)})}}>Delete</button></div></div></div>)}
  {!list.length&&<p className="muted">No livestreams scheduled.</p>}
 </div>
}
