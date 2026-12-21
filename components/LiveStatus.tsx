'use client';
import {useEffect,useState} from 'react';
import {Bell,Radio,ChevronRight} from 'lucide-react';
export type LiveBroadcast={id:string;title:string;startedAt?:string};
export type LiveStatus={configured:boolean;status:'checking'|'unconfigured'|'unavailable'|'offline'|'live';live:LiveBroadcast|null};
export function useLiveStatus(enabled:boolean){
 const [state,setState]=useState<LiveStatus>({configured:false,status:'checking',live:null});
 useEffect(()=>{if(!enabled)return;let active=true,checking=false;async function check(){if(checking||!navigator.onLine)return;checking=true;try{const r=await fetch('/api/youtube-live',{cache:'no-store'});const data=await r.json() as LiveStatus;if(!active)return;setState(data);
 if(data.live&&localStorage.getItem('menorah-live-alert')!==data.live.id){localStorage.setItem('menorah-live-alert',data.live.id);if('Notification'in window&&Notification.permission==='granted'&&'serviceWorker'in navigator)void navigator.serviceWorker.ready.then(reg=>reg.showNotification('EMI Global is live',{body:data.live!.title,icon:'/menorah.png',tag:'emi-live-'+data.live!.id,data:{destination:'broadcast'}})).catch(()=>{});}
 }catch{if(active)setState({configured:false,status:'unavailable',live:null})}finally{checking=false}};void check();const timer=window.setInterval(check,60000);window.addEventListener('focus',check);window.addEventListener('online',check);return()=>{active=false;clearInterval(timer);window.removeEventListener('focus',check);window.¶»§q«^