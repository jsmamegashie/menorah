import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage'],...(process.argv[3]?{executablePath:process.argv[3]}:{})});
const page=await browser.newPage({viewport:{width:390,height:844}});
const base=process.argv[2]||'http://127.0.0.1:3002';
const consoleErrors=[];page.on('pageerror',e=>consoleErrors.push(e.message));
const click=async(name)=>page.getByRole('button',{name,exact:true}).first().click();
const nav=async(name)=>page.locator('nav').getByRole('button',{name,exact:true}).click();
async function verifyImage(selector,file){const img=page.locator(selector).first();await img.waitFor();await page.waitForFunction(sel=>{const el=document.querySelector(sel);return el?.complete&&el.naturalWidth>0},selector);assert.ok((await img.getAttribute('src')).endsWith(file));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
try {
 await page.goto(base);
 await click('Continue as Member');await click('Enter The Menorah');
 for(const w of [360,390,430,768,1280]){
  await page.setViewportSize({width:w,height:844});await nav('Home');
  await verifyImage('.home-editorial-hero img','shepherd-wide.webp');
  if(w===390)await page.screenshot({path:'/tmp/menorah-art-home.png'});
  await page.locator('.home-editorial-hero').click();await verifyImage('.devotion-hero-frame img','shepherd-wide.webp');
  if(w===390)await page.screenshot({path:'/tmp¶»§q«^