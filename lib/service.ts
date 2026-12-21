import {raveCourse} from './rave-course';
import {catalogue, type EmiVideo} from './emi-catalogue'; import {seed,journeySeed} from './seed'; import type {Database,Role,Kind,Content,Message,UserState,Bible,ActivityKind} from './types';
const KEY='menorah-demo-v1', ROLE='menorah-role-v1'; let bus:BroadcastChannel|null=null; let current:Database|null=null; const listeners=new Set<()=>void>(); const initial=seed();
export const uid=()=>crypto.randomUUID();
export const toggle=(xs:string[],id:string)=>xs.includes(id)?xs.filter(x=>x!==id):[...xs,id];
function notify(){listeners.forEach(l=>l())}
function load(){try{current=JSON.parse(localStorage.getItem(KEY)||'null')||seed();current!.user.journey={...journeySeed(),...current!.user.journey};if(!current!.catalogueUpdates?.includes('rave-connect-v1')){if(!current!.content.paths.some(p=>p.id===raveCourse.id))current!.content.paths.unshift(structuredClone(raveCourse));current!.catalogueUpdates=[...(current!.catalogueUpdates||[]),'rave-connect-v1'];localStorage.setItem(KEY,JSON.stringify(current))}}catch{current=seed()} }
function connect(){if(typeof window==='undefined')return;if(!current)load();if(!bus&&'BroadcastChannel'in window){bus=new BroadcastChannel(KEY);bus.onmessage=()=>{load();notify()}}}
export interface DataService {videos():readonly EmiVideo[];snapshot():Database;subscribe(fn:()=>void):()=>void;mutate(fn:(db:Database)=>void):void;profile(fn:(u:UserState)=>void):void;recordActivity(kind:ActivityKind,id:string):void;role():R¶»§q«^