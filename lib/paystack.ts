// Paystack checkout hook. When NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY is set, the real Paystack popup opens
// (card and mobile money are entered on Paystack, never in this app). Without a key the app runs in demo mode.
type PaystackResult={ok:true;reference:string;demo:boolean}|{ok:false;reason:'closed'|'error'};
declare global{interface Window{PaystackPop?:{setup:(o:Record<string,unknown>)=>{openIframe:()=>void}}}}
export const paystackKey=process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY||'';
export const paystackLive=!!paystackKey;
function loadScript():Promise<void>{return new Promise((res,rej)=>{if(window.PaystackPop)return res();const s=document.createElement('script');s.src='https://js.paystack.co/v1/inline.js';s.onload=()=>res();s.onerror=()=>rej(new Error('load'));document.head.appendChild(s)})}
export async function payWithPaystack({email,amountGhs,reference,metadata}:{email:string;amountGhs:number;reference:string;metadata?:Record<string,unknown>}):Promise<PaystackResult>{
 if(!paystackLive){await new Promise(r=>setTimeout(r,1400));return {ok:true,reference,demo:true}}
 try{await loadScript()}catch{return {ok:false,reason:'error'}}
 return new Promise(resolve=>{const h=window.PaystackPop!.setup({key:paystackKey,email,amount:Math.round(amountGhs*100),currency:'GHS',ref:reference,metadata,callback:(r:{reference:string})=>resolve({ok:true,reference:r.reference,demo:false}),onClose:()=>resolve({ok:false,reason:'closed'})});h.openIframe()})
}
