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
 (user.lessonProgress??={})[lessonKey(courseId,index)]=updated;return true;
}
// A video stage is complete only when every assigned recording is confirmed.
export function recordVideoItem(user:UserState,courseId:string,index:number,videoIndex:number,count:number){
 if(!unlocked(user,courseId,index)||!Number.isInteger(videoIndex)||videoIndex<0||videoIndex>=count||!Number.isInteger(count)||count<1)return false;
 const p=lessonProgress(user,courseId,index);if(!p.readingDone)return false;
 if(p.videoDone)return true;
 const watchedVideos=Array.from(new Set([...(p.watchedVideos||[]),videoIndex])).filter(n=>n>=0&&n<count);
 (user.lessonProgress??={})[lessonKey(courseId,index)]={...p,watchedVideos,videoDone:watchedVideos.length===count};
 return true;
}
export function submitQuiz(user:UserState,courseId:string,index:number,session:CourseSession,answers:number[],date:string){
 const p=lessonProgress(user,courseId,index);
 if(!unlocked(user,courseId,index)||!p.readingDone||!p.videoDone||!validQuiz(session)||answers.length!==session.quiz!.length||session.quiz!.some((q,i)=>!Number.isInteger(answers[i])||answers[i]<0||answers[i]>=q.options.length))return null;
 const correct=session.quiz!.filter((q,i)=>q.answer===answers[i]).length,total=session.quiz!.length;
 const score=Math.floor(correct/total*100),passed=score>=PASS_MARK;
 const n:LessonProgress={...p,bestScore:Math.max(p.bestScore,score),attempts:p.attempts+1,passedAt:p.passedAt||(passed?date:undefined)};
 (user.lessonProgress??={})[lessonKey(courseId,index)]=n;return {correct,total,score,passed,newlyPassed:passed&&!p.passedAt};
}
