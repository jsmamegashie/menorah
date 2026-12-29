export type Role='Member'|'Admin';
export type Kind='sermons'|'devotionals'|'events'|'announcements'|'paths'|'pdfs';
export interface CourseQuestion {question:string;options:string[];answer:number}
export interface LessonProgress {readingDone:boolean;videoDone:boolean;bestScore:number;attempts:number;passedAt?:string;watchedVideos?:number[]}
export interface CourseReading {title:string;body:string;scripture?:string}
export interface CourseVideo {title:string;url:string;minutes?:number}
export interface CourseSession {title:string;minutes:number;videoUrl?:string;description?:string;scripture?:string;reflection?:string;reading?:string;readings?:CourseReading[];videos?:CourseVideo[];quiz?:CourseQuestion[]}
export interface Content {id:string;title:string;body:string;date:string;published:boolean;series?:string;speaker?:string;topic?:string;scripture?:string;prayer?:string;question?:string;location?:string;time?:string;lessons?:string[];courseSessions?:CourseSession[];url?:string;parts?:string[];duration?:number;artwork?:string;featured?:boolean;instructor?:string;attachments?:Attachment[]}
export type MemberStatus='Active'|'Visitor'|'Inactive'|'Suspended';
export interface Member {id:string;name:string;role:Role;birthday?:string;showBirthday?:boolean;status?:MemberStatus;phone?:string;email?:string;branch?:string;joined?:string;photo?:string}
export interface Reel {id:string;title:string;description:string;creator:string;source:'youtube'|'upload';youtubeId?:string;fileId?:string;poster?:string;published:boolean;visibility:'Everyone'|'Members'|'Admins';date:string;likes:string[];shares:number;views:number;sizeBytes?:number}
export type PodcastStatus='Draft'|'Scheduled'|'Live'|'Ended';
export interface PodcastRecording {id:string;minutes:number;publishedContentId?:string;date:string}
export interface PodcastSession {programme?:string;cohosts?:string[];id:string;title:string;description:string;cover:string;host:string;status:PodcastStatus;scheduledFor:string;startedAt?:string;endedAt?:string;peakListeners:number;recording?:PodcastRecording;giftsEnabled:boolean;commentsEnabled:boolean;visibility?:'Public'|'Unlisted';recordingOn?:boolean}
export interface AppNotification {id:string;title:string;body:string;date:string;kind:'birthday'|'reminder'|'podcast'|'reel'|'general';audience:'Everyone'|'Admins'|string;read:string[];link?:{name:string;id?:string}}
export interface BirthdaySettings {automatic:boolean;message:string;scripture:string;remindAdminsDaysBefore:number;lastRun?:string}
export interface BirthdayWish {id:string;celebrant:string;year:number;author:string;text:string;date:string;replies:{id:string;author:string;text:string;date:string}[]}
export interface GalleryPhoto {id:string;src:string;album:string;caption:string;date:string}
export interface OutreachProgram {id:string;title:string;date:string;location:string;detail:string;status:'Upcoming'|'Ongoing'|'Completed';image?:string;soulsReached?:number}
export interface StoreProduct {id:string;name:string;description:string;price:number;category:'Books'|'Stationery'|'Merchandise'|'Tickets'|'Other';stock:number;active:boolean;image?:string}
export interface PastorQuestion {id:string;topic:string;text:string;anonymous:boolean;author:string;date:string;answer?:string;answeredAt?:string;published:boolean}
export interface Livestream {id:string;title:string;description:string;scheduledFor:string;status:'Scheduled'|'Live'|'Ended';youtubeId?:string;replayId?:string}
export interface Attachment {id:string;kind:'image'|'pdf'|'link';name:string;url:string;size?:number}
export interface SharedVerse {ref:string;version:string;text:string}
export interface Message {/** Each person can open the photo one time. */once?:boolean;opened?:string[];/** Who answered with which emoji. */answers?:Record<string,string>;id:string;author:string;text:string;date:string;reply?:string;image?:string;attachments?:Attachment[];verse?:SharedVerse;audio?:string;audioSecs?:number;reactions:string[];priorityUntil?:string;forwarded?:boolean}
export interface Group {id:string;name:string;description:string;members:string[];admins:string[];messages:Message[];direct?:string}
export interface Testimony {id:string;author:string;title:string;body:string;category:string;approved:boolean;reactions:string[];photo?:string}
export interface Prayer {id:string;author:string;body:string;answered:boolean;prayed:string[]}
export interface PodcastGiftEvent {id:string;giftId:string;sender:string;recipient:string;tokens:number;date:string}
export interface TokenTransaction {id:string;kind:"purchase"|"gift"|"priority";tokens:number;date:string;usdCents?:number;giftId?:string;recipient?:string;roomId?:string}
export interface Room {usedBackgrounds?:string[];background?:string;video?:string[];gifts?:PodcastGiftEvent[];id:string;name:string;speakers:string[];listeners:string[];raised:string[];muted:string[];messages:Message[];reactions:number}
export interface Giving {id:string;fund:string;amount:number;frequency:string;method:string;status:'Success'|'Failed'|'Pending';date:string}
export interface Report {id:string;message:string;group:string;reason:string;resolved:boolean}
export interface Note {id:string;title:string;text:string}
export interface JournalEntry {id:string;title:string;body:string;date:string;answered:boolean}
export interface PastoralQuestion {id:string;topic:string;text:string;anonymous:boolean;date:string;answer?:string}
export interface MinistryRequest {id:string;type:'Volunteer'|'Pastoral care'|'New believer'|'Healing & miracle';name:string;detail:string;date:string;slot?:string;mode?:string;session?:string;phone?:string;status:'Submitted'|'Contacted'|'Completed'}
export interface DemoOrder {id:string;items:{name:string;quantity:number;price:number}[];date:string;total:number;status?:'Placed'|'Paid'|'Pending payment'|'Ready for pickup'|'Out for delivery'|'Completed'|'Cancelled';reference?:string;subtotal?:number;deliveryFee?:number;fulfilment?:'Pickup'|'Delivery';customer?:{name:string;phone:string;email:string;address?:string};paidWith?:string}
export type ActivityKind = "Watch"|"Listen"|"Read"|"Prayer"|"Quiz"|"Discipleship"|"Challenge";
export interface ActivityEntry {kind:ActivityKind;id:string;date:string}
export interface JourneyData {rhythmItems?:string[];activity:ActivityEntry[];leaderboardOptIn:boolean;onboarded:boolean;rhythm:Record<string,string[]>;journal:JournalEntry[];questions:PastoralQuestion[];quizScores:number[];memory:string[];challenges:Record<string,string[]>;challengeProofs?:Record<string,Record<string,{photo?:string;note?:string;at:string;method?:string}>>;birthday:string;birthdayPhoto?:string;branch:string;requests:MinistryRequest[];outreach:{id:string;name:string;detail:string;followed:boolean}[];cart:Record<string,number>;orders:DemoOrder[];checkins:string[];playlist:string[];lowData:boolean;gallery:{id:string;src:string;album:string}[];favorites:string[];saverVideoAutoplay?:boolean;saverWifiOnly?:boolean}
export interface CustomReadingPlan {id:string;title:string;books:string[];duration:number}
export interface SoulsProgress {won:number;goal:number;year:number;demo?:boolean}
export interface UserState {photo?:string;handle?:string;lessonProgress?:Record<string,LessonProgress>;tokenTransactions?:TokenTransaction[];journey:JourneyData;name:string;saved:string[];downloads:string[];notes:Note[];highlights:string[];read:string[];plan:number[];readingPlans?:Record<string,number[]>;customReadingPlans?:CustomReadingPlan[];lessons:Record<string,number>;completedSessions?:Record<string,number[]>;rsvps:string[];slots:string[];blocked:string[];seen:Record<string,number>;positions:Record<string,number>;dark:boolean;font:number;notifications:boolean;bellRead:boolean;lastSermon:string}
export interface HomeSettings {greeting?:string;showRhythm?:boolean;showDevotional?:boolean;showQuick?:boolean;showLeaderboard?:boolean;showEvents?:boolean;showPrayer?:boolean;showAnnouncements?:boolean;featuredEvent?:string;featuredDevotional?:string;welcomeHeadline?:string;welcomeCopy?:string}
export interface CustomChallenge {id:string;title:string;tagline:string;days:number;about:string;steps:string[];task:string;proof:string;verse:string;verify:'photo'|'in-app'|'none';tone:string;createdAt:string}
export interface Database {customChallenges?:CustomChallenge[];challengeVerify?:Record<string,'photo'|'in-app'|'none'>;birthdayWishes?:BirthdayWish[];gallery?:GalleryPhoto[];outreachPrograms?:OutreachProgram[];storeProducts?:StoreProduct[];pastorQuestions?:PastorQuestion[];reels?:Reel[];podcastSessions?:PodcastSession[];notifications?:AppNotification[];birthdaySettings?:BirthdaySettings;livestreams?:Livestream[];catalogueUpdates?:string[];soulsProgress?:SoulsProgress;appearance?:HomeSettings;liveBroadcast?:{id:string;title:string};content:Record<Kind,Content[]>;members:Member[];groups:Group[];testimonies:Testimony[];prayers:Prayer[];rooms:Room[];giving:Giving[];reports:Report[];user:UserState}
export interface Verse {verse:number;text:string}
export interface Book {name:string;chapters:{chapter:number;verses:Verse[]}[]}
export interface Bible {translation:string;books:Book[]}
