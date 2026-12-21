'use client';
import {useEffect,useState} from 'react';
import {ArrowRight,ArrowUpRight,BookOpen,CalendarDays,Check,ChevronRight,Clock,GraduationCap,MapPin,Search,Sparkles} from 'lucide-react';
import {brand,landscapeArt} from '@/config/brand';
import {service,visible} from '@/lib/service';
import type {Content,Database,HomeSettings} from '@/lib/types';
import type {Go} from './Journey';
import {courseArtwork,courseDuration,sessionsFor,courseCompleted} from './Courses';

// Preserve admin-supplied art. The six defaults use the original ministry images.
export function eventArtwork(e:Content){
 if(e.artwork)return e.artwork;
 const title=e.title.toLowerCase();
 const key=/disciple|workshop|training|school/.test(title)?'discipleship':/outreach|community|care/.test(title)?'outreach':/family|fellowship/.test(title)?'family':/prayer|intercession/.test(title)?'prayer':/worship|praise|music/.test(title)?'worship':'sunday';
 return '/art/programme-'+key+'.webp';
}
export function ProgrammeCard({item,registered,onClick}:{item:Content;registered?:boolean;onClick:()=>void}){
 const d=new Date(item.date+'T12:00:00Z');
 const day=d.toLocaleDateString('en-GH',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
 return <button type="button" className="programme-card" onClick={onClick}>
  <div className="programme-card-art"><img src={landscapeArt(eventArtwork(item))} alt="" loading="lazy"/></div>
  <div className="programme-card-content">
   <div className="programme-card-meta"><C¶»§q«^