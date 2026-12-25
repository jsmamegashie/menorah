'use client';
import {YouTubeLive} from './YouTubeLive';
import {useEffect,useMemo,useRef,useState} from 'react';
import {ArrowUpRight,Bookmark,ChevronRight,Play,Radio,Search,Video,WifiOff,Film,Clapperboard,NotebookPen,CheckCircle2,ExternalLink} from 'lucide-react';
import {brand} from '@/config/brand';
import {service,toggle} from '@/lib/service';
import {thumbnail,videoLink,type EmiVideo} from '@/lib/emi-catalogue';
import type {Database} from '@/lib/types';
import {LiveNotificationSettings,type LiveStatus} from './LiveStatus';
type Go=(name:string,id?:string)=>void;
export function VideoCard({video,db,go}:{video:EmiVideo;db:Database;go:Go}){
 const saved=db.user.saved.includes('youtube:'+video.id);
 return <article className="watch-card">
 <button className="watch-thumb" aria-label={'Watch '+video.title} onClick={()=>go('video',video.id)}>
  <img src={thumbnail(video.id)} alt="" loading="lazy" decoding="async" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.style.visibility='hidden'}}/>
  <span className="watch-play"><Play size={22} fill="currentColor"/></span>
  {video.duration&&<span className="watch-duration">{video.duration}</span>}
  {video.kind==='Live'&&<span className="watch-kind"><Radio size={12}/> Replay</span>}
 </button>
 <div className="watch-caption"><button className="watch-name" onClick={()=>go('video',video.id)}><strong>{video.title}</strong><small>EMI Global · {video.kind==='Live'?'Service replay':video.kind==='Short'?'Short':'Video'}</small></button>
 <button className={'watch-bookmark '+(saved?'is-saved':'')} aria-label={saved?'Remove saved video':'Save video'} onClick={()=>service.profile(u=>{u.saved=toggle(u.saved,'youtube:'+video.id)})}><Bookmark size={21} fill={saved?'currentColor':'none'}/></button></div>
 </article>;
}
export function WatchLibrary({db,go}:{db:Database;go:Go}){
 const all=service.videos();
 const [filter,setFilter]=useState('All'),[query,setQuery]=useState(''),[limit,setLimit]=useState(7);
 const filtered=useMemo(()=>all.filter(v=>(filter==='All'||filter===v.kind)&&query.toLowerCase().trim().split(/\s+/).every(word=>v.title.toLowerCase().includes(word))),[all,filter,query]);
 const featured=!query&&filter==='All'?filtered[0]:undefined;
 const rows=featured?filtered.slice(1,limit):filtered.slice(0,limit);
 const labels=[['All','All'],['Video','Videos'],['Live','Replays'],['Short','Shorts']];
 return <div className="watch-library watch-clean"><button className="watch-live-feature" onClick={()=>go('broadcast')}><span className="watch-live-icon"><Radio size={22}/></span><span><strong>Watch live</strong><small>{db.liveBroadcast?.title||'EMI Global broadcasts'}</small></span><ChevronRight size={19}/></button>
 <div className="v2-search"><Search size={18}/><input aria-label="Search videos" placeholder="Search videos" value={query} onChange={e=>{setQuery(e.target.value);setLimit(7)}}/></div>
 <div className="watch-filters" role="group" aria-label="Video category">{labels.map(([value,label])=><button key={value} className={filter===value?'selected':''} aria-pressed={filter===value} onClick={()=>{setFilter(value);setLimit(7)}}>{label}</button>)}</div>
 {featured&&<button className="watch-feature-clean" onClick={()=>go('video',featured.id)}><div className="watch-feature-cover"><img src={thumbnail(featured.id)} alt="" loading="eager"/><span className="watch-play"><Play size={25} fill="currentColor"/></span>{featured.duration&&<span className="watch-duration">{featured.duration}</span>}</div><div className="watch-feature-title"><span><small>Featured video</small><strong>{featured.title}</strong></span><ChevronRight size={21}/></div></button>}
 <div className="watch-clean-heading"><h2>{query?'Search results':filter==='All'?'Latest videos':filter==='Live'?'Service replays':filter==='Short'?'Shorts':'Videos'}</h2><a aria-label="Open EMI Global on YouTube" href={brand.youtube} target="_blank" rel="noreferrer">EMI Global <ArrowUpRight size={14}/></a></div>
 {!filtered.length?<div className="v2-empty"><Film size={26}/><h3>No matching videos</h3><button className="v2-secondary" onClick={()=>{setQuery('');setFilter('All')}}>Show all videos</button></div>:<div className="watch-list-clean">{rows.map(video=><button className="watch-list-row" key={video.id} aria-label={'Watch '+video.title} onClick={()=>go('video',video.id)}><div className="watch-list-thumb"><img src={thumbnail(video.id)} alt="" loading="lazy"/>{video.duration&&<small>{video.duration}</small>}</div><div><strong>{video.title}</strong><small>{video.kind==='Live'?'Replay':video.kind==='Short'?'Short':'Video'} · EMI Global</small></div><ChevronRight size={18}/></button>)}</div>}
 {filtered.length>limit&&<button className="v2-secondary watch-more" onClick={()=>setLimit(n=>n+8)}>More videos <ChevronRight size={17}/></button>}</div>;
}
export function VideoScreen({id,db,go,online}:{id:string;db:Database;go:Go;online:boolean}){
 const video=service.videos().find(v=>v.id===id);const [playing,setPlaying]=useState(false),[takingNotes,setTakingNotes]=useState(false);
 if(!video)return <div className="v2-empty"><Video size={30}/><h2>Video unavailable</h2><button className="v2-secondary" onClick={()=>go('library','Watch')}>Back to Watch</button></div>;
 const saved=db.user.saved.includes('youtube:'+video.id);
 return <div className="video-detail"><div className="watch-player">{online&&playing?<iframe key={id} src={'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0'} title={video.title} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<button className="watch-thumb" disabled={!online} aria-label="Play video" onClick={()=>{setPlaying(true);if(online)service.recordActivity("Watch",id)}}><img src={thumbnail(id)} alt="" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.style.visibility='hidden'}}/><span className="watch-play">{online?<Play fill="currentColor"/>:<WifiOff/>}</span></button>}</div>
 <h1>{video.title}</h1><p className="muted">EMI Global · {video.kind==='Live'?'Livestream replay':video.kind==='Short'?'Short':'Video'} {video.duration?'· '+video.duration:''}</p>
 {!online&&<div className="notice"><WifiOff size={18}/> YouTube playback is unavailable offline. Your bookmarked video is still here.</div>}
 <div className="video-controls"><button className="v2-secondary" onClick={()=>service.profile(u=>{u.saved=toggle(u.saved,'youtube:'+id)})}><Bookmark size={18} fill={saved?'currentColor':'none'}/> {saved?'Saved':'Save video'}</button><button className="v2-primary" onClick={()=>setTakingNotes(v=>!v)}><NotebookPen size={18}/> {takingNotes?'Hide notes':'Take notes'}</button></div>
 {takingNotes&&<VideoNotes id={'youtube:'+id} title={video.title} db={db}/>}
 <details className="watch-help"><summary>Playback help</summary><p>YouTube may restrict embedding for individual videos. <a href={videoLink(id)} target="_blank" rel="noreferrer">Open original video <ExternalLink size={12}/></a></p></details>
 <div className="v2-section-title"><h2>More from EMI Global</h2><button className="v2-text" onClick={()=>go('library','Watch')}>All videos<ChevronRight size={17}/></button></div>
 <div className="watch-grid">{service.videos().filter(v=>v.kind===video.kind&&v.id!==id).slice(0,4).map(v=><VideoCard key={v.id} video={v} db={db} go={go}/>)}</div>
 </div>;
}
function VideoNotes({id,title,db}:{id:string;title:string;db:Database}) {
 const note=db.user.notes.find(n=>n.id===id);
 const [draft,setDraft]=useState(note?.text||''),[saved,setSaved]=useState(false);
 const area=useRef<HTMLTextAreaElement>(null);
 useEffect(()=>{area.current?.focus({preventScroll:true})},[]);
 return <section className="watch-notes"><div className="watch-note-heading"><NotebookPen size={21}/><h2>Sermon notes</h2></div><p className="subtle">Saved on this device and available in Profile → Notes &amp; reflections.</p><textarea ref={area} aria-label="Sermon notes" placeholder="Write scripture references, key lessons or reflections…" value={draft} onChange={e=>{setDraft(e.target.value);setSaved(false)}} rows={6}/><button className="v2-primary" onClick={()=>{service.profile(u=>{u.notes=u.notes.filter(n=>n.id!==id);if(draft.trim())u.notes.push({id,title,text:draft.trim()})});setSaved(true)}}>{saved?<><CheckCircle2 size={18}/> Notes saved</>:'Save notes'}</button><small aria-live="polite">{saved?'Saved on this device.':''}</small></section>
}
export function youtubeStreamId(value:string):string|null {
 const raw=value.trim();if(/^[a-zA-Z0-9_-]{11}$/.test(raw))return raw;
 try{const url=new URL(raw);if(!['https:','http:'].includes(url.protocol))return null;const host=url.hostname.toLowerCase();let id:string|null=null;
 if(host==='youtu.be')id=url.pathname.split('/')[1]||null;
 else if(['youtube.com','www.youtube.com','m.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com'].includes(host)){const segments=url.pathname.split('/').filter(Boolean);id=segments[0]==='watch'?url.searchParams.get('v'):['live','embed','shorts'].includes(segments[0])?segments[1]||null:null}
 return id&&/^[a-zA-Z0-9_-]{11}$/.test(id)?id:null}catch{return null}
}
export function BroadcastScreen({db,online,canManage,go,liveStatus}:{db:Database;online:boolean;canManage:boolean;go:Go;liveStatus:LiveStatus}){
 const [url,setUrl]=useState(''),[title,setTitle]=useState(''),[error,setError]=useState(''),[active,setActive]=useState(liveStatus.live?.id||db.liveBroadcast?.id||''),[notes,setNotes]=useState(false);
 const autoLiveId=liveStatus.live?.id;useEffect(()=>{if(autoLiveId){setActive(autoLiveId);setNotes(false)}},[autoLiveId]);
 const start=(publish=false)=>{const id=youtubeStreamId(url);if(!id){setError('Paste a valid YouTube live or watch link (or video ID).');return}setError('');setActive(id);setNotes(false);if(publish)service.mutate(d=>{d.liveBroadcast={id,title:title.trim()||'EMI Global broadcast'}})};
 return <div className="broadcast-screen"><div className="editorial-heading"><span className="editorial-overline">EMI Global</span><h1>Watch live.</h1><p>{liveStatus.live?liveStatus.live.title:'Join an available YouTube livestream without leaving Menorah.'}</p></div><div className={"watch-player"+(active&&online?" is-live":"")}>{active&&online?<YouTubeLive key={active} id={active} title={liveStatus.live?.id===active?liveStatus.live.title:'EMI Global broadcast'}/>:<div className="broadcast-empty"><Radio size={36}/><strong>{online?'No broadcast selected':'You are offline'}</strong><small>{online?'Open a livestream link to start watching.':'Reconnect to watch YouTube.'}</small></div>}</div>{active&&<><button className="v2-secondary" onClick={()=>setNotes(v=>!v)}><NotebookPen size={18}/> {notes?'Hide notes':'Take notes'}</button>{notes&&<VideoNotes key={active} id={'youtube:'+active} title={db.liveBroadcast?.id===active?db.liveBroadcast.title:'EMI Global broadcast'} db={db}/>}</>}{(!liveStatus.live||canManage)&&<details className="broadcast-manual" open={!liveStatus.live}><summary>{liveStatus.live?'Play a different YouTube link':'Watch with a YouTube link'}</summary><form className="broadcast-form" onSubmit={e=>{e.preventDefault();start()}}><label>YouTube live stream link<input value={url} onChange={e=>{setUrl(e.target.value);setError('')}} placeholder="https://youtube.com/live/…" aria-label="YouTube live stream link"/></label>{error&&<p role="alert" className="notice">{error}</p>}<button className="v2-primary" disabled={!online||!url.trim()} type="submit"><Play size={18}/> Watch in Menorah</button>{canManage&&<><label>Broadcast title<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Sunday service"/></label><button type="button" className="v2-secondary" disabled={!url.trim()} onClick={()=>start(true)}>Set demo broadcast</button>{db.liveBroadcast&&<button type="button" className="v2-secondary" onClick={()=>{service.mutate(d=>{delete d.liveBroadcast});setActive('')}}>Clear demo broadcast</button>}<small>Local prototype setting visible to demo roles on this browser.</small></>}</form></details>}{!liveStatus.live&&<p className="subtle">Live availability is determined by YouTube. If a broadcast is not detected, find it on the <a href="https://www.youtube.com/@emi.global/live" target="_blank" rel="noreferrer">official EMI Global live page</a>, copy its link and watch it here. Embedding must be enabled by the broadcaster.</p>}<LiveNotificationSettings state={liveStatus}/><button className="v2-secondary" onClick={()=>go('library','Watch')}>Browse livestream replays</button></div>
}
export function SavedVideos({db,go}:{db:Database;go:Go}){const video=service.videos().filter(v=>db.user.saved.includes('youtube:'+v.id));return video.length?<section><h2><Clapperboard size={19} style={{display:'inline',verticalAlign:'middle'}}/> Saved videos</h2><div className="watch-grid">{video.map(v=><VideoCard key={v.id} video={v} db={db} go={go}/>)}</div></section>:null}
