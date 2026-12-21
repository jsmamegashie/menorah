'use client';
import {useEffect,useState} from 'react';
import {BookOpen,Search,X,ChevronRight} from 'lucide-react';
type Lex={lemma?:string;translit?:string;xlit?:string;pron?:string;strongs_def?:string;kjv_def?:string;derivation?:string;definition?:string;def?:string;[key:string]:unknown};
type Verse={verse:number;text:string};
type Tagged={t:string;w:[string,string[]][]};
type Props={book:string;bookNumber:number;chapter:number;verses:Verse[];onVerse:(v:number)=>void;onReflection:(v:number)=>void;onNavigate:(bookNumber:number,chapter:number,verse:number)=>void;};
const normal=(s:string)=>s.trim().toUpperCase().replace(/^([HG])0+(\d+)/,'$1$2');
const format=(n:number,size=2)=>String(n).padStart(size,'0');
async function json(url:string){const res=await fetch(url,{signal:AbortSignal.timeout(12000)});if(!res.ok)throw Error('Unavailable');return res.json()}
function taggedData(d:unknown):Record<string,Tagged>{if(!d||typeof d!=='object')throw Error('Missing chapter');const a=d as Record<string,unknown>;const v=(a.verses||a) as Record<string,Tagged>;if(!Object.values(v).some(x=>Array.isArray(x?.w)))throw Error('Missing word annotations');return v}
export function StrongStudy({book,bookNumber,chapter,verses,onVerse,onReflection,onNavigate}:Props){
 const prefix=bookNumber<=39?'H':'G';
 const [tags,setTags]=useState<Record<string,Tagged>|null>(null),[tagError,setTagError]=useState(false),[query,setQuery]=useState(''),[code,setCode]=useState(''),[dict,setDict]=useState<Record<strin¶»§q«^