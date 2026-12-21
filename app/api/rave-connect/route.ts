import {NextResponse} from 'next/server';
import {RAVE_PLAYLIST_ID,type PlaylistResult,type PlaylistVideo} from '@/lib/rave-course';
export const dynamic='force-dynamic';
type PlaylistItem={contentDetails?:{videoId?:string}};
type Video={id:string;snippet?:{title?:string;thumbnails?:Record<string,{url?:string}>};contentDetails?:{duration?:string};status?:{embeddable?:boolean;privacyStatus?:string}};
async function request<T>(path:string,params:Record<string,string>,key:string){
 const url=new URL('https://www.googleapis.com/youtube/v3/'+path);
 for(const [k,v] of Object.entries({...params,key}))url.searchParams.set(k,v);
 const response=await fetch(url,{next:{revalidate:21600},signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error('Playlist unavailable');
 return response.json() as Promise<{items?:T[];nextPageToken?:string}>;
}
const mins=(d:string)=>{const m=/^P(?:(\d+)D)?T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(d);return m?Math.ceil((Number(m[1]||0)*86400+Number(m[2]||0)*3600+Number(m[3]||0)*60+Number(m[4]||0))/60):0};
export async function GET(){
 const key=process.env.YOUTUBE_API_KEY;
 const respond=(result:PlaylistResult,status=200)=>NextResponse.json(result,{status,headers:{'Cache-Control':status===200?'public, max-age=300, s-maxage=1800':'no-store'}});
 if(!key)return respond({configured:false,status:'unconfigured',videos:[]});
 try{
  const ids:string[]=[];let token:string|undefined;
  do{const data=await request<PlaylistItem>('playlistItems',{part:'contentDetails',playlistId:RAVE_PLAYLIST_ID,maxResults:'50',...(token?{pageToken:token}:{})},key);for(const i of data.items||[]){const id=i.contentDetails?.videoId;if(id&&/^[\w-]{11}$/.test(id)&&!ids.includes(id))ids.push(id)}token=data.nextPageToken}while(token&&ids.length<500);
  const videos:PlaylistVideo[]=[];
  for(let i=0;i<ids.length;i+=50){const data=await request<Video>('videos',{part:'snippet,contentDetails,status',id:ids.slice(i,i+50).join(',')},key);
   for(const id of ids.slice(i,i+50)){const v=data.items?.find(x=>x.id===id);if(v&&v.status?.privacyStatus==='public')videos.push({id,title:v.snippet?.title||'Rave Connect recording',minutes:mins(v.contentDetails?.duration||''),thumbnail:v.snippet?.thumbnails?.high?.url||v.snippet?.thumbnails?.medium?.url||'',embeddable:!!v.status?.embeddable})}
  }
  return respond({configured:true,status:'ready',videos});
 }catch{return respond({configured:true,status:'unavailable',videos:[]},503)}
}
