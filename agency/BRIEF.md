# Panda Ventures landing page: studio brief (read fully, it is the contract)

Client text: the thesis document, held privately by the client (not in this repo). Rulebook: `agency/02-tooling.md` section 2. Tokens: `site/css/base.css` (never invent colours or fonts).

## The idea
The logo is a P made of three surfaces, and the thesis has three layers. **The mark is the thesis.** Canopy = Intelligence, bright blade = Execution, lower sheet = Coordination.
Someone who reads no body text must still leave knowing: *software is starting to act in the economy, and Panda funds the infrastructure that takes.*
One running story ties the page together: **a software agent asked to keep a warehouse stocked.** It decides (Intelligence), it acts (Execution), it proves who it is and pays (Coordination). Reuse this agent wherever an example is needed. Always present it as an illustration.

## Look
Black ground, one light source. Ivory is LIGHT, not paint: bright means active, dim means inert, hollow means refused. No second hue anywhere. One section (Discipline) flips to ivory paper: decisions are made in daylight.
Vocabulary to draw from: long tapering blades of light, arcs and lens shapes cut from the P, hairlines, translucent sheets. Large confident forms that can be cropped, precise as an instrument. Not: globes, particle clouds, neural nodes, dotted maps, card grids, icons in circles, glass, neon, gradient text, eyebrow labels, 01/02/03 numbering, monospace costume, status dots.
Type: Red Hat Display headings (weight 460, tight), Red Hat Text body. Sentence case. No size below 14px. Body >= 4.5:1.

## Voice
Plain, specific, calm, short sentences. "We intend to", "we believe": this is a new fund. Every claim must trace to the client's thesis.
Never publish: fund size, stage, cheque size, returns, portfolio, team names, any track record; anything the client marked internal; the word "working thesis" as a hedge everywhere (once, in the footer, is enough). No invented numbers, quotes or companies. No "seamless, unlock, unleash, next-generation, revolutionise". No em dashes. Headings state a point, they do not label a topic.

## Page order and owners
1 hero (chair) · 2 belief (dept A) · 3 layers, the one pinned scene (chair) · 4 shifts "why now" (A) · 5 economy, AI x Web3 interactive (B) · 6 regions (C) · 7 discipline, ivory paper (D) · 8 research: method + risk ledger (E) · 9 close + footer (E; the 3D mark re-forms behind it)

## Round 1: three directions per section (boards)
Three genuinely different ideas (different form, not restyles) each a static 1280x800 frame at `boards/project/<Section>-A.dc.html`, `-B`, `-C` (Section = Belief, Shifts, Economy, Regions, Discipline, Research, Close). Exact file shape, no deviation:
```
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Belief A: short name</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@400..700&family=Red+Hat+Text:wght@400..600&display=swap" rel="stylesheet">
<style>
body{margin:0}
a{color:#e6dfd5}a:hover{color:#fff8ec}
</style>
</helmet>
<div style="width: 1280px; height: 800px; box-sizing: border-box; background: #080808; color: #e6dfd5; font-family: 'Red Hat Text', sans-serif; position: relative; overflow: hidden"> ...design... </div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1280,"height":800}}'>
class Component extends DCLogic { renderVals() { return {}; } }
</script>
</body>
</html>
```
Inline `style` only, literal hex colours, real text, inline SVG for drawing (generate path data with a throwaway script if useful), no scripts, no `{{ }}`, no images, every tag closed. Keep each under 14k characters.
Look at each board once (Playwright: `NODE_PATH=$(npm root -g) node tools/look.mjs <file.html> <out.png> [width] [height]`), fix what is wrong. Boards are judged as finished design, not wireframes.
Reply with: for each board one line (idea, what a non-reader understands, weakness), then your recommendation. Under 120 words. Then stop and wait for the council's verdict.

## Round 2: production (only after the verdict)
Write `site/sections/<id>/section.html` (one `<section id="<id>">` root, semantic, complete and readable without JS), `style.css` (every selector starts with `#<id>`), and if needed `script.js` (ES module, `export default function init(root, { gsap, ScrollTrigger, reduced })`). Vanilla only.
- Works 320 to 1920px wide, designed (not just stacked) at 390px. Targets >= 44px.
- No pinning, no scroll hijack. Motion explains something or is absent. Loops run only while on screen (IntersectionObserver) and never under `reduced`; the static state is the finished state.
- Animate transform, opacity, stroke-dashoffset only.
- Section padding-block: var(--gap-section). Background transparent on dark sections is fine; `discipline` uses class `paper`.
- Test in isolation with `node tools/build.mjs` then `tools/look.mjs http://localhost:8123/site/index.html#<id> out.png 1280 800` and 390 844.

## Round 3: client feedback, December 2026 (overrides anything above that conflicts)
"Too wordy. No space to breathe." Cut words hard, enlarge what stays, let motion explain. About 1,600 words on the page now; the target is under 650.
- One idea per screen. If a line is not missed when removed, remove it. No paragraph longer than one sentence of about 14 words. No captions explaining the graphic.
- Empty space is part of the design: at 1440x900 at least half of each screen stays empty ground.
- Motion follows the reader's scroll (progress, reversible, native speed) instead of playing once on a timer. No scroll hijack. A section may use a sticky stage of up to 220svh if it earns it.
- Detail is available on demand (hover, focus, tap), one item at a time, never all at once.
Chosen mixes: hero A that expands into B · economy B's sentence driving C's reach · regions C, the logo as the map, with flags · discipline A's struck words as B's falling slices · research A, the beam · close A, inside the mark.
