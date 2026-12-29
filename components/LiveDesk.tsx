'use client';
import {useEffect,useRef,useState} from 'react';
import {AudioLines,ArrowLeft,Bell,BookOpen,Check,Church,Circle,CircleCheck,CircleX,CloudLightning,Disc3,Drum,Frown,Gift,Globe,Hand,Headphones,Image as Picture,ImagePlus,Info,Laugh,Lock,Mic,Minus,Music2,PartyPopper,Phone,Plus,Power,Share2,Sparkles,Trophy,UserPlus,Users,Video,Volume2,Waves,X,Zap} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import {Portal} from './Portal';
import {brand} from '@/config/brand';
import {service,uid} from '@/lib/service';
import {goLive} from './PodcastStudio';
import type {Database,PodcastSession} from '@/lib/types';

/* Everything the host has in the working app's live room. Sound effects are real and play on this device;
   the voice settings only change what is shown, because the prototype sends no sound to anyone. */
export function LiveSheet({title,onClose,children,label}:{title?:string;label:string;onClose:()=>void;children:React.ReactNode}){
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[onClose]);
 return <Portal><div className="ld-wrap" role="dialog" aria-modal="true" aria-label={label} onClick={onClose}><div className="ld-sheet" onClick={e=>e.stopPropagation()}><span className="ld-grip"/>{title&&<div className="ld-head"><h2>{title}</h2><button aria-label="Close" onClick={onClose}><X size={21}/></button></div>}{children}</div></div></Portal>
}

/* ---------- More ---------- */
export type LiveAct={icon:LucideIcon;title:string;press:()=>void;badge?:number;on?:boolean;red?:boolean}|false;
export function MoreSheet({groups,onClose}:{groups:{title:string;acts:LiveAct[]}[];onClose:()=>void}){
 return <LiveSheet label="More controls" onClose={onClose}>{groups.map(g=>{const acts=g.acts.filter(a=>!!a);return acts.length?<section key={g.title} className="ld-group"><h3>{g.title}</h3><div>{acts.map(({icon:Icon,title,press,badge,on,red})=><button key={title} aria-label={badge?`${title}, ${badge}`:title} aria-pressed={on} className={(red?'red':'')+(on?' on':'')} onClick={()=>{onClose();press()}}><span><Icon size={24}/>{!!badge&&<b>{badge}</b>}</span>{title}</button>)}</div></section>:null})}</LiveSheet>
}

/* ---------- Sound ---------- */
const SOUNDS:[string,string,LucideIcon,string][]=[['clap','Clapping',Hand,'#FFD45E'],['applause','Big applause',Trophy,'#FFB547'],['cheer','Cheering',PartyPopper,'#FF8F7D'],['drumroll','Drum roll',Drum,'#C9A6FF'],['fanfare','Trumpets',Music2,'#FFD45E'],['victory','Victory',Sparkles,'#CCFA35'],['laugh','Laughter',Laugh,'#7FD1FF'],['joke','Ba-dum-tss',Drum,'#86E0BE'],['oops','Oops',Frown,'#F5AEBB'],['right','Correct',CircleCheck,'#5BE36B'],['buzzer','Wrong',CircleX,'#FF7A66'],['suspense','Suspense',Zap,'#C9A6FF'],['harp','Harp',Bell,'#F5F0DF'],['thunder','Thunder',CloudLightning,'#7FD1FF'],['boom','Boom',Volume2,'#FFB547'],['scratch','Record scratch',Disc3,'#86E0BE']];
const VOICES=[['clean','Noise cancelling','Takes out fans, traffic, hum and hiss',Waves],['clear','Clear voice','Words are easier to hear',Mic],['even','Even loudness','Lifts quiet speech, holds back shouts',AudioLines],['warm','Warm voice','Deeper and softer',Volume2],['hall','Church hall','The sound of a large room',Church]] as const;
type Voice=Record<string,boolean>;
const STUDIO:Voice={clean:true,clear:true,even:true,warm:false,hall:false};
export function useSoundDesk(){
 const player=useRef<HTMLAudioElement|null>(null);
 const [playing,setPlaying]=useState(''),[volume,setVol]=useState(.8),[voice,setVoice]=useState<Voice>({}),[hear,setHear]=useState(false),[problem,setProblem]=useState('');
 useEffect(()=>{try{const k=JSON.parse(localStorage.getItem('menorah-live-sound')||'{}');if(k.voice)setVoice(k.voice);if(typeof k.volume==='number')setVol(k.volume)}catch{}return()=>{player.current?.pause()}},[]);
 const keep=(x:{voice?:Voice;volume?:number})=>{try{localStorage.setItem('menorah-live-sound',JSON.stringify({voice,volume,...x}))}catch{}};
 const play=(id:string)=>{const same=playing===id;player.current?.pause();setPlaying('');setProblem('');if(same)return;const a=new Audio(`/sounds/${id}.mp3`);a.volume=volume;player.current=a;setPlaying(id);const over=()=>{if(player.current===a)setPlaying('')};a.onended=over;a.onerror=over;a.play().catch(()=>{over();setProblem('That sound did not play. Tap it again.')})};
 const setVolume=(v:number)=>{const n=Math.max(.1,Math.min(1,Math.round(v*10)/10));setVol(n);if(player.current)player.current.volume=n;keep({volume:n})};
 const change=(v:Voice)=>{setVoice(v);keep({voice:v})};
 return {playing,volume,voice,hear,problem,play,setVolume,change,setHear};
}
export type SoundDesk=ReturnType<typeof useSoundDesk>;
/** Sound waves at the top of the host's screen: green when people can hear, red when the microphone is off. */
export function SoundMeter({muted,onPress,big}:{muted:boolean;onPress?:()=>void;big?:boolean}){
 const bars=<span className={'ld-bars'+(muted?' off':'')+(big?' big':'')} aria-hidden="true">{Array.from({length:13},(_,i)=><i key={i} style={{animationDelay:`${(i*37%11)*.09}s`}}/>)}</span>;
 return onPress?<button className={'ld-meter'+(muted?' off':'')} aria-label={(muted?'Your microphone is off':'Everyone can hear you')+'. Open the sound settings'} onClick={onPress}>{bars}</button>:bars;
}
const Switch=({icon:Icon,name,sub,on,press}:{icon:LucideIcon;name:string;sub:string;on:boolean;press:()=>void})=><button className={'ld-switch'+(on?' on':'')} role="switch" aria-checked={on} onClick={press}><Icon size={20}/><span><strong>{name}</strong><small>{sub}</small></span><i/></button>;
export function SoundSheet({desk,start,muted,recording,onClose}:{desk:SoundDesk;start:'Sounds'|'My voice';muted:boolean;recording:boolean;onClose:()=>void}){
 const [tab,setTab]=useState(start),studio=Object.keys(STUDIO).every(k=>!!desk.voice[k]===STUDIO[k]);
 return <LiveSheet label="Sound" onClose={onClose}>
  <div className="ld-state"><SoundMeter muted={muted} big/><span><strong className={muted?'bad':''}>{muted?'Your microphone is off':'Everyone can hear you'}</strong><small>{recording?'Recording is on':'Recording is off'}</small></span></div>
  <div className="ls-tabs two" role="tablist">{(['Sounds','My voice'] as const).map(t=><button key={t} role="tab" aria-selected={tab===t} onClick={()=>setTab(t)}>{t==='Sounds'?<PartyPopper size={16}/>:<Mic size={16}/>}{t}</button>)}</div>
  {desk.problem&&<p className="ld-problem" role="alert">{desk.problem}</p>}
  {tab==='Sounds'?<><div className="ld-pads">{SOUNDS.map(([id,name,Icon,color])=><button key={id} aria-label={desk.playing===id?`Stop ${name}`:name} aria-pressed={desk.playing===id} onClick={()=>desk.play(id)}><Icon size={25} color={color}/>{name}</button>)}</div>
   <div className="ld-volume"><strong>Sound effects volume</strong><button aria-label="Quieter" onClick={()=>desk.setVolume(desk.volume-.1)}><Minus size={18}/></button><b>{Math.round(desk.volume*100)}%</b><button aria-label="Louder" onClick={()=>desk.setVolume(desk.volume+.1)}><Plus size={18}/></button></div></>
  :<div className="ld-voices"><button className={'ld-switch studio'+(studio?' on':'')} aria-pressed={studio} onClick={()=>desk.change(studio?{}:STUDIO)}><Sparkles size={22}/><span><strong>Studio sound</strong><small>The best settings for speaking, in one tap</small></span>{studio&&<Check size={20}/>}</button>
   {VOICES.map(([k,name,sub,icon])=><Switch key={k} icon={icon} name={name} sub={sub} on={!!desk.voice[k]} press={()=>desk.change({...desk.voice,[k]:!desk.voice[k]})}/>)}
   <Switch icon={Headphones} name="Hear myself" sub="Only with a headset on, or it will echo" on={desk.hear} press={()=>desk.setHear(!desk.hear)}/></div>}
 </LiveSheet>
}

/* ---------- Background: stays for the next live until someone changes it ---------- */
const PRESETS=['',brand.art.podcast,brand.art.prayer,brand.art.shepherd,brand.art.hope,brand.art.divineHelp,brand.art.programmeWorship];
const shrink=async(file:File)=>{const url=URL.createObjectURL(file);try{const img=new window.Image();img.src=url;await img.decode();let limit=1200,out='';do{const r=Math.min(1,limit/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*r));c.height=Math.max(1,Math.round(img.naturalHeight*r));const x=c.getContext('2d')!;x.fillStyle='#122519';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',.72);limit=Math.floor(limit*.75)}while(out.length>360000&&limit>300);return out}finally{URL.revokeObjectURL(url)}};
export function BackgroundSheet({db,onClose}:{db:Database;onClose:()=>void}){
 const room=db.rooms.find(r=>r.id==='live'),now=room?.background||'',used=room?.usedBackgrounds||[],[problem,setProblem]=useState('');
 const pick=(src:string)=>{try{service.mutate(d=>{const r=d.rooms.find(x=>x.id==='live');if(!r)return;r.background=src;if(src.startsWith('data:'))r.usedBackgrounds=[src,...(r.usedBackgrounds||[]).filter(x=>x!==src)].slice(0,3)});onClose()}catch{setProblem('This picture could not be saved. Try a smaller one.')}};
 return <LiveSheet label="Background" title="Background" onClose={onClose}>
  <label className="ld-main">Add a new picture <ImagePlus size={20}/><input type="file" accept="image/*" hidden onChange={e=>{const f=e.target.files?.[0];if(f)void shrink(f).then(pick).catch(()=>setProblem('This picture could not be opened. Choose a JPG or PNG.'))}}/></label>
  {problem&&<p className="ld-problem" role="alert">{problem}</p>}
  {([['Used before',used],['Ready to use',PRESETS]] as const).map(([title,list])=>list.length?<section key={title}><h3 className="ld-gold">{title}</h3><div className="ld-pictures">{list.map((src,i)=><button key={src||'plain'} aria-label={src?`${title}, picture ${i+1}`:'Plain green'} aria-pressed={now===src} onClick={()=>pick(src)}>{src?<img src={src} alt=""/>:<span/>}{now===src&&<i><Check size={15} strokeWidth={3}/></i>}</button>)}</div></section>:null)}
  <p className="ld-note">It stays for the next live until someone changes it.</p>
 </LiveSheet>
}

/* ---------- Co-hosts ---------- */
export function CohostSheet({db,onClose}:{db:Database;onClose:()=>void}){
 const room=db.rooms.find(r=>r.id==='live')!,session=db.podcastSessions?.find(p=>p.status==='Live'),list=session?.cohosts||[],people=[...room.speakers,...room.listeners].filter((x,i,a)=>x!=='me'&&a.indexOf(x)===i);
 const change=(id:string)=>service.mutate(d=>{const p=d.podcastSessions?.find(x=>x.id===session?.id),r=d.rooms.find(x=>x.id==='live');if(!p||!r)return;const on=(p.cohosts||[]).includes(id);p.cohosts=on?p.cohosts!.filter(x=>x!==id):[...(p.cohosts||[]),id].slice(0,3);if(!on&&p.cohosts.includes(id)&&!r.speakers.includes(id)&&r.speakers.length<10){r.speakers.push(id);r.listeners=r.listeners.filter(x=>x!==id)}});
 return <LiveSheet label="Co-hosts" title="Co-hosts" onClose={onClose}><p className="ld-note left">A co-host can bring people on stage, mute them and remove comments. Up to 3.</p>{people.map(id=>{const m=db.members.find(x=>x.id===id),on=list.includes(id);return <div className="ld-person" key={id}><span>{(m?.name||'G').split(' ').map(x=>x[0]).join('').slice(0,2)}</span><strong>{m?.name||'Guest'}{on&&<small>Co-host</small>}</strong><button disabled={!on&&list.length>=3} onClick={()=>change(id)} className={on?'':'lime'}>{on?'Remove':'Make co-host'}</button></div>})}{!people.length&&<p className="ld-note">Nobody else is here yet.</p>}</LiveSheet>
}

/* ---------- Hearts that float up ---------- */
export function useHearts(){
 const [hearts,setHearts]=useState<{id:number;x:number;c:string}[]>([]),n=useRef(0);
 const love=()=>{const id=++n.current;setHearts(h=>[...h.slice(-14),{id,x:Math.random()*46-23,c:['#ff6b61','#ff9bb0','#ccfa35','#ffd45e'][id%4]}]);setTimeout(()=>setHearts(h=>h.filter(x=>x.id!==id)),2200)};
 return {love,view:<div className="ld-hearts" aria-hidden="true">{hearts.map(h=><i key={h.id} style={{left:`calc(50% + ${h.x}px)`,color:h.c}}>♥</i>)}</div>};
}

/* ---------- Go live ---------- */
const PROGRAMMES=[['Lunch Prayer Fire','/art/podcast-lunch.webp'],['Prophetic Training','/art/podcast-prophetic.webp'],['Priesthood Time','/art/podcast-priesthood.webp'],['School of the Prophets',brand.art.divineHelp],['School of the Spirit',brand.art.healing]] as const;
const WHO=[['Public',Globe,'Everyone','Shown in the app, and members get a notification'],['Unlisted',Lock,'Only people with the link','Not shown in the app, and nobody is notified']] as const;
export function GoLivePage({db,onStarted,notify}:{db:Database;onStarted:()=>void;notify:(s:string)=>void}){
 const next=(db.podcastSessions||[]).filter(s=>s.status==='Scheduled').sort((a,b)=>a.scheduledFor.localeCompare(b.scheduledFor))[0];
 const [title,setTitle]=useState(next?.title||''),[programme,setProgramme]=useState<string>(PROGRAMMES[0][0]),[way,setWay]=useState<'On camera'|'Voice only'>('On camera'),[who,setWho]=useState<'Public'|'Unlisted'>('Public'),[choosing,setChoosing]=useState(false),[problem,setProblem]=useState('');
 const art=PROGRAMMES.find(p=>p[0]===programme)![1],background=db.rooms.find(r=>r.id==='live')?.background;
 const start=()=>{if(!title.trim())return setProblem('Write what this live is about.');
  const base:PodcastSession=next&&next.title===title.trim()?next:{id:'pod-'+uid(),title:'',description:'',cover:art,host:'me',status:'Scheduled',scheduledFor:new Date().toISOString(),peakListeners:0,giftsEnabled:true,commentsEnabled:true};
  const s:PodcastSession={...base,title:title.trim(),cover:art,programme,visibility:who,cohosts:[],recordingOn:true};
  try{service.mutate(d=>{d.podcastSessions=[s,...(d.podcastSessions||[]).filter(p=>p.id!==s.id)]});goLive(s);if(way==='On camera')sessionStorage.setItem('menorah-camera','on');notify(s.title+' is live');onStarted()}catch{setProblem('Only admins can go live.')}};
 return <div className="gl-page"><div>
  <div className="gl-preview"><img src={background||art} alt=""/><button onClick={()=>setChoosing(true)}>Change background <Picture size={17}/></button><div><small>{programme}</small><input aria-label="Live title" maxLength={120} placeholder="What is this live about?" value={title} onChange={e=>{setTitle(e.target.value);setProblem('')}}/></div></div>
  <div className="ls-tabs two" role="tablist" aria-label="Camera">{(['On camera','Voice only'] as const).map(w=><button key={w} role="tab" aria-selected={way===w} onClick={()=>setWay(w)}>{w==='On camera'?<Video size={16}/>:<Mic size={16}/>}{w}</button>)}</div>
  <h2>Programme</h2><div className="gl-programmes" role="radiogroup" aria-label="Programme">{PROGRAMMES.map(([name,src])=><button key={name} role="radio" aria-checked={programme===name} onClick={()=>setProgramme(name)}><span><img src={src} alt=""/>{programme===name&&<i><Check size={14} strokeWidth={3.5}/></i>}</span>{name}</button>)}</div>
 </div><div>
  <h2>Who can join?</h2><div className="gl-who" role="radiogroup" aria-label="Who can join?">{WHO.map(([id,Icon,name,sub])=><button key={id} role="radio" aria-checked={who===id} onClick={()=>setWho(id)}><Icon size={21}/><span><strong>{name}</strong><small>{sub}</small></span><i/></button>)}</div>
  {problem&&<p className="ld-problem" role="alert">{problem}</p>}
  <button className="ld-main gl-go" onClick={start}>Go live now {way==='On camera'?<Video size={20}/>:<Mic size={20}/>}</button>
  <p className="ld-note">{way==='On camera'?'Your camera and microphone turn on when you enter the room.':'Your microphone turns on when you enter the room.'}</p>
 </div>{choosing&&<BackgroundSheet db={db} onClose={()=>setChoosing(false)}/>}</div>
}
export const LiveIcons={Phone,UserPlus,Gift,Users,Share2,Music2,PartyPopper,AudioLines,Picture,Circle,BookOpen,Info,Power,ArrowLeft};
