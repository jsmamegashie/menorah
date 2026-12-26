'use client';
import {useEffect,useState} from 'react';
import {Bell,Radio,ChevronRight,X,Play} from 'lucide-react';
export type LiveBroadcast={id:string;title:string;startedAt?:string};
export type LiveStatus={configured:boolean;status:'checking'|'unconfigured'|'unavailable'|'offline'|'live';live:LiveBroadcast|null};
let shared:LiveStatus|null=null;const subs=new Set<(s:LiveStatus)=>void>();
function publish(s:LiveStatus){shared=s;subs.forEach(f=>f(s))}
/** Read the latest live status without polling (the app shell does the polling). */
export function useCurrentLive(){const [s,setS]=useState<LiveStatus|null>(shared);useEffect(()=>{subs.add(setS);setS(shared);return()=>{subs.delete(setS)}},[]);return s?.live||null}
export function useLiveStatus(enabled:boolean){
 const [state,setState]=useState<LiveStatus>({configured:false,status:'checking',live:null});
 useEffect(()=>{if(!enabled)return;let active=true,checking=false;async function check(){if(checking||!navigator.onLine)return;checking=true;try{const r=await fetch('/api/youtube-live',{cache:'no-store'});const data=await r.json() as LiveStatus;if(!active)return;setState(data);publish(data);
 if(data.live&&localStorage.getItem('menorah-live-alert')!==data.live.id){localStorage.setItem('menorah-live-alert',data.live.id);if('Notification'in window&&Notification.permission==='granted'&&'serviceWorker'in navigator)void navigator.serviceWorker.ready.then(reg=>reg.showNotification('EMI Global is live',{body:data.live!.title,icon:'/menorah.png',tag:'emi-live-'+data.live!.id,data:{destination:'broadcast'}})).catch(()=>{});}
 }catch{if(active){const u:LiveStatus={configured:false,status:'unavailable',live:null};setState(u);publish(u)}}finally{checking=false}};void check();const timer=window.setInterval(check,60000);window.addEventListener('focus',check);window.addEventListener('online',check);return()=>{active=false;clearInterval(timer);window.removeEventListener('focus',check);window.removeEventListener('online',check)}},[enabled]);return state;
}
export function LiveAlert({live,onOpen}:{live:LiveBroadcast;onOpen:()=>void}){
 const key='menorah-live-dismissed';const [hidden,setHidden]=useState(false);
 useEffect(()=>{try{setHidden(sessionStorage.getItem(key)===live.id)}catch{}},[live.id]);
 if(hidden)return null;
 const since=live.startedAt?Math.max(1,Math.round((Date.now()-new Date(live.startedAt).getTime())/60000)):0;
 const tc=(t:string)=>t===t.toUpperCase()?t.toLowerCase().replace(/(^|[\s.(\-/])([a-z])/g,(_m,a,b)=>a+b.toUpperCase()).replace(/\b(And|Of|The|In|On|For|With)\b/g,(w,_x,i)=>i===0?w:w.toLowerCase()):t;
 const clean=live.title.split('||').map(x=>tc(x.trim())).filter(Boolean);
 return <div className="lv-banner" role="region" aria-label="EMI Global is live">
  <button className="lv-main" onClick={onOpen}>
   <span className="lv-thumb"><img src={'https://i.ytimg.com/vi/'+live.id+'/mqdefault_live.jpg'} alt="" onError={e=>{(e.currentTarget as HTMLImageElement).style.display='none'}}/><span className="lv-play"><Play size={16} fill="currentColor"/></span></span>
   <span className="lv-text"><span className="lv-top"><span className="lv-pill"><i/>LIVE</span><em>{since?`${since<60?since+' min':Math.floor(since/60)+' h'} in`:'EMI Global'}</em></span><strong>{clean[0]||live.title}</strong>{clean[1]&&<small>{clean.slice(1).join(' · ')}</small>}</span>
   <span className="lv-cta">Watch</span>
  </button>
  <button className="lv-x" aria-label="Hide this alert" onClick={()=>{try{sessionStorage.setItem(key,live.id)}catch{}setHidden(true)}}><X size={15}/></button>
 </div>}
export function LiveNotificationSettings({state}:{state:LiveStatus}){const [msg,setMsg]=useState('');return <div className="card live-notification-settings"><h2><Bell size={19}/> Live broadcast alerts</h2><button className="v2-secondary" onClick={async()=>{if(!('Notification'in window)){setMsg('This browser does not support system notifications.');return}try{const p=await Notification.requestPermission();setMsg(p==='granted'?'System notifications enabled while Menorah is running.':'System alerts have not been enabled.')}catch{setMsg('Notifications are unavailable on this device.')}}}><Bell size={17}/> Enable device alerts</button><small>{msg||'Receive live broadcast alerts while Menorah is open.'}</small></div>}
