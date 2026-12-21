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
   do{const ratio=Math.min(1,limit/Math.max(img.naturalWidth,img.naturalHeight));canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));const c=canvas.getContext('2d');if(!c¶»§q«^