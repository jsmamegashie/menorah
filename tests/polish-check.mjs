import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({...(process.argv[3]?{executablePath:process.argv[3]}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const base=process.argv[2]||'http://127.0.0.1:3000';
const click=async name=>page.getByRole('button',{name,exact:true}).first().click();
const nav=async name=>page.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name,exact:true}).click();
async function check(label,capture=true){await page.waitForTimeout(220);const state=await page.evaluate(()=>({width:innerWidth,doc:document.documentElement.scrollWidth,nav:document.querySelector('.bottom-nav').getBoundingClientRect().toJSON(),broken:[...document.querySelectorAll('main img')].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src)}));assert.ok(state.doc<=state.width,label+' overflow '+JSON.stringify(state));console.log(label, 'width',state.width,'nav',Math.round(state.nav.bottom),'broken',state.broken.length);if(capture)await page.screenshot({path:'/tmp/menorah-'+label+'.png'});}
try {
 await page.goto(base,{waitUntil:'domcontentloaded'});await click('Continue as Member');await click('Enter The Menorah');
 await check('home');
 await click('View full leaderboard');await check('ranking');assert.equal(await page.locator('.po¶»§q«^