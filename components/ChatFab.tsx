'use client';
import {useEffect,useRef,useState} from 'react';
import {MessageCircle} from 'lucide-react';
import type {Database} from '@/lib/types';
/** The chat button that floats over every page. It can be dragged anywhere and stays where it was left. */
const KEY='menorah-chat-button';
export function ChatFab({db,go}:{db:Database;go:(name:string,id?:string)=>void}){
 const [at,setAt]=useState<{x:number;y:number}|null>(null),drag=useRef<{dx:number;dy:number;sx:number;sy:number;moved:boolean}|null>(null),el=useRef<HTMLButtonElement>(null);
 useEffect(()=>{try{const p=JSON.parse(localStorage.getItem(KEY)||'null');if(p&&typeof p.x==='number'&&typeof p.y==='number')setAt(p)}catch{}},[]);
 const unread=db.groups.filter(g=>g.members.includes('me')).reduce((n,g)=>n+Math.max(0,g.messages.length-(db.user.seen[g.id]||0)),0);
 // Kept as a share of the screen, so it is still on the screen after the phone is turned.
 const place=(cx:number,cy:number)=>({x:Math.min(.98,Math.max(.02,cx/window.innerWidth)),y:Math.min(.95,Math.max(.08,cy/window.innerHeight))});
 return <button ref={el} className="chat-fab" aria-label={unread?`Chats, ${unread} unread`:'Chats'} style={at?{left:`clamp(6px, calc(${at.x*100}vw - 28px), calc(100vw - 62px))`,top:`clamp(64px, calc(${at.y*100}vh - 28px), calc(100vh - 62px))`,right:'auto',bottom:'auto'}:undefined}
  onPointerDown={e=>{const r=el.current!.getBoundingClientRect();drag.current={dx:e.clientX-r.left-r.width/2,dy:e.clientY-r.top-r.height/2,sx:e.clientX,sy:e.clientY,moved:false};el.current!.setPointerCapture(e.pointerId)}}
  onPointerMove={e=>{const d=drag.current;if(!d)return;if(!d.moved&&Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<7)return;d.moved=true;setAt(place(e.clientX-d.dx,e.clientY-d.dy))}}
  onPointerUp={()=>{const d=drag.current;drag.current=null;if(d?.moved){setAt(p=>{try{localStorage.setItem(KEY,JSON.stringify(p))}catch{}return p})}else go('community')}} onPointerCancel={()=>{drag.current=null}}
  onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go('community')}}}><MessageCircle size={25}/>{unread>0&&<b>{unread>99?'99+':unread}</b>}</button>
}
