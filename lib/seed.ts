import {raveCourse} from './rave-course';
import type {Database,Content,Member,Kind,JourneyData} from './types';
const now=new Date(), stamp=(d:number)=>new Date(now.getTime()+d*86400000).toISOString().slice(0,10);
const nameList=['Ama Nartey','Kwame Tettey','Adjoa Mensima','Kofi Adjei','Akosua Tawia','Yaw Kumi','Abena Asiedu','Kojo Badu','Efua Lartey','Nana Ayisi','Esi Dankwa','Fiifi Ofori','Afia Mireku','Kwaku Aboagye','Araba Sarpong','Nii Kotei','Aba Quansah','Kwesi Osei','Akua Biney','Yaa Asamoah'];
const members:Member[]=nameList.map((name,i)=>({id:'m'+i,name,role:i===0?'Leader':i===1?'Admin':'Member'}));
const make=(id:string,title:string,body:string,d=0):Content=>({id,title,body,date:stamp(d),published:true});
const titles=['Faith in the waiting','The quiet work of grace','Rooted in hope','A heart that listens','Courage for the next step','Walking in wisdom','Prayer in ordinary moments','The gift of forgiveness','Serving with joy','Growing together','Purpose in the everyday','A life of generosity'];
const series=['Anchored in Faith','Practising the Way','Life Together'];
const lessons=['Start where you are','Make room for reflection','Put faith into practice'];
const content:Record<Kind,Content[]>={sermons:titles.map((t,i)=>({...make('s'+i,t,'An original teaching about '+t.toLowerCase()+'. Consider a small practical step you can take today to live with greater patience, kindness and trust. This is a fictional teaching for the demonstration.',-i),series:series[Math.floo¶»§q«^