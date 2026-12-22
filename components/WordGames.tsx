'use client';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft,RotateCcw,Shuffle,Lightbulb,Check,Delete,Trophy,Search,Grid3x3,Puzzle,Star} from 'lucide-react';

export type WordGameKind='search'|'scrabble'|'scramble';
export const WORD_GAMES:{id:WordGameKind;name:string;sub:string;emoji:string;icon:typeof Search}[]=[
 {id:'search',name:'Word search',sub:'Find hidden Bible words',emoji:'',icon:Search},
 {id:'scrabble',name:'Scripture Scrabble',sub:'Build words from 7 tiles',emoji:'',icon:Grid3x3},
 {id:'scramble',name:'Word puzzle',sub:'Unscramble the Bible word',emoji:'',icon:Puzzle},
];
const SETS=[
 {theme:'Disciples',words:['PETER','ANDREW','JAMES','JOHN','PHILIP','THOMAS','MATTHEW','JUDAS']},
 {theme:'Fruit of the Spirit',words:['LOVE','JOY','PEACE','PATIENCE','KINDNESS','GOODNESS','FAITH','GENTLENESS']},
 {theme:'Books of the Bible',words:['GENESIS','EXODUS','PSALMS','ISAIAH','ROMANS','HEBREWS','JAMES','RUTH']},
 {theme:'Faith words',words:['GRACE','MERCY','PRAYER','HOPE','CROSS','GLORY','SPIRIT','PRAISE']},
];
const PUZZLES=[
 {w:'BETHLEHEM',hint:'Town where Jesus was born'},{w:'JERUSALEM',hint:'The holy city'},{w:'GOLIATH',hint:'Giant defeated by David'},
 {w:'MANNA',hint:'Bread from heaven in the wilderness'},{w:'JORDAN',hint:'River where Jesus was baptised'},{w:'SAMSON',hint:'Judge with great strength'},
 {w:'NOAH',hint:'Built the ark'},{w:'ESTHER',hint:'Queen who saved her people'},{w:'PENTECOST',hint:'Holy Spirit came on the disciples'},
 {w:'SHEPHERD',hint:'"The Lord is my ..." Psalm 23'},{w:'RESURRECTION',hint:'Jesus rose from the dead'},{w:'COVENANT',hint:'God’s promise agreement'},
];
const DICT=new Set(('GOD LORD LOVE JOY PEACE HOPE FAITH GRACE MERCY PRAY PRAISE PSALM HYMN SING SONG AMEN HOLY SPIRIT SOUL HEART LIGHT LIFE WORD TRUTH WAY KING SON SAVE SAVED SIN SINS CROSS LAMB DOVE ARK NOAH ADAM EVE ABEL CAIN SETH MOSES AARON DAVID SAUL RUTH JOB EZRA AMOS JONAH MARK LUKE JOHN PAUL PETER JAMES MARY JESUS CHRIST ANGEL ALTAR TEMPLE CHURCH BREAD WINE FISH NET SEA SHIP STAR EAST WEST GIFT GOLD MYRRH LAW LAWS GOOD KIND MEEK HUMBLE TRUST OBEY SERVE GIVE GAVE LIVE LIVES REST ROCK STONE SEED SOWER VINE TREE FIG OLIVE OIL SALT LAMP FIRE WIND RAIN FLOOD BOW CLOUD HEAVEN EARTH GLORY CROWN THRONE NAME NAMES ONE TWO TEN TRIBE TRIBES TENT SHEEP GOAT RAM LION BEAR WOLF CALF OX ASS DOVES WATER WELL RIVER JORDAN NILE EDEN EGYPT ROME HOME FAMILY BROTHER SISTER FATHER MOTHER CHILD BABY MANGER INN STABLE NIGHT DAY DAWN SUN MOON STARS SING SANG LED LEAD FEED FED HEAL HEALED BLESS BLESSED HOLY ZEAL ZION ARM HAND EYE EAR FEET PATH ROAD GATE DOOR KEY ROD STAFF CUP OAK CEDAR PALM ASH DUST CLAY POT JAR SON SONS DEN ARE ART ATE EAT TEA TEN NET SET SIT TIN TAN ANT RAT TAR STAR RATS ARTS EAST SEAT EATS TEAS RATE TEAR NEAR EARN RAIN TRAIN STAIN SAINT SATIN NOTE TONE STONE ONES NOSE ROSE SORE ORE ROE TOE SEE SEEN TEEN TREE FREE FEE PRAISE RAISE ARISE RISE SIRE TIRE TIER LINE LION LOIN NAIL SNAIL TAIL SAIL SALT LAST SLAT LIST SILT TILE ISLE LIES LEST LET LETS HEN THEN THE THEE HE SHE HER HERS HIS HIM WE US OUR YOU ALL AND FOR NOT BUT HAS HAD WAS ALSO MAN MEN WOMAN AGE AGES OLD NEW SEAL').split(' '));
const rnd=<T,>(a:T[])=>a[Math.floor(Math.random()*a.length)];
const shuffle=<T,>(a:T[])=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};

/* ---------- Word search ---------- */
const SIZE=10;const DIRS=[[0,1],[1,0],[1,1],[-1,1]];
function buildGrid(words:string[]){
 const g:string[][]=Array.from({length:SIZE},()=>Array(SIZE).fill(''));const placed:{w:string;cells:number[]}[]=[];
 for(const w of shuffle(words).filter(w=>w.length<=SIZE)){
  for(let t=0;t<200;t++){const [dr,dc]=rnd(DIRS);const r0=Math.floor(Math.random()*SIZE),c0=Math.floor(Math.random()*SIZE);const r1=r0+dr*(w.length-1),c1=c0+dc*(w.length-1);if(r1<0||r1>=SIZE||c1<0||c1>=SIZE)continue;
   let ok=true;for(let i=0;i<w.length;i++){const x=g[r0+dr*i][c0+dc*i];if(x&&x!==w[i]){ok=false;break}}if(!ok)continue;
   const cells:number[]=[];for(let i=0;i<w.length;i++){g[r0+dr*i][c0+dc*i]=w[i];cells.push((r0+dr*i)*SIZE+c0+dc*i)}placed.push({w,cells});break}
 }
 const A='ABCDEFGHIJKLMNOPRSTUVWY';for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++)if(!g[r][c])g[r][c]=A[Math.floor(Math.random()*A.length)];
 return {grid:g.flat(),placed};
}
function WordSearch({onScore,rival}:{onScore?:(n:number,done?:boolean)=>void;rival?:{name:string;report:(n:number)=>void}|null}){
 const [set,setSet]=useState(()=>rnd(SETS));const data=useMemo(()=>buildGrid(set.words),[set]);
 const [oppFound,setOppFound]=useState<string[]>([]),[feed,setFeed]=useState<string[]>([]);const [found,setFound]=useState<string[]>([]),[sel,setSel]=useState<number[]>([]),[flash,setFlash]=useState('');const dragging=useRef(false);
 const line=(a:number,b:number)=>{const r0=Math.floor(a/SIZE),c0=a%SIZE,r1=Math.floor(b/SIZE),c1=b%SIZE;const dr=Math.sign(r1-r0),dc=Math.sign(c1-c0);const n=Math.max(Math.abs(r1-r0),Math.abs(c1-c0));if(!(r0===r1||c0===c1||Math.abs(r1-r0)===Math.abs(c1-c0)))return [a];return Array.from({length:n+1},(_,i)=>(r0+dr*i)*SIZE+c0+dc*i)};
 const start=(i:number)=>{dragging.current=true;setSel([i])};
 const move=(i:number)=>{if(dragging.current&&sel.length)setSel(line(sel[0],i))};
 const end=()=>{if(!dragging.current)return;dragging.current=false;const word=sel.map(i=>data.grid[i]).join('');const hit=data.placed.find(p=>!found.includes(p.w)&&!oppFound.includes(p.w)&&(p.w===word||p.w===[...word].reverse().join('')));if(hit){setFound(f=>[...f,hit.w]);setFlash(hit.w)}setSel([])};
 const onPointer=(e:React.PointerEvent)=>{const el=document.elementFromPoint(e.clientX,e.clientY) as HTMLElement|null;const i=el?.dataset?.cell;if(i!==undefined)move(+i)};
 const foundCells=new Set(data.placed.filter(p=>found.includes(p.w)).flatMap(p=>p.cells));const oppCells=new Set(data.placed.filter(p=>oppFound.includes(p.w)).flatMap(p=>p.cells));
 const done=found.length+oppFound.length===data.placed.length&&data.placed.length>0;
 useEffect(()=>{onScore?.(found.length,done)},[found.length,done]);
 useEffect(()=>{rival?.report(oppFound.length)},[oppFound.length]);
 useEffect(()=>{if(!rival||done)return;const t=setInterval(()=>{const left=data.placed.filter(p=>!found.includes(p.w)&&!oppFound.includes(p.w));if(!left.length)return;if(Math.random()<.45){const w=rnd(left).w;setOppFound(o=>[...o,w]);setFeed(f=>[rival.name.split(' ')[0]+' found '+w,...f].slice(0,4))}},6000);return()=>clearInterval(t)},[rival,done,found,oppFound,data]);
 useEffect(()=>{if(!flash)return;const t=setTimeout(()=>setFlash(''),1200);return()=>clearTimeout(t)},[flash]);
 return <div className="wg-wrap">
  <div className="wg-head"><div><small>Theme</small><strong>{set.theme}</strong></div><span className="wg-score">{found.length+oppFound.length}/{data.placed.length}</span></div>
  <div className="ws-grid" style={{gridTemplateColumns:`repeat(${SIZE},1fr)`}} onPointerUp={end} onPointerLeave={end} onPointerMove={onPointer}>
   {data.grid.map((ch,i)=><span key={i} data-cell={i} className={(sel.includes(i)?'sel ':'')+(foundCells.has(i)?'found':oppCells.has(i)?'opp':'')} onPointerDown={e=>{(e.target as HTMLElement).releasePointerCapture?.(e.pointerId);start(i)}}>{ch}</span>)}
  </div>
  {flash&&<p className="wg-flash"><Check size={15}/> Found {flash}!</p>}
  <div className="ws-words">{data.placed.map(p=><span key={p.w} className={found.includes(p.w)?'done':oppFound.includes(p.w)?'opp':''}>{p.w}</span>)}</div>
  {rival&&feed.length>0&&<div className="wg-feed">{feed.map((f,i)=><span key={i}>{f}</span>)}</div>}
  {done&&!rival&&<div className="wg-win"><Trophy size={22}/> All words found. Well done!</div>}
  <button className="wg-secondary" onClick={()=>{setSet(rnd(SETS.filter(s=>s!==set)));setFound([])}}><RotateCcw size={16}/> New puzzle</button>
 </div>
}

/* ---------- Scrabble ---------- */
const VAL:Record<string,number>={A:1,E:1,I:1,O:1,U:1,L:1,N:1,S:1,T:1,R:1,D:2,G:2,B:3,C:3,M:3,P:3,F:4,H:4,V:4,W:4,Y:4,K:5,J:8,X:8,Q:10,Z:10};
const RACKS=['PRAISEH','STONELA','HEARTSL','GRACEOD','SAINTLE','HOLYPEA','LORDSEN','FAITHER','BLESSDA','LIGHTEA'];
const BN=11,MID=5;
const PREM:Record<string,'TW'|'DW'|'TL'|'DL'|'ST'>=(()=>{const m:Record<string,'TW'|'DW'|'TL'|'DL'|'ST'>={};const put=(r:number,c:number,t:'TW'|'DW'|'TL'|'DL'|'ST')=>{for(const [a,b] of [[r,c],[c,r],[BN-1-r,c],[r,BN-1-c],[BN-1-r,BN-1-c],[c,BN-1-r],[BN-1-c,r],[BN-1-c,BN-1-r]])m[a+','+b]=t};put(0,0,'TW');put(0,5,'TW');put(1,1,'DW');put(2,2,'DW');put(3,3,'DW');put(1,5,'TL');put(4,4,'TL');put(0,3,'DL');put(2,6,'DL');put(3,5,'DL');m[MID+','+MID]='ST';return m})();
const BAG='AAAAAAAAEEEEEEEEEEEIIIIIIOOOOOOOUUUNNNNNRRRRRTTTTTLLLLSSSSDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';
const draw=(n:number)=>Array.from({length:n},()=>BAG[Math.floor(Math.random()*BAG.length)]);
const startRack=()=>{const r=shuffle([...rnd(RACKS)]);return r};
function place(board:Record<string,string>,w:string):{cells:[number,number][]}|null{
 const keys=Object.keys(board);
 const fits=(r:number,c:number,dr:number,dc:number)=>{const cells:[number,number][]=[];let cross=false,fresh=0;
  const br=r-dr,bc=c-dc,ar=r+dr*w.length,ac=c+dc*w.length;if(board[br+','+bc]||board[ar+','+ac])return null;
  for(let k=0;k<w.length;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||cc<0||rr>=BN||cc>=BN)return null;const cur=board[rr+','+cc];if(cur){if(cur!==w[k])return null;cross=true}else{fresh++;
   const s1=board[(rr+dc)+','+(cc+dr)],s2=board[(rr-dc)+','+(cc-dr)];if(s1||s2)return null}cells.push([rr,cc])}
  if(!fresh)return null;if(keys.length&&!cross)return null;return cells};
 if(!keys.length){const c=MID-Math.floor(w.length/2);const cells=fits(MID,Math.max(0,c),0,1);return cells?{cells}:null}
 for(const key of shuffle(keys)){const [r,c]=key.split(',').map(Number);for(let k=0;k<w.length;k++){if(w[k]!==board[key])continue;for(const [dr,dc] of shuffle([[0,1],[1,0]])){const cells=fits(r-dr*k,c-dc*k,dr,dc);if(cells)return {cells}}}}
 return null}
function Scrabble({onScore,rival}:{onScore?:(n:number,done?:boolean)=>void;rival?:{name:string;report:(n:number)=>void}|null}){
 const [rack,setRack]=useState<string[]>(startRack),[picked,setPicked]=useState<number[]>([]),[words,setWords]=useState<{w:string;p:number}[]>([]),[msg,setMsg]=useState(''),[board,setBoard]=useState<Record<string,string>>({}),[fresh,setFresh]=useState<string[]>([]),[oppKeys,setOppKeys]=useState<string[]>([]),[oppScore,setOppScore]=useState(0),[feed,setFeed]=useState<string[]>([]),[thinking,setThinking]=useState(false);
 const word=picked.map(i=>rack[i]).join('');const score=words.reduce((t,x)=>t+x.p,0);
 useEffect(()=>{onScore?.(score)},[score]);
 useEffect(()=>{rival?.report(oppScore)},[oppScore]);
 const scoreMove=(b:Record<string,string>,w:string,cells:[number,number][])=>{let sum=0,mult=1;const nb={...b};const keys:string[]=[];cells.forEach(([r,c],k)=>{const key=r+','+c;const v=VAL[w[k]]||1;if(!b[key]){const pr=PREM[key];sum+=v*(pr==='DL'?2:pr==='TL'?3:1);if(pr==='DW'||pr==='ST')mult*=2;if(pr==='TW')mult*=3;nb[key]=w[k];keys.push(key)}else sum+=v});return {nb,keys,pts:sum*mult+(keys.length>=6?15:0)}};
 const oppTurn=(b:Record<string,string>)=>{if(!rival)return;setThinking(true);setTimeout(()=>{const pool=shuffle(Array.from(DICT).filter(w=>w.length>=3&&w.length<=6));for(const w of pool.slice(0,400)){const spot=place(b,w);if(spot){const m=scoreMove(b,w,spot.cells);setBoard(m.nb);setOppKeys(k=>[...k,...m.keys]);setOppScore(x=>x+m.pts);setFeed(f=>[rival.name.split(' ')[0]+' played '+w+' +'+m.pts,...f].slice(0,5));break}}setThinking(false)},1800)};
 const submit=()=>{if(thinking){setMsg('Wait for your opponent to finish their turn.');return}if(word.length<2){setMsg('Use at least 2 tiles.');return}if(words.some(x=>x.w===word)){setMsg('You already played '+word+'.');return}if(!DICT.has(word)){setMsg(word+' is not in our Bible word list. Try another.');return}
  const spot=place(board,word);if(!spot){setMsg('No space on the board connects to '+word+'. Try a word that shares a letter with the board.');return}
  let sum=0,mult=1;const nb={...board};const newKeys:string[]=[];spot.cells.forEach(([r,c],k)=>{const key=r+','+c;const v=VAL[word[k]]||1;if(!board[key]){const pr=PREM[key];sum+=v*(pr==='DL'?2:pr==='TL'?3:1);if(pr==='DW'||pr==='ST')mult*=2;if(pr==='TW')mult*=3;nb[key]=word[k];newKeys.push(key)}else sum+=v});
  const p=sum*mult+(newKeys.length>=6?15:0);setBoard(nb);setFresh(newKeys);setWords(w=>[{w:word,p},...w]);setMsg('+'+p+' points');setFeed(f=>['You played '+word+' +'+p,...f].slice(0,5));oppTurn(nb);
  const left=rack.filter((_,i)=>!picked.includes(i));setRack([...left,...draw(7-left.length)]);setPicked([])};
 return <div className="wg-wrap">
  <div className="wg-head"><div><small>Score</small><strong>{score} pts</strong></div><span className="wg-score">{words.length} words</span></div>
  <div className="sb-board" style={{gridTemplateColumns:`repeat(${BN},1fr)`}}>{Array.from({length:BN*BN},(_,i)=>{const r=Math.floor(i/BN),c=i%BN,key=r+','+c,ch=board[key],pr=PREM[key];return <span key={key} className={'sb-cell'+(ch?' tile':'')+(fresh.includes(key)?' fresh':'')+(oppKeys.includes(key)?' opp':'')+(pr&&!ch?' p-'+pr:'')}>{ch?<>{ch}<i>{VAL[ch]||1}</i></>:pr==='ST'?<Star size={11}/>:pr||''}</span>})}</div>
  <div className="sc-board slim">{word?[...word].map((c,i)=><span key={i} className="sc-tile on">{c}<i>{VAL[c]||1}</i></span>):<p>Tap tiles to build a word</p>}</div>
  <div className="sc-rack">{rack.map((c,i)=><button key={i} className={'sc-tile'+(picked.includes(i)?' used':'')} disabled={picked.includes(i)} onClick={()=>{setPicked(p=>[...p,i]);setMsg('')}}>{c}<i>{VAL[c]||1}</i></button>)}</div>
  <div className="wg-actions"><button className="wg-icon" aria-label="Remove last letter" onClick={()=>setPicked(p=>p.slice(0,-1))}><Delete size={18}/></button><button className="wg-icon" aria-label="Shuffle tiles" onClick={()=>{setRack(r=>shuffle(r));setPicked([])}}><Shuffle size={18}/></button><button className="wg-primary" onClick={submit}><Check size={18}/> Play word</button></div>
  {rival&&<p className="wg-turn">{thinking?rival.name.split(' ')[0]+' is thinking…':'Your turn'}</p>}
  {msg&&<p className="wg-msg">{msg}</p>}
  {rival&&feed.length>0&&<div className="wg-feed">{feed.map((f,i)=><span key={i} className={f.startsWith('You')?'me':''}>{f}</span>)}</div>}
  {!rival&&words.length>0&&<div className="sc-played">{words.map(x=><span key={x.w}>{x.w} <b>{x.p}</b></span>)}</div>}
  <button className="wg-secondary" onClick={()=>{setRack(draw(7));setPicked([]);setMsg('New tiles drawn')}}><RotateCcw size={16}/> Swap tiles</button>
 </div>
}

/* ---------- Scramble ---------- */
function Scramble({onScore,rival}:{onScore?:(n:number,done?:boolean)=>void;rival?:{name:string;report:(n:number)=>void}|null}){
 const order=useMemo(()=>shuffle(PUZZLES),[]);const [n,setN]=useState(0),[pick,setPick]=useState<number[]>([]),[score,setScore]=useState(0),[hint,setHint]=useState(false),[state,setState]=useState<''|'right'|'wrong'>('');
 const cur=order[n%order.length];const letters=useMemo(()=>{let s=shuffle([...cur.w]);let k=0;while(s.join('')===cur.w&&k++<5)s=shuffle([...cur.w]);return s},[cur]);
 const guess=pick.map(i=>letters[i]).join('');
 useEffect(()=>{onScore?.(score)},[score]);
 const [oppS,setOppS]=useState(0),[feed,setFeed]=useState<string[]>([]);
 useEffect(()=>{rival?.report(oppS)},[oppS]);
 useEffect(()=>{if(!rival)return;let k=0;const t=setInterval(()=>{if(Math.random()<.5){const pz=order[(k++ +3)%order.length];const pts=Math.random()<.3?5:10;setOppS(x=>x+pts);setFeed(f=>[rival.name.split(' ')[0]+' solved '+pz.w+' +'+pts,...f].slice(0,4))}},9000);return()=>clearInterval(t)},[rival,order]);
 useEffect(()=>{if(guess.length!==cur.w.length)return;if(guess===cur.w){setState('right');setScore(s=>s+(hint?5:10));const t=setTimeout(()=>{setN(x=>x+1);setPick([]);setHint(false);setState('')},1100);return()=>clearTimeout(t)}setState('wrong');const t=setTimeout(()=>{setPick([]);setState('')},800);return()=>clearTimeout(t)},[guess,cur,hint]);
 return <div className="wg-wrap">
  <div className="wg-head"><div><small>Puzzle {n+1}</small><strong>{score} pts</strong></div><button className="wg-hint" onClick={()=>setHint(true)} disabled={hint}><Lightbulb size={15}/> Hint</button></div>
  {hint&&<p className="wg-msg">{cur.hint}</p>}
  <div className={'sc-board slots '+state}>{[...cur.w].map((_,i)=><span key={i} className={'sc-slot'+(guess[i]?' on':'')}>{guess[i]||''}</span>)}</div>
  <div className="sc-rack wrap">{letters.map((c,i)=><button key={i} className={'sc-tile'+(pick.includes(i)?' used':'')} disabled={pick.includes(i)||state!==''} onClick={()=>setPick(p=>[...p,i])}>{c}</button>)}</div>
  <div className="wg-actions"><button className="wg-icon" aria-label="Remove last letter" onClick={()=>setPick(p=>p.slice(0,-1))}><Delete size={18}/></button><button className="wg-secondary grow" onClick={()=>{setN(x=>x+1);setPick([]);setHint(false)}}>Skip</button></div>
  {rival&&feed.length>0&&<div className="wg-feed">{feed.map((f,i)=><span key={i}>{f}</span>)}</div>}
  {state==='right'&&<p className="wg-flash"><Check size={15}/> Correct! {cur.w}</p>}
 </div>
}

export function WordGame({kind,onBack,opponent}:{kind:WordGameKind;onBack:()=>void;opponent?:string|null}){
 const meta=WORD_GAMES.find(g=>g.id===kind)!;
 const [mine,setMine]=useState(0),[opp,setOpp]=useState(0),[over,setOver]=useState(false);
 const rival=useMemo(()=>opponent?{name:opponent,report:(n:number)=>setOpp(n)}:null,[opponent]);
 const first=(opponent||'').split(' ')[0];
 const score=(n:number,done?:boolean)=>{setMine(n);if(done&&opponent)setOver(true)};
 return <div className="wg-page"><div className="wg-top"><button className="wg-icon" aria-label="Back to games" onClick={onBack}><ArrowLeft size={18}/></button><div><small>{opponent?'Challenge':'Play alone'}</small><h1>{meta.name}</h1></div></div>
  {opponent&&<div className="duel-strip"><span className="me"><b>You</b><strong>{mine}</strong></span><span className="vs">VS</span><span className="them"><strong>{opp}</strong><b>{first}</b></span></div>}
  {over&&opponent?<div className="wg-wrap"><div className={'duel-result '+(mine>opp?'win':mine<opp?'lose':'draw')}><strong>{mine>opp?'You won the challenge!':mine<opp?first+' won this round':"It's a draw!"}</strong><span>You {mine} · {opp} {first}</span></div><button className="wg-primary" onClick={onBack}>Back to games</button></div>:
  <>{kind==='search'?<WordSearch onScore={score} rival={rival}/>:kind==='scrabble'?<Scrabble onScore={score} rival={rival}/>:<Scramble onScore={score} rival={rival}/>}
  {opponent&&<button className="wg-secondary" onClick={()=>setOver(true)}><Trophy size={16}/> Finish match</button>}</>}
 </div>
}
