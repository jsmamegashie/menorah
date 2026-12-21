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
 await click('Parallel');await page.locat¶»§q«^