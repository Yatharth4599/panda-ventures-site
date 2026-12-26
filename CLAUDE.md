# Panda Ventures landing page

Static site: plain HTML, CSS and JavaScript with vendored three.js and GSAP. No framework, no bundler, no install needed to view it.

## When asked to run or show the site
1. Run `npm start` in the background. It serves this folder on port 8123.
2. Open http://localhost:8123/site/ (the website) or http://localhost:8123/boards/ (the 27 templates).
Do not open `site/index.html` as a file: the 3D needs a server. Do not rebuild, reformat or upgrade anything just to run it.

## When editing
- Never edit `site/index.html` or `site/js/mark-data.js` by hand; both are generated.
- Edit `site/sections/<id>/section.html`, `style.css` and `script.js`, then run `npm run build`. The header and page head are in `tools/build.mjs`.
- Section order: hero, belief, layers, shifts, economy, regions, discipline, research, close.
- Use the tokens in `site/css/base.css`. Do not add colours or fonts.
- Read `agency/BRIEF.md` for the design idea and voice, and `agency/02-tooling.md` for the motion and accessibility rules.
- Keep it quiet: one idea per screen, no paragraph over one sentence, plenty of empty space. Motion follows the scroll and reverses.
- `html.pinned` turns the scrolled scenes on. Every section must also work without it (reduced motion, no WebGL, short screens).
- Copy must not claim a portfolio, returns, team or track record, or give fund size, stage or cheque size. This is a new fund: "we intend", "we believe". No em dashes.

## When rendering
- One canvas moves between hero, layers, regions and close. Each scene's script turns scroll position into a pose; named poses are in `POSES` in `site/js/stage.js`; the surfaces and shaders are in `site/js/mark.js`.
- `npm run render` rebuilds the still images in `site/assets/`. See the README for the one-time setup.

## Before saying a change is done
Run `npm run build`, `npm test` and, with `npm start` running, `npm run check`. In its output, `wide` values should be 0 and `reload` positions should match. Look at the page at 1440x900 and 390x844.
