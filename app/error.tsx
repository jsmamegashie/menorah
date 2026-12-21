'use client';
export default function Error({reset}:{error:Error;reset:()=>void}){
 return <div style={{minHeight:'100dvh',display:'grid',placeItems:'center',padding:24,background:'#132a1e',color:'#eef5ea',fontFamily:'system-ui,sans-serif',textAlign:'center'}}>
  <div style={{maxWidth:320,display:'grid',gap:12,justifyItems:'center'}}>
   <div style={{width:64,height:64,borderRadius:20,display:'grid',placeItems:'center',background:'#ccfa351f',color:'#ccfa35',fontSize:30}}>⟳</div>
   <h1 style={{margin:0,fontSize:22}}>We couldn&apos;t load this</h1>
   <p style={{margin:0,color:'#b7c9bb',lineHeight:1.5}}>This usually means the connection dropped. Check your network and try again.</p>
   <button onClick={()=>{try{reset()}catch{};location.reload()}} style={{marginTop:6,border:0,borderRadius:99,padding:'12px 22px',background:'#ccfa35',color:'#0b1a11',fontWeight:800,fontSize:15}}>Try again</button>
  </div>
 </div>
}
