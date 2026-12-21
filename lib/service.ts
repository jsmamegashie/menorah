import {raveCourse} from './rave-course';
import {catalogue, type EmiVideo} from './emi-catalogue'; import {seed,journeySeed} from './seed'; import type {Database,Role,Kind,Content,Message,UserState,Bible,ActivityKind} from './types';
const KEY='menorah-demo-v1', ROLE='menorah-role-v1'; let bus:BroadcastChannel|null=null; let current:Database|null=null; const listeners=new Set<()=>void>(); const initial=seed();
export const uid=()=>crypto.randomUUID();
export const toggle=(xs:string[],id:string)=>xs.includes(id)?xs.filter(x=>x!==id):[...xs,id];
function notify(){listeners.forEach(l=>l())}
function load(){try{current=JSON.parse(localStorage.getItem(KEY)||'null')||seed();current!.user.journey={...journeySeed(),...current!.user.journey};if(!current!.catalogueUpdates?.includes('rave-connect-v1')){if(!current!.content.paths.some(p=>p.id===raveCourse.id))current!.content.paths.unshift(structuredClone(raveCourse));current!.catalogueUpdates=[...(current!.catalogueUpdates||[]),'rave-connect-v1'];localStorage.setItem(KEY,JSON.stringify(current))}}catch{current=seed()} }
function connect(){if(typeof window==='undefined')return;if(!current)load();if(!bus&&'BroadcastChannel'in window){bus=new BroadcastChannel(KEY);bus.onmessage=()=>{load();notify()}}}
export interface DataService {videos():readonly EmiVideo[];snapshot():Database;subscribe(fn:()=>void):()=>void;mutate(fn:(db:Database)=>void):void;profile(fn:(u:UserState)=>void):void;recordActivity(kind:ActivityKind,id:string):void;role():Role|null;setRole(role:Role|null):void;reset():void;publish(kind:Kind,item:Content):void;deleteContent(kind:Kind,id:string):void;send(group:string,text:string,reply?:string,image?:string):void;saveFile(id:string,url:string):Promise<void>;file(id:string):Promise<string|null>;removeFile(id:string):Promise<void>;bible(version:string):Promise<Bible>}
function files():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const r=indexedDB.open('menorah-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function put(id:string,file?:Blob){const db=await files();return new Promise<void>((resolve,reject)=>{const tx=db.transaction('files','readwrite');if(file)tx.objectStore('files').put(file,id);else tx.objectStore('files').delete(id);tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)}})}
export const service:DataService={
videos(){return catalogue},
snapshot(){connect();return current||initial},subscribe(fn){connect();listeners.add(fn);const change=(e:StorageEvent)=>{if(e.key===KEY){load();notify()}};window.addEventListener('storage',change);return()=>{listeners.delete(fn);window.removeEventListener('storage',change)}},
mutate(fn){connect();load();const next=structuredClone(current||initial);fn(next);localStorage.setItem(KEY,JSON.stringify(next));current=next;bus?.postMessage('changed');notify()},
profile(fn){this.mutate(d=>fn(d.user))},
recordActivity(kind,id){const date=new Date().toISOString().slice(0,10);this.profile(u=>{const a=u.journey.activity;if(!a.some(x=>x.kind===kind&&x.id===id&&x.date===date))a.push({kind,id,date})})},
role(){if(typeof window==='undefined')return null;return sessionStorage.getItem(ROLE) as Role|null},setRole(role){if(role)sessionStorage.setItem(ROLE,role);else sessionStorage.removeItem(ROLE);notify()},
reset(){current=seed();localStorage.removeItem(KEY);indexedDB.deleteDatabase('menorah-files');bus?.postMessage('changed');notify()},
publish(kind,item){if(this.role()!=='Admin')throw Error('Admin role required');this.mutate(d=>{d.content[kind]=[item,...d.content[kind].filter(x=>x.id!==item.id)]})},
deleteContent(kind,id){if(this.role()!=='Admin')throw Error('Admin role required');this.mutate(d=>{d.content[kind]=d.content[kind].filter(x=>x.id!==id)})},
send(group,text,reply,image){const msg:Message={id:uid(),author:'me',text,reply,image,date:new Date().toISOString(),reactions:[]};this.mutate(d=>{const g=d.groups.find(g=>g.id===group);if(g)g.messages.push(msg)});setTimeout(()=>this.mutate(d=>{const g=d.groups.find(g=>g.id===group);if(g&&g.messages.some(m=>m.id===msg.id))g.messages.push({id:uid(),author:g.members.find(m=>m!=='me')||'m0',text:'Thank you for sharing. We appreciate your contribution!',reply:msg.id,date:new Date().toISOString(),reactions:[]})}),2200)},
async saveFile(id,url){const r=await fetch(url);if(!r.ok)throw Error('Download failed');await put(id,await r.blob());this.profile(u=>{if(!u.downloads.includes(id))u.downloads.push(id)})},
async file(id){const db=await files();return new Promise((resolve,reject)=>{const r=db.transaction('files').objectStore('files').get(id);r.onsuccess=()=>{db.close();resolve(r.result?URL.createObjectURL(r.result):null)};r.onerror=()=>{db.close();reject(r.error)}})},
async removeFile(id){await put(id);this.profile(u=>{u.downloads=u.downloads.filter(x=>x!==id)})},
async bible(version){const r=await fetch('/bible/'+version+'.json');if(!r.ok)throw Error('Bible text unavailable');return r.json()}
};
export const serverSnapshot=()=>initial;
export const visible=(list:Content[])=>list.filter(x=>x.published&&x.date<=new Date().toISOString().slice(0,10));
export interface LiveAudioProvider {join():Promise<void>;requestMic():Promise<boolean>;leave():void}
export class SimulatedAudio implements LiveAudioProvider {private stream:MediaStream|null=null;async join(){} async requestMic(){try{this.stream=await navigator.mediaDevices.getUserMedia({audio:true});return true}catch{return false}} leave(){this.stream?.getTracks().forEach(t=>t.stop());this.stream=null}}
