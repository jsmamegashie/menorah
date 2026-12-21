import type {CourseSession,LessonProgress,UserState} from './types';
export const PASS_MARK=80;
export const lessonKey=(courseId:string,index:number)=>courseId+'~'+index;
export const emptyProgress=():LessonProgress=>({readingDone:false,videoDone:false,bestScore:0,attempts:0});
export const lessonProgress=(user:UserState,courseId:string,index:number)=>user.lessonProgress?.[lessonKey(courseId,index)]||emptyProgress();
export function isPassed(p:LessonProgress){return p.readingDone&&p.videoDone&&p.bestScore>=PASS_MARK&&!!p.passedAt}
export function unlocked(user:UserState,courseId:string,index:number){return index>=0&&Array.from({length:index},(_,i)=>isPassed(lessonProgress(user,courseId,i))).every(Boolean)}
export function completedLessons(user:UserState,courseId:string,count:number){const result:number[]=[];for(let i=0;i<count;i++){if(!isPassed(lessonProgress(user,courseId,i)))break;result.push(i)}return result}
export function validQuiz(session:CourseSession){return !!session.quiz?.length&&session.quiz.every(q=>q.question.trim()&&q.options.length>=2&&q.options.every(x=>x.trim())&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length)}
export function recordStep(user:UserState,courseId:string,index:number,step:'reading'|'video'){
 if(!unlocked(user,courseId,index))return false;
 const p=lessonProgress(user,courseId,index);
 if(step==='video'&&!p.readingDone)return false;
 const updated={...p,...(step==='reading'?{readingDone:true}:{videoDone:true})};
 (user.lesso¶»§q«^