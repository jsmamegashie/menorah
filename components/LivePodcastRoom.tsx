'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowUpRight,Check,ChevronDown,Headphones,Heart,Info,MessageCircle,Mic,MicOff,Music2,Phone,Power,Send,Share2,SlidersHorizontal,Upload,Users,VolumeX,X} from 'lucide-react';
import type {Database,Room,Message,PodcastGiftEvent} from '@/lib/types';
import {service,uid,toggle,SimulatedAudio} from '@/lib/service';
import {GIFT_CATALOG,giftChatLabel} from '@/lib/podcast-gifts';
import {WalletTrigger} from './PodcastGifts';
import {useMusicMixer,MusicMiniBar,MusicMixerSheet} from './RoomMusicMixer';
import RoomBackgroundPicker,{safeRoomBackground} from './RoomBackgroundPicker';

const memberName=(db:Database,id:string)=>id==='me'?db.user.name:db.members.find(m=>m.id===id)?.name||'Guest';
const initials=(n:string)=>n.trim().split(/\s+/).slice(0,2).map(w=>w[0]?.toUpperCase()).join('');
const clock=(n:number)=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');

export default function LivePodcastRoom({room,db,leader,onExit}:{room:Room;db:Database;leader:boolean;onExit:()=>void}){
 const seenGifts=useRef(new Set((room.gifts||[]).map(g=>g.id)));const [giftMoment,setGiftMoment]=useState<PodcastGiftEvent|null>(null);
 useEffect(()=>{const fresh=(room.gifts||[]).filter(g=>!seenGifts.current.has(g.id));for(const g of room.gifts||[])seenGifts.current.add(g.id);if(fresh.length)setGiftMoment(fresh[fresh.length-1])},[room.gifts]);
 useEffect(()=>{if(!giftMoment)return;const timer=window.setTimeout(()=>setGiftMoment(null),3000)¶»§q«^