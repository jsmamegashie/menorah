'use client';
import React,{useEffect,useState,useRef} from 'react';
import {ArrowRight,ArrowUpRight,BookOpen,BookOpenCheck,Bookmark,CalendarDays,Camera,Check,ChevronRight,Clock,Download,Flame,Gift,GraduationCap,HandHeart,Headphones,Heart,MapPin,MessageCircle,Music,NotebookPen,Play,Plus,Radio,Search,Settings,Shield,ShoppingBag,Target,Ticket,Trash2,Trophy,Users,Video,WifiOff,UserRound,FileText,Star,Sparkles,Share2,LogOut} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import {brand,landscapeArt} from '@/config/brand';
import {PodcastEntry} from './Podcasts';
import {SoulsProgressCard} from './SoulsProgress';
import {WatchLibrary} from './Watch';
import {ProgrammeCard} from './Polish';
import {devotionalArt} from './Experience';
import {service,toggle,uid,visible} from '@/lib/service';
import type {Content,Database,Role,JourneyData} from '@/lib/types';

export type Go=(name:string,id?:string)=>void;
const today=()=>new Date().toISOString().slice(0,10);
const shortDate=(x:string)=>new Date(x+'T12:00:00').toLocaleDateString('en-GH',{month:'short',day:'numeric'});
const update=(fn:(j:JourneyData)=>void)=>service.profile(u=>fn(u.journey));
const activities=[{name:'Bible reading',icon:BookOpen,to:'bible'},{name:'Prayer',icon:HandHeart,to:'prayer'},{name:'Devotional',icon:NotebookPen,to:'devotionals'},{name:'Sermon',icon:Headphones,to:'library'},{name:'Reflection',icon:Heart,to:'journal'},{name:'Fasting',icon:Flame,to:'challenges'}];
const button=(label:string,act¶»§q«^