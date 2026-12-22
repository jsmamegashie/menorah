'use client';
import {useState} from 'react';
import {ArrowRight,BookOpen,BookOpenCheck,CalendarDays,Check,ChevronLeft,ChevronRight,Clock,Plus,Search,Settings2,Trash2} from 'lucide-react';
import {brand,landscapeArt} from '@/config/brand';
import {service,uid} from '@/lib/service';
import type {Database,CustomReadingPlan} from '@/lib/types';
import {bibleBooks} from '@/lib/bible-books';
import type {Go} from './Journey';

type Plan={id:string;title:string;description:string;art:string;days:string[][];tone:string;custom?:boolean};
const chapters=(book:string,n:number,start=1)=>Array.from({length:n},(_,i)=>book+' '+(i+start));
const bookChapters=(books:readonly string[])=>bibleBooks.filter(([b])=>books.includes(b)).flatMap(([b,n])=>chapters(b,n));
const distribute=(passages:string[],duration:number)=>Array.from({length:duration},(_,i)=>passages.slice(Math.floor(i*passages.length/duration),Math.floor((i+1)*passages.length/duration)));
const single=(p:string[])=>p.map(x=>[x]);
const allBooks=bibleBooks.map(([b])=>b);
const preset=(id:string,title:string,description:string,art:string,passages:string[],duration:number,tone:string):Plan=>({id,title,description,art,days:distribute(passages,duration),tone});
export const readingPlans:Plan[]=[
 preset('bible-year','Bible in a Year','Journey from Genesis to Revelation and see the whole story of Scripture.',brand.art.bible,bookChapters(allBooks),365,'gold'),
 preset('nt-90','New Testament in 90 Days','Read all 260 chapters of the New Testament, from Matthew to Revelation.',brand.art.invitation,bookChapters(allBooks.slice(39)),90,'blue'),
 preset('gospels-30','The Gospels in 30 Days','Walk with Jesus through Matthew, Mark, Luke and John in a month.',brand.art.shepherd,bookChapters(['Matthew','Mark','Luke','John']),30,'green'),
 preset('psalms-proverbs-30','Psalms & Proverbs in 30 Days','A month of worship, wisdom and prayer.',brand.art.prayer,bookChapters(['Psalms','Proverbs']),30,'violet'),
 preset('new-believer-14','Foundations for New Believers','Two weeks of readings about the gospel, grace and following Jesus.',brand.art.divineHelp,['John 1','John 3','Romans 3','Romans 5','Ephesians 2','Romans 8','John 10','John 15','Matthew 5','Matthew 6','Luke 11','Philippians 4','Acts 2','1 Corinthians 12','1 Corinthians 13','Galatians 5','Ephesians 4','Colossians 3','James 1','James 2','Hebrews 11','Hebrews 12','1 Peter 1','1 Peter 2','1 John 1','1 John 4','Matthew 28','Acts 1'],14,'rose'),
];
const additional:Plan[]=[
 {id:'prayer-week',title:'A week of prayer',description:'Make prayer part of your everyday life, with a passage to meditate on each day.',art:brand.art.prayer,days:single(['Matthew 6:5','Psalms 5','Philippians 4:4','Luke 11:1','Psalms 51','James 5:13','1 Thessalonians 5:16']),tone:'gold'},
 {id:'peace-week',title:'Peace in every season',description:'Find renewed hope and peace through seven readings about trusting God.',art:brand.art.shepherd,days:single(['Psalms 23','Psalms 46','Isaiah 41:10','Matthew 6:25','John 14:27','Romans 8:28','Philippians 4:6']),tone:'blue'},
 {id:'wisdom',title:'Walking in wisdom',description:'Explore practical wisdom for relationships, decisions and faithful living.',art:brand.art.bible,days:single(chapters('Proverbs',14)),tone:'green'},
 {id:'john',title:'Meet Jesus in John',description:'Journey through the Gospel of John, one chapter each day.',art:brand.art.invitation,days:single(chapters('John',21)),tone:'violet'},
 {id:'foundations-30',title:'30 days in Scripture',description:'Discover Jesus in John, then explore the foundations of faith in Romans.',art:brand.art.divineHelp,days:single([...chapters('John',21),...chapters('Romans',9)]),tone:'rose'},
];
const customPlan=(p:CustomReadingPlan):Plan=>({...preset(p.id,p.title,p.books.join(', '),brand.art.bible,bookChapters(p.books),p.duration,'green'),custom:true});
const plans=(db:Database)=>[...readingPlans,...additional,...(db.user.customReadingPlans||[]).map(customPlan)];
const progress=(db:Database,id:string)=>id==='foundations-30'?db.user.plan:(db.user.readingPlans?.[id]||[]);
const validProgress=(db:Database,p:Plan)=>[...new Set(progress(db,p.id).filter(i=>i>0&&i<=p.days.length))];
const avg=(p:Plan)=>{const a=p.days.reduce((n,d)=>n+d.length,0)/p.days.length;return Math.round(a)===1?'1 reading a day':'~'+Math.round(a)+' chapters a day'};
function mark(db:Database,p:Plan,day:number){const already=validProgress(db,p).includes(day);service.profile(u=>{const old=p.id==='foundations-30'?u.plan:(u.readingPlans?.[p.id]||[]);const list=old.includes(day)?old.filter(n=>n!==day):[...old,day];if(p.id==='foundations-30')u.plan=list;else u.readingPlans={...u.readingPlans,[p.id]:list}});if(!already)service.recordActivity('Read','plan-'+p.id+'-'+day)}
function PlanCard({plan,db,go}:{plan:Plan;db:Database;go:Go}){
 const done=validProgress(db,plan).length;
 return <button className={'plan-catalog-card plan-tone-'+plan.tone} onClick={()=>go('reading-plan',plan.id)}><div className="plan-catalog-top"><span className="plan-dot"/><h3>{plan.title}</h3><span className="plan-catalog-action">{done===plan.days.length?'Review':done?'Continue':'Start'} <ChevronRight size={15}/></span></div><p>{plan.description}</p><div className="plan-catalog-meta"><span><CalendarDays size={13}/> {plan.days.length} days</span><span><BookOpen size={13}/> {avg(plan)}</span></div>{done>0&&<div className="plan-catalog-progress"><div className="progress"><i style={{width:done/plan.days.length*100+'%'}}/></div><small>{done}/{plan.days.length}</small></div>}</button>
}
export function ReadingPlansPage({db,go}:{db:Database;go:Go}){
 const [showAll,setShowAll]=useState(false);
 const mine=(db.user.customReadingPlans||[]).map(customPlan);
 return <div className="plan-catalog"><div className="plan-catalog-heading"><div><h1>Reading plans</h1><p>Build a daily rhythm in the Word.</p></div><button className="plan-icon-action" aria-label="Create reading plan" onClick={()=>go('reading-plan-builder')}><Plus size={22}/></button></div><button className="plan-builder-entry" onClick={()=>go('reading-plan-builder')}><span className="plan-builder-icon"><Settings2 size={25}/></span><span><strong>Build your own plan</strong><small>Choose your books and set your own timeline.</small></span><ChevronRight size={20}/></button>
 {mine.length>0&&<section className="plan-catalog-section"><h2>My plans</h2>{mine.map(p=><PlanCard key={p.id} plan={p} db={db} go={go}/>)}</section>}
 <section className="plan-catalog-section"><h2>All plans</h2>{readingPlans.map(p=><PlanCard key={p.id} plan={p} db={db} go={go}/>)}</section>
 <section className="plan-catalog-section"><div className="plan-catalog-section-head"><h2>More ways to grow</h2><button className="v2-text" onClick={()=>setShowAll(v=>!v)}>{showAll?'Show less':'See more'} <ChevronRight size={15}/></button></div>{(showAll?additional:additional.filter(p=>validProgress(db,p).length>0)).map(p=><PlanCard key={p.id} plan={p} db={db} go={go}/>)}</section>
 </div>
}
export function ReadingPlanBuilder({go}:{go:Go}){
 const [title,setTitle]=useState(''),[selected,setSelected]=useState<string[]>([]),[duration,setDuration]=useState('30'),[query,setQuery]=useState('');
 const total=bibleBooks.filter(([b])=>selected.includes(b)).reduce((a,[,n])=>a+n,0),wanted=Math.floor(Number(duration)),cap=Math.min(total,730),days=total?Math.max(1,Math.min(Number.isFinite(wanted)&&wanted>0?wanted:1,cap)):0,capped=total>0&&wanted>cap;
 const valid=selected.length>0&&days>=1;
 const toggle=(name:string)=>setSelected(old=>old.includes(name)?old.filter(x=>x!==name):[...old,name]);
 const pick=(books:readonly string[])=>{setSelected([...books]);setQuery('')};
 return <form className="plan-catalog plan-builder" onSubmit={e=>{e.preventDefault();if(!valid)return;const id='custom-'+uid();const plan:CustomReadingPlan={id,title:title.trim()||(selected.length===1?selected[0]+' reading plan':'My Bible reading plan'),books:bibleBooks.map(([b])=>b).filter(b=>selected.includes(b)),duration:days};service.profile(u=>{u.customReadingPlans=[...(u.customReadingPlans||[]),plan]});go('reading-plan',id)}}>
 <h1>Build your own plan</h1><p>Choose what to read and how many days you want to spend.</p><label>Plan name <input value={title} maxLength={70} placeholder="My Bible reading plan" onChange={e=>setTitle(e.target.value)}/></label>
 <div className="plan-builder-select-head"><h2>Choose books</h2><small>{selected.length} selected · {total} chapters</small></div><div className="plan-book-presets"><button type="button" onClick={()=>pick(allBooks)}>Whole Bible</button><button type="button" onClick={()=>pick(allBooks.slice(0,39))}>Old Testament</button><button type="button" onClick={()=>pick(allBooks.slice(39))}>New Testament</button><button type="button" onClick={()=>pick([])}>Clear</button></div><div className="v2-search"><Search size={17}/><input aria-label="Search books" placeholder="Find a Bible book" value={query} onChange={e=>setQuery(e.target.value)}/></div>
 <div className="plan-book-list">{bibleBooks.filter(([b])=>b.toLowerCase().includes(query.trim().toLowerCase())).map(([b,n])=><button type="button" key={b} aria-pressed={selected.includes(b)} onClick={()=>toggle(b)}><span><strong>{b}</strong><small>{n} {n===1?'chapter':'chapters'}</small></span><span className={'plan-book-check '+(selected.includes(b)?'selected':'')}>{selected.includes(b)&&<Check size={15}/>}</span></button>)}</div>
 <label>Number of days <input type="number" inputMode="numeric" min="1" max={Math.max(1,Math.min(total,730))} value={duration} onChange={e=>setDuration(e.target.value)}/></label><div className="plan-builder-summary"><CalendarDays size={20}/><span>{valid?<><strong>{days} {days===1?'day':'days'} · {total} chapters</strong><small>{capped?'Your books have '+total+' chapters, so the plan runs '+days+' days (one chapter a day).':'About '+Math.ceil(total/days)+' chapters per day, distributed across your timeline.'}</small></>:<small>{total?'Choose between 1 and '+Math.min(total,730)+' days.':'Select at least one Bible book.'}</small>}</span></div><button className="v2-primary" type="submit" disabled={!valid}>Create reading plan <ArrowRight size={18}/></button></form>
}
const pagination=30;
export function ReadingPlanPage({id,db,go}:{id:string;db:Database;go:Go}){
 const plan=plans(db).find(p=>p.id===id);
 const done=plan?validProgress(db,plan):[],next=plan?.days.findIndex((_,i)=>!done.includes(i+1))??-1;
 const [page,setPage]=useState(Math.floor(Math.max(0,next)/pagination));
 if(!plan)return <div className="v2-empty"><BookOpen/><h2>Plan unavailable</h2><button className="v2-secondary" onClick={()=>go('reading-plans')}>Back to reading plans</button></div>;
 const maxPage=Math.ceil(plan.days.length/pagination)-1,p=Math.min(page,maxPage);
 return <article className="reading-plan-page"><img className="plan-cover" src={landscapeArt(plan.art)} alt=""/><div className="plan-intro"><small><BookOpenCheck size={15}/> {plan.days.length}-day plan · {avg(plan)}</small><div className="plan-detail-title"><h1>{plan.title}</h1>{plan.custom&&<button className="plan-icon-action" aria-label="Delete custom reading plan" onClick={()=>{if(confirm('Delete this plan and its progress?')){service.profile(u=>{u.customReadingPlans=u.customReadingPlans?.filter(x=>x.id!==id);if(u.readingPlans)delete u.readingPlans[id]});go('reading-plans')}}}><Trash2 size={18}/></button>}</div><p>{plan.description}</p><div className="plan-progress-label"><strong>{done.length} of {plan.days.length} days complete</strong><span>{Math.round(done.length/plan.days.length*100)}%</span></div><div className="progress"><i style={{width:done.length/plan.days.length*100+'%'}}/></div>{next>=0&&<button className="v2-primary" onClick={()=>go('reading-plan-day',id+':'+(next+1))}>{done.length?'Continue reading':'Start reading'} <ArrowRight size={18}/></button>}</div><div className="plan-days-heading"><h2>Daily readings</h2>{maxPage>0&&<div className="plan-pages"><button aria-label="Previous days" disabled={p===0} onClick={()=>setPage(x=>Math.max(0,x-1))}><ChevronLeft size={19}/></button><span>{p*pagination+1}–{Math.min((p+1)*pagination,plan.days.length)}</span><button aria-label="Next days" disabled={p===maxPage} onClick={()=>setPage(x=>Math.min(maxPage,x+1))}><ChevronRight size={19}/></button></div>}</div><div className="plan-days">{plan.days.slice(p*pagination,(p+1)*pagination).map((passages,i)=>{const day=i+p*pagination+1;return <div className="plan-day" key={day}><button className="plan-day-open" onClick={()=>go('reading-plan-day',id+':'+day)}><span className="plan-day-number">{String(day).padStart(2,'0')}</span><span><strong>{passages.length===1?passages[0]:passages[0]+' – '+passages[passages.length-1]}</strong><small><BookOpen size={12}/> {passages.length} {passages.length===1?'reading':'readings'}</small></span><ChevronRight size={18}/></button><button className={'plan-day-check '+(done.includes(day)?'checked':'')} aria-label={done.includes(day)?'Mark day '+day+' unread':'Mark day '+day+' complete'} aria-pressed={done.includes(day)} onClick={()=>mark(db,plan,day)}>{done.includes(day)?<Check size={19}/>:<span/>}</button></div>})}</div></article>
}
export function ReadingPlanDay({id,db,go}:{id:string;db:Database;go:Go}){
 const split=id.lastIndexOf(':'),plan=plans(db).find(p=>p.id===id.substring(0,split)),day=Number(id.substring(split+1));
 if(!plan||!Number.isInteger(day)||day<1||day>plan.days.length)return <div className="v2-empty"><BookOpen/><h2>Reading unavailable</h2><button className="v2-secondary" onClick={()=>go('reading-plans')}>Reading plans</button></div>;
 const done=validProgress(db,plan).includes(day),readings=plan.days[day-1];
 return <div className="plan-catalog plan-reading-day"><button className="v2-text" onClick={()=>go('reading-plan',plan.id)}><ChevronLeft size={16}/> {plan.title}</button><h1>Day {day}</h1><p>{readings.length} {readings.length===1?'reading':'readings'} · Day {day} of {plan.days.length}</p><div className="plan-days">{readings.map((ref,i)=><button key={ref} className="plan-day-open plan-chapter-open" onClick={()=>go('bible',ref)}><span className="plan-builder-icon"><BookOpen size={19}/></span><span><strong>{ref}</strong><small>Reading {i+1}</small></span><ChevronRight size={18}/></button>)}</div><button className="v2-primary" onClick={()=>{mark(db,plan,day)}}>{done?<><Check size={19}/> Completed · mark unread</>:<>Mark day complete <Check size={19}/></>}</button><div className="plan-pages plan-reading-nav"><button disabled={day===1} onClick={()=>go('reading-plan-day',plan.id+':'+(day-1))}><ChevronLeft size={18}/> Previous</button><button disabled={day===plan.days.length} onClick={()=>go('reading-plan-day',plan.id+':'+(day+1))}>Next day <ChevronRight size={18}/></button></div></div>
}
