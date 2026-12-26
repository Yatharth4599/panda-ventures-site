// look.mjs <file|url[#id]> <out.png> [w] [h] [reduced] [full]
import { createRequire } from 'module'; import path from 'path'; const require=createRequire(import.meta.url);
const { chromium } = require('playwright'); const [,,src,out,w='1280',h='800',...f]=process.argv;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:+w,height:+h},reducedMotion:f.includes('reduced')?'reduce':'no-preference'});
p.on('console',m=>{if(m.type()=='error'&&!/support\.js|ERR_FILE/.test(m.text()+m.location().url))console.log('console:',m.text())}); p.on('pageerror',e=>console.log('pageerror:',e.message));
const fs=await import('fs'); const F=decodeURIComponent(new URL('../site/fonts/',import.meta.url).pathname);
await p.route(/fonts\.googleapis\.com/,r=>r.fulfill({contentType:'text/css',body:`@font-face{font-family:"Red Hat Display";src:url(https://fonts.gstatic.com/d.woff2);font-weight:300 900}@font-face{font-family:"Red Hat Text";src:url(https://fonts.gstatic.com/t.woff2);font-weight:300 700}`}));
await p.route(/fonts\.gstatic\.com/,r=>r.fulfill({contentType:'font/woff2',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(F+(r.request().url().includes('/d.')?'red-hat-display':'red-hat-text')+'.woff2')}));
const [base,id]=src.split('#'); await p.goto(/^http/.test(base)?base:'file://'+path.resolve(base),{waitUntil:'load'});
if(id){await p.evaluate(i=>document.getElementById(i)?.scrollIntoView(),id);} await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(id?2500:500);
const el=f.includes('full')&&id?await p.$('#'+id):null; await (el||p).screenshot({path:out,...(f.includes('full')&&!el?{fullPage:true}:{})});
const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth); if(o>0)console.log('OVERFLOW-X',o); await b.close();
