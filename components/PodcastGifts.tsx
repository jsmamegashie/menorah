'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,Check,Coins,Gift,History,Plus,ShieldCheck,Sparkles,X} from 'lucide-react';
import type {Database,PodcastGiftEvent,Room} from '@/lib/types';
import {service,uid} from '@/lib/service';
import {addDemoTokens,GIFT_CATALOG,giftLabel,sendDemoGift,TOKEN_PACKS,tokenBalance,usd} from '@/lib/podcast-gifts';

const memberName=(db:Database,id:string)=>id==='me'?db.user.name:db.members.find(m=>m.id===id)?.name||'Speaker';
type Sheet='gifts'|'tokens'|'history';
export function WalletTrigger({db,room,joined=false,iconOnly=false}:{db:Database;room?:Room;joined?:boolean;iconOnly?:boolean}){
 const [sheet,setSheet]=useState<Sheet|null>(null),[celebration,setCelebration]=useState<PodcastGiftEvent|null>(null);
 useEffect(()=>{if(!celebration)return;const timer=setTimeout(()=>setCelebration(null),iconOnly?3000:4000);return()=>clearTimeout(timer)},[celebration,iconOnly]);
 return <>
 <div className={iconOnly?'live-dock-gift':'podcast-wallet-actions '+(!room?'lobby-wallet':'')}>
 {room&&<button className={iconOnly?"live-dock-button live-gift-icon":"podcast-gift-trigger"} aria-label="Send gift" title="Send gift" onClick={()=>setSheet('gifts')} ><Gift size={iconOnly?23:19}/>{!iconOnly&&<span>Send gift</span>}</button>}
 {!iconOnly&&<button className="token-wallet-trigger" aria-label="Token wallet" onClick={()=>setSheet('tokens')}><span className="token-coin"><Coins size={17}/></span><strong>{tokenBalance(db).toLocaleString()}</strong><span>tokens</span><Plus size={16}/></button>}
 </div>
 {celebration&&!iconOnly&&<div className={'gift-celebration'+(iconOnly?' live-gift-toast':'')} role="status" key={celebration.id}><span className="gift-celebration-icon">{GIFT_CATALOG.find(g=>g.id===celebration.giftId)?.icon}</span><div><strong>{giftLabel(celebration.giftId)} sent!</strong><small>{memberName(db,celebration.recipient)} honoured · {celebration.tokens} tokens to the ministry</small></div><button aria-label="Dismiss gift confirmation" onClick={()=>setCelebration(null)}><X size={17}/></button></div>}
 {sheet&&<GiftSheet db={db} room={room} joined={joined} initial={sheet} close={()=>setSheet(null)} onGift={event=>{if(!iconOnly)setCelebration(event);setSheet(null)}}/>}
 </>
}
function GiftSheet({db,room,joined,initial,close,onGift}:{db:Database;room?:Room;joined:boolean;initial:Sheet;close:()=>void;onGift:(event:PodcastGiftEvent)=>void}){
 const dialog=useRef<HTMLDialogElement>(null);
 const [tab,setTab]=useState<Sheet>(initial),[giftId,setGiftId]=useState<string>('rose'),[packId,setPackId]=useState<string>('100'),[recipient,setRecipient]=useState(room?.speakers.find(id=>id!=='me')||''),[status,setStatus]=useState('');
 const balance=tokenBalance(db),gift=GIFT_CATALOG.find(g=>g.id===giftId)!,pack=TOKEN_PACKS.find(p=>p.id===packId)!;
 const speakers=(room?.speakers||[]).filter(id=>id!=='me');
 useEffect(()=>{const el=dialog.current;if(el&&!el.open)el.showModal();return()=>{if(el?.open)el.close()}},[]);
 const buy=()=>{try{let success=false;service.mutate(d=>{success=!!addDemoTokens(d,pack.id,uid(),new Date().toISOString())});setStatus(success?pack.tokens+' demo tokens added. No money charged.':'Unable to add tokens.')}catch{setStatus('Unable to save tokens. Please try again.')}};
 const send=()=>{if(!room)return;if(!joined){setStatus('Tap the headphones to join the room first, then send your gift.');return}if(!recipient){setStatus('There is no speaker on stage to receive a gift yet.');return}try{let sent:PodcastGiftEvent|null=null;service.mutate(d=>{sent=sendDemoGift(d,room.id,recipient,gift.id,uid(),new Date().toISOString())});if(sent)onGift(sent);else setStatus('Gift not sent. Check your balance and that the speaker is still on stage.')}catch{setStatus('Unable to save your gift. Please try again.')}};
 const switchTab=(t:Sheet)=>{setStatus('');setTab(t)};
 return <dialog ref={dialog} className="podcast-gift-dialog" aria-labelledby="podcast-gift-heading" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
 <div className="podcast-gift-sheet">
 <div className="gift-sheet-handle"/>
 <header className="gift-sheet-head"><div><span className="gift-sheet-kicker"><ShieldCheck size={12}/> DEMO MODE</span><h2 id="podcast-gift-heading">{tab==='gifts'?'Send a gift':tab==='tokens'?'Fund wallet':'Wallet activity'}</h2></div><button className="gift-sheet-close" onClick={close} aria-label="Close gift shop"><X size={21}/></button></header>
 <div className="gift-balance"><span className="gift-big-coin"><Coins size={25}/></span><div><small>Available balance</small><strong>{balance.toLocaleString()} <span>tokens</span></strong></div>{tab==='gifts'&&<button className="gift-fund-wallet" onClick={()=>switchTab('tokens')}><Plus size={15}/> Fund wallet</button>}<button onClick={()=>switchTab('history')} aria-label="Wallet activity"><History size={20}/></button></div>
 {tab==='gifts'&&<>
 <label className="gift-recipient">Honour a speaker<select aria-label="Gift recipient" value={recipient} onChange={e=>setRecipient(e.target.value)}>{speakers.map(id=><option value={id} key={id}>{memberName(db,id)}</option>)}</select></label>
 <div className="gift-shop-grid" role="group" aria-label="Choose a gift">{GIFT_CATALOG.map(g=><button key={g.id} className={'gift-choice gift-tone-'+g.tone+(g.id===giftId?' selected':'')} aria-pressed={g.id===giftId} onClick={()=>{setGiftId(g.id);setStatus('')}}><span className="gift-art">{g.icon}</span><strong>{g.name}</strong><small><Coins size={13}/> {g.tokens}</small>{giftId===g.id&&<span className="gift-check"><Check size={12}/></span>}</button>)}</div>
 <div className="gift-selection-summary"><span>{gift.name} · {gift.tokens} tokens</span><span>{balance>=gift.tokens?'Remaining '+(balance-gift.tokens):'Need '+(gift.tokens-balance)+' more'}</span></div>
 <button className="gift-primary" disabled={balance<gift.tokens||!joined||!speakers.includes(recipient)} onClick={send}><Gift size={18}/> Send {gift.name} · {gift.tokens}</button>
 </>}
 {tab==='tokens'&&<>
 <h3 className="gift-subheading">Choose a token pack</h3>
 <div className="token-grid" role="group" aria-label="Token packs">{TOKEN_PACKS.map(p=><button key={p.id} className={'token-card'+(p.badge?' featured':'')+(p.id===packId?' selected':'')} aria-pressed={p.id===packId} onClick={()=>{setPackId(p.id);setStatus('')}}>{p.badge&&<span className="token-badge">{p.badge}</span>}<span className="token-card-coin"><Coins size={30}/></span><strong className="token-card-amount">{p.tokens.toLocaleString('en-US')}</strong>{p.bonus>0?<span className="token-card-bonus">+{p.bonus}% bonus</span>:<span className="token-card-bonus none">&nbsp;</span>}<span className="token-card-price">{usd(p.usdCents).replace('.00','')}</span><span className="token-card-buy">{p.id===packId?<><Check size={15}/> Selected</>:'Buy'}</span></button>)}</div>
 <button className="gift-primary" onClick={buy}>Simulate purchase · {usd(pack.usdCents)}</button>
 {room&&joined&&<button className="gift-text-action" onClick={()=>switchTab('gifts')}><ArrowLeft size={15}/> Back to gifts</button>}
 </>}
 {tab==='history'&&<><div className="token-history">{[...(db.user.tokenTransactions||[])].reverse().map(t=><div key={t.id} className="token-history-row"><span className="token-coin">{t.kind==='purchase'?<Plus size={19}/>:<Gift size={18}/>}</span><div className="grow"><strong>{t.kind==='purchase'?'Demo token top-up':t.kind==='priority'?'Priority message':giftLabel(t.giftId||'')+' to '+memberName(db,t.recipient||'')}</strong><small>{new Date(t.date).toLocaleDateString('en-GH')}{t.usdCents?' · '+usd(t.usdCents)+' simulated':''}</small></div><strong className={t.kind==='purchase'?'credit':''}>{t.kind==='purchase'?'+':'−'}{t.tokens}</strong></div>)}{!(db.user.tokenTransactions||[]).length&&<p>No wallet activity yet.</p>}</div><button className="gift-text-action" onClick={()=>switchTab(initial)}><ArrowLeft size={15}/> Back</button></>}
 {status&&<p role="status" className="gift-status">{status}</p>}
 <p className="gift-demo-note"><ShieldCheck size={14}/> Demo only. Gifts honour the speaker; offerings go to the ministry, not individuals. No money is charged.</p>
 </div></dialog>
}
export function RoomGiftActivity({room,db}:{room:Room;db:Database}){
 const events=room.gifts||[];
 if(!events.length)return null;
 const total=events.reduce((n,e)=>n+e.tokens,0);
 return <section className="room-gift-activity" aria-label="Room gift activity"><div className="room-gift-heading"><h2><Sparkles size={16}/> Ministry gifts</h2><span><Coins size={14}/> {total} tokens</span></div><div className="room-gift-list">{events.slice().reverse().slice(0,5).map(e=><div className="room-gift-event" key={e.id}><span className="room-gift-emoji">{GIFT_CATALOG.find(g=>g.id===e.giftId)?.icon||'🎁'}</span><div><strong>{memberName(db,e.sender)} <span>sent {giftLabel(e.giftId)}</span></strong><small>To {memberName(db,e.recipient)}</small></div><b>{e.tokens}</b></div>)}</div></section>
}
