// scroll.mjs <outPrefix> <w> <h> <y1,y2,...>  absolute y in px, or id:frac of that section's scroll range
import { createRequire } from 'module'; const require=createRequire(import.meta.url); const { chromium } = require('playwright');
const [,,out,w,h,ys]=process.argv; const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
await Promise.all(ys.split(',').map(async(y,i)=>{const p=await b.newPage({viewport:{width:+w,height:+h}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8123/site/index.html');await p.waitForTimeout(600);
await p.evaluate(y=>{if(/:/.test(y)){const[id,f]=y.split(':');const e=document.getElementById(id);const t=e.getBoundingClientRect().top+scrollY;scrollTo(0,t+(e.offsetHeight-innerHeight)*f)}else scrollTo(0,+y)},y);
await p.waitForTimeout(3500);await p.screenshot({path:`${out}-${i}.png`});}));await b.close();
