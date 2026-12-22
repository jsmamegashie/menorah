// Menorah 3.0 data: seeds, one-time upgrades of saved demo data, and daily automations.
import {catalogue} from './emi-catalogue';
import type {Database,Reel,PodcastSession,AppNotification,BirthdaySettings,Livestream,Member,OutreachProgram,StoreProduct,PastorQuestion} from './types';

export const UPGRADE='menorah-3-v1',UPGRADE2='menorah-3-v2';
export const PASTOR='Rev. Dr. Seth Owusu';
export const seedStore=():StoreProduct[]=>[
 {id:'book',name:'Daily Prayer Study Guide',description:'Printable study guide for personal and group prayer.',price:25,category:'Books',stock:40,active:true},
 {id:'journal',name:'Reflection Journal',description:'Lined journal for sermon notes and reflections.',price:45,category:'Stationery',stock:25,active:true},
 {id:'tee',name:'Menorah T-shirt',description:'Cotton tee with the Menorah logo. Sizes S to XXL.',price:85,category:'Merchandise',stock:60,active:true},
 {id:'ticket',name:'Retreat admission',description:'Admission to the next church retreat.',price:50,category:'Tickets',stock:120,active:true}];
export const seedOutreach=():OutreachProgram[]=>{const d=(n:number)=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);return [
 {id:'out-market',title:'Market evangelism',date:d(6),location:'Makola Market, Accra',detail:'Sharing the gospel, praying with traders and giving out tracts. Meet at the church at 7:00.',status:'Upcoming'},
 {id:'out-hospital',title:'Hospital visitation',date:d(13),location:'Korle Bu Teaching Hospital',detail:'Visiting and praying with patients. Volunteers should register with the outreach team.',status:'Upcoming'},
 {id:'out-school',title:'Schools outreach',date:d(-9),location:'Dansoman schools',detail:'Assemblies and Bible clubs in three schools.',status:'Completed',soulsReached:38}]};
export const seedQuestions=():PastorQuestion[]=>{const d=(n:number)=>new Date(Date.now()-n*86400000).toISOString().slice(0,10);return [
 {id:'q-tithe',topic:'Christian living',text:'Is it right to pay tithe on gifts as well as my salary?',anonymous:true,author:'',date:d(20),answer:'Tithing is an act of honour and gratitude to God for all He provides. A good principle is to honour God with the first part of every increase, including gifts. Speak with the finance team if you need guidance on giving in a difficult season.',answeredAt:d(18),published:true},
 {id:'q-fasting',topic:'Prayer & fasting',text:'How should a new believer begin fasting?',anonymous:false,author:'Kojo Badu',date:d(12),answer:'Start small: one meal, with a clear prayer focus and time in the Word. Drink water, and speak to a doctor first if you have a health condition. Fasting is about drawing near to God, not about how long you can go without food.',answeredAt:d(10),published:true}]};
const day=86400000;
const iso=(d:Date)=>d.toISOString().slice(0,10);
export const todayISO=()=>iso(new Date());
const plusDays=(n:number)=>iso(new Date(Date.now()+n*day));
const monthDay=(n:number)=>plusDays(n).slice(5); // MM-DD

export const defaultBirthdaySettings:BirthdaySettings={automatic:true,message:'Happy birthday, {name}! The Menorah family celebrates you today. May this new year be filled with grace, joy and purpose.',scripture:'Numbers 6:24-26',remindAdminsDaysBefore:3};

export function seedReels():Reel[]{
 const shorts=catalogue.filter(v=>v.kind==='Short');
 return shorts.map((v,i)=>({id:'reel-'+v.id,title:v.title.length>70?v.title.slice(0,67).trimEnd()+'…':v.title,description:v.title,creator:'EMI Global',source:'youtube',youtubeId:v.id,published:true,visibility:'Everyone',date:plusDays(-i),likes:i%3===0?['m2','m4']:i%2?['m5']:[],shares:(i*7)%23,views:120+((i*53)%900)}));
}

export function seedPodcastSessions():PodcastSession[]{
 const at=(days:number,h:number)=>{const d=new Date(Date.now()+days*day);d.setUTCHours(h,0,0,0);return d.toISOString()};
 return [
  {id:'pod-lunch',title:'Lunch Prayer Fire',description:'A midday hour of prayer, worship and prophetic declarations.',cover:'/art/podcast-lunch.webp',host:'m1',status:'Scheduled',scheduledFor:at(1,12),peakListeners:0,giftsEnabled:true,commentsEnabled:true},
  {id:'pod-prophetic',title:'Prophetic Training',description:'Teaching on hearing God and serving in the prophetic.',cover:'/art/podcast-prophetic.webp',host:'m1',status:'Scheduled',scheduledFor:at(2,19),peakListeners:0,giftsEnabled:true,commentsEnabled:true},
  {id:'pod-priesthood-past',title:'Priesthood Time',description:'Late-night intercession for families, the church and the nation.',cover:'/art/podcast-priesthood.webp',host:'m1',status:'Ended',scheduledFor:at(-2,0),startedAt:at(-2,0),endedAt:at(-2,1),peakListeners:46,giftsEnabled:true,commentsEnabled:true,recording:{id:'rec-priesthood',minutes:58,date:plusDays(-2)}},
 ];
}

export function seedLivestreams():Livestream[]{
 const sun=new Date();sun.setUTCDate(sun.getUTCDate()+((7-sun.getUTCDay())%7||7));sun.setUTCHours(9,0,0,0);
 const wed=new Date();wed.setUTCDate(wed.getUTCDate()+((10-wed.getUTCDay())%7||7));wed.setUTCHours(18,0,0,0);
 return [
  {id:'ls-sunday',title:'Glory Sunday Service',description:'Sunday worship and the Word, streamed on EMI Global’s YouTube channel.',scheduledFor:sun.toISOString(),status:'Scheduled'},
  {id:'ls-midweek',title:'Midweek Service',description:'Midweek teaching and prayer.',scheduledFor:wed.toISOString(),status:'Scheduled'},
 ];
}

// Demo birthdays: two members celebrate today, four more this week, the rest spread across the year.
export function birthdayFor(i:number){const near=[0,0,2,3,5,6];if(i<near.length)return monthDay(near[i]);return monthDay(14+i*17)}
export function withMemberDefaults(m:Member,i:number):Member{const created=new Date(Date.now()-(30+i*41)*day);return {status:i%9===8?'Visitor':'Active',birthday:birthdayFor(i),showBirthday:i%7!==6,email:m.name.toLowerCase().replace(/[^a-z]+/g,'.')+'@example.com',joined:iso(created),...m}}

/** Upgrade older demo data in place. Safe to run on every load. */
export function upgrade(db:Database):boolean{
 let changed=false;
 for(const m of db.members){if((m.role as string)==='Leader'){m.role='Member';changed=true}}
 if(!db.catalogueUpdates?.includes(UPGRADE)){
  db.members=db.members.map((m,i)=>withMemberDefaults(m,i));
  db.reels=db.reels||seedReels();
  db.podcastSessions=db.podcastSessions||seedPodcastSessions();
  db.livestreams=db.livestreams||seedLivestreams();
  db.notifications=db.notifications||[];
  db.birthdaySettings=db.birthdaySettings||{...defaultBirthdaySettings};
  db.catalogueUpdates=[...(db.catalogueUpdates||[]),UPGRADE];
  changed=true;
 }
 if(!db.catalogueUpdates?.includes(UPGRADE2)){
  db.gallery=db.gallery||(db.user.journey.gallery||[]).map(p=>({id:p.id,src:p.src,album:p.album,caption:'',date:new Date().toISOString().slice(0,10)}));
  db.outreachPrograms=db.outreachPrograms||seedOutreach();
  db.storeProducts=db.storeProducts||seedStore();
  db.pastorQuestions=db.pastorQuestions||[...seedQuestions(),...(db.user.journey.questions||[]).map(q=>({id:q.id,topic:q.topic,text:q.text,anonymous:q.anonymous,author:q.anonymous?'':'me',date:q.date,answer:q.answer,answeredAt:q.answer?q.date:undefined,published:!!q.answer}))];
  db.catalogueUpdates=[...(db.catalogueUpdates||[]),UPGRADE2];
  changed=true;
 }
 if(!db.catalogueUpdates?.includes('menorah-3-v3')){
  const today=celebrants(db,0).filter(c=>!c.isMe);const y=new Date().getFullYear();
  db.birthdayWishes=db.birthdayWishes||today.flatMap((c,i)=>[{id:'w'+i+'a',celebrant:c.id,year:y,author:'m4',text:'Happy birthday '+firstName(c.name)+'! May God enlarge your coast this year.',date:new Date().toISOString(),replies:[{id:'w'+i+'r',author:c.id,text:'Amen! Thank you so much.',date:new Date().toISOString()}]},{id:'w'+i+'b',celebrant:c.id,year:y,author:'m7',text:'Celebrating you today. Grace upon grace!',date:new Date().toISOString(),replies:[]}]);
  db.catalogueUpdates=[...(db.catalogueUpdates||[]),'menorah-3-v3'];changed=true;
 }
 return changed;
}

const nameOf=(db:Database,id:string)=>id==='me'?db.user.name:db.members.find(m=>m.id===id)?.name||id;
export const firstName=(n:string)=>n.trim().split(/\s+/)[0]||n;

export interface Celebrant {id:string;name:string;date:string;inDays:number;isMe:boolean;visible:boolean}
/** Everyone with a birthday, nearest first. `visible` is false for members who keep their birthday private. */
export function celebrants(db:Database,withinDays=366):Celebrant[]{
 const today=new Date(todayISO()+'T00:00:00Z');
 const list:Celebrant[]=db.members.filter(m=>m.birthday&&m.status!=='Inactive'&&m.status!=='Suspended').map(m=>({id:m.id,name:m.name,date:m.birthday!.slice(-5),isMe:false,visible:m.showBirthday!==false,inDays:0}));
 const mine=db.user.journey.birthday;if(mine)list.push({id:'me',name:db.user.name,date:mine.slice(-5),isMe:true,visible:true,inDays:0});
 for(const c of list){let next=new Date(today.getUTCFullYear()+'-'+c.date+'T00:00:00Z');if(isNaN(+next))continue;if(next<today)next=new Date((today.getUTCFullYear()+1)+'-'+c.date+'T00:00:00Z');c.inDays=Math.round((+next-+today)/day)}
 return list.filter(c=>c.inDays<=withinDays).sort((a,b)=>a.inDays-b.inDays||a.name.localeCompare(b.name));
}
export const birthdayMessage=(db:Database,name:string)=>(db.birthdaySettings||defaultBirthdaySettings).message.replaceAll('{name}',firstName(name));

/**
 * Daily automations. Runs once per calendar day, the first time anyone opens the app.
 * - Birthdays: posts a celebration notification for everyone celebrating today (public ones to all, private ones only to the person),
 *   and reminds admins of upcoming birthdays.
 * - Podcasts: reminds members about sessions starting within 24 hours.
 */
export function runDailyAutomations(db:Database,now=new Date()):boolean{
 const today=iso(now),settings=db.birthdaySettings||(db.birthdaySettings={...defaultBirthdaySettings});
 db.notifications=db.notifications||[];
 if(settings.lastRun===today)return false;
 const add=(n:Omit<AppNotification,'id'|'date'|'read'>)=>{const id=n.kind+':'+today+':'+(n.link?.id||n.title);if(db.notifications!.some(x=>x.id===id))return;db.notifications!.unshift({...n,id,date:now.toISOString(),read:[]})};
 if(settings.automatic){
  for(const c of celebrants(db,0)){
   add({kind:'birthday',title:(c.isMe?'Happy birthday, ':'Celebrating ')+firstName(c.name)+(c.isMe?'!':' today'),body:birthdayMessage(db,c.name)+' ('+settings.scripture+')',audience:c.visible?'Everyone':c.id,link:{name:'birthday',id:c.id}});
  }
  const soon=celebrants(db,settings.remindAdminsDaysBefore).filter(c=>c.inDays>0&&!c.isMe);
  if(soon.length)add({kind:'reminder',title:soon.length+' birthday'+(soon.length>1?'s':'')+' coming up',body:soon.map(c=>firstName(c.name)+' in '+c.inDays+' day'+(c.inDays>1?'s':'')).join(' · '),audience:'Admins',link:{name:'admin',id:'Birthdays'}});
 }
 for(const p of db.podcastSessions||[]){const t=+new Date(p.scheduledFor)-+now;if(p.status==='Scheduled'&&t>0&&t<day)add({kind:'podcast',title:p.title+' starts soon',body:new Date(p.scheduledFor).toLocaleString('en-GH',{weekday:'short',hour:'2-digit',minute:'2-digit'})+' · Tap to see the podcast schedule.',audience:'Everyone',link:{name:'live',id:p.id}})}
 settings.lastRun=today;
 db.notifications=db.notifications.slice(0,80);
 return true;
}

/** Notifications this user may see, newest first. */
export function inbox(db:Database,role:string|null){
 return (db.notifications||[]).filter(n=>n.audience==='Everyone'||(n.audience==='Admins'&&role==='Admin')||n.audience==='me');
}
export const unreadCount=(db:Database,role:string|null)=>inbox(db,role).filter(n=>!n.read.includes('me')).length;
export {nameOf as memberName};

/** A podcast can never be live with nobody on stage: end it and keep the recording. */
export function closeEmptyLive(db:Database):boolean{
 const room=db.rooms?.find(r=>r.id==='live');const live=(db.podcastSessions||[]).filter(p=>p.status==='Live');
 let fixed=false;for(const r of db.rooms||[]){if(r.id!=='live'&&r.speakers.length===0){const h=r.listeners.find(x=>x!=='me')||'m0';r.speakers=[h];r.listeners=r.listeners.filter(x=>x!==h);fixed=true}}
 if(!live.length){if(room&&room.speakers.length===0){room.speakers=['m0'];return true}return fixed}
 if(room&&room.speakers.length>0)return fixed;
 const now=new Date().toISOString();
 for(const p of live){p.status='Ended';p.endedAt=now;p.peakListeners=Math.max(p.peakListeners||0,room?.listeners.length||0);const mins=p.startedAt?Math.max(1,Math.round((Date.parse(now)-Date.parse(p.startedAt))/60000)):1;if(!p.recording)p.recording={id:Math.random().toString(36).slice(2),minutes:mins,date:now.slice(0,10)}}
 return true;
}
