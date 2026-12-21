import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,...(process.argv[3]?{executablePath:process.argv[3]}:{}),args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:360,height:800},serviceWorkers:'block'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const click=async(name)=>page.getByRole('button',{name,exact:true}).first().click();
const balance=async()=>Number((await page.locator('.gift-balance strong').innerText()).replace(/[^0-9]/g,''));
const base=process.argv[2]||'http://127.0.0.1:3005';
const openLobby=async()=>{await page.locator('nav').getByRole('button',{name:'Explore',exact:true}).click();await page.getByRole('button',{name:/^Live podcasts/}).first().click();await page.locator('.podcast-live-preview').waitFor()};
try{
 await page.goto(base);await click('Continue as Member');await click('Enter The Menorah');await openLobby();
 await page.locator('.podcast-live-preview').click();await page.getByText('Welcome to our demo podcast!',{exact:false}).waitFor();
 assert.equal(await page.locator('.studio-seat').count(),1);
 await click('Send gift');await page.getByRole('dialog',{name:'Send a gift'}).waitFor();assert.equal(await balance(),0);
 assert.equal(await page.getByRole('button',{name:'Send Rose · 15',exact:true}).isDisabled(),true);
 await click('Fund wallet');await click('Simulate purchase · $15.00');await page.getByText('100 demo tokens added. No money charged.').waitFor();
 assert.equal(await balance(),100);await click('Back to gifts');
 await page.getByLabel('Gift recipient').selectOption('m0');await page.getByRole('button',{name:/Applause 30/}).click();
 await click('Send Applause · 30');await page.locator('.studio-gift-celebration').waitFor();assert.match(await page.locator('.studio-gift-celebration').innerText(),/You sent a clap/);
 assert.match(await page.locator('.studio-gift-event').innerText(),/You sent a clap/);await page.locator('.studio-gift-celebration').waitFor({state:'hidden',timeout:5000});
 await click('Send gift');assert.equal(await balance(),70);
 await page.getByRole('button',{name:/Crown 100/}).click();assert.equal(await page.getByRole('button',{name:'Send Crown · 100'}).isDisabled(),true);
 await click('Wallet activity');assert.match(await page.locator('.token-history').innerText(),/Demo token top-up/);assert.match(await page.locator('.token-history').innerText(),/Applause to Ama Nartey/);await click('Close gift shop');
 await click('Leave room');await page.locator('.podcast-live-preview').waitFor();
 await page.reload();await click('Enter The Menorah');await openLobby();await page.locator('.podcast-live-preview').click();await click('Send gift');assert.equal(await balance(),70);await click('Close gift shop');assert.match(await page.locator('.studio-gift-event').innerText(),/You sent a clap/);
 for(const w of [320,360,390,430,768]){await page.setViewportSize({width:w,height:800});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await click('Send gift');assert.ok(await page.locator('dialog[open]').evaluate(el=>el.scrollWidth<=el.clientWidth+1));await click('Close gift shop')}
 assert.deepEqual(errors,[]);console.log('PASS room entry, stage, gift sheet, simulated token purchase, gifting, ministry total, insufficient balance, wallet history, persistence, responsive layout, no page errors');
}finally{await browser.close()}
