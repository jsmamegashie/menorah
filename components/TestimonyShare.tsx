'use client';
import {useEffect,useState} from 'react';
import {Download,Share2,X} from 'lucide-react';
import {brand} from '@/config/brand';
import type {Testimony} from '@/lib/types';

// Text is laid out into a high-resolution, branded PNG; long testimonies can
// be read on a taller card rather than silently cropped.
const googlePlay='https://play.google.com/store/apps/details?id=com.snr_roko.the_menorah';
const website='https://church-app-prototype.vercel.app/';
function wrap(ctx:CanvasRenderingContext2D,text:string,max:number){
 const lines:string[]=[];
 for(const paragraph of text.split(/\n/)){
  let line='';
  for(const word of paragraph.split(/\s+/)){
   const test=line?line+' '+word:word;
   if(ctx.measureText(test).width>max&&line){lines.push(line);line=word}else line=test;
  }
  lines.push(line);
 }
 return lines;
}
export function TestimonyShare({testimony,author,onClose}:{testimony:Testimony;author:string;onClose:()=>void}){
 const [preview,setPreview]=useState(''),[file,setFile]=useState<File|null>(null),[status,setStatus]=useState('');
 useEffect(()=>{let cancelled=false;let objectUrl='';const make=async()=>{
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const width=900;
  ctx.font='bold 58px system-ui, sans-serif';const heading=wrap(ctx,testimony.title,width);
  ctx.font='36px system-ui, sans-serif';const body=wrap(ctx,testimony.body,width);
  const logo=new Image();logo.src=brand.logo;await logo.decode().catch(()=>{});
  canvas.height=Math.max(1350,450+heading.length*68+body.length*50+240);
  const height=canvas.height,gradient=ctx.createLinearGradient(0,0,1080,height);gradient.addColorStop(0,'#182f23');gradient.addColorStop(1,'#0d2117');ctx.fillStyle=gradient;ctx.fillRect(0,0,1080,height);
  ctx.fillStyle='#ccfa35';ctx.fillRect(0,0,1080,15);
  if(logo.naturalWidth){ctx.save();ctx.beginPath();ctx.arc(133,134,47,0,Math.PI*2);ctx.clip();ctx.drawImage(logo,86,87,94,94);ctx.restore()}
  ctx.fillStyle='#f4f8ee';ctx.font='bold 40px system-ui,sans-serif';ctx.fillText('The Menorah',203,143);
  ctx.font='24px system-ui,sans-serif';ctx.fillStyle='#b9ceb8';ctx.fillText('Eagles Mountain International',203,181);
  ctx.fillStyle='#ccfa35';ctx.font='bold 29px system-ui,sans-serif';ctx.fillText('TESTIMONY  /  '+testimony.category.toUpperCase(),90,278);
  let y=382;ctx.font='bold 58px system-ui,sans-serif';ctx.fillStyle='#f4f8ee';heading.forEach(line=>{ctx.fillText(line,90,y);y+=68});
  y+=25;ctx.fillStyle='#d9e7d6';ctx.font='36px system-ui,sans-serif';body.forEach(line=>{ctx.fillText(line,90,y);y+=50});
  y+=35;ctx.font='bold 30px system-ui,sans-serif';ctx.fillStyle='#ccfa35';ctx.fillText('— '+author,90,y);
  const footer=height-200;ctx.fillStyle='#40604a';ctx.fillRect(90,footer,900,2);ctx.font='bold 29px system-ui,sans-serif';ctx.fillStyle='#f4f8ee';ctx.fillText('Find The Menorah',90,footer+58);
  ctx.font='25px system-ui,sans-serif';ctx.fillStyle='#b9ceb8';ctx.fillText('Find us on Google Play',90,footer+102);ctx.font='22px system-ui,sans-serif';ctx.fillText('church-app-prototype.vercel.app',90,footer+146);
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'));if(cancelled||!blob)return; const out=new File([blob],'menorah-testimony.png',{type:'image/png'});objectUrl=URL.createObjectURL(blob);setFile(out);setPreview(objectUrl);
 };void make().catch(()=>setStatus('Unable to create the image. Please try again.'));return()=>{cancelled=true;if(objectUrl)URL.revokeObjectURL(objectUrl)}},[testimony,author]);
 const download=()=>{if(!preview)return;const a=document.createElement('a');a.href=preview;a.download='menorah-testimony.png';a.click();setStatus('Image ready to share.')};
 const shareImage=async()=>{if(!file)return;try{if(navigator.canShare?.({files:[file]})){await navigator.share({title:testimony.title,text:'Shared from The Menorah · '+googlePlay,files:[file]});setStatus('Image shared.')}else download()}catch(e){if((e as Error).name!=='AbortError')download()}};
 return <div className="testimony-share-backdrop" role="dialog" aria-modal="true" aria-label="Share testimony as image"><div className="testimony-share-panel"><div className="between"><h2>Share testimony</h2><button className="icon-button" onClick={onClose} aria-label="Close share"><X size={21}/></button></div>{preview?<img src={preview} alt="Menorah branded testimony share card"/>:<p>Preparing your image…</p>}<button className="v2-primary" disabled={!file} onClick={()=>void shareImage()}><Share2 size={18}/> Share image</button><button className="v2-secondary" disabled={!file} onClick={download}><Download size={18}/> Download image</button><div className="testimony-store-links"><a href={googlePlay} target="_blank" rel="noreferrer">Google Play</a><a href={website} target="_blank" rel="noreferrer">Web app</a></div>{status&&<small role="status">{status}</small>}</div></div>
}
