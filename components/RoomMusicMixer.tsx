'use client';
import {useEffect,useRef,useState} from 'react';
import {Music2,Pause,Play,Plus,Repeat1,SkipBack,SkipForward,Square,Volume2,VolumeX,X} from 'lucide-react';

type Track={id:string;title:string;url:string};
const formatTime=(n:number)=>Number.isFinite(n)?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):'0:00';
const trackTitle=(name:string)=>name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim()||'Audio track';

export function useMusicMixer(){
 const audioRef=useRef<HTMLAudioElement>(null),urls=useRef(new Set<string>()),context=useRef<AudioContext|null>(null),gain=useRef<GainNode|null>(null);
 const [tracks,setTracks]=useState<Track[]>([]),[activeId,setActiveId]=useState(''),[playing,setPlaying]=useState(false),[volume,setVolume]=useState(25),[muted,setMuted]=useState(false),[repeat,setRepeat]=useState(false),[elapsed,setElapsed]=useState(0),[duration,setDuration]=useState(0),[error,setError]=useState('');
 const active=tracks.find(t=>t.id===activeId);
 const gainValue=muted?0:volume/100;
 function applyGain(value:number){if(gain.current&&context.current){gain.current.gain.setTargetAtTime(value,context.current.currentTime,.035)}else if(audioRef.current){audioRef.current.volume=value}}
 useEffect(()=>{applyGain(gainValue)},[gainValue]);
 useEffect(()=>{if(audioRef.current)audioRef.current.loop=repeat},[repeat]);
 useEffect(()=>()=>{const el=audioRef.current;el?.pause();for(const url of urls.current)URL.revokeObjectURL(url);urls.c¶»§q«^