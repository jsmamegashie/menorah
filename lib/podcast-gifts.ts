import type {Database,PodcastGiftEvent,TokenTransaction} from './types';

export const GIFT_CATALOG = [
 {id:'rose',name:'Rose',icon:'🌹',tokens:15,tone:'rose'},
 {id:'applause',name:'Applause',icon:'👏',tokens:30,tone:'amber'},
 {id:'heart',name:'Golden heart',icon:'💛',tokens:50,tone:'gold'},
 {id:'star',name:'Shining star',icon:'🌟',tokens:75,tone:'lime'},
 {id:'crown',name:'Crown',icon:'👑',tokens:100,tone:'gold'},
 {id:'gem',name:'Diamond',icon:'💎',tokens:150,tone:'blue'},
] as const;
export const TOKEN_PACKS = [
 {id:'100',tokens:100,usdCents:1500},
 {id:'200',tokens:200,usdCents:3000},
 {id:'500',tokens:500,usdCents:7500},
] as const;
export const usd=(cents:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
export function tokenBalance(db:Database){return (db.user.tokenTransactions||[]).reduce((sum,t)=>sum+(t.kind==='purchase'?t.tokens:-t.tokens),0)}
export const giftLabel=(id:string)=>GIFT_CATALOG.find(g=>g.id===id)?.name||'Gift';
export function addDemoTokens(db:Database,packId:string,id:string,date:string):TokenTransaction|null {
 const pack=TOKEN_PACKS.find(p=>p.id===packId);
 if(!pack)return null;
 const ledger=db.user.tokenTransactions??(db.user.tokenTransactions=[]);
 if(ledger.some(t=>t.id===id))return null;
 const tx:TokenTransaction={id,kind:'purchase',tokens:pack.tokens,usdCents:pack.usdCents,date};
 ledger.push(tx);return tx;
}
export function sendDemoGift(db:Database,roomId:string,recipient:string,giftId:string,id:string,date:string):PodcastGiftEvent|null {
 const room=db.rooms.find(r=>r.id===roomId),gift=GIFT_CATALOG.find(g=>g.id===giftId);
 if(!room||!gift||recipient==='me'||!room.speakers.includes(recipient)||(!room.listeners.includes('me')&&!room.speakers.includes('me'))||tokenBalance(db)<gift.tokens)return null;
 const ledger=db.user.tokenTransactions??(db.user.tokenTransactions=[]);
 if(ledger.some(t=>t.id===id))return null;
 const event:PodcastGiftEvent={id,giftId,sender:'me',recipient,tokens:gift.tokens,date};
 ledger.push({id,kind:'gift',tokens:gift.tokens,giftId,recipient,roomId,date});
 (room.gifts??(room.gifts=[])).push(event);
 return event;
}

export const giftChatLabel=(id:string)=>({rose:'a rose',applause:'a clap',heart:'a golden heart',star:'a shining star',crown:'a crown',gem:'a diamond'} as Record<string,string>)[id]||'a gift';
