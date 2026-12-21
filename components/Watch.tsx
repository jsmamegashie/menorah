'use client';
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
 <div className="watch-caption"><button className="watch-name" onClick={()=>go('video',video.id)}><strong>{video.title}</strong><small>EMI Global Â· {video.kind==='Live'?'Service replay':video.kind==='Short'?'Short':'Video'}</small></button>
 <button className={'watch-bookmark¶»§q«^