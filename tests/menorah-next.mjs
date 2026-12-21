import {chromium} from 'playwright';import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:process.argv[3]||'/usr/bin/chromium',args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
const base=process.argv[2]||'http://127.0.0.1:3004';
const click=async(name)=>page.getByRole('button',{name,exact:true}).first().click();
const nav=async(name)=>page.locator('nav').getByRole('button',{name,exact:true}).click();
try{
 await page.goto(base);await click('Continue as Member');await click('Enter The Menorah');
 await page.locator('.home-editorial-hero').click();await page.locator('.devotion-scripture').waitFor();
 assert.equal(await page.getByRole('button',{name:'Next devotional'}).isDisabled(),true);
 await click('Previous');assert.equal(await page.getByRole('button',{name:'Next devotional'}).isEnabled(),true);
 await click('Next devotional');assert.equal(await page.getByRole('button',{name:'Next devotional'}).isDisabled(),true);
 await page.locator('.devotion-scripture').click();await page.locator('.scripture-flow').waitFor();assert.match(await page.locator('.scripture-reference').innerText(),/Psalm[s]? 23/);
 await click('Compare');await page.locator('.compare-verse').first().waitFor();assert.equal(await page.locator('.compare-texts').first().locator('p').count(),2);
 await click('Parallel');await page.locator('.parallel .compare-verse').first().waitFor();await click('Study');await page.locator('.study-card').first().waitFor();
 await page.locator('.study-card p button').first().click();await page.getByText(/Word search:/).waitFor();await click('Read');await click('Go back');await page.locator('.devotion-scripture').waitFor();console.log('PASS devotional chronology, scripture deep link, comparison, parallel, study and return');
 await nav('Home');await page.locator('.programme-ticket').first().waitFor();assert.equal(await page.locator('.programme-image img').first().evaluate(el=>getComputedStyle(el).objectFit),'cover');await page.screenshot({path:'/tmp/menorah-home-layered.png',fullPage:true});
 await page.reload();await page.getByRole('button',{name:'Enter The Menorah'}).waitFor();await click('Enter The Menorah');
 await nav('Give');await page.locator('.giving-review').waitFor();console.log('PASS programme artwork, welcome on reopen, giving review');
 await page.route('**/api/youtube-live',r=>r.fulfill({json:{configured:true,status:'live',live:{id:'8BiAY74Pc74',title:'Test live broadcast'}}}));
 await page.reload();await click('Enter The Menorah');await page.locator('.live-alert').waitFor();await page.locator('.live-alert').click();await page.locator('iframe').waitFor();assert.match(await page.locator('iframe').getAttribute('src'),/8BiAY74Pc74/);await click('Take notes');await page.getByLabel('Sermon notes').fill('Live test');await click('Save notes');assert.deepEqual(errors,[]);console.log('PASS simulated live detection, alert, embedded player and notes; no real broadcast claimed');
}finally{await browser.close()}
