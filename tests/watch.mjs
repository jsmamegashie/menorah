import {chromium} from 'playwright';import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],...(process.argv[3]?{executablePath:process.argv[3]}:{})});
const page=await browser.newPage({viewport:{width:360,height:800}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const click=(name)=>page.getByRole('button',{name,exact:true}).first().click();
const check=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
try{
 await page.goto(process.argv[2]||'http://127.0.0.1:3000');await click('Continue as Member');await click('Enter The Menorah');await check();await page.screenshot({path:'/tmp/menorah-home-v3.png'});
 await page.locator('nav').getByRole('button',{name:'Library'}).click();
 await page.getByText('586 public uploads · Official channel',{exact:true}).waitFor();
 assert.equal(await page.locator('.watch-card').count(),18);
 await page.getByRole('button',{name:'Videos 69',exact:true}).click();await page.getByText('69 videos',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Replays 491',exact:true}).click();await page.getByText('491 videos',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Shorts 26',exact:true}).click();await page.getByText('26 videos',{exact:true}).waitFor();await click('Load more videos');assert.equal(await page.locator('.watch-card').count(),26);
 await page.getByRole('button',{name:'All 586',exact:true}).click();await page.getByLabel('Search videos').fill('THE CHURCH PT. 3');await page.getByText('1 video',{exact:true}).waitFor();assert.equal(await page.locator('.watch-card').count(),1);
 await click('Save video');await page.getByRole('button',{name:'Saved 1',exact:true}).click();await page.getByLabel('Search videos').fill('');assert.equal(await page.locator('.watch-card').count(),1);
 await page.reload();await click('Enter The Menorah');await page.locator('nav').getByRole('button',{name:'Library'}).click();await page.getByRole('button',{name:'Saved 1',exact:true}).click();assert.equal(await page.locator('.watch-card').count(),1);
 await page.getByRole('button',{name:/Watch THE CHURCH PT. 3/}).click();await click('Take notes');await page.getByLabel('Sermon notes').fill('Faith and fellowship');await click('Save notes');await page.getByText('Saved on this device.',{exact:true}).waitFor();
 await click('Play video');assert.equal(await page.locator('iframe').getAttribute('src'),'https://www.youtube-nocookie.com/embed/8BiAY74Pc74?autoplay=1&rel=0'); await check();
 await page.locator('nav').getByRole('button',{name:'Library'}).click();await page.getByText('586 public uploads · Official channel',{exact:true}).waitFor();await check();await page.screenshot({path:'/tmp/menorah-watch-v3.png'});
 assert.deepEqual(errors,[]);console.log('PASS: 586 video catalogue, all 3 categories, pagination, search, saved item persists, correct YouTube target and embedded player loaded, viewport width at 360px.');
}finally{await browser.close()}
