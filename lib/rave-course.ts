import type {Content,CourseQuestion,CourseSession} from './types';
export const RAVE_PLAYLIST_ID='PLlHN_6DFbKRXdBTbrAUBmjPSvn3QD_-8m';
export const RAVE_COURSE_ID='rave-connect-demo';
export const RAVE_PLAYLIST_URL='https://www.youtube.com/playlist?list='+RAVE_PLAYLIST_ID;
const q=(question:string,options:string[],answer:number):CourseQuestion=>({question,options,answer});
export const raveSessions:CourseSession[]=[
 {
  title:'Social Media Growth Hacks for SMEs and Professionals',minutes:110,videoUrl:'https://www.youtube.com/watch?v=7bawnEqanq4',
  description:'With Kay Joliey · Understand how an intentional social media strategy can help small businesses and professionals build meaningful visibility.',
  reading:'Growth starts with clarity about the people you want to reach. Define a specific audience, decide what outcome you want from your content, and create posts that address real needs. Consistency is more valuable than posting at random. A practical content plan might combine educational, community-building and promotional posts. Measure results against your goal: reach and engagement help you understand awareness, while enquiries, clicks and conversions are more useful when your objective is action. Review your results regularly and use what you learn to improve your next experiment.\n\nBefore watching, choose one social media account you would like to improve, identify its target audience and set one measurable goal.',
  reflection:'Choose one account or business and outline a seven-day content experiment. What will you post, who is it for, and how will you measure success?',
  quiz:[
   q('What should you define before planning social media content?',['The most expensive editing software','The intended audience and goal','The number of trending hashtags','The personal preferences of every competitor'],1),
   q('Which content plan is most useful for sustained growth?',['Post only when inspiration strikes','Repeat the same promotion every day','Avoid reviewing results','Publish consistently with a clear mix of useful content'],3),
   q('If your goal is customer enquiries, which metric is most relevant?',['Enquiries or conversions','Number of colours in the feed','Total emojis used','Your own number of posts alone'],0),
   q('What is a useful way to improve a campaign over time?',['Change every variable at once','Stop measuring performance','Test an approach, review the data and refine it','Copy a large brand without considering your audience'],2),
   q('Which post is most likely to build relevant trust?',['A misleading claim for quick attention','Practical advice tailored to the audience’s needs','An unrelated viral clip every day','A post with no clear message'],1)
  ]
 },
 {
  title:'Digital Storytelling That Converts',minutes:77,videoUrl:'https://www.youtube.com/watch?v=aRy1hwyoDvE',
  description:'With OAK · Learn to structure digital stories around audience needs, a clear message and a meaningful next action.',
  reading:'A compelling digital story connects an audience’s situation to an outcome that matters to them. Begin with a relatable context and a clear challenge. Explain what changed, show credible evidence where possible, and make the next step easy to understand. A story does not need exaggerated claims to be effective: authentic language, specific examples and clarity can build trust. Align the call to action with the purpose of your story. For an awareness message, it might be an invitation to learn more; for a campaign, it could be a relevant enquiry or registration. After publishing, evaluate whether the audience understood the message and took the intended action.\n\nBefore watching, think of a real story from a project you know. Write down the audience, challenge, change and next action.',
  reflection:'Draft a short digital story for a project: introduce a real challenge, explain the change and end with one clear call to action.',
  quiz:[
   q('What makes a story relevant to its intended audience?',['A connection to their situation or needs','A longer caption in every case','A complicated message','A promise unrelated to their needs'],0),
   q('Which outline is most coherent?',['Buy now, unrelated image, discount','Colours, hashtags, random facts','Context, challenge, change and next action','A list of slogans with no connection'],2),
   q('How can a brand strengthen trust in a story?',['Invent dramatic results','Use authentic examples and credible evidence','Make claims it cannot support','Hide the message until the end'],1),
   q('What should determine a call to action?',['The current trending phrase','The personal preference of the editor','The number of available fonts','The purpose of the story and the audience’s next step'],3),
   q('How should you judge whether a storytelling campaign worked?',['Review whether the audience understood and took the intended action','Count the number of words only','Look exclusively at the design layout','Assume every view became a customer'],0)
  ]
 }
];
export const raveCourse:Content={
 id:RAVE_COURSE_ID,title:'Rave Connect: Digital Growth',body:'Explore social media strategy and digital storytelling through two Rave Connect webinar recordings.',date:'2026-01-01',published:true,instructor:'RAVVIS MEDIA · Practice course',artwork:'/art/invitation-wide.webp',courseSessions:raveSessions
};
export type PlaylistVideo={id:string;title:string;minutes:number;thumbnail:string;embeddable:boolean};
export type PlaylistResult={configured:boolean;status:'ready'|'unconfigured'|'unavailable';videos:PlaylistVideo[]};
