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
 {id:'100',tokens:100,usdCents:100,bonus:0,badge:''},
 {id:'210',tokens:210,usdCents:200,bonus:5,badge:''},
 {id:'525',tokens:525,usdCents:500,bonus:5,badge:''},
 {id:'1100',tokens:1100,usdCents:1000,bonus:10,badge:'Popular'},
 {id:'2240',tokens:2240,usdCents:2000,bonus:12,badge:''},
 {id:'2875',tokens:2875,usdCents:2500,bonus:15,badge:''},
 {id:'6000',tokens:6000,usdCents:5000,bonus:20,badge:''},
 {id:'12500',tokens:12500,usdCents:10000,bonus:25,badge:'Best value'},
 {id:'26000',tokens:26000,usdCents:20000,bonus:30,badge:''},
 {id:'65000',tokens:65000,usdCents:50000,bonus:30,badge:''},
 {id:'132000',tokens:132000,usdCents:100000,bonus:32,badge:''},
 {id:'330000',tokens:330000,usdCents:250000,bonus:32,badge:''},
] as const;
export const PRIORITY_COST=20, PRIORITY_SECONDS=60;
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
