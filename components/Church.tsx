'use client';
import React,{useState,useEffect,useRef,useSyncExternalStore} from 'react';
import {Home,Headphones,BookOpen,ArrowLeft,Bell,ChevronRight,Play,Pause,Bookmark,Download,Share2,Heart,HandHeart,Radio,UserRound,GraduationCap,Search,Plus,Mic,Phone,PhoneOff,Volume2,MicOff,Check,Clock,WifiOff,LogOut,Shield,Trash2,Send,ImagePlus,Flag,Reply,MoreHorizontal,X,Sun,CheckCircle2,FileText,Hand,ArrowRight,BookMarked,ChevronLeft,ChevronDown,Type,NotebookPen,BookOpenCheck,History,CreditCard,Columns2,Languages,Shuffle,SlidersHorizontal,RotateCcw,RotateCw,CalendarDays,MapPin} from 'lucide-react';
import {PodcastHub} from './Podcasts';
import LivePodcastRoom from './LivePodcastRoom';
import {WalletTrigger,RoomGiftActivity} from './PodcastGifts';
import {StrongStudy} from './StrongStudy';
import {ReadingPlansPage,ReadingPlanPage,ReadingPlanBuilder,ReadingPlanDay} from './ReadingPlans';
import {SoulsProgressEditor} from './SoulsProgress';
import {TestimonyShare} from './TestimonyShare';
import {CourseOverview,CourseLesson,CourseSessionEditor} from './Courses';
import {Compass,LibraryBig} from 'lucide-react';
import {HomeV2,LibraryV2,ExploreV2,ProfileV2,JourneyScreen,Journal,Pastor,Memory,Challenges,Branches,Birthday,Gallery,Shop,Orders,Requests,Outreach,Passes,Playlists,PersonalRecords,Leaderboard} from './Journey';
import {WelcomeFlow,DevotionalLibrary,DevotionalReader,BibleGames} from './Experience';
import {brand,landscapeArt} from '@/config/brand';
import {ProgrammeCard,eventArtwork¶»§q«^