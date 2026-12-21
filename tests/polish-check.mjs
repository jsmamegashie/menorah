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
 await click('View full leaderboard');await check('ranking');assert.equal(await page.locator('.podium').count(),0);assert.ok(await page.locator('.rank-row').count()>=7);await click('Monthly');await click('Join ranking');assert.ok(await page.locator('.rank-me').count());
 await nav('Explore');await check('explore');await click('Devotionals Your daily word');await check('devotions');await page.locator('.devotion-feature').click();await check('reader');assert.equal(await page.locator('.devotion-hero-frame img').evaluate(i=>i.complete&&i.naturalWidth>0),true);await page.locator('.devotion-scripture').click();await page.waitForTimeout(300);assert.ok(await page.locator('.scripture-reader').count());
 await nav('Give');await check('give');await click('₵200');await page.getByRole('button',{name:/^Card Bank card/}).click();await page.locator('.giving-submit').click();assert.ok(await page.locator('.receipt').count());await click('Giving history');assert.ok(await page.getByText('Giving history',{exact:true}).count());
 await nav('Library');await check('watch');await click('Listen');await check('listen');await page.locator('.listen-feature').click();await check('player');await click('Play');await page.waitForTimeout(200);assert.equal(await page.locator('.mini-player').count(),0);await click('Pause');
 await nav('Library');await click('Read');await check('read');await click('Exclusives');await check('exclusives');
 for(const w of [320,360,430,768,1280]){await page.setViewportSize({width:w,height:844});await nav('Give');await check('give-'+w,false);await nav('Library');await click('Listen');await check('listen-'+w,false);await nav('Home');await check('home-'+w,false)}
 assert.deepEqual(errors,[]);
 console.log('PASS UI flows');
}finally{await browser.close()}
