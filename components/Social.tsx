'use client';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Search,Phone,Plus,Send,Mic,Smile,X,Reply,Heart,Trash2,Flag,Shield,Check,CheckCheck,ChevronRight,Users,HandHeart,Radio,Sparkles,Clock,UserPlus,LogOut,Image as ImageIcon,Paperclip,Camera,Play,Pause,MessageCircle,Forward,Share2} from 'lucide-react';
import {service,uid,toggle} from '@/lib/service';
import {ArrowLeft,Search as Find} from 'lucide-react';
import {OncePhoto,OnceRing} from './OnceMedia';
import {ChatPicker} from './ChatExtras';
import {AttachMenu,AttachmentStrip,MessageExtras,VersePicker,Linkify} from './Attachments';
import type {Attachment,SharedVerse} from '@/lib/types';
import type {Database,Group,Message,Role} from '@/lib/types';

type Go=(name:string,id?:string)=>void;
const nameOf=(db:Database,id:string)=>id==='me'?'You':id==='Anonymous'?'Anonymous':db.members.find(m=>m.id===id)?.name||id;
const initials=(n:string)=>n.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]?.toUpperCase()).join('')||'?';
const PALETTE=['#ccfa35','#7fd8a6','#f2b35d','#8cc4ff','#ff9bb0','#c7a6ff','#5fd1d0','#f5d76e'];
export const tone=(s:string)=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return PALETTE[h%PALETTE.length]};
const hhmm=(iso:string)=>new Date(iso).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
const dayLabel=(iso:string)=>{const d=new Date(iso),t=new Date();const y=new Date(Date.now()-864e5);if(d.toDateString()===t.toDateString())return 'Today';if(d.toDateString()===y.toDateString())return 'Yesterday';return d.toLocaleDateString('en-GH',{weekday:'long',day:'numeric',month:'short'})};
const listTime=(iso?:string)=>{if(!iso)return '';const d=new Date(iso);return d.toDateString()===new Date().toDateString()?hhmm(iso):d.toLocaleDateString('en-GB',{day:'2-digit',month:'2-digit'})};
const fmt=(s:string)=>s.split(/(\*\*[^*]+\*\*|\*[^*]+\*|~~[^~]+~~|@[A-Z][\w]*(?: [A-Z][\w]*)?)/g).map((x,i)=>x.startsWith('**')?<strong key={i}>{x.slice(2,-2)}</strong>:x.startsWith('~~')?<s key={i}>{x.slice(2,-2)}</s>:x.startsWith('*')&&x.endsWith('*')&&x.length>2?<em key={i}>{x.slice(1,-1)}</em>:x.startsWith('@')?<b key={i} className="wa-mention">{x}</b>:<React.Fragment key={i}><Linkify text={x}/></React.Fragment>);

export function Avatar({name,size=48}:{name:string;size?:number}){return <span className="wa-avatar" style={{width:size,height:size,fontSize:size*.36,background:tone(name)+'26',color:tone(name)}}>{initials(name)}</span>}

export const openDirect=(db:Database,memberId:string,go:Go)=>{const id='dm-'+memberId;if(!db.groups.some(g=>g.id===id)){const m=db.members.find(x=>x.id===memberId);service.mutate(d=>{if(!d.groups.some(g=>g.id===id))d.groups.push({id,name:m?.name||'Member',description:'',members:['me',memberId],admins:[],messages:[],direct:memberId})})}go('group',id)};
/** A church group is easy to tell from a person: a rounded square with its own colour. */
export function GroupFace({name,size=50}:{name:string;size?:number}){const [a,b]=[['#5E8C3A','#2F5A2A'],['#C98F2E','#7A5214'],['#2E8C86','#165450'],['#7A5CC0','#432E78'],['#BE5A4A','#73291F']][[...name].reduce((n,x)=>n+x.charCodeAt(0),0)%5];return <span className="wa-group-face" style={{width:size,height:size,borderRadius:size*.34,background:`linear-gradient(${a},${b})`}}><Users size={size*.48}/></span>}
/* ---------------- Chats list ---------------- */
export function ChatsList({db,role,go,startCall}:{db:Database;role:Role|null;go:Go;startCall:(s:string)=>void}){
 const [q,setQ]=useState(''),[filter,setFilter]=useState<'All'|'Unread'|'Groups'|'Direct'>('All'),[picker,setPicker]=useState(false),[creating,setCreating]=useState(false),[name,setName]=useState(''),[desc,setDesc]=useState('');
 const unread=(g:Group)=>Math.max(0,g.messages.length-(db.user.seen[g.id]||0));
 const groups=useMemo(()=>[...db.groups].sort((a,b)=>(b.messages.at(-1)?.date||'').localeCompare(a.messages.at(-1)?.date||'')).filter(g=>g.name.toLowerCase().includes(q.toLowerCase())||g.messages.some(m=>m.text.toLowerCase().includes(q.toLowerCase()))).filter(g=>!g.direct||g.messages.length>0||filter==='Direct').filter(g=>filter==='All'||(filter==='Unread'?unread(g)>0:filter==='Direct'?!!g.direct:!g.direct)),[db.groups,db.user.seen,q,filter]);// eslint-disable-line react-hooks/exhaustive-deps
 return <div className="wa-list">
  <div className="wa-list-head"><h1>Chats</h1><span className="wa-head-actions"><button className="wa-icon-btn" aria-label="New message" onClick={()=>setPicker(true)}><MessageCircle size={20}/></button>{role==='Admin'&&<button className="wa-icon-btn" aria-label="New group" onClick={()=>setCreating(v=>!v)}>{creating?<X size={20}/>:<Plus size={20}/>}</button>}</span></div>
  <label className="wa-search"><Search size={18}/><input placeholder="Search chats and messages" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search chats"/></label>
  <div className="wa-chips">{(['All','Unread','Groups','Direct'] as const).map(f=><button key={f} className={filter===f?'on':''} onClick={()=>setFilter(f)}>{f==='Direct'?'People':f}{f==='Unread'&&db.groups.some(g=>unread(g)>0)?' '+db.groups.filter(g=>unread(g)>0).length:''}</button>)}</div>
  {creating&&role==='Admin'&&<form className="wa-new" onSubmit={e=>{e.preventDefault();if(!name.trim())return;const id=uid();service.mutate(d=>d.groups.push({id,name:name.trim(),description:desc.trim(),members:['me'],admins:['me'],messages:[]}));setCreating(false);setName('');setDesc('');go('group',id)}}><strong>New group</strong><input required placeholder="Group name" value={name} onChange={e=>setName(e.target.value)}/><input placeholder="Description (optional)" value={desc} onChange={e=>setDesc(e.target.value)}/><button className="btn" type="submit">Create group</button></form>}
  {([['Groups',groups.filter(g=>!g.direct)],['People',groups.filter(g=>g.direct)]] as const).map(([title,rows])=>rows.length?<section key={title}><h2 className="wa-title">{title}</h2><div className="wa-rows">{rows.map(g=>{const last=g.messages.at(-1),n=unread(g),joined=g.members.includes('me');return <button key={g.id} className="wa-row" onClick={()=>go('group',g.id)}>
   {g.direct?<Avatar name={g.name} size={50}/>:<GroupFace name={g.name}/>}
   <span className="wa-row-main"><span className="wa-row-top"><strong>{g.name}</strong><small className={n?'fresh':''}>{listTime(last?.date)}</small></span>
   <span className="wa-row-bottom"><span className="wa-preview">{last?<>{last.author==='me'&&<CheckCheck size={15} className="wa-tick"/>}{last.author!=='me'&&!g.direct&&<b>{nameOf(db,last.author).split(' ')[0]}: </b>}{last.audio?'🎤 Voice note':last.verse&&!last.text?'📖 '+last.verse.ref:last.attachments?.length&&!last.text?(last.attachments[0].kind==='pdf'?'📄 '+last.attachments[0].name:last.attachments[0].kind==='link'?'🔗 '+last.attachments[0].name:'📷 Photo'):last.once?'📷 View once photo':last.image&&!last.text?'📷 Photo':last.text}</>:<em>{joined?'No messages yet':'Tap to join this group'}</em>}</span>{n>0&&<span className="wa-badge">{n}</span>}{!joined&&!g.direct&&<span className="wa-join-tag">Join</span>}</span></span>
  </button>})}</div></section>:null)}{!groups.length&&<p className="wa-empty">No chats match.</p>}
  <details className="wa-directory"><summary><Users size={17}/> Members ({db.members.length}) <ChevronRight size={16}/></summary>{db.members.slice(0,12).map(m=><div className="wa-member" key={m.id}><Avatar name={m.name} size={40}/><span className="grow"><strong>{m.name}</strong><small>{m.role}</small></span><button className="wa-icon-btn" aria-label={'Message '+m.name} onClick={()=>openDirect(db,m.id,go)}><MessageCircle size={18}/></button><button className="wa-icon-btn" aria-label={'Call '+m.name} onClick={()=>startCall(m.name)}><Phone size={18}/></button></div>)}</details>
  {picker&&<div className="wa-sheet-wrap" onClick={()=>setPicker(false)}><div className="wa-sheet" onClick={e=>e.stopPropagation()} role="dialog" aria-label="New message"><span className="lr-grip"/><h2>New message</h2>{db.members.filter(m=>m.id!=='me').map(m=><button className="wa-member wa-pick" key={m.id} onClick={()=>{setPicker(false);openDirect(db,m.id,go)}}><Avatar name={m.name} size={40}/><span className="grow"><strong>{m.name}</strong><small>{m.role}</small></span><MessageCircle size={18}/></button>)}</div></div>}
 </div>
}

/* ---------------- Group conversation ---------------- */
export function GroupChat({db,group,role,startCall,back}:{back:()=>void;db:Database;group:Group;role:Role|null;startCall:(s:string)=>void}){
 const [reply,setReply]=useState<Message|null>(null),[info,setInfo]=useState(false),[menu,setMenu]=useState<string|null>(null),[add,setAdd]=useState(''),[finding,setFinding]=useState(false),[find,setFind]=useState('');
 const canManage=role==='Admin'||group.admins.includes('me'),joined=group.members.includes('me');
 const list=useRef<HTMLDivElement>(null);
 useEffect(()=>{if((db.user.seen[group.id]||0)!==group.messages.length)service.profile(u=>{u.seen[group.id]=group.messages.length})},[group.id,group.messages.length,db.user.seen]);
 useEffect(()=>{list.current?.scrollTo({top:list.current.scrollHeight,behavior:'smooth'})},[group.messages.length]);
 const msgs=group.messages.filter(m=>!db.user.blocked.includes(m.author)&&(!find||m.text.toLowerCase().includes(find.toLowerCase())));
 const answer=(id:string,emoji:string)=>{mutateMsg(id,x=>{const a={...x.answers};if(a.me===emoji)delete a.me;else a.me=emoji;x.answers=a;x.reactions=x.reactions.filter(r=>r!=='me')});setMenu(null)};
 const swipe=useRef<{id:string;x:number;y:number}|null>(null),[slid,setSlid]=useState<{id:string;by:number}|null>(null);
 const mutateMsg=(id:string,fn:(m:Message)=>void)=>service.mutate(d=>{const m=d.groups.find(g=>g.id===group.id)?.messages.find(x=>x.id===id);if(m)fn(m)});
 const online=group.members.filter(id=>id!=='me').slice(0,3).map(id=>nameOf(db,id).split(' ')[0]);const [fwd,setFwd]=useState<Message|null>(null);const direct=!!group.direct;
 return <div className="wa-chat">
  <div className="wa-chat-top"><button className="wa-back" aria-label="Go back" onClick={back}><ArrowLeft size={22}/></button><button className="wa-chat-head" onClick={()=>setInfo(true)} aria-label="Group info">{direct?<Avatar name={group.name} size={42}/>:<GroupFace name={group.name} size={42}/>}<span className="grow"><strong>{group.name}</strong><small>{direct?'Direct message':online.join(', ')+(group.members.length>4?' +'+(group.members.length-4)+' more':'')}</small></span><span className="wa-icon-btn" role="button" aria-label="Group call" onClick={e=>{e.stopPropagation();startCall(group.name)}}><Phone size={20}/></span></button><button className="wa-icon-btn" aria-label={finding?'Close search':'Search this chat'} onClick={()=>{setFinding(v=>!v);setFind('')}}>{finding?<X size={20}/>:<Find size={20}/>}</button></div>
  {finding&&<label className="wa-search wa-find"><Find size={17}/><input autoFocus aria-label="Search this chat" placeholder="Search this chat" value={find} onChange={e=>setFind(e.target.value)}/></label>}
  <div className="wa-thread" ref={list} role="log" aria-label="Messages">
   <div className="wa-system"><Shield size={12}/> Messages are visible to group members. Be kind and encouraging.</div>
   {msgs.map((m,i)=>{const mine=m.author==='me',prev=msgs[i-1],newDay=!prev||dayLabel(prev.date)!==dayLabel(m.date),chain=prev&&prev.author===m.author&&!newDay,quoted=m.reply?group.messages.find(x=>x.id===m.reply):undefined;return <React.Fragment key={m.id}>
    {newDay&&<div className="wa-day"><span>{dayLabel(m.date)}</span></div>}
    <div className={'wa-msg'+(mine?' mine':'')+(chain?' chain':'')} style={slid?.id===m.id?{transform:`translateX(${slid.by}px)`}:undefined} onTouchStart={e=>{swipe.current={id:m.id,x:e.touches[0].clientX,y:e.touches[0].clientY}}} onTouchMove={e=>{const s=swipe.current;if(!s)return;const by=e.touches[0].clientX-s.x;if(Math.abs(e.touches[0].clientY-s.y)>30){swipe.current=null;setSlid(null)}else if(by>10)setSlid({id:m.id,by:Math.min(70,by)})}} onTouchEnd={()=>{if(slid&&slid.by>48)setReply(m);swipe.current=null;setSlid(null)}}>
     {!mine&&!chain&&<Avatar name={nameOf(db,m.author)} size={30}/>}
     <div className="wa-bubble" onClick={()=>setMenu(menu===m.id?null:m.id)}>
      {!mine&&!chain&&!direct&&<span className="wa-author" style={{color:tone(nameOf(db,m.author))}}>{nameOf(db,m.author)}</span>}
      {m.forwarded&&<span className="wa-fwd"><Forward size={12}/> Forwarded</span>}{quoted&&<span className="wa-quote" style={{borderColor:tone(nameOf(db,quoted.author))}}><b style={{color:tone(nameOf(db,quoted.author))}}>{nameOf(db,quoted.author)}</b>{quoted.text.slice(0,90)}</span>}
      {m.image&&m.once?<OncePhoto src={m.image} mine={mine} opened={!!m.opened?.length} by={nameOf(db,m.author)} onOpen={()=>mutateMsg(m.id,x=>{x.opened=['me']})}/>:m.image&&<img className="wa-photo" src={m.image} alt="Shared photo"/>}{m.audio&&<VoiceNote src={m.audio} secs={m.audioSecs||0}/>}
      <MessageExtras attachments={m.attachments} verse={m.verse} text={m.text}/>{m.text&&<span className="wa-text">{fmt(m.text)}</span>}
      <span className="wa-meta">{hhmm(m.date)}{mine&&<CheckCheck size={15} className="wa-read"/>}</span>
      {(m.reactions.length>0||Object.keys(m.answers||{}).length>0)&&<span className="wa-react">{[...new Set([...(m.reactions.length?['❤️']:[]),...Object.values(m.answers||{})])].join(' ')}{m.reactions.length+Object.keys(m.answers||{}).length>1?' '+(m.reactions.length+Object.keys(m.answers||{}).length):''}</span>}
     </div>
     {menu===m.id&&<div className="wa-menu" role="menu"><div className="wa-answers">{['❤️','🙏','🔥','🙌','😂','👏'].map(x=><button key={x} aria-label={'Answer with '+x} aria-pressed={m.answers?.me===x} onClick={()=>answer(m.id,x)}>{x}</button>)}</div><button onClick={()=>{setReply(m);setMenu(null)}}><Reply size={16}/> Reply</button><button disabled={m.once} onClick={()=>{setFwd(m);setMenu(null)}}><Forward size={16}/> Forward</button><button onClick={()=>{const text=nameOf(db,m.author)+': '+m.text;if(navigator.share)void navigator.share({text}).catch(()=>{});else void navigator.clipboard?.writeText(text);setMenu(null)}}><Share2 size={16}/> Share outside app</button>{mine||canManage?<button onClick={()=>{service.mutate(d=>{const g=d.groups.find(x=>x.id===group.id)!;g.messages=g.messages.filter(x=>x.id!==m.id)});setMenu(null)}}><Trash2 size={16}/> Delete</button>:null}{!mine&&<><button onClick={()=>{const reason=prompt('Why are you reporting this message?');if(reason)service.mutate(d=>d.reports.push({id:uid(),message:m.text,group:group.name,reason,resolved:false}));setMenu(null)}}><Flag size={16}/> Report</button><button onClick={()=>{service.profile(u=>{if(!u.blocked.includes(m.author))u.blocked.push(m.author)});setMenu(null)}}><Shield size={16}/> Block</button></>}</div>}
    </div>
   </React.Fragment>})}
   {!msgs.length&&<div className="wa-system">No messages yet. Say hello 👋</div>}
  </div>
  {joined?<WaComposer db={db} reply={reply} clear={()=>setReply(null)} onSend={(t,img,extra)=>{service.send(group.id,t,reply?.id,img,extra);setReply(null)}} onVoice={(a,sec)=>{const rid=reply?.id;service.mutate(d=>{const g=d.groups.find(x=>x.id===group.id);if(g)g.messages.push({id:uid(),author:'me',text:'',audio:a,audioSecs:sec,reply:rid,date:new Date().toISOString(),reactions:[]})});setReply(null)}}/>:<button className="wa-join" onClick={()=>service.mutate(d=>{d.groups.find(g=>g.id===group.id)!.members.push('me')})}><UserPlus size={18}/> Join group to chat</button>}
  {fwd&&<div className="wa-sheet-wrap" onClick={()=>setFwd(null)}><div className="wa-sheet" onClick={e=>e.stopPropagation()} role="dialog" aria-label="Forward message"><span className="lr-grip"/><h2>Forward to…</h2><p className="wa-fwd-preview">{fwd.image&&!fwd.text?'📷 Photo':fwd.text.slice(0,120)}</p>
   <h3>Groups</h3>{db.groups.filter(g=>!g.direct&&g.members.includes('me')&&g.id!==group.id).map(g=><button key={g.id} className="wa-member wa-pick" onClick={()=>{service.mutate(d=>{const t=d.groups.find(x=>x.id===g.id);if(t)t.messages.push({id:uid(),author:'me',text:fwd.text,image:fwd.image,attachments:fwd.attachments,verse:fwd.verse,date:new Date().toISOString(),reactions:[],forwarded:true})});setFwd(null);alert('Forwarded to '+g.name)}}><Avatar name={g.name} size={40}/><span className="grow"><strong>{g.name}</strong><small>Group</small></span><Forward size={16}/></button>)}
   <h3>Members</h3>{db.members.filter(m=>m.id!=='me'&&m.id!==group.direct).map(m=><button key={m.id} className="wa-member wa-pick" onClick={()=>{const id='dm-'+m.id;service.mutate(d=>{let t=d.groups.find(x=>x.id===id);if(!t){t={id,name:m.name,description:'',members:['me',m.id],admins:[],messages:[],direct:m.id};d.groups.push(t)}t.messages.push({id:uid(),author:'me',text:fwd.text,image:fwd.image,date:new Date().toISOString(),reactions:[],forwarded:true})});setFwd(null);alert('Sent to '+m.name)}}><Avatar name={m.name} size={40}/><span className="grow"><strong>{m.name}</strong><small>Direct message</small></span><Forward size={16}/></button>)}
  </div></div>}
  {info&&<div className="wa-sheet-wrap" onClick={()=>setInfo(false)}><div className="wa-sheet" onClick={e=>e.stopPropagation()} role="dialog" aria-label="Group info">
   <span className="lr-grip"/><Avatar name={group.name} size={84}/><h2>{group.name}</h2><p className="muted">{direct?'Member':'Group · '+group.members.length+' members'}</p>{group.description&&<p className="wa-desc">{group.description}</p>}
   <div className="wa-info-actions"><button onClick={()=>startCall(group.name)}><Phone size={20}/>Call</button><button onClick={()=>{setInfo(false);(document.querySelector('.wa-input textarea') as HTMLTextAreaElement|null)?.focus()}}><Send size={20}/>Message</button>{joined&&<button onClick={()=>{service.mutate(d=>{const g=d.groups.find(x=>x.id===group.id)!;g.members=g.members.filter(x=>x!=='me')});setInfo(false)}}><LogOut size={20}/>Leave</button>}</div>
   <h3>{group.members.length} members</h3>
   {group.members.map(id=><div className="wa-member" key={id}><Avatar name={nameOf(db,id)} size={40}/><span className="grow"><strong>{nameOf(db,id)}</strong>{group.admins.includes(id)&&<small className="wa-admin-tag">Group admin</small>}</span>{canManage&&id!=='me'&&<><button className="text-button" onClick={()=>service.mutate(d=>{const g=d.groups.find(x=>x.id===group.id)!;g.admins=toggle(g.admins,id)})}>{group.admins.includes(id)?'Remove admin':'Make admin'}</button><button className="wa-icon-btn" aria-label={'Remove '+nameOf(db,id)} onClick={()=>service.mutate(d=>{const g=d.groups.find(x=>x.id===group.id)!;g.members=g.members.filter(m=>m!==id);g.admins=g.admins.filter(m=>m!==id)})}><Trash2 size={16}/></button></>}</div>)}
   {canManage&&<div className="wa-add"><select aria-label="Add member" value={add} onChange={e=>setAdd(e.target.value)}><option value="">Add a member…</option>{db.members.filter(m=>!group.members.includes(m.id)).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select><button className="btn" disabled={!add} onClick={()=>{service.mutate(d=>d.groups.find(g=>g.id===group.id)!.members.push(add));setAdd('')}}>Add</button></div>}
  </div></div>}
 </div>
}

export function WaComposer({db,reply,clear,onSend,onVoice}:{db:Database;reply:Message|null;clear:()=>void;onSend:(t:string,img?:string,extra?:{attachments?:Attachment[];verse?:SharedVerse;once?:boolean})=>void;onVoice:(audio:string,secs:number)=>void}){
 const [text,setText]=useState(''),[image,setImage]=useState<string>(),[atts,setAtts]=useState<Attachment[]>([]),[verse,setVerse]=useState<SharedVerse|null>(null),[bible,setBible]=useState(false),[picker,setPicker]=useState(false),[once,setOnce]=useState(false),[caret,setCaret]=useState(0);
 const [rec,setRec]=useState<null|{start:number}>(null),[secs,setSecs]=useState(0),[recErr,setRecErr]=useState('');const mr=useRef<MediaRecorder|null>(null),chunks=useRef<Blob[]>([]),cancelRef=useRef(false);
 useEffect(()=>{if(!rec)return;const t=setInterval(()=>setSecs(Math.floor((Date.now()-rec.start)/1000)),250);return()=>clearInterval(t)},[rec]);
 const startRec=async()=>{setRecErr('');if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){setRecErr('Voice notes are not supported on this browser.');return}
  try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});const r=new MediaRecorder(stream);chunks.current=[];cancelRef.current=false;
   r.ondataavailable=e=>{if(e.data.size)chunks.current.push(e.data)};
   r.onstop=()=>{stream.getTracks().forEach(t=>t.stop());const start=startRef.current;const dur=Math.max(1,Math.round((Date.now()-start)/1000));if(cancelRef.current||!chunks.current.length)return;const blob=new Blob(chunks.current,{type:r.mimeType||'audio/webm'});if(blob.size>4*1024*1024){setRecErr('That note is too long. Keep it under about 3 minutes.');return}const fr=new FileReader();fr.onload=()=>onVoice(String(fr.result),dur);fr.readAsDataURL(blob)};
   mr.current=r;startRef.current=Date.now();r.start();setSecs(0);setRec({start:Date.now()})}catch{setRecErr('Allow microphone access to record a voice note.')}};
 const startRef=useRef(0);
 const stopRec=(cancel=false)=>{cancelRef.current=cancel;mr.current?.stop();mr.current=null;setRec(null)};
 useEffect(()=>()=>{cancelRef.current=true;mr.current?.stop()},[]);
 const ta=useRef<HTMLTextAreaElement>(null);
 useEffect(()=>{const t=ta.current;if(t){t.style.height='0';t.style.height=Math.min(120,t.scrollHeight)+'px'}},[text]);
 const has=!!(text.trim()||image||atts.length||verse);
 const photos=atts.filter(a=>a.kind==='image'),hasPhoto=!!image||photos.length>0;
 const send=()=>{if(!has)return;if(once&&hasPhoto){[...(image?[image]:[]),...photos.map(a=>a.url)].forEach((src,i)=>onSend(i?'':text.trim(),src,{once:true}));setAtts([]);setImage(undefined);setText('');setVerse(null);setOnce(false);setPicker(false);return}onSend(text.trim(),image,{...(atts.length?{attachments:atts}:{}),...(verse?{verse}:{})});setOnce(false);setText('');setImage(undefined);setAtts([]);setVerse(null);setPicker(false)};
 const before=text.slice(0,caret),m=before.match(/(^|\s)@([\w'’-]*)$/),q=m?m[2].toLowerCase():null;
 const people=q===null?[]:db.members.filter(x=>x.name.toLowerCase().includes(q)).slice(0,6);
 const mention=(name:string)=>{if(!m)return;const start=caret-m[2].length-1;const next=text.slice(0,start)+'@'+name+' '+text.slice(caret);setText(next);const pos=start+name.length+2;setCaret(pos);requestAnimationFrame(()=>{ta.current?.focus();ta.current?.setSelectionRange(pos,pos)})};
 const pickFile=(f?:File)=>{if(!f)return;if(f.size>5*1024*1024)return alert('Choose an image under 5 MB.');const r=new FileReader();r.onload=()=>setImage(String(r.result));r.readAsDataURL(f)};
 const insert=(e:string)=>{const pos=ta.current?.selectionStart??text.length;setText(text.slice(0,pos)+e+text.slice(pos));setCaret(pos+e.length)};
 return <div className="wa-compose">
  {reply&&<div className="wa-replying"><span style={{borderColor:tone(nameOf(db,reply.author))}}><b style={{color:tone(nameOf(db,reply.author))}}>{nameOf(db,reply.author)}</b>{reply.text.slice(0,80)}</span><button aria-label="Cancel reply" onClick={clear}><X size={18}/></button></div>}
  <AttachmentStrip items={atts} verse={verse} onRemove={id=>setAtts(x=>x.filter(a=>a.id!==id))} onRemoveVerse={()=>setVerse(null)}/>
  {hasPhoto&&<button className={'once-choice'+(once?' on':'')} role="checkbox" aria-checked={once} onClick={()=>setOnce(v=>!v)}><OnceRing/>{once?'They can open it once':'View once'}</button>}
  {image&&<div className="wa-replying"><img src={image} alt="Attachment preview"/><button aria-label="Remove photo" onClick={()=>setImage(undefined)}><X size={18}/></button></div>}
  {people.length>0&&<div className="cx-mentions" role="listbox" aria-label="Mention someone">{people.map(p=><button key={p.id} role="option" aria-selected="false" onMouseDown={e=>e.preventDefault()} onClick={()=>mention(p.name)}><span className="cx-av" style={{background:tone(p.name)}}>{p.name.split(' ').map(x=>x[0]).join('').slice(0,2)}</span>{p.name}</button>)}</div>}
  <div className="wa-input-row">{rec?<div className="wa-input vn-rec"><button className="wa-plain" aria-label="Cancel voice note" onClick={()=>stopRec(true)}><Trash2 size={20}/></button><span className="vn-dot"/><span className="vn-time">{Math.floor(secs/60)}:{String(secs%60).padStart(2,"0")}</span><span className="vn-live">{Array.from({length:18}).map((_,i)=><i key={i} style={{animationDelay:(i*0.07)+"s"}}/>)}</span><small>Tap send when done</small></div>:<div className="wa-input"><button className="wa-plain" aria-label={picker?'Show keyboard':'Emoji, GIFs and stickers'} aria-expanded={picker} onClick={()=>setPicker(v=>!v)}>{picker?<X size={20}/>:<Smile size={21}/>}</button><textarea ref={ta} rows={1} aria-label="Message" placeholder="Message" value={text} onFocus={()=>setPicker(false)} onSelect={e=>setCaret((e.target as HTMLTextAreaElement).selectionStart)} onChange={e=>{setText(e.target.value);setCaret(e.target.selectionStart)}} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&window.matchMedia('(pointer:fine)').matches){e.preventDefault();if(people.length)mention(people[0].name);else send()}}}/><AttachMenu onAttach={a=>setAtts(x=>[...x,a])} onVerse={()=>setBible(true)} onError={m=>setRecErr(m)}/><label className="wa-plain" aria-label="Send a photo"><Camera size={20}/><input type="file" accept="image/*" capture="environment" hidden onChange={e=>pickFile(e.target.files?.[0])}/></label></div>}
  {rec?<button className="wa-send rec" aria-label="Send voice note" onClick={()=>stopRec(false)}><Send size={20}/></button>:<button className="wa-send" aria-label={has?'Send message':'Record a voice note'} onClick={()=>{if(has)send();else void startRec()}}>{has?<Send size={20}/>:<Mic size={20}/>}</button>}</div>
  {recErr&&<p className="vn-err">{recErr}</p>}
  {picker&&<ChatPicker onEmoji={insert} onImage={src=>{onSend('',src);setPicker(false)}}/>}
  {bible&&<VersePicker title="Share a verse" shareLabel="Add to message" onClose={()=>setBible(false)} onShare={v=>{setVerse(v);setBible(false)}}/>}
 </div>
}

/* ---------------- Prayer ---------------- */
export function PrayerPage({db,go}:{db:Database;go:Go}){
 const [tab,setTab]=useState<'Requests'|'Answered'|'Prayer chain'>('Requests'),[body,setBody]=useState(''),[anon,setAnon]=useState(false),[open,setOpen]=useState(false);
 const all=db.prayers,list=all.filter(p=>tab==='Answered'?p.answered:!p.answered);
 const prayedCount=all.reduce((n,p)=>n+p.prayed.length,0),answered=all.filter(p=>p.answered).length;
 const pray=(id:string,has:boolean)=>{if(!has)service.recordActivity('Prayer',id);service.mutate(d=>{const a=d.prayers.find(x=>x.id===id)!;a.prayed=toggle(a.prayed,'me')})};
 const mySlots=db.user.slots;
 return <div className="pr-page">
  <section className="pr-hero"><div><span className="pr-kicker"><HandHeart size={14}/> PRAYER WALL</span><h1>Pray together</h1><p>“The prayer of a righteous person is powerful and effective.” James 5:16</p></div>
   <div className="pr-stats"><span><b>{all.filter(p=>!p.answered).length}</b>Requests</span><span><b>{prayedCount}</b>Prayers</span><span><b>{answered}</b>Answered</span></div></section>
  <button className="pr-live" onClick={()=>go('room','prayer')}><span className="pr-live-dot"/><span className="grow"><strong>Live prayer room</strong><small>Join the prayer circle now</small></span><span className="pr-join">Join</span></button>
  <div className="pr-tabs" role="tablist">{(['Requests','Answered','Prayer chain'] as const).map(t=><button key={t} role="tab" aria-selected={tab===t} className={tab===t?'on':''} onClick={()=>setTab(t)}>{t}</button>)}</div>
  {tab!=='Prayer chain'?<>
   {tab==='Requests'&&(open?<form className="pr-compose" onSubmit={e=>{e.preventDefault();if(!body.trim())return;service.mutate(d=>d.prayers.unshift({id:uid(),author:anon?'Anonymous':'me',body:body.trim(),answered:false,prayed:[]}));setBody('');setOpen(false)}}><textarea autoFocus required maxLength={600} placeholder="What would you like the church to pray about?" value={body} onChange={e=>setBody(e.target.value)}/><div className="pr-compose-bar"><label className="pr-anon"><input type="checkbox" checked={anon} onChange={e=>setAnon(e.target.checked)}/> Post anonymously</label><button type="button" className="text-button" onClick={()=>setOpen(false)}>Cancel</button><button className="pr-post" type="submit" disabled={!body.trim()}><Send size={16}/> Post</button></div></form>
   :<button className="pr-ask" onClick={()=>setOpen(true)}><span className="pr-ask-icon"><Plus size={20}/></span>Share a prayer request</button>)}
   <div className="pr-grid">{list.map(p=>{const mine=p.author==='me'||p.author==='Anonymous',has=p.prayed.includes('me'),who=p.author==='me'?db.user.name==='Demo Guest'?'You':db.user.name:nameOf(db,p.author);return <article key={p.id} className={'pr-card'+(p.answered?' answered':'')}>
    <div className="pr-card-head">{p.author==='Anonymous'?<span className="wa-avatar pr-anon-av" style={{width:30,height:30}}>🙏</span>:<Avatar name={who} size={30}/>}<span className="grow"><strong>{p.author==='Anonymous'?'Anonymous':who}</strong><small>{p.answered?'Prayer answered · Praise God!':'Prayer request'}</small></span>{p.answered&&<span className="pr-badge"><Check size={13}/> Answered</span>}</div>
    <p>{p.body}</p>
    <div className="pr-card-foot"><button className={'pr-pray'+(has?' on':'')} aria-pressed={has} onClick={()=>pray(p.id,has)}><HandHeart size={15}/> {has?'Prayed':'Pray'}{p.prayed.length>0&&<b>{p.prayed.length}</b>}</button>{mine&&<button className="text-button" onClick={()=>service.mutate(d=>{const a=d.prayers.find(x=>x.id===p.id)!;a.answered=!a.answered})}>{p.answered?'Reopen':'Answered?'}</button>}</div>
   </article>})}</div>
   {!list.length&&<div className="v2-empty"><HandHeart size={32}/><h3>{tab==='Answered'?'No answered prayers yet':'No open requests'}</h3><p>{tab==='Answered'?'Testimonies of answered prayer will appear here.':'Be the first to share a request.'}</p></div>}
  </>:<>
   {(()=>{const fmt=(h:number)=>{const ap=h<12?'am':'pm';const x=h%12||12;return x+ap};const others=(h:number)=>[3,1,0,2,0,1,4,2,1,3,0,2,5,1,0,2,1,3,4,2,0,1,2,1][h];const covered=(h:number)=>others(h)>0;const all=Array.from({length:24},(_,h)=>h);const coveredCount=all.filter(h=>covered(h)||mySlots.includes(String(h).padStart(2,'0')+':00')).length;
    const groups:[string,string,number[]][]=[['Morning','6am – 12pm',[6,7,8,9,10,11]],['Afternoon','12pm – 6pm',[12,13,14,15,16,17]],['Evening','6pm – 12am',[18,19,20,21,22,23]],['Night watch','12am – 6am',[0,1,2,3,4,5]]];
    return <div className="pc-wrap">
     <div className="pc-summary"><div className="pc-ring" style={{['--p' as string]:Math.round(coveredCount/24*100)+'%'} as React.CSSProperties}><b>{coveredCount}<small>/24</small></b></div><div className="grow"><strong>24-hour prayer chain</strong><p>Pick an hour to pray for the church. Together we keep every hour covered.</p></div></div>
     <div className="pc-mine"><small>Your hours</small>{mySlots.length?<div className="pc-chips">{[...mySlots].sort().map(sl=><button key={sl} onClick={()=>service.profile(u=>{u.slots=toggle(u.slots,sl)})} aria-label={'Remove '+sl}>{fmt(+sl.slice(0,2))} – {fmt((+sl.slice(0,2)+1)%24)} <X size={12}/></button>)}</div>:<p>You haven&apos;t picked an hour yet. Tap an open hour below.</p>}</div>
     <div className="pc-legend"><span><i className="open"/>Nobody yet</span><span><i className="taken"/>Others praying</span><span><i className="mine"/>You’re in</span></div><p className="pc-how">Pick any hour, even if others have it. When your hour starts you’ll get a reminder to join the live prayer room together.</p>
     {groups.map(([name,range,hours])=><section className="pc-group" key={name}><div className="pc-group-head"><strong>{name}</strong><small>{range}</small></div><div className="pc-hours">{hours.map(h=>{const slot=String(h).padStart(2,'0')+':00';const mine=mySlots.includes(slot);const count=others(h)+(mine?1:0);return <button key={slot} className={mine?'mine':count?'taken':'open'} aria-pressed={mine} onClick={()=>{service.profile(u=>{u.slots=toggle(u.slots,slot)});if(!mine&&typeof Notification!=='undefined'&&Notification.permission==='default')void Notification.requestPermission().catch(()=>{})}}><strong>{fmt(h)}</strong><small>{mine?'You'+(count>1?' +'+(count-1):''):count?count+' praying':'Open'}</small></button>})}</div></section>)}
    </div>})()}
  </>}
 </div>
}

/* Reminds members when their prayer-chain hour starts */
export function PrayerHourWatcher({db,go}:{db:Database;go:Go}){
 const [show,setShow]=useState('');
 useEffect(()=>{const tick=()=>{const now=new Date();const slot=String(now.getHours()).padStart(2,'0')+':00';if(!db.user.slots.includes(slot))return;const key='menorah-chain-'+now.toISOString().slice(0,13);try{if(localStorage.getItem(key))return;localStorage.setItem(key,'1')}catch{}setShow(slot);
  try{if(typeof Notification!=='undefined'&&Notification.permission==='granted')new Notification('Your prayer hour has started',{body:'Join the live prayer room and pray with the church family.',icon:'/menorah.png'})}catch{}};
  tick();const t=setInterval(tick,30000);return()=>clearInterval(t)},[db.user.slots]);
 if(!show)return null;
 const h=+show.slice(0,2),label=(h%12||12)+(h<12?'am':'pm');
 return <div className="pc-alert" role="alert"><span className="pc-alert-dot"/><span className="grow"><strong>Your {label} prayer hour has started</strong><small>Join others in the live prayer room now.</small></span><button onClick={()=>{setShow('');go('room','prayer')}}>Join</button><button className="pc-x" aria-label="Dismiss" onClick={()=>setShow('')}><X size={16}/></button></div>
}

export function VoiceNote({src,secs}:{src:string;secs:number}){
 const a=useRef<HTMLAudioElement>(null);const [play,setPlay]=useState(false),[pos,setPos]=useState(0);
 const bars=useMemo(()=>Array.from({length:28},(_,i)=>6+Math.round(Math.abs(Math.sin(i*1.7+secs))*16)),[secs]);
 const total=secs||1,shown=play||pos>0?Math.floor(pos):total;
 return <div className="vn" onClick={e=>e.stopPropagation()}><button className="vn-play" aria-label={play?'Pause voice note':'Play voice note'} onClick={()=>{const el=a.current;if(!el)return;if(el.paused){void el.play()}else el.pause()}}>{play?<Pause size={18}/>:<Play size={18}/>}</button>
  <span className="vn-bars">{bars.map((h,i)=><i key={i} style={{height:h}} className={i/bars.length<pos/total?'on':''}/>)}</span>
  <small>{Math.floor(shown/60)}:{String(shown%60).padStart(2,'0')}</small>
  <audio ref={a} src={src} preload="metadata" onPlay={()=>setPlay(true)} onPause={()=>setPlay(false)} onEnded={()=>{setPlay(false);setPos(0)}} onTimeUpdate={e=>setPos((e.target as HTMLAudioElement).currentTime)}/></div>
}
