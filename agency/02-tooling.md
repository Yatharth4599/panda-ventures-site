# Panda Ventures: tooling research

Reference only; nothing was installed or run.

## 1. Repos

| Repo (tag) | What; licence | What we take |
|---|---|---|
| Leonxlnx/taste-skill [T] | Anti-generic design skill; MIT | 3D, pin and performance limits |
| Nutlope/hallmark [H] | Slop "gates"; MIT | Honesty, dark tokens, tells |
| pbakaus/impeccable [I] | Design and critique skill; Apache-2.0 | Craft floor, motion discipline |
| nextlevelbuilder/ui-ux-pro-max-skill [U] | Searchable CSV database; MIT | GSAP presets, motion accessibility |
| oso95/scroll-world [S] | Scroll-scrubbed video worlds; MIT | Dwell remap, scroll length (not the generated video) |
| emilkowalski/skill [E] | Animation standards; MIT | Durations, easings |
| heygen-com/hyperframes [F] | HTML-to-video, motion docs only; Apache-2.0 | Choreography timing |
| DavidHDev/react-bits [R] | React effects; MIT + Commons Clause | Ideas only: Threads, LightRays, ScrollReveal. Write our own |

## 2. Rulebook

**Type and space**
1. Body measure 65-75ch; display max 6rem; tracking no tighter than -0.04em; `text-wrap: balance` on heads. [I, H]
2. At most 2 families and 4 font files, under 160 KB. [T]
3. No eyebrows, tracked-caps labels, costume monospace, or one italic word in a heading. [H, I]
4. Section gaps at least 120px at 1440, varied; more space above a heading than below. [H, I]
5. At 1280x800 the headline, one sentence, primary action and logo are visible; about 80 words per screen. [H]

**Colour on dark**

6. All colour and fonts come from `:root` tokens. Ground OKLCH L 12-18%, ink L 92-96%, both warm-tinted; no `#000`/`#fff`. [H]
7. Contrast: body 4.5:1; large text, focus rings, field edges 3:1, checked over the brightest 3D frame. [H, I]
8. Elevation by lighter surfaces or hairlines. No CSS blooms, orbs or coloured glow shadows; ivory light comes from the 3D lighting. [H, I]
9. Body weight about 50 units lighter than a light-theme setting, where the font allows. [H]

**Motion**

10. Press `scale(.97)` 120ms; hover 150ms `ease`; menus 180ms in, 120ms out. [E, T]
11. Entrances 600ms `cubic-bezier(.16,1,.3,1)`; UI movement `cubic-bezier(.23,1,.32,1)` under 300ms; on-screen morphs `cubic-bezier(.77,0,.175,1)`. Conflict: [E] caps UI at 300ms, [I] allows 500-800ms for one authored entrance; we split by role. [H] uses ease-in exits; we follow [E]: no ease-in on UI.
12. Stagger 40-80ms, unequal; one entrance per container; exits about half as long. [E, F]
13. No bounce, `transition: all`, or animated width/height/top/left. [E, H, I]
14. One focal moment: the logo separation. No identical fade-up on every section; [I] beats [U]'s reveal presets. Landed titles stay still. [F]
15. The 3D must carry meaning: each of the three pieces names one thesis layer. [T] rejects decorative spinning logos; ours passes only this way.

**Scroll**

16. One pin, at most 3 screens, one per step, native scroll speed, skip link and progress marker. [T, H]
17. Scrub mapping is linear (`ease: "none"`); `scrub` 0.5-1 smooths input. Conflict: [H] forbids JS scrub and smoothing; our brief uses ScrollTrigger. [U]
18. Never scrub body text; scrolling up reverses cleanly. [H, S]

**Hover, access**

19. One hover signal, only on interactive elements, inside `(hover: hover) and (pointer: fine)`; the hit area never moves. [H, E, I]
20. `:focus-visible` instant. No animation on keyboard-initiated actions. [H, E]
21. Reduced motion: no pin, scrub or loops; static separated diagram; opacity fades 150-200ms; native anchor jumps. [E, H, U]
22. Content is complete with JS off or WebGL failed (poster or inline SVG). [H, T]

**Performance**

23. Total under 1.5 MB (fail 3 MB); 3D JS under 850 KB parsed. LCP under 2.5s ([T] warns at 4.5s; we are stricter), CLS under 0.1. [T]
24. One canvas, DPR cap 1.5, under 30 draw calls and 100k triangles, no shadow maps or post passes. [T]
25. Stop rendering offscreen and in hidden tabs; headline never waits for 3D. [T, I]
26. `overflow-x: clip` on html and body; no `100vw`; works 320-1920px. [H]

**Slop and honesty**

27. No gradient text, purple-blue or cyan gradients, glassmorphism, identical icon-card grids, nested cards or side stripes. [H, I, U]
28. No decorative grids, scroll cues, status dots, emoji icons, `01/02/03` unless sequence matters, or SVG noise grain. [H, I]
29. No invented metrics, logos, testimonials or portfolio; no "seamless/unlock/next-generation" copy. [H]

## 3. Five techniques

1. **Ribbon split.** Three meshes from curves and extruded cross-sections, sharing one assembled origin. One timeline tweens each group's position and quaternion from progress; HTML labels follow projected anchor points.
2. **Dwell remap** (after [S]). Blend linear progress with a cubic centred on 0.5, per step, weight about 0.5. Pieces settle while the label is read, without changing scroll speed.
3. **Warm light shaft** (idea from [R] LightRays). Fullscreen triangle behind the logo: angular falloff from an off-screen source, slow noise, sub-1/255 dither against banding. Freeze under reduced motion.
4. **Autonomy threads** (idea from [R] Threads). Instanced line strips displaced by noise in the vertex shader; a uniform converges them as "four shifts" enter. Draw as one call.
5. **Thesis word scrub** (idea from [R] ScrollReveal), one statement only. Split into word spans, keep the full string accessible, tween opacity 0.35 to 1 with stagger; text must pass large-text contrast when landed. Static under reduced motion.

## 4. QA checklist

1. 1280x800: headline, sentence, action, logo visible.
2. No sideways scroll at 320, 390, 768, 1440, 1920.
3. Buttons and nav labels never wrap.
4. JS off: all content readable.
5. WebGL blocked: poster shows, no errors.
6. Reduced motion: no pin, loops or travel.
7. Tab through: visible focus, logical order.
8. Skip link exits the pin.
9. Fast scroll down and up: no stuck or overlapping states.
10. Resize and rotate mid-pin: positions recalculate.
11. Reload mid-page and anchor links land correctly.
12. Contrast passes over the brightest frame.
13. Touch: no stuck hover; targets at least 44px.
14. Console clean; no broken requests or links.
15. Transfer, LCP, CLS meet rule 23.
16. Scroll at 4x CPU throttle: under 5% of frames over 50ms.
17. Offscreen or hidden tab: render loop stops.
18. Search CSS for `transition: all`, `ease-in` timing, `100vw`, literal colours outside tokens.
19. Visual sweep for rules 27-28.
20. Every claim, name and number traces to client material.
