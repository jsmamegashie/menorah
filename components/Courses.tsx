'use client';
import {useEffect,useState} from 'react';
import {ArrowRight,BookOpen,Check,CheckCircle2,ChevronRight,Clock,GraduationCap,Lock,Play,Video,ExternalLink,ListChecks,RotateCcw} from 'lucide-react';
import {brand,landscapeArt} from '@/config/brand';
import {service} from '@/lib/service';
import type {Content,CourseSession,CourseReading,CourseVideo,Database} from '@/lib/types';
import {completedLessons,lessonProgress,recordStep,recordVideoItem,submitQuiz,unlocked,validQuiz,PASS_MARK} from '@/lib/course-progress';
import {RAVE_COURSE_ID,RAVE_PLAYLIST_URL,type PlaylistResult,type PlaylistVideo} from '@/lib/rave-course';
import type {Go} from './Journey';
import {youtubeStreamId} from './Watch';

const samples:Record<string,CourseSession[]>={
 p0:[
  {title:'The foundation of faith',minutes:15,scripture:'Hebrews 11:1',description:'Explore what faith means and how trust in God shapes the choices we make each day.',reflection:'What would it look like to trust God in one area of your life today?'},
  {title:'Growing through the Word',minutes:20,scripture:'2 Timothy 3:16',description:'Develop a regular habit of reading, reflecting on and applying Scripture.',reflection:'Choose a practical way to make time for the Word this week.'},
  {title:'Living out your faith',minutes:15,scripture:'James 2:14',description:'Reflect on the connection between faith, love and practical action.',reflection:'Identify one way to put your faith into action.'}
 ],
 p1:[
  {title:'Understanding pr¶»§q«^