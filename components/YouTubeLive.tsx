'use client';
import {useEffect,useRef,useState} from 'react';
import {Play,ExternalLink,Volume2} from 'lucide-react';
// Tap-to-watch: shows the live thumbnail, and loads YouTube's player only when tapped.
// A real tap lets phones start the video with sound, so it never sits on a black box.
export function YouTubeLive({id,title}:{id:string;title:string}){
 const frame=useRef<HTMLIFrameElement>(null);const [on,setOn]=useState(false),[slow,setSlow]=useState(false),[loaded,setLoaded]=useState(false);
 useEffect(()=>{setOn(false);setLoaded(false);setSlow(false)},[id]);
 useEffect(()=>{if(!on||loaded)return;const t=setTimeout(()=>setSlow(true),8000);return()=>clearTimeout(t)},[on,loaded]);
 const origin=typeof window!=='undefined'?window.location.origin:'';
 const src='https://www.youtube.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin='+encodeURIComponent(origin);
 const yt='https://www.youtube.com/watch?v='+id;
 const thumb='https://i.ytimg.com/vi/'+id+'/hqdefault_live.jpg';
 const cmd=(func:string,args:unknown[]=[])=>frame.current?.contentWindow?.postMessage(JSON.stringify({event:'command',func,args}),'https://www.youtube.com');
 return <div className="ytl">
  {on?<iframe ref={frame} src={src} title={title} onLoad={()=>{setLoaded(true);setTimeout(()=>{cmd('unMute');cmd('playVideo')},500)}} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
  :<button className="ytl-poster" onClick={()=>setOn(true)} aria-label={'Watch '+title}><img src={thumb} alt="" onError={e=>{(e.currentTarget as HTMLImageElement).style.display='none'}}/><span className="ytl-play"><Play size={30} fill="currentColor"/></span><span className="ytl-cta">Tap to watch the live service</span></button>}
  {on&&loaded&&<button className="ytl-sound" onClick={()=>{cmd('unMute');cmd('setVolume',[100]);cmd('playVideo')}}><Volume2 size={16}/> No sound? Tap here</button>}
  {on&&slow&&!loaded&&<div className="ytl-cover"><strong>The video is taking long to load on this connection.</strong><div className="ytl-actions"><button onClick={()=>{setOn(false);setSlow(false);setTimeout(()=>setOn(true),50)}}>Try again</button><a href={yt} target="_blank" rel="noreferrer"><ExternalLink size={16}/> Open in YouTube</a></div></div>}
  <span className="ytl-live"><i/> LIVE</span>
  <a className="ytl-out" href={yt} target="_blank" rel="noreferrer" aria-label="Open in YouTube"><ExternalLink size={15}/></a>
 </div>
}
