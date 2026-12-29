'use client';
import {useEffect,useState} from 'react';
import {X} from 'lucide-react';
import {Portal} from './Portal';
/** A photo each person can open one time. In the working app the server enforces this; here it is only shown. */
export const OnceRing=({faint}:{faint?:boolean})=><span className={'once-ring'+(faint?' faint':'')} aria-hidden="true">1</span>;
export function OncePhoto({src,mine,opened,by,onOpen}:{src:string;mine:boolean;opened:boolean;by:string;onOpen:()=>void}){
 const [show,setShow]=useState(false);
 useEffect(()=>{if(!show)return;const away=()=>{if(document.hidden)setShow(false)};document.addEventListener('visibilitychange',away);return()=>document.removeEventListener('visibilitychange',away)},[show]);
 return <><button className="once-photo" disabled={mine||opened} aria-label={opened?'Photo, opened':mine?'Your view once photo':'Open photo. You can see it once'} onClick={e=>{e.stopPropagation();setShow(true);onOpen()}}><OnceRing faint={opened}/><strong className={opened?'faint':''}>{opened?'Opened':'Photo'}</strong></button>
 {show&&<Portal><div className="once-view" role="dialog" aria-modal="true" aria-label="View once photo" onContextMenu={e=>e.preventDefault()} onClick={e=>e.stopPropagation()}><div><button aria-label="Close" onClick={()=>setShow(false)}><X size={24}/></button><span><strong>{by}</strong><small>You can see this once</small></span></div><img src={src} alt="View once photo" draggable={false}/></div></Portal>}</>
}
