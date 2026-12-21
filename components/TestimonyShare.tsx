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
  const logo=new Image();¶»§q«^