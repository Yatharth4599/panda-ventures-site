import { createRequire } from 'module'; const require=createRequire(import.meta.url); const { chromium } = require('playwright');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const n of ['intelligence','execution','coordination']){const p=await b.newPage({viewport:{width:1080,height:840}});await p.goto('http://localhost:8123/tools/still.html?pose='+n);await p.waitForFunction(()=>document.title=='ok',null,{timeout:30000});await p.screenshot({path:`site/assets/layer-${n}.png`});}
await b.close();
