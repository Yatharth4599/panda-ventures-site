import { createRequire } from 'module'; const require=createRequire(import.meta.url);
const { chromium } = require('playwright'); const S=process.argv[2];
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const views={front:'',yaw:'?ry=0.6',yawn:'?ry=-0.7&rx=0.25',explode:'?rx=0.7&ry=-0.5&ex=2.2',draw:'?draw=0.5'};
await Promise.all(Object.entries(views).map(async([n,q])=>{const p=await b.newPage({viewport:{width:1590,height:1500}});p.on('console',m=>console.log(n,m.text()));p.on('pageerror',e=>console.log(n,e.message));
await p.goto('http://localhost:8123/tools/mark-test.html'+q);await p.waitForFunction(()=>document.title=='ok',null,{timeout:30000});await p.screenshot({path:`${S}/m-${n}.png`});}));
await b.close();
