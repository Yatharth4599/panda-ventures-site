import { createRequire } from 'module'; const require=createRequire(import.meta.url); const { chromium } = require('playwright');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const V={front:'',turn:'?ry=-0.55&rx=0.2',apart:'?rx=0.35&ry=-0.5&ex=1.9&z=0.72'};
for(const[n,q]of Object.entries(V)){const p=await b.newPage({viewport:{width:1600,height:1510}});await p.goto('http://localhost:8123/tools/mark-test.html'+q);await p.waitForFunction(()=>document.title=='ok');await p.screenshot({path:`site/assets/mark-${n}.png`});}
await b.close();
