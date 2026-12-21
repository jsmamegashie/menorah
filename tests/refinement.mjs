import {chromium} from 'playwright';import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],...(process.argv[3]?{executablePath:process.argv[3]}:{})});
const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
const click=async name=>page.getByRole('button',{name,exact:true}).first().click();
const nav=async name=>page.locator('nav').getByRole('button',{name,exact:true}).click();
const noOverflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
try{
 await page.goto(process.argv[2]||'http://127.0.0.1:3000');await click('Continue as Member');await click('Enter The Menorah');
 await nav('Explore');await page.locator('.explore-art-grid').waitFor();await page.waitForTimeout(350);await page.screenshot({path:'/tmp/menorah-explore-refresh.png'});await noOverflow();
 await click('Bible Read, study and highlight');await page.locator('.scripture-flow').waitFor();await page.waitForTimeout(350);await page.screenshot({path:'/tmp/menorah-bible-refresh.png'});await noOverflow();
 await page.locator('#verse-1').click();await click('Highlight');await click('Save');assert.ok(await page.locator('#verse-1').evaluate(e=>e.classList.contains('highlighted')));await click('Note');await page.getByLabel('Private notes').fill('Scripture reflection');await click('Save note');await page.getByLabel('Dismi¶»§q«^