'use client';
import {useRef,useState} from 'react';
import {Volume2,ExternalLink} from 'lucide-react';
// Plain YouTube embed (no extra script) so the picture appears immediately.
// Sound is turned on with YouTube's built-in postMessage commands (enablejsapi=1).
export function YouTubeLive({id,title}:{id:string;title:string}){
 const frame=useRef<HTMLIFrameElement>(null);const [muted,setMuted]=useState(true),[loaded,setLoaded]=useState(false);
 const origin=typeof window!=='undefined'?window.location.origin:'';
 const src='https://www.youtube.com/embed/'+id+'?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin='+encodeURIComponent(origin);
 const cmd=(func:string,args:unknown[]=[])=>frame.current?.contentWindow?.postMessage(JSON.stringify({event:'command',func,args}),'https://www.youtube.com');
 const unmute=()=>{cmd('unMute');cmd('setVolume',[100]);cmd('playVideo');setMuted(false)};
 return <div className="ytl">
  <iframe ref={frame} src={src} title={title} onLoad={()=>{setLoaded(true);setTimeout(()=>cmd('playVideo'),400)}} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
  {loaded&&muted&&<button className="ytl-sound" onClick={unmute}><Volume2 size={18}/> Tap for sound</button>}
  <span className="ytl-live"><i/> LIVE</span>
  <a className="ytl-out" href={'https://www.youtube.com/watch?v='+id} target="_blank" rel="noreferrer" aria-label="Open on YouTube"><ExternalLink size={15}/></a>
 </div>
}
