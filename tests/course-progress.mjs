import assert from 'node:assert/strict';
import {recordStep,recordVideoItem,submitQuiz,unlocked,completedLessons,lessonProgress} from '../lib/course-progress.ts';
import {raveSessions,RAVE_COURSE_ID} from '../lib/rave-course.ts';
const user={},id=RAVE_COURSE_ID,[one,two]=raveSessions;
const date='2026-12-18T12:00:00Z';
assert.equal(unlocked(user,id,0),true);assert.equal(unlocked(user,id,1),false);
assert.equal(recordStep(user,id,1,'reading'),false);
assert.equal(recordStep(user,id,0,'video'),false);
assert.equal(submitQuiz(user,id,0,one,one.quiz.map(q=>q.answer),date),null);
assert.equal(recordStep(user,id,0,'reading'),true);
assert.equal(recordStep(user,id,0,'video'),true);
assert.equal(submitQuiz(user,id,0,one,[0,0,0,0,0],date).passed,false);
assert.equal(unlocked(user,id,1),false);
const correct=one.quiz.map(q=>q.answer);correct[0]=0;
assert.equal(submitQuiz(user,id,0,one,correct,date).score,80);
assert.equal(unlocked(user,id,1),true);
assert.deepEqual(completedLessons(user,id,2),[0]);
assert.equal(lessonProgress(user,id,0).attempts,2);
assert.equal(recordStep(user,id,1,'reading'),true);
assert.equal(recordStep(user,id,1,'video'),true);
assert.equal(submitQuiz(user,id,1,two,two.quiz.map(q=>q.answer),date).passed,true);
assert.deepEqual(completedLessons(JSON.parse(JSON.stringify(user)),id,2),[0,1]);
console.log('PASS locked lessons, reading and video prerequisites, failed quiz, 80% pass, retry, progression and persistence');

const multi={};assert.equal(recordVideoItem(mult¶»§q«^