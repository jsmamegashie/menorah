'use client';
import {useState} from 'react';
import {ArrowUpRight,Target} from 'lucide-react';
import type {Database,SoulsProgress} from '@/lib/types';
import {service} from '@/lib/service';
import type {Go} from './Journey';
const example:SoulsProgress={won:1320,goal:1500,year:2026,demo:true};
const number=(n:number)=>n.toLocaleString('en-GH');
export function SoulsProgressCard({db,go}:{db:Database;go?:Go}){
 const {won,goal,year,demo}=db.soulsProgress||example;
 const pct=goal>0?Math.min(100,Math.max(0,won/goal*100)):0;
 const content=<><div className="souls-card-top"><span><Target size={16}/> Souls won</span>{go&&<ArrowUpRight size={18}/>}</div><div className="souls-value">{number(won)}</div><div className="souls-progress-track" role="progressbar" aria-label="Annual souls won goal" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(won,goal)}><i style={{width:pct+'%'}}/></div><div className="souls-progress-meta"><span>{number(won)} of {number(goal)} in {year}</span><strong>{Math.round(pct)}%</strong></div><div className="souls-card-footer"><span>Vision 1 Billion Souls</span>{demo&&<small>Demo figures</small>}</div></>;
 return go?<button className="souls-card" onClick={()=>go('outreach')} aria-label={'Souls won: '+number(won)+' of '+number(goal)+' in '+year+'. Open outreach'}>{content}</button>:<section className="souls-card">{content}</section>
}
export function SoulsProgressEditor({db}:{db:Database}){
 const current=db.soulsProgress||example,[won,setWon]=use¶»§q«^