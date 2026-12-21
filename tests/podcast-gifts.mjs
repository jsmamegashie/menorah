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
 assert.equal(await page.getByRole('button',{name:'Send Rose Â· 15',exact:true}).isDisabled(),true);
 await click('Fund wallet');await click('Simulate purchase Â· $15.00');await page.getByText('100 demo tokens added. No mo¶»§q«^