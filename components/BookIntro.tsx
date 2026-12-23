'use client';
import {useEffect,useState} from 'react';
import {createPortal} from 'react-dom';
import {BookOpen,ChevronRight,X} from 'lucide-react';
import {bookIntro,sectionHeading} from '@/lib/book-intros';
export function BookIntroCard({book,chapter,onChapter}:{book:string;chapter:number;onChapter:(c:number)=>void}){
 const intro=bookIntro(book),[open,setOpen]=useState(false);const heading=sectionHeading(book,chapter);
 useEffect(()=>{if(!open)return;const k=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)};addEventListener('keydown',k);document.body.style.overflow='hidden';return()=>{removeEventListener('keydown',k);document.body.style.overflow=''}},[open]);
 if(!intro)return null;
 return <>
  {chapter===1?<button className="bi-card" onClick={()=>setOpen(true)}><span className="bi-ic"><BookOpen size={20}/></span><span className="bi-txt"><strong>About {book}</strong><small>The book of {book}</small><span>{intro.purpose}</span><b>Introduction and outline <ChevronRight size={15}/></b></span></button>
  :<button className="bi-chip" onClick={()=>setOpen(true)}><BookOpen size={14}/> About {book}</button>}
  <div className="bi-chapter"><span className="bi-num">{chapter}</span>{heading&&<h2 className="bi-heading">{heading}</h2>}</div>
  {open&&typeof document!=='undefined'&&createPortal(<div className="bi-scrim" onClick={()=>setOpen(false)}><div className="bi-sheet" role="dialog" aria-modal="true" aria-label={'About '+book} onClick={e=>e.stopPropagation()}>
   <span className="bi-grip"/>
   <div className="bi-head"><div><h2>About {book}</h2><p>The book of {book}</p></div><button aria-label="Close" onClick={()=>setOpen(false)}><X size={20}/></button></div>
   <dl className="bi-facts">{([['Purpose',intro.purpose],['Author',intro.author],['Date',intro.date],['Setting',intro.setting]] as const).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
   <p className="bi-overview">{intro.overview}</p>
   <h3>Key themes</h3><div className="bi-themes">{intro.themes.map(t=><span key={t}>{t}</span>)}</div>
   <h3>Outline</h3><ol className="bi-outline">{intro.outline.map(([c,t],i)=>{const end=intro.outline[i+1]?.[0];return <li key={c}><button onClick={()=>{setOpen(false);onChapter(c)}}><span>{t}</span><small>{end&&end-1>c?'Chapters '+c+'–'+(end-1):'Chapter '+c+(end?'':' onward')}</small><ChevronRight size={16}/></button></li>})}</ol>
   <small className="bi-note">Introduction written for The Menorah. Dates and authorship reflect common scholarly views.</small>
  </div></div>,document.body)}
 </>
}
