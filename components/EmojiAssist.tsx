'use client';
import {useEffect,useRef,useState} from 'react';
import {Smile,X} from 'lucide-react';
import {ChatPicker} from './ChatExtras';
import {Portal} from './Portal';

type Field=HTMLInputElement|HTMLTextAreaElement;
const SKIP='.wa-compose,.studio-composer,.vp-sheet,.att-sheet,.m3-admin-block,[data-no-emoji]';
const usable=(el:EventTarget|null):el is Field=>{
 if(!(el instanceof HTMLTextAreaElement||el instanceof HTMLInputElement))return false;
 if(el instanceof HTMLInputElement&&!['text',''].includes(el.type))return false;
 if(el.readOnly||el.disabled||el.closest(SKIP))return false;
 const hint=((el.getAttribute('aria-label')||'')+' '+(el.placeholder||'')+' '+(el.name||'')).toLowerCase();
 return !/search|find|email|phone|amount|code|url|link|address|name\b|title|token|reference|password/.test(hint)||el instanceof HTMLTextAreaElement;
};
/** Puts text into a React-controlled field so React sees the change. */
function insert(el:Field,text:string){
 const start=el.selectionStart??el.value.length,end=el.selectionEnd??start;
 const next=el.value.slice(0,start)+text+el.value.slice(end);
 if(el.maxLength>0&&next.length>el.maxLength)return;
 const proto=el instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
 Object.getOwnPropertyDescriptor(proto,'value')?.set?.call(el,next);
 el.dispatchEvent(new Event('input',{bubbles:true}));
 const pos=start+text.length;requestAnimationFrame(()=>{try{el.setSelectionRange(pos,pos)}catch{}});
}

/** An emoji button for every writing box in the app (prayer requests, testimonies, wishes, replies…). */
export function EmojiAssist(){
 const [field,setField]=useState<Field|null>(null),[box,setBox]=useState<DOMRect|null>(null),[open,setOpen]=useState(false);
 const keep=useRef(false);
 useEffect(()=>{
  const fieldRef={current:null as Field|null};
  const place=()=>setBox(b=>{const f=fieldRef.current;if(!f||!f.isConnected)return null;const r=f.getBoundingClientRect();return r.width?r:b});
  const onIn=(e:FocusEvent)=>{if(usable(e.target)){fieldRef.current=e.target;setField(e.target);setBox(e.target.getBoundingClientRect())}};
  const onOut=()=>{setTimeout(()=>{if(keep.current)return;const a=document.activeElement;if(!usable(a)){fieldRef.current=null;setField(null);setOpen(false)}},180)};
  document.addEventListener('focusin',onIn);document.addEventListener('focusout',onOut);
  window.addEventListener('scroll',place,true);window.addEventListener('resize',place);
  return()=>{document.removeEventListener('focusin',onIn);document.removeEventListener('focusout',onOut);window.removeEventListener('scroll',place,true);window.removeEventListener('resize',place)};
 },[]);
 if(!field||!box)return null;
 const z=parseFloat(getComputedStyle(document.documentElement).zoom||'1')||1;
 // Rects come back zoomed; fixed positions are zoomed again, so divide once.
 const top=(box.bottom-z*34)/z,left=(box.right-z*38)/z;
 return <Portal>
  <button type="button" className="ea-btn" style={{top,left}} aria-label={open?'Close emoji':'Add emoji'} onPointerDown={e=>{e.preventDefault();keep.current=true}} onClick={()=>{setOpen(v=>!v);keep.current=false;field.focus()}}>{open?<X size={17}/>:<Smile size={18}/>}</button>
  {open&&<div className="ea-panel" onPointerDown={e=>{e.preventDefault();keep.current=true;setTimeout(()=>{keep.current=false},300)}}><ChatPicker emojiOnly onEmoji={e=>insert(field,e)}/></div>}
 </Portal>
}
