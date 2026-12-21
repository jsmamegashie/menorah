'use client';
import {useState} from 'react';
import {Check,ImagePlus,Image,ChevronDown} from 'lucide-react';
import {brand} from '@/config/brand';
const presets=[{title:'Menorah',image:''},{title:'Worship',image:brand.art.programmeWorship},{title:'Prayer',image:brand.art.prayer},{title:'The shepherd',image:brand.art.shepherd},{title:'Hope',image:brand.art.hope},{title:'Divine help',image:brand.art.divineHelp}];
export function safeRoomBackground(value?:string){return !!value&&(presets.some(p=>p.image===value)||/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value))}
export default function RoomBackgroundPicker({value,onChange}:{value?:string;onChange:(value:string)=>void}){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false);
 const change=(image:string)=>{try{onChange(image);setError('')}catch{setError('Unable to save this background. Try a smaller image.')}};
 async function upload(file?:File){
  if(!file)return;if(!file.type.startsWith('image/')||file.size>20*1024*1024){setError('Choose an image under 20 MB.');return;}
  setBusy(true);setError('');const url=URL.createObjectURL(file);
  try{const img=new window.Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');let limit=1200,result='';
   do{const ratio=Math.min(1,limit/Math.max(img.naturalWidth,img.naturalHeight));canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));const c=canvas.getContext('2d');if(!c)throw new Error();c.fillStyle='#122519';c.fillRect(0,0,canvas.width,canvas.height);c.drawImage(img,0,0,canvas.width,canvas.height);result=canvas.toDataURL('image/jpeg',.72);limit=Math.floor(limit*.75)}while(result.length>360000&&limit>300);
   if(result.length>360000)throw new Error();change(result);
  }catch{setError('Unable to load this image. Choose a JPG, PNG or WebP.')}finally{URL.revokeObjectURL(url);setBusy(false)}
 }
 const custom=!!value&&safeRoomBackground(value)&&!presets.some(p=>p.image===value);
 return <details className="studio-background-picker"><summary><span className="studio-bg-icon"><Image size={19}/></span><span><strong>Room background</strong><small>{presets.find(p=>p.image===(value||''))?.title||'Custom image'}</small></span><ChevronDown size={17}/></summary><div className="studio-bg-grid">{[...presets,...(custom?[{title:'Custom',image:value!}]:[])].map(p=><button type="button" className="studio-bg-option" key={p.title} aria-pressed={(value||'')===p.image} aria-label={p.title+' background'} onClick={()=>change(p.image)}>{p.image?<img src={p.image} alt=""/>:<span className="studio-bg-gradient"/>}<strong>{p.title}</strong>{(value||'')===p.image&&<span className="studio-bg-check"><Check size={14}/></span>}</button>)}</div><label className="studio-bg-upload"><ImagePlus size={17}/>{busy?'Preparing image…':'Upload background'}<input type="file" accept="image/*" disabled={busy} onChange={e=>{void upload(e.target.files?.[0]);e.currentTarget.value=''}} aria-label="Upload background"/></label>{error&&<p className="studio-mixer-error" role="status">{error}</p>}</details>
}
