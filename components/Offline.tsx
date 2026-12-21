'use client';
import React,{useEffect,useState,useCallback} from 'react';
import {Download,CheckCircle2,Trash2,WifiOff,Headphones,FileText,Clapperboard,AlertTriangle,HardDrive,Gauge,RotateCw} from 'lucide-react';
import {service,visible} from '@/lib/service';
import type {Database,Content} from '@/lib/types';

type Go=(name:string,id?:string)=>void;
type Item={id:string;title:string;sub:string;kind:'sermons'|'pdfs'|'reel';url?:string;icon:typeof Headphones;open:()=>void};
type State={status:'none'|'checking'|'downloading'|'ready'|'missing'|'error';progress?:number;error?:string};
const AUDIO='/audio/demo.wav';
const mb=(n:number)=>(n/1048576).toFixed(n>10485760?0:1)+' MB';

/** Network hint where the browser exposes it. Returns null when unknown (most iPhones). */
export function connectionInfo():{saveData:boolean;slow:boolean;wifi:boolean|null}{const c=(navigator as Navigator&{connection?:{saveData?:boolean;effectiveType?:string;type?:string}}).connection;if(!c)return {saveData:false,slow:false,wifi:null};return {saveData:!!c.saveData,slow:['slow-2g','2g'].includes(c.effectiveType||''),wifi:c.type?['wifi','ethernet'].includes(c.type):null}}

export function useDownloads(db:Database){
 const [states,setStates]=useState<Record<string,State>>({});
 const verify=useCallback(async()=>{const next:Record<string,State>={};for(const id of db.user.downloads){const u=await service.file(id).catch(()=>null);if(u){URL.revokeObjectURL(u);next[id]={status:'ready'}}else next[id]={status:'missing'}}setStates(s=>{const merged={...s};for(const [k,v] of Object.entries(next))if(merged[k]?.status!=='downloading')merged[k]=v;return merged})},[db.user.downloads]);
 useEffect(()=>{void verify()},[verify]);
 const download=async(id:string,url:string)=>{const j=db.user.journey,net=connectionInfo();if(j.saverWifiOnly&&net.wifi===false)return setStates(s=>({...s,[id]:{status:'error',error:'Wi-Fi only downloads are on. Connect to Wi-Fi or change Data Saver settings.'}}));if(j.saverWifiOnly&&net.wifi===null&&!confirm('This browser cannot tell whether you are on Wi-Fi. Download anyway?'))return;
  setStates(s=>({...s,[id]:{status:'downloading',progress:0}}));
  try{await service.saveFile(id,url,p=>setStates(s=>({...s,[id]:{status:'downloading',progress:p}})));setStates(s=>({...s,[id]:{status:'ready'}}))}
  catch(e){setStates(s=>({...s,[id]:{status:'error',error:navigator.onLine?(e as Error).message||'Download failed':'You are offline. Connect to download.'}}))}};
 const remove=async(id:string)=>{await service.removeFile(id).catch(()=>{});setStates(s=>{const n={...s};delete n[id];return n})};
 return {states,download,remove,verify};
}

function Status({s}:{s?:State}){if(!s||s.status==='none')return null;if(s.status==='downloading')return <span className="m3-dl-status"><span className="m3-dl-bar"><i style={{width:Math.round((s.progress||0)*100)+'%'}}/></span>{Math.round((s.progress||0)*100)}%</span>;if(s.status==='ready')return <span className="m3-dl-status ok"><CheckCircle2 size={15}/> Available offline</span>;if(s.status==='missing')return <span className="m3-dl-status warn"><AlertTriangle size={15}/> File missing, download again</span>;if(s.status==='error')return <span className="m3-dl-status warn"><AlertTriangle size={15}/> {s.error}</span>;return null}

/** Downloads & offline library. Only items whose file is actually stored on this device are marked available offline. */
export function OfflineLibrary({db,go,online}:{db:Database;go:Go;online:boolean}){
 const {states,download,remove}=useDownloads(db);
 const [usage,setUsage]=useState<{used:number;quota:number}|null>(null);
 useEffect(()=>{navigator.storage?.estimate?.().then(e=>{if(e.usage!==undefined&&e.quota)setUsage({used:e.usage,quota:e.quota})}).catch(()=>{})},[states]);
 const sermons:Item[]=visible(db.content.sermons).map((c:Content)=>({id:c.id,title:c.title,sub:(c.speaker||'')+' · Audio',kind:'sermons',url:AUDIO,icon:Headphones,open:()=>go('sermon',c.id)}));
 const pdfs:Item[]=visible(db.content.pdfs).map(c=>({id:c.id,title:c.title,sub:'PDF',kind:'pdfs',url:c.url||'/pdf/prayer.pdf',icon:FileText,open:()=>go('pdf',c.id)}));
 const reels:Item[]=(db.reels||[]).filter(r=>r.source==='upload'&&r.fileId&&r.published).map(r=>({id:r.fileId!,title:r.title,sub:'Uploaded reel'+(r.sizeBytes?' · '+mb(r.sizeBytes):''),kind:'reel',icon:Clapperboard,open:()=>go('reels')}));
 const all=[...sermons,...pdfs];
 const saved=all.filter(i=>states[i.id]?.status==='ready');
 const [tab,setTab]=useState<'device'|'available'>(online?'available':'device');
 const row=(i:Item)=>{const s=states[i.id],ready=s?.status==='ready';return <div className="m3-row" key={i.id}><span className="m3-avatar"><i.icon size={17}/></span><button className="grow m3-row-main" onClick={i.open} disabled={!online&&!ready}><strong>{i.title}</strong><small>{i.sub}</small><Status s={s}/></button>
  {ready?<button className="icon-button" aria-label={'Remove download '+i.title} onClick={()=>void remove(i.id)}><Trash2 size={18}/></button>
  :s?.status==='downloading'?null
  :i.url&&<button className="icon-button" aria-label={(s?.status==='missing'||s?.status==='error'?'Retry download ':'Download ')+i.title} disabled={!online} onClick={()=>void download(i.id,i.url!)}>{s?.status==='missing'||s?.status==='error'?<RotateCw size={18}/>:<Download size={18}/>}</button>}</div>};
 return <div className="m3-page">
  <div className="v2-heading"><h1>Downloads</h1><p>Save teachings and PDFs to this device to use them without a connection.</p></div>
  {!online&&<div className="m3-banner"><WifiOff size={18}/> You are offline. Only items marked “Available offline” can be opened.</div>}
  {usage&&<div className="m3-card m3-storage"><HardDrive size={18}/><span className="grow"><strong>{mb(usage.used)} used on this device</strong><small>Your browser allows about {mb(usage.quota)} for this app.</small></span></div>}
  <div className="segmented"><button className={tab==='device'?'selected':''} onClick={()=>setTab('device')}>On this device ({saved.length+reels.length})</button><button className={tab==='available'?'selected':''} onClick={()=>setTab('available')}>Available to download</button></div>
  {tab==='device'?<>{saved.length+reels.length===0&&<div className="v2-empty"><Download size={32}/><h3>Nothing downloaded yet</h3><p>Open “Available to download” and tap the download icon.</p></div>}{saved.map(row)}{reels.length>0&&<><h3>Reels stored on this device</h3>{reels.map(i=><div className="m3-row" key={i.id}><span className="m3-avatar"><i.icon size={17}/></span><button className="grow m3-row-main" onClick={i.open}><strong>{i.title}</strong><small>{i.sub}</small><span className="m3-dl-status ok"><CheckCircle2 size={15}/> On this device</span></button></div>)}</>}</>
  :<><h3>Teachings</h3>{sermons.map(row)}<h3>Reading</h3>{pdfs.map(row)}<p className="muted small">Video teachings and YouTube reels stream from YouTube and cannot be saved for offline use. Demo audio is a short tone, not a real sermon recording.</p></>}
  <button className="btn secondary" onClick={()=>go('data-saver')}><Gauge size={17}/> Data Saver settings</button>
 </div>
}

/** Data Saver: reduces data use across the app. */
export function DataSaver({db}:{db:Database}){
 const j=db.user.journey,net=typeof navigator==='undefined'?null:connectionInfo();
 const set=(fn:(x:typeof j)=>void)=>service.profile(u=>fn(u.journey));
 return <div className="m3-page">
  <div className="v2-heading"><h1>Data Saver</h1><p>Use less mobile data. Changes apply immediately.</p></div>
  {net&&(net.saveData||net.slow)&&!j.lowData&&<div className="m3-banner"><Gauge size={18}/> Your connection looks {net.saveData?'data-limited':'slow'}. Turning on Data Saver is recommended.</div>}
  <div className="m3-card">
   <label className="setting-row"><span><strong>Data Saver</strong><small>Hides large artwork, stops video autoplay and loads lower-quality video.</small></span><input type="checkbox" checked={!!j.lowData} onChange={e=>set(x=>{x.lowData=e.target.checked})}/></label>
   <label className="setting-row"><span><strong>Autoplay reels</strong><small>{j.lowData?'Off while Data Saver is on.':'Reels start playing when they appear.'}</small></span><input type="checkbox" disabled={!!j.lowData} checked={!j.lowData&&j.saverVideoAutoplay!==false} onChange={e=>set(x=>{x.saverVideoAutoplay=e.target.checked})}/></label>
   <label className="setting-row"><span><strong>Download on Wi-Fi only</strong><small>{net?.wifi===null?'This browser does not report Wi-Fi status, so you will be asked before each download.':'Blocks downloads on mobile data.'}</small></span><input type="checkbox" checked={!!j.saverWifiOnly} onChange={e=>set(x=>{x.saverWifiOnly=e.target.checked})}/></label>
  </div>
  <p className="muted small">Saved downloads always play from your device and use no data.</p>
 </div>
}
