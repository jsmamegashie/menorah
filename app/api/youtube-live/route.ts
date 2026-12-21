import {NextResponse} from 'next/server';
export const dynamic='force-dynamic';
type Item={id:string|{videoId:string};snippet?:{title:string;liveBroadcastContent?:string};status?:{embeddable?:boolean};liveStreamingDetails?:{actualStartTime?:string;actualEndTime?:string}};
async function request(path:string,params:Record<string,string>,key:string,ttl:number){
 const url=new URL('https://www.googleapis.com/youtube/v3/'+path);
 for(const [k,v] of Object.entries({...params,key}))url.searchParams.set(k,v);
 const response=await fetch(url,{next:{revalidate:ttl},signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw new Error('YouTube API unavailable');
 return await response.json() as {items?:Item[]};
}
export async function GET(){
 const key=process.env.YOUTUBE_API_KEY;
 const headers={'Cache-Control':'no-store'};
 if(!key)return NextResponse.json({configured:false,status:'unconfigured',live:null},{headers});
 try{
  const channel=process.env.YOUTUBE_CHANNEL_ID||(await request('channels',{part:'id',forHandle:'emi.global'},key,86400)).items?.[0]?.id;
  if(typeof channel!=='string')throw new Error('Channel unavailable');
  // Cache discovery globally; 96 discovery refreshes/day within default search quota.
  const found=(await request('search',{part:'id,snippet',type:'video',eventType:'live',channelId:channel,maxResults:'5'},key,900)).items||[];
  const ids=found.map(x=>typeof x.id==='string'?x.id:x.id.videoId).filter(x=>/^[\w-]{11}$/.test(x));
  if(!ids.length)return NextResponse.json({configured:true,status:'offline',live:null},{headers});
  const details=(await request('videos',{part:'snippet,status,liveStreamingDetails',id:ids.join(',')},key,60)).items||[];
  const video=details.find(v=>v.snippet?.liveBroadcastContent==='live'&&v.liveStreamingDetails?.actualStartTime&&!v.liveStreamingDetails.actualEndTime&&v.status?.embeddable);
  const live=video&&typeof video.id==='string'?{id:video.id,title:video.snippet?.title||'EMI Global live',startedAt:video.liveStreamingDetails?.actualStartTime}:null;
  return NextResponse.json({configured:true,status:live?'live':'offline',live},{headers});
 }catch{return NextResponse.json({configured:true,status:'unavailable',live:null},{headers,status:503})}
}
