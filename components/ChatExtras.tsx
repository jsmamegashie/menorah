'use client';
import {useState} from 'react';
const EMOJI:Record<string,string[]>={
 Smileys:['😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇','🙂','😉','😍','🥰','😘','😋','😎','🤩','🥳','😏','😌','🤗','🤭','🤔','😐','😴','😢','😭','😤','😮','😱','🥺','😬','🙄','🤝','👏','🙌','👍','👎','👌','✌️','🤞','💪','🙏','👋','🫶'],
 Faith:['🙏','✝️','⛪','📖','🕊️','🔥','✨','🌟','💡','🕯️','👑','🎶','🎵','🎤','🛐','❤️‍🔥','🌈','☀️','🌿','🌾','🍞','🍷','💧','⛰️'],
 Hearts:['❤️','🧡','💛','💚','💙','💜','🤍','🖤','🤎','💖','💗','💓','💞','💕','💘','💝','❣️','💯'],
 Celebrate:['🎉','🎊','🎂','🎁','🎈','🥂','🍾','🏆','🥇','🌹','💐','🌸','🌻','⭐','🎯','📅','📣','✅'],
};
const svg=(body:string,w=220,h=160)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`);
const font='font-family="Arial Rounded MT Bold,Arial,sans-serif" font-weight="800" text-anchor="middle"';
const gif=(label:string,emoji:string,a:string,b:string)=>svg(`<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="220" height="160" rx="22" fill="url(#g)"/>
<g><circle cx="40" cy="30" r="5" fill="#fff8"><animate attributeName="cy" values="30;20;30" dur="1.4s" repeatCount="indefinite"/></circle><circle cx="185" cy="40" r="4" fill="#fff8"><animate attributeName="cy" values="40;28;40" dur="1.1s" repeatCount="indefinite"/></circle><circle cx="170" cy="130" r="6" fill="#fff6"><animate attributeName="r" values="6;9;6" dur="1.3s" repeatCount="indefinite"/></circle></g>
<text x="110" y="78" font-size="46" text-anchor="middle">${emoji}<animateTransform attributeName="transform" type="scale" values="1;1.12;1" dur="0.9s" repeatCount="indefinite" additive="sum"/></text>
<text x="110" y="132" font-size="26" fill="#fff" ${font}>${label}<animate attributeName="opacity" values="1;.55;1" dur="1.2s" repeatCount="indefinite"/></text>`);
export const GIFS=[gif('AMEN!','🙏','#5b8c2a','#ccfa35'),gif('HALLELUJAH','🙌','#c47b12','#f2c46b'),gif('GLORY!','✨','#6a3fb5','#c49cff'),gif('THANK YOU','💛','#d14b6b','#ffb199'),gif('PRAYING','🕊️','#1f6aa5','#7cc4ff'),gif('CONGRATS','🎉','#b5342a','#ff9a62'),gif('GOOD MORNING','☀️','#d98a00','#ffe08a'),gif('GOD BLESS','❤️','#2e7d5b','#8de0b5'),gif('WELCOME','🤗','#1a5c58','#6fd6c9')];
const sticker=(emoji:string,label:string,c:string)=>svg(`<circle cx="80" cy="70" r="62" fill="#fff" stroke="${c}" stroke-width="6"/><text x="80" y="92" font-size="62" text-anchor="middle">${emoji}</text><rect x="14" y="128" width="132" height="28" rx="14" fill="${c}"/><text x="80" y="148" font-size="15" fill="#fff" ${font}>${label}</text>`,160,160);
export const STICKERS=[sticker('🙏','Praying 4 you','#5b8c2a'),sticker('🙌','Amen!','#c47b12'),sticker('❤️','Love you','#d14b6b'),sticker('📖','Word!','#1f6aa5'),sticker('🔥','On fire','#b5342a'),sticker('🎂','Happy bday','#6a3fb5'),sticker('😂','LOL','#d98a00'),sticker('🤝','Agreed','#2e7d5b'),sticker('⛪','See you Sunday','#1a5c58'),sticker('💯','So true','#b5342a'),sticker('🕊️','Peace','#1f6aa5'),sticker('🎉','Yay!','#c47b12')];
const RKEY='menorah-recent-emoji';
const readRecent=():string[]=>{try{return JSON.parse(localStorage.getItem(RKEY)||'[]')}catch{return []}};
export function ChatPicker({onEmoji,onImage,emojiOnly=false}:{onEmoji:(e:string)=>void;onImage?:(src:string)=>void;emojiOnly?:boolean}){
 const [recent,setRecent]=useState<string[]>(readRecent);
 const [tab,setTab]=useState<'Emoji'|'GIFs'|'Stickers'>('Emoji'),[cat,setCat]=useState(()=>readRecent().length>=8?'Recent':'Smileys');
 const pick=(e:string)=>{onEmoji(e);const next=[e,...recent.filter(x=>x!==e)].slice(0,24);setRecent(next);try{localStorage.setItem(RKEY,JSON.stringify(next))}catch{}};
 const cats:Record<string,string[]>=recent.length?{Recent:recent,...EMOJI}:EMOJI;
 const icon:Record<string,string>={Recent:'🕘',Smileys:'😀',Faith:'🙏',Hearts:'❤️',Celebrate:'🎉'};
 return <div className="cx-panel">
  {!emojiOnly&&<div className="cx-tabs">{(['Emoji','GIFs','Stickers'] as const).map(t=><button type="button" key={t} className={tab===t?'on':''} onClick={()=>setTab(t)}>{t}</button>)}</div>}
  {tab==='Emoji'&&<><div className="cx-cats">{Object.keys(cats).map(c=><button type="button" key={c} className={cat===c?'on':''} onClick={()=>setCat(c)} aria-label={c}><span aria-hidden="true">{icon[c]}</span>{c}</button>)}</div><div className="cx-emoji">{(cats[cat]||cats.Smileys).map(e=><button type="button" key={e} onClick={()=>pick(e)} aria-label={'Add '+e}>{e}</button>)}</div></>}
  {tab==='GIFs'&&<div className="cx-gifs">{GIFS.map((g,i)=><button type="button" key={i} onClick={()=>onImage?.(g)}><img src={g} alt="" /></button>)}</div>}
  {tab==='Stickers'&&<div className="cx-stickers">{STICKERS.map((g,i)=><button type="button" key={i} onClick={()=>onImage?.(g)}><img src={g} alt=""/></button>)}</div>}
 </div>
}
