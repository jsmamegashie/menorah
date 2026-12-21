export type Role='Member'|'Leader'|'Admin';
export type Kind='sermons'|'devotionals'|'events'|'announcements'|'paths'|'pdfs';
export interface CourseQuestion {question:string;options:string[];answer:number}
export interface LessonProgress {readingDone:boolean;videoDone:boolean;bestScore:number;attempts:number;passedAt?:string;watchedVideos?:number[]}
export interface CourseReading {title:string;body:string;scripture?:string}
export interface CourseVideo {title:string;url:string;minutes?:number}
export interface CourseSession {title:string;minutes:number;videoUrl?:string;description?:string;scripture?:string;reflection?:string;reading?:string;readings?:CourseReading[];videos?:CourseVideo[];quiz?:CourseQuestion[]}
export interface Content {id:string;title:string;body:string;date:string;published:boolean;series?:string;speaker?:string;topic?:string;scripture?:string;prayer?:string;question?:string;location?:string;time?:string;lessons?:string[];courseSessions?:CourseSession[];url?:string;parts?:string[];duration?:number;artwork?:string;featured?:boolean;instructor?:string}
export interface Member {id:string;name:string;role:Role}
export interface Message {id:string;author:string;text:string;date:string;reply?:string;image?:string;reactions:string[]}
export interface Group {id:string;name:string;description:string;members:string[];admins:string[];messages:Message[]}
export interface Testimony {id:string;author:string;title:string;body:string;category:string;approved:boolean;react¶»§q«^