'use client';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Heart,Share2,Play,Pause,Volume2,VolumeX,Pencil,Eye,EyeOff,Trash2,Plus,X,Upload,Youtube,Clapperboard,WifiOff,Smartphone,ChevronUp} from 'lucide-react';
import {service,uid} from '@/lib/service';
import {thumbnail} from '@/lib/emi-catalogue';
import type {Database,Reel,Role} from '@/lib/types';

const MAX_UPLOAD=100*1024*1024;
const VIDEO_TYPES=['video/mp4','video/webm','video/quicktime'];
export const youtubeIdFrom=(input:string)=>{const s=input.trim();if(/^[\w-]{11}$/.test(s))return s;try{const u=new URL(s);if(u.hostname.includes('youtu.be'))return u.pathname.slice(1,12)||null;const v=u.searchParams.get('v');if(v)return v.slice(0,11);const m=u.pathname.match(/\/(shorts|embed|live)\/([\w-]{11})/);return m?m[2]:null}catch{return null}};
const compact=(n:number)=>n>=1000?(n/1000).toFixed(n>=10000?0:1)+'k':String(n);
const canSee=(r:Reel,role:Role|null)=>role==='Admin'||(r.published&&r.visibility!=='Admins');
const mutateReel=(id:string,fn:(r:Reel)=>void)=>service.mutate(d=>{const r=d.reels?.find(x=>x.id===id);if(r)fn(r)});
const requireAdmin=()=>{if(service.role()!=='Admin')throw Error('Admin role required')};

/** Full-screen vertical feed. Admins get edit / publish / delete controls on each reel. */
export function ReelsFeed({db,role,online,notify}:{db:Database;role:Role|null;online:boolean;notify:(s:string)=>void}){
 const reels=useMemo(()=>(db.reels||[]).filter(r=>canSee(r,role)).sort((a,b)=>b.date.localeCompare(a.date)),[db.reels,role]);
 const [active,setActive]=useState(0),[muted,setMuted]=useState(true),[editing,setEditing]=useState<Reel|null|'new'>(null);
 const feed=useRef<HTMLDivElement>(null);
 const saver=!!db.user.journey.lowData;
 useEffect(()=>{const el=feed.current;if(!el)return;const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting&&e.intersectionRatio>.6)setActive(Number((e.target as HTMLElement).dataset.index))},{root:el,threshold:[.6]});el.querySelectorAll('[data-index]').forEach(n=>io.observe(n));return()=>io.disconnect()},[reels.length]);
 useEffect(()=>{const r=reels[active];if(r)mutateReel(r.id,x=>{x.views+=1})},[active,reels.length]);// eslint-disable-line react-hooks/exhaustive-deps
 return <div className="reels-screen">
  {role==='Admin'&&<button className="reels-add" onClick={()=>setEditing('new')}><Plus size={18}/> Add reel</button>}
  {!reels.length?<div className="reels-empty"><Clapperboard size={40}/><h2>No reels yet</h2><p>{role==='Admin'?'Add a YouTube Short or upload a video to start the feed.':'Short clips from services and teachings will appear here.'}</p></div>:
  <div className="reels-feed" ref={feed} aria-label="Reels">
   {reels.map((r,i)=><ReelCard key={r.id} reel={r} index={i} near={Math.abs(i-active)<=1} active={i===active} muted={muted} setMuted={setMuted} saver={saver} online={online} db={db} role={role} onEdit={()=>setEditing(r)} notify={notify}/>)}
  </div>}
  {editing&&<ReelEditor reel={editing==='new'?null:editing} onClose={()=>setEditing(null)} notify={notify}/>}
 </div>
}

function ReelCard({reel,index,near,active,muted,setMuted,saver,online,db,role,onEdit,notify}:{reel:Reel;index:number;near:boolean;active:boolean;muted:boolean;setMuted:(m:boolean)=>void;saver:boolean;online:boolean;db:Database;role:Role|null;onEdit:()=>void;notify:(s:string)=>void}){
 const [paused,setPaused]=useState(false),[started,setStarted]=useState(false),[src,setSrc]=useState<string|null>(null),[missing,setMissing]=useState(false),[loaded,setLoaded]=useState(false),[more,setMore]=useState(false);
 const video=useRef<HTMLVideoElement>(null),frame=useRef<HTMLIFrameElement>(null);
 const liked=reel.likes.includes('me');
 const autoplay=!saver&&db.user.journey.saverVideoAutoplay!==false;
 const playing=active&&!paused&&(started||autoplay);
 useEffect(()=>{if(!active){setPaused(false);setStarted(false)}},[active]);
 useEffect(()=>{if(reel.source!=='upload'||!reel.fileId||!near)return;let url:string|null=null;service.file(reel.fileId).then(u=>{url=u;if(u)setSrc(u);else setMissing(true)}).catch(()=>setMissing(true));return()=>{if(url)URL.revokeObjectURL(url)}},[reel.fileId,reel.source,near]);
 useEffect(()=>{const v=video.current;if(!v)return;v.muted=muted;if(playing)void v.play().catch(()=>setPaused(true));else v.pause()},[playing,muted,src]);
 useEffect(()=>{const w=frame.current?.contentWindow;if(!w||!loaded)return;const send=()=>{const cmd=(func:string)=>w.postMessage(JSON.stringify({event:'command',func,args:[]}),'https://www.youtube-nocookie.com');cmd(playing?'playVideo':'pauseVideo');cmd(muted?'mute':'unMute')};send();const t=[setTimeout(send,600),setTimeout(send,1600)];return()=>t.forEach(clearTimeout)},[playing,muted,loaded]);
 const toggle=()=>{if(!started&&!autoplay){setStarted(true);setPaused(false);return}setPaused(p=>!p)};
 const like=()=>mutateReel(reel.id,r=>{r.likes=liked?r.likes.filter(x=>x!=='me'):[...r.likes,'me']});
 const share=async()=>{const url=reel.youtubeId?'https://youtube.com/shorts/'+reel.youtubeId:location.origin+'/?open=reels';mutateReel(reel.id,r=>{r.shares+=1});try{if(navigator.share){await navigator.share({title:reel.title,text:reel.description,url});return}}catch{return}await navigator.clipboard.writeText(reel.title+'\n'+url).catch(()=>{});notify('Link copied')};
 const youtube=reel.source==='youtube'&&reel.youtubeId;
 const poster=reel.poster||(youtube?thumbnail(reel.youtubeId!):undefined);
 return <section className="reel" data-index={index} aria-roledescription="reel" aria-label={reel.title}>
  <div className="reel-media" onClick={toggle}>
   {poster&&<img className="reel-poster" src={poster} alt="" loading={index<2?'eager':'lazy'}/>}
   {youtube&&near&&online&&(autoplay||started)&&<iframe ref={frame} className={'reel-frame'+(loaded?' ready':'')} title={reel.title} onLoad={()=>setLoaded(true)} allow="autoplay; encrypted-media; picture-in-picture" src={'https://www.youtube-nocookie.com/embed/'+reel.youtubeId+'?enablejsapi=1&playsinline=1&controls=0&loop=1&playlist='+reel.youtubeId+'&modestbranding=1&rel=0&mute=1&autoplay=0'+(saver?'&vq=small':'')}/>}
   {reel.source==='upload'&&src&&<video ref={video} className="reel-video" src={src} playsInline loop preload={near?'auto':'none'} onLoadedData={()=>setLoaded(true)}/>}
   {youtube&&!online&&<div className="reel-state"><WifiOff size={28}/><p>This reel plays from YouTube and needs a connection.</p></div>}
   {reel.source==='upload'&&missing&&<div className="reel-state"><Smartphone size={28}/><p>This video was uploaded on another device. In this prototype, uploads stay in the browser that added them.</p></div>}
   {!loaded&&!missing&&(youtube?online&&(autoplay||started):!!src)&&<div className="reel-loading" aria-label="Loading video"><span/></div>}
   {(!playing&&!(youtube&&!online)&&!missing)&&<span className="reel-play-hint" aria-hidden="true">{started||autoplay?<Pause size={30}/>:<Play size={34} fill="currentColor"/>}</span>}
  </div>
  <div className="reel-shade" aria-hidden="true"/>
  <div className="reel-info">
   <div className="reel-creator"><span className="reel-avatar">{reel.creator.split(' ').map(w=>w[0]).join('').slice(0,2)}</span><strong>{reel.creator}</strong>{role==='Admin'&&!reel.published&&<span className="reel-badge">Hidden</span>}{role==='Admin'&&reel.visibility!=='Everyone'&&<span className="reel-badge">{reel.visibility} only</span>}</div>
   <h2>{reel.title}</h2>
   {reel.description&&reel.description!==reel.title&&<p className={more?'open':''} onClick={()=>setMore(m=>!m)}>{reel.description}</p>}
   <small>{compact(reel.views)} views{reel.source==='upload'?' · Uploaded video':' · YouTube Short'}</small>
  </div>
  <div className="reel-actions">
   <button aria-label={liked?'Unlike':'Like'} aria-pressed={liked} className={liked?'on':''} onClick={like}><Heart size={27} fill={liked?'currentColor':'none'}/><span>{compact(reel.likes.length)}</span></button>
   <button aria-label="Share" onClick={()=>void share()}><Share2 size={25}/><span>{compact(reel.shares)}</span></button>
   <button aria-label={muted?'Unmute':'Mute'} onClick={()=>setMuted(!muted)}>{muted?<VolumeX size={25}/>:<Volume2 size={25}/>}</button>
   {role==='Admin'&&<>
    <button aria-label="Edit reel" onClick={onEdit}><Pencil size={23}/><span>Edit</span></button>
    <button aria-label={reel.published?'Unpublish reel':'Publish reel'} onClick={()=>{requireAdmin();mutateReel(reel.id,r=>{r.published=!r.published});notify(reel.published?'Reel hidden from members':'Reel published')}}>{reel.published?<EyeOff size={23}/>:<Eye size={23}/>}<span>{reel.published?'Hide':'Publish'}</span></button>
   </>}
  </div>
  {index===0&&<span className="reel-swipe-hint" aria-hidden="true"><ChevronUp size={16}/> Swipe</span>}
 </section>
}

/** Create or edit a reel. Admins only. */
export function ReelEditor({reel,onClose,notify}:{reel:Reel|null;onClose:()=>void;notify:(s:string)=>void}){
 const [title,setTitle]=useState(reel?.title||''),[description,setDescription]=useState(reel?.description||''),[creator,setCreator]=useState(reel?.creator||'EMI Global');
 const [source,setSource]=useState<'youtube'|'upload'>(reel?.source||'youtube'),[link,setLink]=useState(reel?.youtubeId||''),[file,setFile]=useState<File|null>(null);
 const [visibility,setVisibility]=useState<Reel['visibility']>(reel?.visibility||'Everyone'),[published,setPublished]=useState(reel?.published??true),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{dialog.current?.showModal()},[]);
 const save=async()=>{setError('');
  if(!title.trim())return setError('Add a title.');
  let youtubeId:string|undefined,fileId=reel?.fileId,sizeBytes=reel?.sizeBytes;
  if(source==='youtube'){const id=youtubeIdFrom(link);if(!id)return setError('Paste a YouTube Shorts link, video link or 11-character video ID.');youtubeId=id}
  else{if(!file&&!fileId)return setError('Choose a video file.');if(file){if(!VIDEO_TYPES.includes(file.type))return setError('Use an MP4, WebM or MOV video.');if(file.size>MAX_UPLOAD)return setError('Videos must be 100 MB or smaller in this prototype.');setBusy(true);fileId='reel-file-'+uid();try{await service.saveBlob(fileId,file)}catch{setBusy(false);return setError('This browser could not store the video. Free up space and try again.')}sizeBytes=file.size}}
  try{requireAdmin()}catch{setBusy(false);return setError('Only admins can manage reels.')}
  const next:Reel={id:reel?.id||'reel-'+uid(),title:title.trim(),description:description.trim(),creator:creator.trim()||'EMI Global',source,youtubeId:source==='youtube'?youtubeId:undefined,fileId:source==='upload'?fileId:undefined,sizeBytes:source==='upload'?sizeBytes:undefined,published,visibility,date:reel?.date||new Date().toISOString().slice(0,10),likes:reel?.likes||[],shares:reel?.shares||0,views:reel?.views||0};
  service.mutate(d=>{d.reels=[next,...(d.reels||[]).filter(r=>r.id!==next.id)]});
  setBusy(false);notify(reel?'Reel updated':published?'Reel published':'Reel saved as hidden');onClose()};
 const remove=async()=>{if(!reel||!confirm('Delete this reel? This cannot be undone.'))return;try{requireAdmin()}catch{return setError('Only admins can manage reels.')}if(reel.fileId)await service.removeFile(reel.fileId).catch(()=>{});service.mutate(d=>{d.reels=(d.reels||[]).filter(r=>r.id!==reel.id)});notify('Reel deleted');onClose()};
 return <dialog ref={dialog} className="m3-dialog" onClose={onClose} aria-label={reel?'Edit reel':'Add reel'}>
  <div className="m3-dialog-head"><h2>{reel?'Edit reel':'Add a reel'}</h2><button aria-label="Close" onClick={onClose}><X size={20}/></button></div>
  <div className="segmented">{(['youtube','upload'] as const).map(s=><button key={s} className={source===s?'selected':''} onClick={()=>setSource(s)}>{s==='youtube'?<><Youtube size={16}/> YouTube Short</>:<><Upload size={16}/> Upload video</>}</button>)}</div>
  {source==='youtube'?<label>YouTube link or video ID<input value={link} onChange={e=>setLink(e.target.value)} placeholder="https://youtube.com/shorts/…"/></label>:<label>Video file (MP4, WebM or MOV, up to 100 MB)<input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={e=>setFile(e.target.files?.[0]||null)}/>{reel?.fileId&&!file&&<small>Current video kept unless you choose a new one.</small>}<small>Prototype note: uploaded videos are stored in this browser only. Members on other devices will not see them until cloud storage is connected.</small></label>}
  <label>Title<input value={title} maxLength={90} onChange={e=>setTitle(e.target.value)}/></label>
  <label>Description<textarea value={description} maxLength={600} onChange={e=>setDescription(e.target.value)}/></label>
  <label>Creator / speaker<input value={creator} onChange={e=>setCreator(e.target.value)}/></label>
  <label>Who can see it<select value={visibility} onChange={e=>setVisibility(e.target.value as Reel['visibility'])}><option>Everyone</option><option>Members</option><option>Admins</option></select></label>
  <label className="choice"><input type="checkbox" checked={published} onChange={e=>setPublished(e.target.checked)}/> Published</label>
  {error&&<p className="m3-error" role="alert">{error}</p>}
  <div className="m3-dialog-actions">{reel&&<button className="btn secondary danger-text" onClick={()=>void remove()}><Trash2 size={17}/> Delete</button>}<button className="btn" disabled={busy} onClick={()=>void save()}>{busy?'Saving video…':reel?'Save changes':'Add reel'}</button></div>
 </dialog>
}

/** Admin table of all reels. */
export function ReelsManager({db,notify}:{db:Database;notify:(s:string)=>void}){
 const [editing,setEditing]=useState<Reel|null|'new'>(null),[filter,setFilter]=useState('All');
 const list=(db.reels||[]).filter(r=>filter==='All'||(filter==='Published'?r.published:filter==='Hidden'?!r.published:r.source===(filter==='Uploads'?'upload':'youtube')));
 return <div className="m3-admin-block">
  <div className="between"><h2>Reels</h2><button className="btn" onClick={()=>setEditing('new')}><Plus size={17}/> Add reel</button></div>
  <div className="m3-chips">{['All','Published','Hidden','YouTube','Uploads'].map(f=><button key={f} className={filter===f?'selected':''} onClick={()=>setFilter(f)}>{f}</button>)}</div>
  {!list.length&&<p className="muted">No reels match this filter.</p>}
  {list.map(r=><div className="m3-row" key={r.id}><img src={r.poster||(r.youtubeId?thumbnail(r.youtubeId):'/art/worship.webp')} alt="" loading="lazy"/><span className="grow"><strong>{r.title}</strong><small>{r.published?'Published':'Hidden'} · {r.visibility} · {r.source==='youtube'?'YouTube':'Upload'} · {compact(r.views)} views · {r.likes.length} likes</small></span>
   <button className="text-button" onClick={()=>{mutateReel(r.id,x=>{x.published=!x.published});notify(r.published?'Reel hidden':'Reel published')}}>{r.published?'Unpublish':'Publish'}</button><button className="text-button" onClick={()=>setEditing(r)}>Edit</button></div>)}
  {editing&&<ReelEditor reel={editing==='new'?null:editing} onClose={()=>setEditing(null)} notify={notify}/>}
 </div>
}
