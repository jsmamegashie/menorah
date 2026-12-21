'use client';
import {useState} from 'react';
import {ArrowRight,BookOpen,BookOpenCheck,CalendarDays,Check,ChevronLeft,ChevronRight,Clock,Plus,Search,Settings2,Trash2} from 'lucide-react';
import {brand,landscapeArt} from '@/config/brand';
import {service,uid} from '@/lib/service';
import type {Database,CustomReadingPlan} from '@/lib/types';
import {bibleBooks} from '@/lib/bible-books';
import type {Go} from './Journey';

type Plan={id:string;title:string;description:string;art:string;days:string[][];tone:string;custom?:boolean};
const chapters=(book:string,n:number,start=1)=>Array.from({length:n},(_,i)=>book+' '+(i+start));
const bookChapters=(books:readonly string[])=>bibleBooks.filter(([b])=>books.includes(b)).flatMap(([b,n])=>chapters(b,n));
const distribute=(passages:string[],duration:number)=>Array.from({length:duration},(_,i)=>passages.slice(Math.floor(i*passages.length/duration),Math.floor((i+1)*passages.length/duration)));
const single=(p:string[])=>p.map(x=>[x]);
const allBooks=bibleBooks.map(([b])=>b);
const preset=(id:string,title:string,description:string,art:string,passages:string[],duration:number,tone:string):Plan=>({id,title,description,art,days:distribute(passages,duration),tone});
export const readingPlans:Plan[]=[
 preset('bible-year','Bible in a Year','Journey from Genesis to Revelation and see the whole story of Scripture.',brand.art.bible,bookChapters(allBooks),365,'gold'),
 preset('nt-90','New Testament in 90 Days','Read all 260 chapters of the New Tes¶»§q«^