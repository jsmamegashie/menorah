'use client';
import {useEffect,useRef,useState} from 'react';
import {Music2,Pause,Play,Plus,Repeat1,SkipBack,SkipForward,Square,Volume2,VolumeX,X} from 'lucide-react';

type Track={id:string;title:string;url:string};
const formatTime=(n:number)=>Number.isFinite(n)?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):'0:00';
const trackTitle=(name:string)=>name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim()||'Audio track';

export function useMusicMixer(){
 const audioRef=useRef<HTMLAudioElement>(null),urls=useRef(new Set<string>()),context=useRef<AudioContext|null>(null),gain=useRef<GainNode|null>(null);
 const [tracks,setTracks]=useState<Track[]>([]),[activeId,setActiveId]=useState(''),[playing,setPlaying]=useState(false),[volume,setVolume]=useState(25),[muted,setMuted]=useState(false),[repeat,setRepeat]=useState(false),[elapsed,setElapsed]=useState(0),[duration,setDuration]=useState(0),[error,setError]=useState('');
 const active=tracks.find(t=>t.id===activeId);
 const gainValue=muted?0:volume/100;
 function applyGain(value:number){if(gain.current&&context.current){gain.current.gain.setTargetAtTime(value,context.current.currentTime,.035)}else if(audioRef.current){audioRef.current.volume=value}}
 useEffect(()=>{applyGain(gainValue)},[gainValue]);
 useEffect(()=>{if(audioRef.current)audioRef.current.loop=repeat},[repeat]);
 useEffect(()=>()=>{const el=audioRef.current;el?.pause();for(const url of urls.current)URL.revokeObjectURL(url);urls.current.clear();if(context.current&&context.current.state!=='closed')void context.current.close().catch(()=>{});context.current=null;gain.current=null},[]);
 async function start(){
  const el=audioRef.current;if(!el||!el.getAttribute('src'))return;
  setError('');
  // A gain node keeps the background level independent of the room narration.
  try{if(!context.current&&typeof AudioContext!=='undefined'){const ctx=new AudioContext();context.current=ctx;const node=ctx.createMediaElementSource(el),g=ctx.createGain();g.gain.value=gainValue;node.connect(g);g.connect(ctx.destination);gain.current=g;el.volume=1;}
   if(context.current?.state==='suspended')void context.current.resume().catch(()=>{});applyGain(gainValue);
  }catch{if(!gain.current)el.volume=gainValue;}
  try{await el.play()}catch{setPlaying(false);setError('Unable to play this track. Try another audio file.')}
 }
 function loadTrack(t:Track,autoplay=false){const el=audioRef.current;if(!el)return;el.pause();el.src=t.url;el.loop=repeat;setActiveId(t.id);setPlaying(false);setElapsed(0);setDuration(0);setError('');el.load();if(autoplay)void start();}
 function addFiles(files:FileList|null){
  if(!files?.length)return;const accepted=Array.from(files).filter(f=>f.type.startsWith('audio/')||/\.(mp3|wav|ogg|m4a|aac|flac|webm)$/i.test(f.name));
  const added=accepted.map(f=>{const url=URL.createObjectURL(f);urls.current.add(url);return{id:crypto.randomUUID(),title:trackTitle(f.name),url}});
  if(!added.length){setError('Choose an audio file.');return;}
  setTracks(list=>[...list,...added]);setError(accepted.length<files.length?'Some selections were not audio files.':'');if(!active)loadTrack(added[0]);
 }
 function pause(){audioRef.current?.pause()}
 function togglePlay(){if(!active)return;if(!audioRef.current?.paused)pause();else void start()}
 function stop(){const el=audioRef.current;if(el){el.pause();try{el.currentTime=0}catch{};}setElapsed(0);setPlaying(false)}
 function seek(value:number){const el=audioRef.current;if(el&&Number.isFinite(el.duration))el.currentTime=Math.max(0,Math.min(el.duration,value));setElapsed(value)}
 function skip(direction:number,autoplay=playing){const index=tracks.findIndex(t=>t.id===activeId)+direction;if(index>=0&&index<tracks.length)loadTrack(tracks[index],autoplay)}
 function ended(){setPlaying(false);const next=tracks[tracks.findIndex(t=>t.id===activeId)+1];if(next&&!repeat)loadTrack(next,true)}
 function remove(id:string){const t=tracks.find(t=>t.id===id);if(!t)return;const list=tracks.filter(x=>x.id!==id);if(id===activeId){stop();const el=audioRef.current;el?.removeAttribute('src');el?.load();setActiveId('');setDuration(0);if(list.length)loadTrack(list[0]);}URL.revokeObjectURL(t.url);urls.current.delete(t.url);setTracks(list)}
 const audio=<audio ref={audioRef} preload="metadata" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={ended} onLoadedMetadata={()=>setDuration(Number.isFinite(audioRef.current?.duration)?audioRef.current!.duration:0)} onTimeUpdate={()=>setElapsed(audioRef.current?.currentTime||0)} onError={()=>{if(audioRef.current?.getAttribute('src'))setError('This audio file could not be loaded.')}}/>;
 return {tracks,active,activeId,playing,muted,volume,repeat,elapsed,duration,error,audio,addFiles,loadTrack,togglePlay,stop,seek,skip,remove,setVolume,setMuted,setRepeat};
}
export type MusicMixer=ReturnType<typeof useMusicMixer>;

export function MusicMiniBar({m,open}:{m:MusicMixer;open:()=>void}){
 if(!m.active)return null;
 return <div className="studio-music-mini" aria-label="Background music quick controls">
 <button className="studio-music-mini-title" onClick={open} aria-label="Open music mixer"><span className={'music-mini-icon '+(m.playing&&!m.muted?'music-is-playing':'')}><Music2 size={17}/></span><span><small>{m.playing?(m.muted?'Music muted':'Background music'):'Music paused'}</small><strong>{m.active.title}</strong></span></button>
 <button onClick={m.togglePlay} aria-label={m.playing?'Pause background music':'Resume background music'}>{m.playing?<Pause size={18} fill="currentColor"/>:<Play size={18} fill="currentColor"/>}</button>
 <button onClick={()=>m.setMuted(!m.muted)} aria-label={m.muted?'Unmute background music':'Mute background music'} aria-pressed={m.muted}>{m.muted||m.volume===0?<VolumeX size={18}/>:<Volume2 size={18}/>}</button>
 <button onClick={m.stop} aria-label="Stop background music"><Square size={16}/></button>
 </div>
}
export function MusicMixerSheet({m,onClose}:{m:MusicMixer;onClose:()=>void}){
 const i=m.tracks.findIndex(t=>t.id===m.activeId);
 return <div className="studio-info-sheet studio-mixer">
 <div className="between"><h2><Music2 size={20}/> Audio mixer</h2><button aria-label="Close music controls" onClick={onClose}><X size={20}/></button></div>
 <div className="studio-mixer-player">
 <div className="studio-mixer-track"><span className="studio-mixer-art"><Music2 size={25}/></span><div><small>{m.active?(m.playing?'Playing in room':'Selected track'):'Background music'}</small><strong>{m.active?.title||'Choose an audio track'}</strong></div><span className={'studio-mixer-indicator '+(m.playing&&!m.muted?'on':'')} aria-label={m.playing&&!m.muted?'Music playing':'Music not playing'}><i/><i/><i/></span></div>
 <div className="studio-mixer-timeline"><input type="range" aria-label="Music playback position" min={0} max={Math.max(1,m.duration)} step={.1} value={Math.min(m.elapsed,Math.max(1,m.duration))} disabled={!m.duration} onChange={e=>m.seek(+e.target.value)}/><div><span>{formatTime(m.elapsed)}</span><span>{formatTime(m.duration)}</span></div></div>
 <div className="studio-mixer-transport"><button aria-label="Previous track" disabled={i<=0} onClick={()=>m.skip(-1)}><SkipBack size={19}/></button><button aria-label={m.playing?'Pause music':'Play music'} className="studio-mixer-play" disabled={!m.active} onClick={m.togglePlay}>{m.playing?<Pause size={23} fill="currentColor"/>:<Play size={23} fill="currentColor"/>}</button><button aria-label="Stop music" disabled={!m.active} onClick={m.stop}><Square size={18}/></button><button aria-label="Next track" disabled={i<0||i>=m.tracks.length-1} onClick={()=>m.skip(1)}><SkipForward size={19}/></button><button aria-label="Repeat track" aria-pressed={m.repeat} className={m.repeat?'active':''} onClick={()=>m.setRepeat(!m.repeat)}><Repeat1 size={19}/></button></div>
 <div className="studio-mixer-volume"><div><strong>Music volume</strong><span>{m.muted?'Muted':m.volume+'%'}</span></div><div><button aria-label={m.muted?'Unmute music':'Mute music'} aria-pressed={m.muted} onClick={()=>m.setMuted(!m.muted)}>{m.muted||m.volume===0?<VolumeX size={20}/>:<Volume2 size={20}/>}</button><input type="range" aria-label="Music volume" min={0} max={100} value={m.muted?0:m.volume} onChange={e=>{m.setVolume(+e.target.value);m.setMuted(false)}}/></div><div className="studio-mixer-presets">{[{label:'Low',v:15},{label:'Medium',v:40},{label:'High',v:70}].map(p=><button key={p.v} className={!m.muted&&m.volume===p.v?'active':''} onClick={()=>{m.setVolume(p.v);m.setMuted(false)}}>{p.label}</button>)}</div></div>
 </div>
 <div className="studio-mixer-playlist-heading"><h3>Music queue</h3><label className="studio-mixer-add"><Plus size={17}/> Add music<input type="file" multiple accept="audio/*" aria-label="Add music" onChange={e=>{m.addFiles(e.target.files);e.currentTarget.value=''}}/></label></div>
 {m.tracks.length?<div className="studio-mixer-queue">{m.tracks.map(t=><div className={'studio-mixer-queue-track '+(t.id===m.activeId?'selected':'')} key={t.id}><button onClick={()=>m.loadTrack(t,true)} aria-label={'Play '+t.title}><Music2 size={16}/><span>{t.title}</span>{t.id===m.activeId&&m.playing?<Pause size={15}/>:<Play size={15}/>}</button><button onClick={()=>m.remove(t.id)} aria-label={'Remove '+t.title}><X size={16}/></button></div>)}</div>:<div className="studio-mixer-empty">Add audio from your device to build your room playlist.</div>}
 {m.error&&<p role="status" className="studio-mixer-error">{m.error}</p>}
 <p className="studio-mixer-note">Test audio plays on this device only. Close the mixer to return to the room without stopping music.</p>
 </div>
}
