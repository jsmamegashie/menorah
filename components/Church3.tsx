'use client';
import {payWithPaystack,paystackLive} from '@/lib/paystack';
import React,{useMemo,useState} from 'react';
import {Download,Trash2,ImagePlus,MapPin,CalendarDays,Users,Plus,X,ShoppingBag,BookOpen,NotebookPen,Shirt,Ticket,Package,Search,MessageCircle,CheckCircle2,Send,EyeOff,Eye,Pencil,ChevronRight,Images,Clock,ArrowLeft} from 'lucide-react';
import {service,uid} from '@/lib/service';
import {PASTOR} from '@/lib/menorah3';
import {SoulsProgressCard} from './SoulsProgress';
import type {Database,Role,GalleryPhoto,OutreachProgram,StoreProduct,PastorQuestion,DemoOrder} from '@/lib/types';

type Go=(name:string,id?:string)=>void;
const today=()=>new Date().toISOString().slice(0,10);
const nice=(d:string)=>new Date(d+'T12:00:00').toLocaleDateString('en-GH',{weekday:'short',month:'short',day:'numeric'});
const isAdmin=()=>service.role()==='Admin';
const ALBUMS=['Sunday service','Retreat','Outreach','Youth','Special events','Other'];

/** Shrinks a photo so it fits comfortably in browser storage. */
export function compressImage(file:File,max=1280,quality=.8):Promise<string>{return new Promise((resolve,reject)=>{if(!file.type.startsWith('image/'))return reject(Error('Choose an image file.'));const url=URL.createObjectURL(file);const img=new Image();img.onload=()=>{const scale=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);c.getContext('2d')!.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);resolve(c.toDataURL('image/jpeg',quality))};img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('That image could not be read.'))};img.src=url})}

/* ---------------- Gallery ---------------- */
export function ChurchGallery({db,role,notify}:{db:Database;role:Role|null;notify:(s:string)=>void}){
 const photos=db.gallery||[];const admin=role==='Admin';
 const [album,setAlbum]=useState('All'),[upload,setUpload]=useState(ALBUMS[0]),[caption,setCaption]=useState(''),[busy,setBusy]=useState(false),[open,setOpen]=useState<GalleryPhoto|null>(null);
 const albums=['All',...ALBUMS.filter(a=>photos.some(p=>p.album===a))];
 const list=photos.filter(p=>album==='All'||p.album===album);
 const [pending,setPending]=useState<string[]>([]),[when,setWhen]=useState(today());
 const pick=async(files:FileList|null)=>{if(!files?.length||!isAdmin())return;setBusy(true);const out:string[]=[];for(const f of Array.from(files).slice(0,10-pending.length)){try{out.push(await compressImage(f))}catch(e){notify((e as Error).message);break}}setPending(p=>[...p,...out].slice(0,10));setBusy(false)};
 const save=()=>{if(!pending.length||!isAdmin())return;try{service.mutate(d=>{d.gallery=[...pending.map(src=>({id:uid(),src,album:upload,caption:caption.trim(),date:when||today()})),...(d.gallery||[])]});notify(pending.length+' photo'+(pending.length>1?'s':'')+' saved to '+upload);setPending([]);setCaption('')}catch{notify('Storage is full on this device. Remove some photos and try again.')}};
 const lowData=db.user.journey.lowData;
 return <div className="m3-page">
  <div className="v2-heading"><h1>Photo gallery</h1><p>Moments from services, retreats and outreach.</p></div>
  {admin&&<div className="m3-card"><h3><ImagePlus size={17}/> Add photos</h3><div className="form-grid"><label>Album<select value={upload} onChange={e=>setUpload(e.target.value)}>{ALBUMS.map(a=><option key={a}>{a}</option>)}</select></label><label>Caption (optional)<input value={caption} maxLength={120} onChange={e=>setCaption(e.target.value)}/></label></div><label className="gl-date">Event date<input type="date" value={when} max={today()} onChange={e=>setWhen(e.target.value)}/></label>
  {pending.length>0&&<div className="gl-pending">{pending.map((src,i)=><div key={i}><img src={src} alt={'Selected photo '+(i+1)}/><button aria-label="Remove photo" onClick={()=>setPending(p=>p.filter((_,k)=>k!==i))}><X size={14}/></button></div>)}</div>}
  {pending.length<10&&<label className="m3-upload">{busy?'Preparing photos…':pending.length?'Add more photos':'Choose photos (up to 10)'}<input type="file" accept="image/*" multiple disabled={busy} onChange={e=>{void pick(e.target.files);e.target.value=''}}/></label>}
  <button className="gl-save" disabled={!pending.length||busy} onClick={save}>{pending.length?'Save '+pending.length+' photo'+(pending.length>1?'s':''):'Save to gallery'}</button><p className="muted small">Only admins can add or remove photos. Members can view and download them.</p></div>}
  {albums.length>1&&<div className="m3-chips">{albums.map(a=><button key={a} className={album===a?'selected':''} onClick={()=>setAlbum(a)}>{a}</button>)}</div>}
  {!list.length?<div className="v2-empty"><Images size={32}/><h3>No photos yet</h3><p>{admin?'Add the first photos above.':'Photos from church events will appear here.'}</p></div>:
  <div className="m3-gallery">{list.map(p=><button key={p.id} className="m3-photo" onClick={()=>setOpen(p)} aria-label={'Open photo'+(p.caption?': '+p.caption:'')}>{lowData?<span className="m3-photo-saver">Tap to view</span>:<img src={p.src} alt={p.caption||'Photo from '+p.album} loading="lazy"/>}</button>)}</div>}
  {open&&<div className="m3-lightbox" role="dialog" aria-label="Photo" onClick={()=>setOpen(null)}><div onClick={e=>e.stopPropagation()}><img src={open.src} alt={open.caption||'Photo'}/><div className="m3-lightbox-bar"><span className="grow"><strong>{open.caption||open.album}</strong><small>{open.album} · {nice(open.date)}</small></span><a className="icon-button" href={open.src} download={'menorah-'+open.album.toLowerCase().replace(/\s+/g,'-')+'-'+open.id.slice(0,6)+'.jpg'} aria-label="Download photo"><Download size={20}/></a>{admin&&<button className="icon-button" aria-label="Delete photo" onClick={()=>{if(confirm('Delete this photo for everyone?')){service.mutate(d=>{d.gallery=(d.gallery||[]).filter(x=>x.id!==open.id)});setOpen(null)}}}><Trash2 size={20}/></button>}<button className="icon-button" aria-label="Close" onClick={()=>setOpen(null)}><X size={20}/></button></div></div></div>}
 </div>
}

/* ---------------- Outreach ---------------- */
export function OutreachView({db,go,role,notify}:{db:Database;go:Go;role:Role|null;notify:(s:string)=>void}){
 const list=[...(db.outreachPrograms||[])].sort((a,b)=>(a.status==='Completed'?1:0)-(b.status==='Completed'?1:0)||a.date.localeCompare(b.date));
 const [edit,setEdit]=useState<OutreachProgram|null>(null);const admin=role==='Admin';
 const reached=list.reduce((n,p)=>n+(p.soulsReached||0),0);
 return <div className="m3-page">
  <div className="v2-heading"><h1>Outreach</h1><p>Where the church is going next, and how you can take part.</p></div>
  <SoulsProgressCard db={db}/>
  {admin&&<button className="btn" onClick={()=>setEdit({id:'out-'+uid(),title:'',date:today(),location:'',detail:'',status:'Upcoming'})}><Plus size={17}/> Add outreach</button>}
  {edit&&<OutreachEditor item={edit} onClose={()=>setEdit(null)} notify={notify}/>}
  {!list.length&&<div className="v2-empty"><Users size={32}/><h3>No outreach planned yet</h3></div>}
  {list.map(p=><article className={'m3-outreach '+p.status.toLowerCase()} key={p.id}>
   {p.image&&!db.user.journey.lowData&&<img src={p.image} alt=""/>}
   <div className="m3-outreach-body"><span className="m3-pill">{p.status}</span><h2>{p.title}</h2>
    <p className="m3-meta"><CalendarDays size={14}/> {nice(p.date)} <MapPin size={14}/> {p.location||'Location to be confirmed'}</p>
    <p>{p.detail}</p>{p.soulsReached?<p className="m3-meta"><Users size={14}/> {p.soulsReached} people reached</p>:null}
    {admin&&<div className="studio-session-actions"><button className="text-button" onClick={()=>setEdit(p)}><Pencil size={14}/> Edit</button><button className="text-button" onClick={()=>{if(confirm('Delete this outreach?'))service.mutate(d=>{d.outreachPrograms=(d.outreachPrograms||[]).filter(x=>x.id!==p.id)})}}>Delete</button></div>}
   </div></article>)}
  {reached>0&&<p className="muted small">{reached} people reached through completed outreach this year.</p>}
  <button className="m3-row m3-row-btn" onClick={()=>go('volunteer')}><span className="m3-avatar"><Users size={16}/></span><span className="grow"><strong>Join the outreach team</strong><small>Volunteer with the evangelism department</small></span><ChevronRight size={16}/></button>
  <button className="m3-row m3-row-btn" onClick={()=>go('newbeliever')}><span className="m3-avatar"><Users size={16}/></span><span className="grow"><strong>New believer support</strong><small>Ask for follow-up after giving your life to Christ</small></span><ChevronRight size={16}/></button>
 </div>
}
function OutreachEditor({item,onClose,notify}:{item:OutreachProgram;onClose:()=>void;notify:(s:string)=>void}){
 const [p,setP]=useState(item);
 const save=()=>{if(!p.title.trim())return notify('Add a title');if(!isAdmin())return notify('Only admins can edit outreach');service.mutate(d=>{d.outreachPrograms=[{...p,title:p.title.trim()},...(d.outreachPrograms||[]).filter(x=>x.id!==p.id)]});notify('Outreach saved');onClose()};
 return <div className="m3-card"><div className="m3-dialog-head"><h3>{item.title?'Edit outreach':'New outreach'}</h3><button aria-label="Close" onClick={onClose}><X size={18}/></button></div>
  <label>Title<input value={p.title} onChange={e=>setP({...p,title:e.target.value})}/></label>
  <div className="form-grid"><label>Date<input type="date" value={p.date} onChange={e=>setP({...p,date:e.target.value})}/></label><label>Status<select value={p.status} onChange={e=>setP({...p,status:e.target.value as OutreachProgram['status']})}><option>Upcoming</option><option>Ongoing</option><option>Completed</option></select></label></div>
  <label>Location<input value={p.location} onChange={e=>setP({...p,location:e.target.value})}/></label>
  <label>Details for members<textarea value={p.detail} onChange={e=>setP({...p,detail:e.target.value})}/></label>
  <div className="form-grid"><label>People reached<input type="number" min={0} value={p.soulsReached||0} onChange={e=>setP({...p,soulsReached:Math.max(0,+e.target.value||0)})}/></label><label className="m3-upload small">{p.image?'Change photo':'Add photo'}<input type="file" accept="image/*" onChange={async e=>{const f=e.target.files?.[0];if(f)try{const image=await compressImage(f,900);setP(x=>({...x,image}))}catch(err){notify((err as Error).message)}}}/></label></div>
  <div className="m3-dialog-actions"><button className="btn secondary" onClick={onClose}>Cancel</button><button className="btn" onClick={save}>Save</button></div>
 </div>
}

/* ---------------- EMI store ---------------- */
const catIcon:Record<StoreProduct['category'],typeof BookOpen>={Books:BookOpen,Stationery:NotebookPen,Merchandise:Shirt,Tickets:Ticket,Other:Package};
const ghs=(n:number)=>'GH₵ '+n.toFixed(2).replace(/\.00$/,'');
export function StoreView({db,go}:{db:Database;go:Go}){
 const j=db.user.journey,products=(db.storeProducts||[]).filter(p=>p.active);
 const [step,setStep]=useState<'shop'|'cart'|'checkout'|'paying'|'done'>('shop'),[cat,setCat]=useState('All'),[q,setQ]=useState(''),[added,setAdded]=useState(''),[err,setErr]=useState(''),[doneRef,setDoneRef]=useState('');
 const [form,setForm]=useState({name:db.user.name==='Demo Guest'?'':db.user.name,phone:'',email:'',fulfilment:'Pickup' as 'Pickup'|'Delivery',address:''});
 const lines=products.filter(p=>(j.cart[p.id]||0)>0).map(p=>({p,qty:Math.min(j.cart[p.id],p.stock)}));
 const subtotal=lines.reduce((n,l)=>n+l.p.price*l.qty,0),count=lines.reduce((n,l)=>n+l.qty,0);
 const deliveryFee=form.fulfilment==='Delivery'&&!lines.every(l=>l.p.category==='Tickets')?25:0,total=subtotal+deliveryFee;
 const set=(id:string,qty:number)=>service.profile(u=>{if(qty<=0)delete u.journey.cart[id];else u.journey.cart[id]=qty});
 const add=(p:StoreProduct)=>{const cur=j.cart[p.id]||0;if(cur>=p.stock)return;set(p.id,cur+1);setAdded(p.name);setTimeout(()=>setAdded(''),1400)};
 const cats=['All',...Array.from(new Set(products.map(p=>p.category)))];
 const shown=products.filter(p=>(cat==='All'||p.category===cat)&&(p.name+p.description).toLowerCase().includes(q.toLowerCase()));
 const validEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
 const canPay=form.name.trim()&&form.phone.replace(/\D/g,'').length>=9&&validEmail&&(form.fulfilment==='Pickup'||form.address.trim().length>5)&&lines.length>0;
 const pay=async()=>{if(!canPay){setErr('Please complete your details.');return}setErr('');setStep('paying');const reference='EMI-'+Date.now().toString(36).toUpperCase();
  const res=await payWithPaystack({email:form.email.trim(),amountGhs:total,reference,metadata:{name:form.name,phone:form.phone,items:lines.map(l=>l.p.name+' x'+l.qty).join(', ')}});
  if(!res.ok){setStep('checkout');setErr(res.reason==='closed'?'Payment was cancelled. Your cart is saved.':'Could not reach Paystack. Check your connection and try again.');return}
  service.mutate(d=>{const u=d.user.journey;for(const l of lines){const sp=(d.storeProducts||[]).find(x=>x.id===l.p.id);if(sp)sp.stock=Math.max(0,sp.stock-l.qty)}u.orders.unshift({id:uid(),date:today(),items:lines.map(l=>({name:l.p.name,quantity:l.qty,price:l.p.price})),subtotal,deliveryFee,total,status:'Paid',reference:res.reference,fulfilment:form.fulfilment,customer:{name:form.name.trim(),phone:form.phone.trim(),email:form.email.trim(),address:form.fulfilment==='Delivery'?form.address.trim():undefined},paidWith:res.demo?'Paystack (demo)':'Paystack'});u.cart={}});
  setDoneRef(res.reference);setStep('done')};
 const Steps=()=><div className="st-steps">{['Cart','Details','Pay'].map((s,i)=><span key={s} className={(step==='cart'&&i===0)||(step==='checkout'&&i<=1)||(step==='paying'&&i<=2)?'on':''}><b>{i+1}</b>{s}</span>)}</div>;
 if(step==='done')return <div className="st-page st-done"><span className="st-done-icon"><CheckCircle2 size={44}/></span><h1>Payment successful</h1><p>Thank you! Your order is confirmed.</p><div className="st-ref"><small>Reference</small><strong>{doneRef}</strong></div>{!paystackLive&&<p className="st-note">Demo mode: no money was charged. Paystack will process real payments once it is connected.</p>}<button className="st-primary" onClick={()=>go('orders')}>View my orders</button><button className="st-ghost" onClick={()=>setStep('shop')}>Continue shopping</button></div>;
 if(step==='paying')return <div className="st-page st-done"><span className="duel-spin"/><h1>Connecting to Paystack…</h1><p>Complete the payment in the Paystack window.</p></div>;
 if(step==='cart')return <div className="st-page"><div className="st-top"><button className="wg-icon" aria-label="Back to store" onClick={()=>setStep('shop')}><ArrowLeft size={18}/></button><h1>Your cart</h1></div><Steps/>
  {!lines.length?<div className="v2-empty"><ShoppingBag size={32}/><h3>Your cart is empty</h3><button className="st-primary" onClick={()=>setStep('shop')}>Browse the store</button></div>:<>
  <div className="st-lines">{lines.map(({p,qty})=><div className="st-line" key={p.id}><div className="st-thumb">{p.image&&!j.lowData?<img src={p.image} alt=""/>:<Package size={22}/>}</div><div className="grow"><strong>{p.name}</strong><small>{ghs(p.price)} each</small><div className="v2-quantity"><button aria-label={'Remove one '+p.name} onClick={()=>set(p.id,qty-1)}>−</button><span>{qty}</span><button aria-label={'Add one '+p.name} disabled={qty>=p.stock} onClick={()=>set(p.id,qty+1)}>+</button></div></div><div className="st-line-end"><strong>{ghs(p.price*qty)}</strong><button aria-label={'Remove '+p.name} onClick={()=>set(p.id,0)}><Trash2 size={16}/></button></div></div>)}</div>
  <div className="st-summary"><span>Subtotal</span><strong>{ghs(subtotal)}</strong></div>
  <button className="st-primary" onClick={()=>setStep('checkout')}>Checkout · {ghs(subtotal)}</button></>}</div>;
 if(step==='checkout')return <div className="st-page"><div className="st-top"><button className="wg-icon" aria-label="Back to cart" onClick={()=>setStep('cart')}><ArrowLeft size={18}/></button><h1>Checkout</h1></div><Steps/>
  <section className="st-card"><h3>Your details</h3><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Full name" aria-label="Full name" autoComplete="name"/><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="Phone number" inputMode="tel" aria-label="Phone number" autoComplete="tel"/><input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="Email (for your receipt)" inputMode="email" aria-label="Email" autoComplete="email"/></section>
  <section className="st-card"><h3>How would you like to get it?</h3><div className="st-choice">{(['Pickup','Delivery'] as const).map(f=><button key={f} className={form.fulfilment===f?'on':''} onClick={()=>setForm({...form,fulfilment:f})}><strong>{f==='Pickup'?'Pick up at church':'Delivery'}</strong><small>{f==='Pickup'?'Free · after service':'GH₵ 25 · within Accra'}</small></button>)}</div>{form.fulfilment==='Delivery'&&<textarea value={form.address} onChange={e=>setForm({...form,address:e.target.value})} placeholder="Delivery address and landmark" aria-label="Delivery address"/>}</section>
  <section className="st-card"><h3>Order summary</h3>{lines.map(({p,qty})=><div className="st-row" key={p.id}><span>{p.name} × {qty}</span><span>{ghs(p.price*qty)}</span></div>)}<div className="st-row"><span>Delivery</span><span>{deliveryFee?ghs(deliveryFee):'Free'}</span></div><div className="st-row total"><span>Total</span><span>{ghs(total)}</span></div></section>
  {err&&<p className="st-err">{err}</p>}
  <button className="st-pay" disabled={!canPay} onClick={()=>void pay()}>Pay {ghs(total)} with Paystack</button>
  <p className="st-note">Card and mobile money are entered securely on Paystack. {paystackLive?'':'Demo mode: no money will be charged.'}</p></div>;
 return <div className="st-page">
  <div className="st-hero"><div><small>EMI GLOBAL</small><h1>EMI store</h1><p>Books, resources, merch and event tickets.</p></div><button className="st-cart-btn" aria-label={'Open cart, '+count+' items'} onClick={()=>setStep('cart')}><ShoppingBag size={20}/>{count>0&&<b>{count}</b>}</button></div>
  <label className="ap-search"><Search size={16}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search the store" aria-label="Search the store"/></label>
  <div className="ap-chips">{cats.map(c=><button key={c} className={cat===c?'on':''} onClick={()=>setCat(c)}>{c}</button>)}</div>
  {!products.length&&<div className="v2-empty"><ShoppingBag size={32}/><h3>The store is closed</h3><p>Check back soon.</p></div>}
  <div className="st-grid">{shown.map(p=>{const Icon=catIcon[p.category]||Package,inCart=j.cart[p.id]||0,out=p.stock<=0;return <article className="st-product" key={p.id}>
   <div className="st-art">{p.image&&!j.lowData?<img src={p.image} alt=""/>:<Icon size={30}/>}{out&&<span className="st-badge">Sold out</span>}{!out&&p.stock<=5&&<span className="st-badge low">Only {p.stock} left</span>}</div>
   <div className="st-body"><small>{p.category}</small><h3>{p.name}</h3><strong>{ghs(p.price)}</strong>
   <button className={'st-add'+(inCart?' in':'')} disabled={out||inCart>=p.stock} onClick={()=>add(p)}>{out?'Sold out':inCart?<><CheckCircle2 size={15}/> In cart ({inCart})</>:<><Plus size={15}/> Add to cart</>}</button></div></article>})}</div>
  {added&&<div className="st-toast">{added} added to cart</div>}
  {count>0&&<button className="st-cartbar" onClick={()=>setStep('cart')}><ShoppingBag size={18}/><span className="grow">{count} item{count>1?'s':''} · {ghs(subtotal)}</span><span>View cart</span><ChevronRight size={16}/></button>}
  <button className="m3-row m3-row-btn" onClick={()=>go('orders')}><span className="m3-avatar"><ShoppingBag size={16}/></span><span className="grow"><strong>My orders</strong><small>{j.orders.length} order{j.orders.length===1?'':'s'}</small></span><ChevronRight size={16}/></button>
 </div>
}
export function StoreAdmin({db,notify}:{db:Database;notify:(s:string)=>void}){
 const [edit,setEdit]=useState<StoreProduct|null>(null);const products=db.storeProducts||[],orders=db.user.journey.orders;
 const save=()=>{if(!edit)return;if(!edit.name.trim())return notify('Add a product name');if(!(edit.price>=0))return notify('Enter a valid price');if(!isAdmin())return;service.mutate(d=>{d.storeProducts=[{...edit,name:edit.name.trim()},...(d.storeProducts||[]).filter(p=>p.id!==edit.id)]});setEdit(null);notify('Product saved')};
 const setStatus=(o:DemoOrder,status:NonNullable<DemoOrder['status']>)=>service.profile(u=>{const x=u.journey.orders.find(y=>y.id===o.id);if(x)x.status=status});
 const revenue=orders.filter(o=>o.status!=='Cancelled').reduce((n,o)=>n+o.total,0);
 return <div className="m3-admin-block">
  <div className="between"><h2>EMI store</h2><button className="btn" onClick={()=>setEdit({id:'p-'+uid(),name:'',description:'',price:0,category:'Merchandise',stock:10,active:true})}><Plus size={17}/> Add product</button></div>
  <div className="m3-tiles"><div className="m3-tile"><strong>{products.filter(p=>p.active).length}</strong><span>Products on sale</span></div><div className="m3-tile"><strong>{orders.length}</strong><span>Orders</span></div><div className="m3-tile"><strong>{ghs(revenue)}</strong><span>Order value (test)</span></div><div className="m3-tile"><strong>{products.filter(p=>p.stock<=5).length}</strong><span>Low stock</span></div></div>
  {edit&&<div className="m3-card"><div className="m3-dialog-head"><h3>{products.some(p=>p.id===edit.id)?'Edit product':'New product'}</h3><button aria-label="Close" onClick={()=>setEdit(null)}><X size={18}/></button></div>
   <label>Name<input value={edit.name} onChange={e=>setEdit({...edit,name:e.target.value})}/></label><label>Description<textarea value={edit.description} onChange={e=>setEdit({...edit,description:e.target.value})}/></label>
   <div className="form-grid"><label>Price (GH₵)<input type="number" min={0} step="0.5" value={edit.price} onChange={e=>setEdit({...edit,price:+e.target.value})}/></label><label>Stock<input type="number" min={0} value={edit.stock} onChange={e=>setEdit({...edit,stock:Math.max(0,+e.target.value||0)})}/></label></div>
   <div className="form-grid"><label>Category<select value={edit.category} onChange={e=>setEdit({...edit,category:e.target.value as StoreProduct['category']})}>{Object.keys(catIcon).map(c=><option key={c}>{c}</option>)}</select></label><label className="m3-upload small">{edit.image?'Change image':'Add image'}<input type="file" accept="image/*" onChange={async e=>{const f=e.target.files?.[0];if(f)try{const image=await compressImage(f,800);setEdit(x=>x&&{...x,image})}catch(err){notify((err as Error).message)}}}/></label></div>
   <label className="choice"><input type="checkbox" checked={edit.active} onChange={e=>setEdit({...edit,active:e.target.checked})}/> Show in store</label>
   <div className="m3-dialog-actions"><button className="btn secondary" onClick={()=>setEdit(null)}>Cancel</button><button className="btn" onClick={save}>Save product</button></div></div>}
  <h3>Products</h3>
  {products.map(p=>{const Icon=catIcon[p.category]||Package;return <div className="m3-row" key={p.id}><span className="m3-avatar">{p.image?<img src={p.image} alt="" className="m3-avatar-img"/>:<Icon size={16}/>}</span><span className="grow"><strong>{p.name}</strong><small>{ghs(p.price)} · {p.stock} in stock · {p.active?'On sale':'Hidden'}</small></span><button className="icon-button" aria-label={p.active?'Hide '+p.name:'Show '+p.name} onClick={()=>service.mutate(d=>{const x=d.storeProducts?.find(y=>y.id===p.id);if(x)x.active=!x.active})}>{p.active?<Eye size={17}/>:<EyeOff size={17}/>}</button><button className="text-button" onClick={()=>setEdit(p)}>Edit</button><button className="icon-button" aria-label={'Delete '+p.name} onClick={()=>{if(confirm('Delete '+p.name+'?'))service.mutate(d=>{d.storeProducts=(d.storeProducts||[]).filter(x=>x.id!==p.id)})}}><Trash2 size={16}/></button></div>})}
  <h3>Orders</h3>
  {orders.length?<div className="so-list">{orders.map(o=><article className="so-card" key={o.id}><div className="so-top"><div><strong>{o.customer?.name||'Member'}</strong><small>{o.date}{o.reference?' · '+o.reference:''}</small></div><b>{ghs(o.total)}</b></div>
   <ul className="so-items">{o.items.map((i,k)=><li key={k}><span>{i.quantity}×</span>{i.name}<em>{ghs(i.price*i.quantity)}</em></li>)}</ul>
   <div className="so-meta">{o.fulfilment&&<span>{o.fulfilment==='Delivery'?'🚚 Delivery':'⛪ Pick up'}</span>}{o.paidWith&&<span>💳 {o.paidWith}</span>}{o.customer?.phone&&<span>📞 {o.customer.phone}</span>}</div>
   {o.customer?.address&&<p className="so-addr">{o.customer.address}</p>}
   <select aria-label="Order status" value={o.status||'Placed'} onChange={e=>setStatus(o,e.target.value as NonNullable<DemoOrder['status']>)}>{['Paid','Placed','Pending payment','Ready for pickup','Out for delivery','Completed','Cancelled'].map(x=><option key={x}>{x}</option>)}</select></article>)}</div>:<p className="muted">No orders yet.</p>}
 </div>
}

/* ---------------- Ask Rev. Dr. Seth ---------------- */
const TOPICS=['Faith & doctrine','Bible','Christian living','Marriage & family','Prayer & fasting','Ministry','Other'];
export function AskPastor({db,role,notify}:{db:Database;role:Role|null;notify:(s:string)=>void}){
 const all=db.pastorQuestions||[];
 const [text,setText]=useState(''),[topic,setTopic]=useState(TOPICS[0]),[anon,setAnon]=useState(false),[q,setQ]=useState(''),[filter,setFilter]=useState('All');
 const answered=useMemo(()=>all.filter(x=>x.published&&x.answer).filter(x=>(filter==='All'||x.topic===filter)&&(x.text+' '+x.answer).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>(b.answeredAt||'').localeCompare(a.answeredAt||'')),[all,q,filter]);
 const mine=all.filter(x=>x.author==='me');
 const similar=text.trim().length>12?all.filter(x=>x.published&&x.answer&&text.toLowerCase().split(/\W+/).filter(w=>w.length>4).some(w=>x.text.toLowerCase().includes(w))).slice(0,3):[];
 const submit=(e:React.FormEvent)=>{e.preventDefault();if(!text.trim())return;service.mutate(d=>{d.pastorQuestions=[{id:uid(),topic,text:text.trim(),anonymous:anon,author:'me',date:today(),published:false},...(d.pastorQuestions||[])]});setText('');notify('Question sent to '+PASTOR)};
 const [tab,setTab]=useState<'Answers'|'Ask'|'Mine'>('Answers'),[openId,setOpenId]=useState('');const waiting=all.filter(x=>!x.answer).length,total=all.filter(x=>x.published&&x.answer).length;
 const who=(x:typeof all[number])=>x.anonymous||!x.author?'A member':x.author==='me'?(db.user.name==='Demo Guest'?'You':db.user.name):x.author;
 return <div className="ap-page">
  <header className="ap-hero"><div className="ap-hero-top"><span className="ap-pastor">RS<i/></span><div><span className="ap-kicker"><MessageCircle size={13}/> ASK THE PASTOR</span><h1>Ask {PASTOR.replace('Owusu','').trim()}</h1><p>Honest questions, pastoral answers.</p></div></div>
   <div className="ap-stats"><span><b>{total}</b>Answered</span><span><b>{waiting}</b>In queue</span><span><b>{mine.length}</b>Mine</span></div>
   <button className="ap-cta" onClick={()=>setTab('Ask')}><Send size={16}/> Ask a question</button></header>
  {role==='Admin'&&waiting>0&&<p className="ap-admin"><MessageCircle size={16}/> {waiting} question{waiting===1?'':'s'} waiting. Reply in Admin → Ask Rev. Dr. Seth.</p>}
  <div className="ap-tabs">{(['Answers','Ask','Mine'] as const).map(t=><button key={t} className={tab===t?'on':''} onClick={()=>setTab(t)}>{t==='Mine'?'My questions':t==='Ask'?'Ask':'Answers'}{t==='Mine'&&mine.length>0&&<b>{mine.length}</b>}</button>)}</div>
  {tab==='Ask'&&<form className="ap-compose" onSubmit={e=>{submit(e);setTab('Mine')}}>
   <textarea maxLength={1200} value={text} onChange={e=>setText(e.target.value)} placeholder="What would you like to ask Rev. Dr. Seth?" aria-label="Your question"/>
   {similar.length>0&&<div className="ap-similar"><small><Search size={13}/> Already answered. This may help:</small>{similar.map(x=><button type="button" key={x.id} onClick={()=>{setTab('Answers');setOpenId(x.id)}}>{x.text}</button>)}</div>}
   <div className="ap-topics">{TOPICS.map(t=><button type="button" key={t} className={topic===t?'on':''} onClick={()=>setTopic(t)}>{t}</button>)}</div>
   <div className="ap-who"><button type="button" className={!anon?'on':''} onClick={()=>setAnon(false)}>As {db.user.name==='Demo Guest'?'myself':db.user.name.split(' ')[0]}</button><button type="button" className={anon?'on':''} onClick={()=>setAnon(true)}><EyeOff size={14}/> Anonymously</button></div>
   <p className="ap-note">{anon?'Your name will not appear with your question or the answer.':'Your name may appear if your question and its answer are published.'}</p>
   <button className="ap-send" type="submit" disabled={!text.trim()}><Send size={16}/> Send to {PASTOR.replace('Owusu','').trim()}</button>
  </form>}
  {tab==='Mine'&&(mine.length?<div className="ap-list">{mine.map(x=><article className="ap-card" key={x.id}><div className="ap-q"><small>{x.topic} · {x.anonymous?'Anonymous':'With my name'} · {nice(x.date)}</small><strong>{x.text}</strong></div>{x.answer?<div className="ap-a"><span className="ap-mini">RS</span><p>{x.answer}</p></div>:<span className="ap-pending"><Clock size={13}/> Waiting for an answer</span>}</article>)}</div>:<div className="ap-empty"><MessageCircle size={28}/><p>You have not asked anything yet.</p><button onClick={()=>setTab('Ask')}>Ask your first question</button></div>)}
  {tab==='Answers'&&<>
   <label className="ap-search"><Search size={16}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search answers before you ask" aria-label="Search answered questions"/></label>
   <div className="ap-chips">{['All',...TOPICS].map(t=><button key={t} className={filter===t?'on':''} onClick={()=>setFilter(t)}>{t}</button>)}</div>
   <div className="ap-list">{answered.length?answered.map(x=>{const open=openId===x.id;return <article className={'ap-card'+(open?' open':'')} id={'q-'+x.id} key={x.id}>
    <button className="ap-q" onClick={()=>setOpenId(open?'':x.id)} aria-expanded={open}><small><span className="ap-tag">{x.topic}</span> {who(x)}</small><strong>{x.text}</strong></button>
    <div className="ap-a"><span className="ap-mini">RS</span><div><small>{PASTOR}{x.answeredAt?' · '+nice(x.answeredAt):''}</small><p>{x.answer}</p></div></div>
    <button className="ap-more" onClick={()=>setOpenId(open?'':x.id)}>{open?'Show less':'Read full answer'}</button>
   </article>}):<div className="ap-empty"><Search size={26}/><p>No answers match. You can ask it.</p><button onClick={()=>setTab('Ask')}>Ask this question</button></div>}</div>
  </>}
 </div>
}
export function PastorAdmin({db,notify}:{db:Database;notify:(s:string)=>void}){
 const all=db.pastorQuestions||[];const [drafts,setDrafts]=useState<Record<string,string>>({}),[tab,setTab]=useState<'Waiting'|'Answered'>('Waiting');
 const list=all.filter(x=>tab==='Waiting'?!x.answer:!!x.answer);
 const who=(x:PastorQuestion)=>x.anonymous?'Anonymous':x.author==='me'?db.user.name:x.author||'Member';
 const answer=(x:PastorQuestion,publish:boolean)=>{const a=(drafts[x.id]??x.answer??'').trim();if(!a)return notify('Write an answer first');if(!isAdmin())return;service.mutate(d=>{const y=d.pastorQuestions?.find(z=>z.id===x.id);if(y){y.answer=a;y.answeredAt=today();y.published=publish}if(x.author==='me')d.notifications=[{id:'qa:'+x.id+':'+Date.now(),kind:'general',title:PASTOR+' answered your question',body:a.slice(0,140),audience:'Everyone',date:new Date().toISOString(),read:[],link:{name:'pastor'}},...(d.notifications||[])]});notify(publish?'Answer published for everyone':'Answer sent privately')};
 return <div className="m3-admin-block">
  <h2>Ask {PASTOR}</h2>
  <p className="muted small">Answer questions here. Published answers appear on the Ask Rev. Dr. Seth page so members can find them before asking again. Anonymous questions never show a name.</p>
  <div className="segmented"><button className={tab==='Waiting'?'selected':''} onClick={()=>setTab('Waiting')}>Waiting ({all.filter(x=>!x.answer).length})</button><button className={tab==='Answered'?'selected':''} onClick={()=>setTab('Answered')}>Answered ({all.filter(x=>x.answer).length})</button></div>
  {!list.length&&<p className="muted">{tab==='Waiting'?'No questions waiting.':'No answered questions yet.'}</p>}
  {list.map(x=><div className="m3-card" key={x.id}><small className="muted">{x.topic} · {who(x)} · {nice(x.date)}</small><strong>{x.text}</strong>
   <label>Answer<textarea value={drafts[x.id]??x.answer??''} onChange={e=>setDrafts(d=>({...d,[x.id]:e.target.value}))} placeholder={'Reply as '+PASTOR}/></label>
   <div className="m3-dialog-actions">{x.answer&&<button className="btn secondary" onClick={()=>service.mutate(d=>{const y=d.pastorQuestions?.find(z=>z.id===x.id);if(y)y.published=!y.published})}>{x.published?'Unpublish':'Publish'}</button>}<button className="btn secondary" onClick={()=>answer(x,false)}>Reply privately</button><button className="btn" onClick={()=>answer(x,true)}>Publish answer</button><button className="icon-button" aria-label="Delete question" onClick={()=>{if(confirm('Delete this question?'))service.mutate(d=>{d.pastorQuestions=(d.pastorQuestions||[]).filter(z=>z.id!==x.id)})}}><Trash2 size={16}/></button></div></div>)}
 </div>
}
