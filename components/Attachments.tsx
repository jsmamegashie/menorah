'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {FileText,Link2,ExternalLink,BookOpen,X,Image as ImageIcon,Paperclip,Send,ChevronLeft,Check} from 'lucide-react';
import type {Attachment,SharedVerse,Bible} from '@/lib/types';
import {service,uid} from '@/lib/service';
import {Portal} from './Portal';

const MAX_PDF=15*1024*1024,MAX_IMAGE=12*1024*1024;
export const fmtSize=(n?:number)=>!n?'':n<1024*1024?Math.max(1,Math.round(n/1024))+' KB':(n/1024/1024).toFixed(1)+' MB';

/** Shrinks a photo so it fits in device storage without visible loss. */
function compress(file:File):Promise<string>{return new Promise((res,rej)=>{const url=URL.createObjectURL(file);const img=new Image();img.onload=()=>{const s=Math.min(1,1400/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d')!.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',0.82))};img.onerror=()=>{URL.revokeObjectURL(url);rej(Error('bad image'))};img.src=url})}

export async function fileToAttachment(f:File):Promise<Attachment>{
 if(f.type.startsWith('image/')){if(f.size>MAX_IMAGE)throw Error('Choose a photo under 12 MB.');const url=f.type==='image/gif'?await new Promise<string>(r=>{const fr=new FileReader();fr.onload=()=>r(String(fr.result));fr.readAsDataURL(f)}):await compress(f);return {id:uid(),kind:'image',name:f.name,url,size:f.size}}
 if(f.type==='application/pdf'||/\.pdf$/i.test(f.name)){if(f.size>MAX_PDF)throw Error('Choose a PDF under 15 MB.');const id='att-'+uid();await service.saveBlob(id,f);return {id,kind:'pdf',name:f.name,url:id,size:f.size}}
 throw Error('You can attach photos and PDFs.');
}
export function linkAttachment(raw:string,label?:string):Attachment|null{let u=raw.trim();if(!u)return null;if(!/^https?:\/\//i.test(u))u='https://'+u;try{const p=new URL(u);if(!p.hostname.includes('.'))return null;return {id:uid(),kind:'link',name:label?.trim()||p.hostname.replace(/^www\./,''),url:p.href}}catch{return null}}

const URL_RE=/(https?:\/\/[^\s<]+[^\s<.,:;"')\]!?]|www\.[^\s<]+[^\s<.,:;"')\]!?])/gi;
/** Text with web addresses turned into tappable links. */
export function Linkify({text}:{text:string}){if(!text)return null;const parts=text.split(URL_RE);return <>{parts.map((p,i)=>i%2?<a key={i} className="att-inline-link" href={/^https?:/i.test(p)?p:'https://'+p} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()}>{p}</a>:p)}</>}
export const firstLink=(text:string)=>{const m=text.match(URL_RE);return m?linkAttachment(m[0]):null};

const ytId=(u:string)=>u.match(/(?:youtu\.be\/|v=|shorts\/|live\/)([\w-]{11})/)?.[1];

export function AttachmentView({a}:{a:Attachment}){
 const [full,setFull]=useState(false),[err,setErr]=useState('');
 if(a.kind==='image')return <><button type="button" className="att-photo" onClick={e=>{e.stopPropagation();setFull(true)}} aria-label={'Open photo '+a.name}><img src={a.url} alt={a.name}/></button>{full&&<Portal><div className="att-lightbox" role="dialog" aria-label="Photo" onClick={()=>setFull(false)}><button type="button" aria-label="Close photo"><X size={24}/></button><img src={a.url} alt={a.name}/></div></Portal>}</>;
 if(a.kind==='pdf'){const open=async(e:React.MouseEvent)=>{e.stopPropagation();setErr('');const url=a.url.startsWith('att-')?await service.file(a.url).catch(()=>null):a.url;if(!url){setErr('This PDF is only on the device that sent it in this demo.');return}window.open(url,'_blank','noopener')};
  return <div className="att-file"><button type="button" onClick={open}><span className="att-pdf-ic"><FileText size={22}/><b>PDF</b></span><span className="att-meta"><strong>{a.name}</strong><small>{fmtSize(a.size)||'Document'} · Tap to open</small></span><ExternalLink size={16}/></button>{err&&<small className="att-err">{err}</small>}</div>}
 const id=ytId(a.url);let host='';try{host=new URL(a.url).hostname.replace(/^www\./,'')}catch{}
 return <a className="att-link" href={a.url} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()}>{id?<img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" onError={e=>{e.currentTarget.style.display='none'}}/>:<span className="att-link-ic"><Link2 size={20}/></span>}<span className="att-meta"><strong>{a.name}</strong><small>{host}</small></span><ExternalLink size={15}/></a>;
}

export function VerseCard({v}:{v:SharedVerse}){return <div className="vs-card"><span className="vs-head"><BookOpen size={14}/> {v.ref} <em>{v.version}</em></span><p>{v.text}</p></div>}

/** Everything a message or post can carry beyond its text. */
export function MessageExtras({attachments,verse,text}:{attachments?:Attachment[];verse?:SharedVerse;text?:string}){
 const auto=!attachments?.some(a=>a.kind==='link')&&text?firstLink(text):null;
 if(!attachments?.length&&!verse&&!auto)return null;
 return <div className="att-list">{verse&&<VerseCard v={verse}/>}{attachments?.map(a=><AttachmentView key={a.id} a={a}/>)}{auto&&<AttachmentView a={auto}/>}</div>
}

export function AttachmentStrip({items,verse,onRemove,onRemoveVerse}:{items:Attachment[];verse?:SharedVerse|null;onRemove:(id:string)=>void;onRemoveVerse?:()=>void}){
 if(!items.length&&!verse)return null;
 return <div className="att-strip">{verse&&<span className="att-chip verse"><BookOpen size={15}/><b>{verse.ref}</b><button type="button" aria-label="Remove verse" onClick={onRemoveVerse}><X size={14}/></button></span>}{items.map(a=><span key={a.id} className="att-chip">{a.kind==='image'?<img src={a.url} alt=""/>:a.kind==='pdf'?<FileText size={16}/>:<Link2 size={16}/>}<b>{a.name}</b><button type="button" aria-label={'Remove '+a.name} onClick={()=>onRemove(a.id)}><X size={14}/></button></span>)}</div>
}

/** The paperclip: photo, PDF, link and (optionally) a Bible verse. */
export function AttachMenu({onAttach,onVerse,onError,className='wa-plain',size=20,label}:{onAttach:(a:Attachment)=>void;onVerse?:()=>void;onError:(m:string)=>void;className?:string;size?:number;label?:string}){
 const [open,setOpen]=useState(false),[link,setLink]=useState<null|{url:string;label:string}>(null),[busy,setBusy]=useState(false);
 const photo=useRef<HTMLInputElement>(null),doc=useRef<HTMLInputElement>(null);
 const take=async(list:FileList|null)=>{if(!list?.length)return;setBusy(true);setOpen(false);for(const f of Array.from(list).slice(0,6)){try{onAttach(await fileToAttachment(f))}catch(e){onError((e as Error).message)}}setBusy(false)};
 const addLink=()=>{if(!link)return;const a=linkAttachment(link.url,link.label);if(!a)return onError('That doesn’t look like a web address.');onAttach(a);setLink(null)};
 return <span className="att-menu-wrap">
  <button type="button" className={className} aria-label="Attach photo, PDF, link or verse" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{busy?<span className="att-spin"/>:<Paperclip size={size}/>}{label}</button>
  <input ref={photo} type="file" accept="image/*" multiple hidden onChange={e=>{void take(e.target.files);e.target.value=''}}/>
  <input ref={doc} type="file" accept="application/pdf,.pdf" multiple hidden onChange={e=>{void take(e.target.files);e.target.value=''}}/>
  {open&&<><span className="att-scrim" onClick={()=>setOpen(false)}/><span className="att-menu" role="menu">
   <button type="button" role="menuitem" onClick={()=>photo.current?.click()}><span style={{background:'#7c4dff'}}><ImageIcon size={18}/></span>Photos</button>
   <button type="button" role="menuitem" onClick={()=>doc.current?.click()}><span style={{background:'#e5484d'}}><FileText size={18}/></span>PDF</button>
   <button type="button" role="menuitem" onClick={()=>{setOpen(false);setLink({url:'',label:''})}}><span style={{background:'#1f8fe5'}}><Link2 size={18}/></span>Link</button>
   {onVerse&&<button type="button" role="menuitem" onClick={()=>{setOpen(false);onVerse()}}><span style={{background:'#5b8c2a'}}><BookOpen size={18}/></span>Bible verse</button>}
  </span></>}
  {link&&<Portal><div className="att-sheet-wrap" onClick={()=>setLink(null)}><form className="att-sheet" onClick={e=>e.stopPropagation()} onSubmit={e=>{e.preventDefault();addLink()}}><span className="lx-grip"/><h2>Add a link</h2><label>Web address<input autoFocus inputMode="url" placeholder="https://…" value={link.url} onChange={e=>setLink({...link,url:e.target.value})}/></label><label>Title (optional)<input placeholder="e.g. Sunday notes" value={link.label} onChange={e=>setLink({...link,label:e.target.value})}/></label><div className="att-sheet-actions"><button type="button" className="btn secondary" onClick={()=>setLink(null)}>Cancel</button><button type="submit" className="btn" disabled={!link.url.trim()}>Add link</button></div></form></div></Portal>}
 </span>
}

const VERSIONS=['WEB','KJV'] as const;
const cleanVerse=(t:string)=>t.replace(/&gt;/g,'>').replace(/&lt;/g,'<').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/^\s*>\s*/,'').replace(/\{[^}]*\}/g,'').replace(/\s{2,}/g,' ').trim();
/** A Bible to read in a sheet; select verses and share them. */
export function VersePicker({onShare,onClose,title='Bible',shareLabel='Share to chat'}:{onShare:(v:SharedVerse)=>void;onClose:()=>void;title?:string;shareLabel?:string}){
 const [version,setVersion]=useState<typeof VERSIONS[number]>(()=>{try{return (localStorage.getItem('menorah-vp-version') as 'WEB'|'KJV')||'WEB'}catch{return 'WEB'}});
 const [bible,setBible]=useState<Bible|null>(null),[err,setErr]=useState(false);
 const [pos,setPos]=useState<{book:string;chapter:number}|null>(()=>{try{return JSON.parse(localStorage.getItem('menorah-vp-pos')||'null')}catch{return null}});
 const [step,setStep]=useState<'books'|'chapters'|'verses'>(pos?'verses':'books'),[pick,setPick]=useState<number[]>([]),[q,setQ]=useState('');
 useEffect(()=>{let on=true;setErr(false);service.bible(version).then(b=>on&&setBible(b)).catch(()=>on&&setErr(true));try{localStorage.setItem('menorah-vp-version',version)}catch{}return()=>{on=false}},[version]);
 useEffect(()=>{try{if(pos)localStorage.setItem('menorah-vp-pos',JSON.stringify(pos))}catch{}},[pos]);
 const book=bible?.books.find(b=>b.name===pos?.book),ch=book?.chapters.find(c=>c.chapter===pos?.chapter);
 const books=useMemo(()=>(bible?.books||[]).filter(b=>b.name.toLowerCase().includes(q.toLowerCase())),[bible,q]);
 const sel=[...pick].sort((a,b)=>a-b);
 const range=(n:number[])=>{const out:string[]=[];let s=n[0],p=n[0];for(const x of n.slice(1).concat(NaN)){if(x===p+1){p=x;continue}out.push(s===p?String(s):s+'-'+p);s=x;p=x}return out.join(',')};
 const share=()=>{if(!ch||!pos||!sel.length)return;const verses=ch.verses.filter(v=>sel.includes(v.verse));const text=verses.map(v=>(sel.length>1?v.verse+' ':'')+cleanVerse(v.text)).join(' ');onShare({ref:pos.book+' '+pos.chapter+':'+range(sel),version,text});setPick([])};
 const go=(d:number)=>{if(!bible||!pos)return;const bi=bible.books.findIndex(b=>b.name===pos.book);const b=bible.books[bi];const c=pos.chapter+d;if(c<1){const pb=bible.books[bi-1];if(!pb)return;setPos({book:pb.name,chapter:pb.chapters.length})}else if(c>b.chapters.length){const nb=bible.books[bi+1];if(!nb)return;setPos({book:nb.name,chapter:1})}else setPos({book:b.name,chapter:c});setPick([])};
 return <Portal><div className="vp-wrap" onClick={onClose}><div className="vp-sheet" role="dialog" aria-label={title} onClick={e=>e.stopPropagation()}>
  <span className="lx-grip"/>
  <header className="vp-head">{step!=='books'&&<button type="button" aria-label="Back" onClick={()=>setStep(step==='verses'?'chapters':'books')}><ChevronLeft size={20}/></button>}
   <button type="button" className="vp-title" onClick={()=>setStep('books')}><BookOpen size={17}/>{step==='books'?title:pos?.book+(step==='verses'?' '+pos?.chapter:'')}</button>
   <span className="vp-versions">{VERSIONS.map(v=><button type="button" key={v} className={v===version?'on':''} onClick={()=>setVersion(v)}>{v}</button>)}</span>
   <button type="button" aria-label="Close Bible" onClick={onClose}><X size={20}/></button></header>
  {err?<p className="vp-empty">The Bible couldn’t load. Check your connection and try again.</p>:!bible?<p className="vp-empty">Opening the Bible…</p>:
   step==='books'?<><input className="vp-search" placeholder="Find a book" value={q} onChange={e=>setQ(e.target.value)}/><div className="vp-books">{books.map(b=><button type="button" key={b.name} className={b.name===pos?.book?'on':''} onClick={()=>{setPos({book:b.name,chapter:pos?.book===b.name?pos.chapter:1});setStep('chapters');setQ('')}}>{b.name}</button>)}</div></>:
   step==='chapters'&&book?<div className="vp-chapters">{book.chapters.map(c=><button type="button" key={c.chapter} className={c.chapter===pos?.chapter?'on':''} onClick={()=>{setPos({book:book.name,chapter:c.chapter});setPick([]);setStep('verses')}}>{c.chapter}</button>)}</div>:
   ch?<><p className="vp-hint">{sel.length?sel.length+' verse'+(sel.length>1?'s':'')+' selected':'Tap verses to select them'}</p><div className="vp-verses">{ch.verses.map(v=><button type="button" key={v.verse} className={pick.includes(v.verse)?'on':''} onClick={()=>setPick(p=>p.includes(v.verse)?p.filter(x=>x!==v.verse):[...p,v.verse])}><sup>{v.verse}</sup>{cleanVerse(v.text)}</button>)}<div className="vp-nav"><button type="button" onClick={()=>go(-1)}>‹ Previous</button><button type="button" onClick={()=>go(1)}>Next ›</button></div></div></>:<p className="vp-empty">Choose a book.</p>}
  {sel.length>0&&ch&&<div className="vp-share"><span><b>{pos?.book} {pos?.chapter}:{range(sel)}</b><small>{version}</small></span><button type="button" className="vp-clear" onClick={()=>setPick([])}>Clear</button><button type="button" className="btn" onClick={share}>{shareLabel==='Share to chat'?<Send size={16}/>:<Check size={16}/>} {shareLabel}</button></div>}
 </div></div></Portal>
}
