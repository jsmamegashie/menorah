'use client';
import {useState} from 'react';
import {Radio,ChevronRight,ChevronLeft,Headphones,ArrowUpRight,Gift} from 'lucide-react';
import type {Database} from '@/lib/types';
import {brand} from '@/config/brand';
import {PodcastSessions} from './PodcastStudio';
const programmes=[
 {title:'Lunch Prayer Fire',art:'/art/podcast-lunch.webp',schedule:'Weekdays · 12:00 GMT'},
 {title:'Prophetic Training',art:'/art/podcast-prophetic.webp',schedule:'Weekdays · 19:00 GMT'},
 {title:'Priesthood Time',art:'/art/podcast-priesthood.webp',schedule:'Every night · 00:00 GMT'},
];
export function PodcastEntry({go}:{go:(name:string)=>void}){return <button className="podcast-entry" onClick={()=>go('live')}><span className="podcast-entry-icon"><Radio size={24}/></span><span className="grow"><strong>Live podcasts</strong><small>Prayer, teaching & conversation</small></span><ArrowUpRight size={19}/></button>}
export function PodcastHub({db,go,isAdmin=false}:{db:Database;go:(name:string,id?:string)=>void;isAdmin?:boolean}){
 const [index,setIndex]=useState(0),[touch,setTouch]=useState<number|null>(null);
 const p=programmes[index],liveRoom=db.rooms.find(r=>r.id==='live');
 return <div className="podcast-hub"><div className="pod-poster"><div className="podcast-hero" onTouchStart={e=>setTouch(e.touches[0].clientX)} onTouchEnd={e=>{if(touch!==null){const delta=e.changedTouches[0].clientX-touch;if(Math.abs(delta)>40)setIndex(i=>(i+(delta<0?1:2))%3)}setTouch(null)}}>
 <img src={p.art} alt={p.title+' — '+p.schedule} fetchPriority="high"/>
 </div><div className="podcast-carousel-nav"><button aria-label="Previous programme" onClick={()=>setIndex(i=>(i+2)%3)}><ChevronLeft size={18}/></button><div className="podcast-dots">{programmes.map((x,i)=><button key={x.title} aria-label={x.title} aria-pressed={i===index} className={i===index?'active':''} onClick={()=>setIndex(i)}/>)}</div><button aria-label="Next programme" onClick={()=>setIndex(i=>(i+1)%3)}><ChevronRight size={18}/></button></div></div>
 <div className="pod-side"><div className="podcast-title"><h1>Live podcasts</h1><p>Listen, pray and take part in the conversation.</p></div>
 <PodcastSessions db={db} go={go} isAdmin={isAdmin}/></div>
 {liveRoom&&<button className="podcast-live-preview" onClick={()=>go('room',liveRoom.id)}><img src={brand.art.podcast} alt=""/><div className="podcast-preview-shade"/><div className="podcast-preview-content"><span className="podcast-demo-live"><i/> LIVE SIMULATION</span><div><small>MENORAH PODCAST</small><h2>{liveRoom.name}</h2><p>{liveRoom.speakers.length} speakers · {liveRoom.listeners.filter(id=>id!=='me').length} listeners</p></div><div className="podcast-preview-bottom"><span><Gift size={15}/> Gifts enabled</span><span className="podcast-join"><Headphones size={15}/> Join room <ChevronRight size={16}/></span></div></div></button>}
 <div className="podcast-offline"><img src={brand.art.podcast} alt="" loading="lazy"/><h2>No real live sessions right now</h2><p>Live audio sessions will appear here when the ministry’s podcast service is connected.</p></div>
</div>
}
