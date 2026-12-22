'use client';
import {useState} from 'react';
import {LayoutGrid,LayoutDashboard,BarChart3,Users,Cake,Sparkles,MessageCircleQuestion,FileText,Megaphone,CalendarDays,Radio,Image as ImageIcon,HeartHandshake,ShoppingBag,HandCoins,X,ChevronDown} from 'lucide-react';
type Item=[string,typeof Users];
const GROUPS:[string,Item[]][]=[
 ['Overview',[['Dashboard',LayoutDashboard],['Reports',BarChart3]]],
 ['People',[['Members',Users],['Birthdays',Cake],['Testimonies',Sparkles],['Ask Rev. Dr. Seth',MessageCircleQuestion]]],
 ['Content',[['Content',FileText],['Posts',Megaphone],['Activities',CalendarDays],['Livestreams',Radio],['Gallery',ImageIcon]]],
 ['Ministry & giving',[['Outreach',HeartHandshake],['EMI store',ShoppingBag],['Giving',HandCoins]]],
];
const ALL=GROUPS.flatMap(g=>g[1]);
export function AdminMenu({section,setSection}:{section:string;setSection:(s:string)=>void}){
 const [open,setOpen]=useState(false);
 const cur=ALL.find(i=>i[0]===section);const Cur=cur?.[1]||Radio;
 const pick=(s:string)=>{setSection(s);setOpen(false);window.scrollTo({top:0,behavior:'smooth'})};
 return <>
  <div className="am-bar">
   <button className="am-current" onClick={()=>setOpen(true)} aria-label="Open admin menu"><span className="am-ic"><Cur size={18}/></span><span className="grow"><small>Admin console</small><strong>{section}</strong></span><ChevronDown size={18}/></button>
   <button className="am-menu" onClick={()=>setOpen(true)} aria-label="All admin tools"><LayoutGrid size={20}/></button>
  </div>
  <div className="am-pins">{['Dashboard','Members','Content','Giving'].map(s=>{const I=ALL.find(i=>i[0]===s)![1];return <button key={s} className={section===s?'on':''} onClick={()=>pick(s)}><I size={15}/>{s}</button>})}</div>
  {open&&<div className="am-scrim" onClick={()=>setOpen(false)}><div className="am-sheet" role="dialog" aria-label="Admin tools" onClick={e=>e.stopPropagation()}>
   <div className="am-grab"/>
   <div className="am-head"><strong>Admin tools</strong><button onClick={()=>setOpen(false)} aria-label="Close"><X size={18}/></button></div>
   {GROUPS.map(([g,items])=><section key={g}><h4>{g}</h4><div className="am-grid">{items.map(([s,I])=><button key={s} className={section===s?'on':''} onClick={()=>pick(s)}><span><I size={20}/></span>{s}</button>)}</div></section>)}
  </div></div>}
 </>;
}
