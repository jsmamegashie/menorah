'use client';
import React,{useState,useEffect,useRef} from 'react';
import {ArrowLeft,ArrowRight,ArrowUpRight,BookOpen,BookOpenCheck,CalendarDays,CheckCircle2,ChevronRight,Clock,Flame,GraduationCap,HandHeart,Heart,Lightbulb,Music,Pause,Shield,Sparkles,Star,Target,Trophy,UserRound,Users,Volume2} from 'lucide-react';
import {brand,landscapeArt} from '@/config/brand';
import {service,toggle,visible} from '@/lib/service';
import type {Database,Content,Role,HomeSettings} from '@/lib/types';
import type {Go} from './Journey';

const stamp=()=>new Date().toISOString().slice(0,10);
const displayDate=(value:string)=>new Date(value+'T12:00:00Z').toLocaleDateString('en-GH',{month:'long',day:'numeric',year:'numeric'});
const tiles=[['Prayer',HandHeart,'sage'],['Worship',Music,'gold'],['The Word',BookOpen,'cream'],['Fellowship',Users,'fern'],['Discipleship',GraduationCap,'lime'],['Faith',Heart,'gold'],['Devotion',BookOpenCheck,'sage'],['Purpose',Target,'cream'],['Growth',Sparkles,'fern'],['Community',Users,'lime']] as const;
export function WelcomeFlow({role,onRole,onEnter,settings}:{role:Role|null;onRole:(r:Role|null)=>void;onEnter:()=>void;settings?:HomeSettings}){
 return role?<main className="welcome experience-welcome welcome-tiles"><div className="welcome-brandline"><img src={brand.logo} alt=""/><strong>{brand.name}</strong><button onClick={onEnter}>Skip</button></div><div className="falling-stage" aria-hidden="true">{tiles.map(([label,Icon,tone],i)=><div key={label} className={'fa¶»§q«^