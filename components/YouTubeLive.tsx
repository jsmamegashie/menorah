'use client';
import {useEffect,useRef,useState} from 'react';
import {Volume2,ExternalLink,RotateCw} from 'lucide-react';
type YTPlayer={playVideo():void;unMute():void;mute():void;isMuted():boolean;setVolume(v:number):void;destroy():void};
type YTNS={Player:new(el:HTMLElement,o:object)=>YTPlayer;PlayerState:{PLAYING:number}};
declare global{interface Window{YT?:YTNS;onYouTubeIframeAPIReady?:()=>void}}
let apiPromise:Promise<YTNS>|null=null;
function loadApi():Promise<YTNS>{if(window.YT?.Player)return Promise.resolve(window.YT);if(apiPromise)return apiPromise;
 apiPromise=new Promise((res,rej)=>{const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prev?.();if(window.YT)res(window.YT)};const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.async=true;s.onerror=()=>{apiPromise=null;rej(new Error('api'))};document.head.appendChild(s);setTimeout(()=>rej(new Error('timeout')),12000)});return apiPromise}
export function YouTubeLive({id,title}:{id:string;title:string}){
 const host=useRef<HTMLDivElement>(null),player=useRef<YTPlayer|null>(null);
 const [muted,setMuted]=useState(true),[state,setState]=useState<'loading'|'ready'|'error'|'fallback'>('loading'),[err,setErr]=useState(''),[nonce,setNonce]=useState(0);
 useEffect(()=>{let alive=true;setState('loading');setMuted(true);
  loadApi().then(YT=>{if(!alive||!host.current)return;const mount=document.createElement('div');host.current.innerHTML='';host.current.appendChild(mount);
   player.current=new YT.Player(mount,{videoId:id,width:'100%',height:'100%',host:'https://www.youtube.com',playerVars:{autoplay:1,mute:1,playsinline:1,rel:0,modestbranding:1,origin:location.origin},
    events:{onReady:(e:{target:YTPlayer})=>{if(!alive)return;setState('ready');e.target.mute();e.target.playVideo()},
     onError:(e:{data:number})=>{if(!alive)return;setState('error');setErr(e.data===101||e.data===150||e.data===153?'This broadcast can’t be played inside the app. The channel has turned off embedding for it.':e.data===100?'This broadcast has ended or been removed.':'YouTube couldn’t play this broadcast right now.')}}})})
  .catch(()=>{if(alive)setState('fallback')});
  return()=>{alive=false;try{player.current?.destroy()}catch{}player.current=null}},[id,nonce]);
 const unmute=()=>{const p=player.current;if(!p)return;p.unMute();p.setVolume(100);p.playVideo();setMuted(false)};
 const yt='https://www.youtube.com/watch?v='+id;
 return <div className="ytl">
  {state==='fallback'?<iframe src={'https://www.youtube.com/embed/'+id+'?autoplay=1&mute=1&playsinline=1&rel=0'} title={title} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<div ref={host} className="ytl-host"/>}
  {state==='loading'&&<div className="ytl-cover"><span className="loading-spinner"/><small>Connecting to the live service…</small></div>}
  {state==='ready'&&muted&&<button className="ytl-sound" onClick={unmute}><Volume2 size={18}/> Tap for sound</button>}
  {state==='error'&&<div className="ytl-cover"><strong>{err}</strong><div className="ytl-actions"><button onClick={()=>setNonce(n=>n+1)}><RotateCw size={16}/> Try again</button><a href={yt} target="_blank" rel="noreferrer"><ExternalLink size={16}/> Watch on YouTube</a></div></div>}
  <span className="ytl-live"><i/> LIVE</span>
 </div>
}
