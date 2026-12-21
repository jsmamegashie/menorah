'use client';
import {useState} from 'react';
import {Radio,ChevronRight,ChevronLeft,Mic,Headphones,CalendarClock,ArrowUpRight,Gift} from 'lucide-react';
import type {Database} from '@/lib/types';
import {brand} from '@/config/brand';
const programmes=[
 {title:'Lunch Prayer Fire',art:'/art/podcast-lunch.webp',schedule:'Weekdays Â· 12:00 GMT'},
 {title:'Prophetic Training',art:'/art/podcast-prophetic.webp',schedule:'Weekdays Â· 19:00 GMT'},
 {title:'Priesthood Time',art:'/art/podcast-priesthood.webp',schedule:'Every night Â· 00:00 GMT'},
];
export function PodcastEntry({go}:{go:(name:string)=>void}){return <button className="podcast-entry" onClick={()=>go('live')}><span className="podcast-entry-icon"><Radio size={24}/></span><span className="grow"><strong>Live podcasts</strong><small>Prayer, teaching & conversation</small></span><ArrowUpRight size={19}/></button>}
export function PodcastHub({db,go}:{db:Database;go:(name:string,id?:string)=>void}){
 const [index,setIndex]=useState(0),[touch,setTouch]=useState<number|null>(null);
 const p=programmes[index],liveRoom=db.rooms.find(r=>r.id==='live');
 return <div className="podcast-hub"><div className="podcast-hero" onTouchStart={e=>setTouch(e.touches[0].clientX)} onTouchEnd={e=>{if(touch!==null){const delta=e.changedTouches[0].clientX-touch;if(Math.abs(delta)>40)setIndex(i=>(i+(delta<0?1:2))%3)}setTouch(null)}}>
 <img src={p.art} alt={p.title+' â€” '+p.schedule} fetchPriority="high"/>
 </div><div className="podcast-carousel-nav">¶»§q«^