// Assembles site/index.html from site/sections/*/section.html. CSS and JS stay as separate, readable files.
import fs from 'fs'; const root=decodeURIComponent(new URL('..',import.meta.url).pathname), S=root+'site/';
const order=['hero','belief','layers','shifts','economy','regions','discipline','research','close'];
const w=JSON.parse(fs.readFileSync(root+'agency/word-paths.json')); const have=order.filter(i=>fs.existsSync(`${S}sections/${i}/section.html`));
const missing=order.filter(i=>!have.includes(i)); if(missing.length)console.log('not built yet:',missing.join(', '));
const body=have.map(i=>{let h=fs.readFileSync(`${S}sections/${i}/section.html`,'utf8').trim(); if(fs.existsSync(`${S}sections/${i}/script.js`)&&!/data-js/.test(h.slice(0,300)))h=h.replace(/<section /,'<section data-js ');return h;}).join('\n\n');
const word=`<svg class="w" viewBox="0 0 532 151" aria-hidden="true"><path fill="currentColor" d="${w.p}"/><path fill="currentColor" opacity=".86" d="${w.v}"/></svg>`;
const html=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Panda Ventures</title>
<meta name="claude:search" content="Landing page for Panda Ventures, a research-led technology investment firm. A 3D ribbon P in warm light comes apart into three layers, Intelligence, Execution and Coordination, as you scroll. Includes an interactive software agent with a spending limit, a regional view, where the firm is cautious, and a public risk ledger. Black and ivory venture capital website.">
<meta name="description" content="Panda Ventures is a research-led technology investment firm that intends to invest in the infrastructure of an autonomous economy.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#080808">
<script>/* decided before first paint, so nothing below moves later: js = scripts run, pinned = the scrolling 3D scene fits */
(d=>{d.classList.add('js');try{window.__gl=!!document.createElement('canvas').getContext('webgl2')}catch(e){window.__gl=false}
if(__gl&&innerHeight>=560&&!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('pinned')})(document.documentElement)</script>
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/red-hat-display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/base.css">
<link rel="stylesheet" href="css/shell.css">
${have.map(i=>`<link rel="stylesheet" href="sections/${i}/style.css">`).join('\n')}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="nav"><div class="wrap">
<a class="brand" href="#hero" aria-label="Panda Ventures, top of page"><img class="m" src="assets/mark.svg" alt="" width="36" height="34">${word}</a>
<ul id="nav-links"><li><a href="#layers">Thesis</a></li><li><a href="#shifts">Why now</a></li><li><a href="#economy">Agent economy</a></li><li><a href="#regions">Regions</a></li><li><a href="#discipline">What we ask</a></li><li><a href="#research">Risks</a></li><li class="only"><a href="#contact">Get in touch</a></li></ul>
<a class="btn" href="#contact">Get in touch</a>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav-links">Menu</button>
</div></header>
<main id="main">
${body}
</main>
<script src="vendor/gsap.min.js"></script>
<script src="vendor/ScrollTrigger.min.js"></script>
<script type="module" src="js/main.js"></script>
</body>
</html>
`; fs.writeFileSync(S+'index.html',html); console.log('built',have.length,'sections',(html.length/1024|0)+'KB');
