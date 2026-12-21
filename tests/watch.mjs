import {chromium} from 'playwright';import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],...(process.argv[3]?{executablePath:process.argv[3]}:{})});
const page=await browser.newPage({viewport:{width:360,height:800}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const click=(name)=>page.getByRole('button',{name,exact:true}).first().click();
const check=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
try{
 await page.goto(process.argv[2]||'http://127.0.0.1:3000');await click('Continue as Member');await click('Enter The Menorah');await check();await page.screenshot({path:'/tmp/menorah-home-v3.png'});
 await page.locator('nav').getByRole('button',{name:'Library'}).click();
 await page.getByText('586 public uploads Â· Official channel',{exact:true}).waitFor();
 assert.equal(await page.locator('.watch-card').count(),18);
 await page.getByRole('button',{name:'Videos 69',exact:true}).click();await page.getByText('69 videos',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Replays 491',exact:true}).click();await page.getByText('491 videos',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Shorts 26',exact:true}).click();await page.getByText('26 videos',{exact:true}).waitFor();await click('Load more videos');assert.equal(await page.locator('.watch-card').count(),26);
 await page.getByRole('button',{n¶»§q«^