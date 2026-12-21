'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowUpRight,Check,ChevronDown,Headphones,Heart,Info,MessageCircle,Mic,MicOff,Music2,Phone,Power,Send,Share2,SlidersHorizontal,Upload,Users,VolumeX,X} from 'lucide-react';
import type {Database,Room,Message,PodcastGiftEvent} from '@/lib/types';
import {service,uid,toggle,SimulatedAudio} from '@/lib/service';
import {GIFT_CATALOG,giftChatLabel} from '@/lib/podcast-gifts';
import {WalletTrigger} from './PodcastGifts';
import {useMusicMixer,MusicMiniBar,MusicMixerSheet} from './RoomMusicMixer';
import RoomBackgroundPicker,{safeRoomBackground} from './RoomBackgroundPicker';

const memberName=(db:Database,id:string)=>id==='me'?db.user.name:db.members.find(m=>m.id===id)?.name||'Guest';
const initials=(n:string)=>n.trim().split(/\s+/).slice(0,2).map(w=>w[0]?.toUpperCase()).join('');
const clock=(n:number)=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');

export default function LivePodcastRoom({room,db,leader,onExit}:{room:Room;db:Database;leader:boolean;onExit:()=>void}){
 const seenGifts=useRef(new Set((room.gifts||[]).map(g=>g.id)));const [giftMoment,setGiftMoment]=useState<PodcastGiftEvent|null>(null);
 useEffect(()=>{const fresh=(room.gifts||[]).filter(g=>!seenGifts.current.has(g.id));for(const g of room.gifts||[])seenGifts.current.add(g.id);if(fresh.length)setGiftMoment(fresh[fresh.length-1])},[room.gifts]);
 useEffect(()=>{if(!giftMoment)return;const timer=window.setTimeout(()=>setGiftMoment(null),3000);return()=>clearTimeout(timer)},[giftMoment]);
 const [musicOpen,setMusicOpen]=useState(false);const [exitAsk,setExitAsk]=useState(false),[tools,setTools]=useState(false),[hostVolume,setHostVolume]=useState(70);
 const mixer=useMusicMixer(),musicDialog=useRef<HTMLDialogElement>(null);
 const [joined,setJoined]=useState(false),[sound,setSound]=useState(false),[elapsed,setElapsed]=useState(0),[composer,setComposer]=useState(false),[message,setMessage]=useState(''),[reply,setReply]=useState<Message|null>(null),[status,setStatus]=useState(''),[menu,setMenu]=useState<string|null>(null),[info,setInfo]=useState(false);
 const stream=useRef(new SimulatedAudio()),narration=useRef<SpeechSynthesisUtterance|null>(null),feed=useRef<HTMLDivElement>(null),input=useRef<HTMLInputElement>(null),infoDialog=useRef<HTMLDialogElement>(null);
 const roomId=room.id,host=room.speakers[0],hostName=memberName(db,host||'');
 const session=(db.podcastSessions||[]).find(p=>p.status==='Live');const commentsOn=session?.commentsEnabled!==false,giftsOn=session?.giftsEnabled!==false;
 const mutate=(fn:(r:Room)=>void)=>service.mutate(d=>{const r=d.rooms.find(v=>v.id===roomId);if(r)fn(r)});
 useEffect(()=>{
   const provider=stream.current;
   service.mutate(d=>{const r=d.rooms.find(v=>v.id===roomId);if(r&&!r.listeners.includes('me')&&!r.speakers.includes('me'))r.listeners.push('me')});
   setJoined(true);
   const t0=Date.now(),timer=window.setInterval(()=>setElapsed(Math.floor((Date.now()-t0)/1000)),1000);
   const demoMessages=[
     {delay:100,id:'demo-welcome',author:'m0',text:'Welcome to our demo podcast! Today we are reflecting on living by faith in everyday life.'},
     {delay:2600,id:'demo-reflect',author:'m1',text:'What is one small act of faith you want to practise this week?'},
     {delay:5500,id:'demo-listener',author:'m3',text:'I am learning to be more intentional about prayer each morning.'},
     {delay:9500,id:'demo-listener-2',author:'m4',text:'Thank you for this reminder. I’m grateful to be here.'}
   ];
   const timers=demoMessages.map(line=>window.setTimeout(()=>service.mutate(d=>{const r=d.rooms.find(v=>v.id===roomId);if(r&&!r.messages.some(m=>m.id===line.id))r.messages.push({id:line.id,author:line.author,text:line.text,date:new Date().toISOString(),reactions:[]})}),line.delay));
   return()=>{clearInterval(timer);timers.forEach(clearTimeout);provider.leave();if(narration.current&&'speechSynthesis'in window)window.speechSynthesis.cancel();narration.current=null;};
 },[roomId]);
 useEffect(()=>{if(feed.current)feed.current.scrollTop=feed.current.scrollHeight},[room.messages.length,room.gifts?.length]);
 useEffect(()=>{if(composer)input.current?.focus()},[composer]);
 useEffect(()=>{const el=infoDialog.current;if(info&&el&&!el.open)el.showModal();else if(!info&&el?.open)el.close()},[info]);
 useEffect(()=>{const el=musicDialog.current;if(musicOpen&&el&&!el.open)el.showModal();else if(!musicOpen&&el?.open)el.close()},[musicOpen]);
 useEffect(()=>{if(!status)return;const t=setTimeout(()=>setStatus(''),4200);return()=>clearTimeout(t)},[status]);
 function stop(){if(narration.current&&'speechSynthesis'in window)window.speechSynthesis.cancel();narration.current=null;setSound(false)}
 function playDemo(){
   if(sound){stop();return}
   if(!('speechSynthesis'in window)){setStatus('Demo narration is unavailable on this device.');return}
   const u=new SpeechSynthesisUtterance('Welcome to this simulated Menorah podcast. This is sample narration, not a real ministry broadcast. Today we are considering faith in everyday life. Faith can shape how we respond to challenges, serve our neighbours and make time for prayer. Reflect on one practical way you can encourage someone today. Thank you for joining this demonstration.');
   u.lang='en-GB';u.rate=.93;u.onend=()=>{narration.current=null;setSound(false)};u.onerror=()=>{narration.current=null;setSound(false);setStatus('Demo narration is unavailable.')};narration.current=u;window.speechSynthesis.speak(u);setSound(true)
 }
 function exit(){mixer.stop();mutate(r=>{r.listeners=r.listeners.filter(id=>id!=='me');r.speakers=r.speakers.filter(id=>id!=='me');r.raised=r.raised.filter(id=>id!=='me')});stream.current.leave();stop();onExit()}
 async function shareRoom(){const url=new URL(location.origin);url.searchParams.set('open','podcast');try{if(navigator.share)await navigator.share({title:room.name,text:'Join The Menorah demo podcast',url:url.toString()});else{await navigator.clipboard.writeText(url.toString());setStatus('Room link copied.')}}catch{}}
 async function callIn(){
   if(room.speakers.includes('me')){const ok=await stream.current.requestMic();setStatus(ok?'Microphone enabled locally. No live transmission.':'Microphone permission not granted.');return}
   const raised=room.raised.includes('me');
   mutate(r=>{r.raised=toggle(r.raised,'me')});setStatus(raised?'Call-in request cancelled.':'Call-in requested. A demo leader can approve.')
 }
 function bringOnStage(id:string){
   if(!leader)return;let success=false;mutate(r=>{if(r.speakers.length>=10||!r.listeners.includes(id)||r.speakers.includes(id))return;r.listeners=r.listeners.filter(x=>x!==id);r.raised=r.raised.filter(x=>x!==id);r.speakers.push(id);success=true});setStatus(success?memberName(db,id)+' joined the stage (demo).':'No call-in seat is available.');
 }

 function sendMessage(e:React.FormEvent){e.preventDefault();if(!message.trim()||!joined)return;mutate(r=>{r.messages.push({id:uid(),author:'me',text:message.trim(),reply:reply?.id,date:new Date().toISOString(),reactions:[]})});setMessage('');setReply(null)}
 const events=[...room.messages.filter(m=>!db.user.blocked.includes(m.author)).map(m=>({type:'message' as const,id:m.id,date:m.date,message:m})),...(room.gifts||[]).map(g=>({type:'gift' as const,id:g.id,date:g.date,gift:g}))].sort((a,b)=>a.date.localeCompare(b.date));
 return <div className={'studio-room'+(safeRoomBackground(room.background)?' custom-room-background':'')}>
 {safeRoomBackground(room.background)&&<div className="studio-room-background" aria-hidden="true"><img src={room.background} alt=""/></div>}
 <div className="studio-top">
 <button className="studio-host-pill" onClick={()=>setInfo(true)} aria-label="Room information"><span className="studio-avatar host-avatar">{initials(hostName)}</span><span className="studio-host-info"><strong>{room.name}</strong><small>{hostName} <span>·</span> <Users size={12}/> {room.speakers.length+room.listeners.length}</small></span></button>
 <div className="studio-top-actions"><button onClick={()=>setInfo(true)} aria-label="Room information and participants" title="Room information"><Info size={22}/></button><button onClick={()=>void shareRoom()} aria-label="Share room" title="Share room"><ArrowUpRight size={23}/></button><button className="studio-exit" onClick={()=>setExitAsk(true)} aria-label="Leave room" title="Leave room"><Power size={24}/></button></div>
 </div>
 <div className="studio-live-line"><span><i/> DEMO LIVE</span><span>{clock(elapsed)} · No live transmission</span></div>
 <div className={'studio-stage occupied-stage full-grid'} aria-label="Active podcast speakers" style={{'--speaker-count':Math.max(1,Math.min(5,room.speakers.length))} as React.CSSProperties}>
 {room.speakers.slice(0,10).map((id,i)=><div key={id} className="studio-seat"><button onClick={()=>setInfo(true)} className={'studio-avatar stage-avatar '+(i===0?'stage-host':'')} aria-label={memberName(db,id)+' · '+(i===0?'Host':'Speaker')}>{initials(memberName(db,id))}{i===0&&<span className={'studio-mic '+(sound?'on':'')}><Mic size={11}/></span>}{room.muted.includes(id)&&<span className="studio-mic muted"><MicOff size={11}/></span>}</button><span title={memberName(db,id)}>{memberName(db,id)}</span><small>{i===0?'Host':'Call in #'+i}</small></div>)}{Array.from({length:Math.max(0,10-Math.min(10,room.speakers.length))},(_,k)=>{const n=room.speakers.length+k;return <div key={'open'+n} className="studio-seat open-seat"><button className="studio-avatar stage-avatar empty-seat" onClick={()=>leader?setInfo(true):void callIn()} aria-label={leader?'Invite a listener to seat '+n:'Request to call in'}><Phone size={22}/></button><span>#{n} Call In</span></div>})}

 </div>
 <div className="studio-guidelines">Please keep comments respectful and uplifting. <span>“Let your words edify and bring grace to those who hear.”</span> · Ephesians 4:29</div>
 <div className="studio-feed" ref={feed} role="log" aria-label="Room conversation">
 {events.map(ev=>ev.type==='gift'?<div className="studio-gift-event" key={ev.id}><span className="studio-gift-symbol">{GIFT_CATALOG.find(g=>g.id===ev.gift.giftId)?.icon||'🎁'}</span><span className="studio-gift-caption">{ev.gift.sender==='me'?'You':memberName(db,ev.gift.sender).split(/\s+/)[0]} sent {giftChatLabel(ev.gift.giftId)}</span></div>:<div key={ev.id} className={'studio-message '+(ev.message.author==='me'?'mine':'')}><span className="studio-avatar chat-avatar">{initials(memberName(db,ev.message.author))}</span><div className="studio-message-body"><div className="studio-message-meta"><span>{memberName(db,ev.message.author)}</span><button aria-label={'Actions for message by '+memberName(db,ev.message.author)} onClick={()=>setMenu(menu===ev.id?null:ev.id)}><ChevronDown size={13}/></button></div><div className="studio-bubble">{ev.message.reply&&<small className="studio-reply">Reply to {memberName(db,room.messages.find(m=>m.id===ev.message.reply)?.author||'')}</small>}{ev.message.text}{ev.message.image&&<img src={ev.message.image} alt="Shared attachment"/>}</div>{ev.message.reactions.length>0&&<span className="studio-reaction"><Heart size={11} fill="currentColor"/> {ev.message.reactions.length}</span>}{menu===ev.id&&<div className="studio-message-menu"><button onClick={()=>{mutate(r=>{const m=r.messages.find(m=>m.id===ev.id);if(m)m.reactions=toggle(m.reactions,'me')});setMenu(null)}}><Heart size={14}/> React</button><button onClick={()=>{setReply(ev.message);setComposer(true);setMenu(null)}}><MessageCircle size={14}/> Reply</button>{ev.message.author==='me'?<button onClick={()=>{mutate(r=>{r.messages=r.messages.filter(m=>m.id!==ev.id)});setMenu(null)}}>Delete</button>:<button onClick={()=>{service.mutate(d=>d.reports.push({id:uid(),group:room.name,message:ev.message.text,reason:'Reported podcast message',resolved:false}));setMenu(null);setStatus('Demo message reported.')}}>Report</button>}</div>}</div></div>)}
 {!events.length&&<p className="studio-feed-empty">The conversation is about to begin.</p>}
 </div>
 {giftMoment&&<div className="studio-gift-celebration" role="status" key={giftMoment.id}><div className={'studio-gift-animation gift-animation-'+giftMoment.giftId}><span className="studio-celebration-spark" aria-hidden="true">✦</span><span className="studio-celebration-spark" aria-hidden="true">✧</span><span className="studio-celebration-spark" aria-hidden="true">✦</span><span className="studio-celebration-emoji">{GIFT_CATALOG.find(g=>g.id===giftMoment.giftId)?.icon}</span></div><strong>{giftMoment.sender==='me'?'You':memberName(db,giftMoment.sender).split(/\s+/)[0]} sent {giftChatLabel(giftMoment.giftId)}</strong></div>}
 {status&&<div className="studio-toast" role="status">{status}</div>}
 {composer&&commentsOn&&<form className="studio-composer" onSubmit={sendMessage}>{reply&&<div className="studio-reply-label">Replying to {memberName(db,reply.author)}<button type="button" aria-label="Cancel reply" onClick={()=>setReply(null)}><X size={15}/></button></div>}<div><input ref={input} aria-label="Message" placeholder="Input your message" value={message} onChange={e=>setMessage(e.target.value)}/><button type="submit" disabled={!message.trim()} aria-label="Send message"><Send size={19}/></button></div></form>}
 {leader&&<>{mixer.audio}<MusicMiniBar m={mixer} open={()=>setMusicOpen(true)}/></>}
 {exitAsk&&<div className="lr-modal-wrap" role="dialog" aria-modal="true" aria-label="Exit the live room" onClick={()=>setExitAsk(false)}><div className="lr-exit" onClick={e=>e.stopPropagation()}><button className="lr-x" aria-label="Close" onClick={()=>setExitAsk(false)}><X size={22}/></button><h2>Exit The Live Room?</h2><p>{leader&&session?'You are hosting. Leaving keeps the podcast live; end it from Podcast Studio.':'Are you sure you want to exit the live room?'}</p><div className="lr-exit-actions"><button onClick={exit}>Leave</button><button onClick={()=>{setExitAsk(false);onExit()}}>Minimize</button></div></div></div>}
 {tools&&leader&&<div className="lr-modal-wrap sheet" role="dialog" aria-modal="true" aria-label="Host tools" onClick={()=>setTools(false)}><div className="lr-sheet" onClick={e=>e.stopPropagation()}><span className="lr-grip"/><div className="lr-sheet-head"><button aria-label="Close" onClick={()=>setTools(false)}><X size={20}/></button><h2>Volume Control</h2><span/></div><div className="lr-volume"><span className="studio-avatar host-avatar">{initials(hostName)}</span><span className="lr-vol-name"><strong>{hostName.split(' ')[0]}</strong><small>(Host)</small></span><input type="range" min={0} max={100} value={hostVolume} onChange={e=>setHostVolume(+e.target.value)} aria-label="Host microphone volume" style={{'--v':hostVolume+'%'} as React.CSSProperties}/><Mic size={20}/></div><small className="lr-note">Demo only: no real microphone is broadcast.</small><button className="lr-row" onClick={()=>{setTools(false);setMusicOpen(true)}}>Background Music<ArrowUpRight size={18}/></button><button className="lr-row" onClick={()=>service.mutate(d=>{const p=d.podcastSessions?.find(x=>x.status==='Live');if(p)p.recordingOn=!(p.recordingOn!==false)})}>Recording<span className={'lr-rec'+(session?.recordingOn!==false?' on':'')}>{session?.recordingOn!==false?'● Recording':'Off'}</span></button><button className="lr-row" onClick={()=>{setTools(false);setInfo(true)}}>Themes<ArrowUpRight size={18}/></button></div></div>}
 <div className={'studio-dock'+(leader?' host-dock':'')} role="group" aria-label="Live podcast controls">
 <button className="live-dock-button" onClick={()=>leader?setTools(true):setInfo(true)} aria-label={leader?'Host tools':'Room controls'} title={leader?'Host tools':'Room controls'}><SlidersHorizontal size={23}/></button>
 <button className={'live-dock-button '+(sound?'active':'')} aria-pressed={sound} onClick={playDemo} aria-label={sound?'Stop demo narration':'Play demo narration'} title={sound?'Stop demo narration':'Play demo narration'}>{sound?<VolumeX size={23}/>:<Headphones size={23}/>}</button>
 {commentsOn&&<button className={'live-dock-button '+(composer?'active':'')} aria-pressed={composer} onClick={()=>setComposer(v=>!v)} aria-label="Open conversation composer" title="Chat"><MessageCircle size={24}/></button>}
 <button className={'live-dock-button '+(room.raised.includes('me')?'active':'')} onClick={()=>leader?setInfo(true):void callIn()} aria-label={leader?'Call listeners on stage':room.raised.includes('me')?'Cancel call-in request':'Call in'} title="Call in"><Phone size={23}/>{room.raised.includes('me')&&<i/>}</button>
 {giftsOn&&<WalletTrigger db={db} room={room} joined={joined} iconOnly/>}
 {leader&&<button className={'live-dock-button '+(mixer.playing&&!mixer.muted?'active':'')} aria-label="Music controls" title="Music" onClick={()=>setMusicOpen(true)}><Music2 size={23}/></button>}
 </div>
 <dialog className="studio-info-dialog" ref={infoDialog} aria-label="Room information" onCancel={e=>{e.preventDefault();setInfo(false)}} onClick={e=>{if(e.target===e.currentTarget)setInfo(false)}}><div className="studio-info-sheet"><div className="between"><h2>Room information</h2><button aria-label="Close room information" onClick={()=>setInfo(false)}><X size={20}/></button></div>{leader&&<RoomBackgroundPicker value={room.background} onChange={background=>mutate(r=>{r.background=background})}/>}<h3>Speakers · {room.speakers.length}/10</h3>{leader&&<p className="studio-capacity-note">{Math.max(0,10-room.speakers.length)} guest {10-room.speakers.length===1?'seat':'seats'} available</p>}{room.speakers.map(id=><div className="studio-info-person" key={id}><span className="studio-avatar chat-avatar">{initials(memberName(db,id))}</span><span>{memberName(db,id)}</span>{leader&&id!==host&&<><button aria-label={'Mute '+memberName(db,id)} onClick={()=>mutate(r=>{r.muted=toggle(r.muted,id)})}><MicOff size={17}/></button><button aria-label={'Remove '+memberName(db,id)} onClick={()=>mutate(r=>{r.speakers=r.speakers.filter(x=>x!==id);if(!r.listeners.includes(id))r.listeners.push(id)})}><X size={17}/></button></>}</div>)}<h3>Listeners · {room.listeners.length}</h3>{room.listeners.map(id=><div className="studio-info-person" key={id}><span className="studio-avatar chat-avatar">{initials(memberName(db,id))}</span><span>{memberName(db,id)}</span>{leader&&id!=='me'&&<button aria-label={'Call in '+memberName(db,id)} disabled={room.speakers.length>=10} onClick={()=>bringOnStage(id)}><Phone size={17}/></button>}</div>)}{leader&&room.raised.length>0&&<><h3>Call-in requests</h3>{room.raised.map(id=><div className="studio-info-person" key={id}><span>{memberName(db,id)}</span><button aria-label={'Approve '+memberName(db,id)} onClick={()=>bringOnStage(id)}><Check size={19}/></button></div>)}</>}<button className="studio-share-button" onClick={()=>void shareRoom()}><Share2 size={17}/> Share room</button></div></dialog>
 {leader&&<dialog className="studio-info-dialog studio-music-dialog" ref={musicDialog} aria-label="Music controls" onCancel={e=>{e.preventDefault();setMusicOpen(false)}} onClick={e=>{if(e.target===e.currentTarget)setMusicOpen(false)}}><MusicMixerSheet m={mixer} onClose={()=>setMusicOpen(false)}/></dialog>}
 </div>
}
