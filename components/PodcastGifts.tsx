'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,Check,Coins,Gift,History,Plus,ShieldCheck,Sparkles,X} from 'lucide-react';
import type {Database,PodcastGiftEvent,Room} from '@/lib/types';
import {service,uid} from '@/lib/service';
import {addDemoTokens,GIFT_CATALOG,giftLabel,sendDemoGift,TOKEN_PACKS,tokenBalance,usd} from '@/lib/podcast-gifts';

const memberName=(db:Database,id:string)=>id==='me'?db.user.name:db.members.find(m=>m.id===id)?.name||'Speaker';
type Sheet='gifts'|'tokens'|'history';
export function WalletTrigger({db,room,joined=false,iconOnly=false}:{db:Database;room?:Room;joined?:boolean;iconOnly?:boolean}){
 const [sheet,setSheet]=useState<Sheet|null>(null),[celebration,setCelebration]=useState<PodcastGiftEvent|null>(null);
 useEffect(()=>{if(!celebration)return;const timer=setTimeout(()=>setCelebration(null),iconOnly?3000:4000);return()=>clearTimeout(timer)},[celebration,iconOnly]);
 return <>
 <div className={iconOnly?'live-dock-gift':'podcast-wallet-actions '+(!room?'lobby-wallet':'')}>
 {room&&<button className={iconOnly?"live-dock-button live-gift-icon":"podcast-gift-trigger"} aria-label="Send gift" title="Send gift" onClick={()=>setSheet('gifts')} disabled={!joined||!room.speakers.some(id=>id!=='me')}><Gift size={iconOnly?23:19}/>{!iconOnly&&<span>Send gift</span>}</button>}
 {!iconOnly&&<button className="token-wallet-trigger" aria-label="Token wallet" onClick={()=>setSheet('tokens')}><span className="token-coin"><Coins si¶»§q«^