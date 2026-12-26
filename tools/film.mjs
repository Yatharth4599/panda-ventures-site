// film.mjs <id> <w> <h> <out> t1,t2,... : frames over time with one page
import { createRequire } from 'module'; const require=createRequire(import.meta.url); const { chromium } = require('playwright'); const [,,id,w,h,out,ts]=process.argv;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}); const p=await b.newPage({viewport:{width:+w,height:+h}}); p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8123/site/index.html'); await p.evaluate(i=>document.getElementById(i).scrollIntoView(),id); let t=0,i=0; for(const x of ts.split(',')){await p.waitForTimeout(+x-t);t=+x;await p.screenshot({path:`${out}-${i++}.png`});} await b.close();
