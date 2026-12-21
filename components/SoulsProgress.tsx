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
 const current=db.soulsProgress||example,[won,setWon]=useState(String(current.won)),[goal,setGoal]=useState(String(current.goal)),[year,setYear]=useState(String(current.year)),[demo,setDemo]=useState(current.demo??false),[saved,setSaved]=useState(false);
 const valid=/^\d+$/.test(won)&&/^\d+$/.test(goal)&&/^\d{4}$/.test(year)&&Number(won)>=0&&Number(goal)>0&&Number(year)>=1900&&Number(year)<=2200&&[won,goal].every(x=>Number.isSafeInteger(Number(x)));
 return <form className="card souls-admin" onSubmit={e=>{e.preventDefault();if(!valid)return;service.mutate(d=>{d.soulsProgress={won:+won,goal:+goal,year:+year,demo}});setSaved(true)}}><h2>Vision 1 Billion Souls</h2><p className="muted">Set the ministry’s annual souls won count and target. Demo data stays in this browser.</p><div className="form-grid"><label>Souls won<input type="number" min="0" step="1" required value={won} onChange={e=>{setWon(e.target.value);setSaved(false)}}/></label><label>Annual goal<input type="number" min="1" step="1" required value={goal} onChange={e=>{setGoal(e.target.value);setSaved(false)}}/></label></div><label>Year<input type="number" min="1900" max="2200" step="1" required value={year} onChange={e=>{setYear(e.target.value);setSaved(false)}}/></label><label className="choice"><input type="checkbox" checked={demo} onChange={e=>{setDemo(e.target.checked);setSaved(false)}}/> Mark figures as demo</label><button type="submit" className="btn" disabled={!valid}>Save outreach progress</button>{saved&&<p role="status">Progress updated.</p>}</form>
}
