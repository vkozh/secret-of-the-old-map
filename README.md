# Forest Scouts: The Secret of the Old Map

«Лесные скауты: Тайна старого плана» — a free turn-based adventure game about **the plan of the area**
for children aged 10–12 (5th-grade geography). The explorer walks across a wild island drawn as a hand-made plan,
learns map symbols, scale, the sides of the horizon, bearings and contour lines, and collects the pieces of an old plan.
The sequel to [Captain Coordinates](https://vkozh.github.io/captain-coordinates/).

Play: **https://vkozh.github.io/secret-of-the-old-map/** · Russian and English (switch at the top, or `?lang=en`).

Created and designed by [vkozh](https://github.com/vkozh). Licence: CC BY-NC-SA 4.0 (see `LICENSE`).

Status: **the whole game is playable**: 5 areas (Old Oak Camp, Surveyor's Glade, Star Clearing, Bearing Bog, Mole's Hills), the finale (a torn Treasure Island map to put together, then a walk by latitude, longitude and bearings with the compass), the Explorer's certificate and the bonus orienteering lesson. The design is in `docs/DESIGN.md`.

## Project structure

```
index.html              the game page: header, panels, SEO tags, GoatCounter code (window.OM_GC)
storybook.html          every visual element on one page (generated, see below)
css/
  style.css             all game styles; design tokens in :root
  storybook.css         styles of the storybook page only
js/
  lang-en.js            English texts: window.EN_DICT = {s: {russian: english}, h: {static html: english}}
  i18n.js               language choice (saved → ?lang= → browser), _t(), F(), setLang()
  stats.js              GoatCounter events (omTrack)
  sound.js              sound effects and the camp-fire tune (Web Audio, no audio files)
  art.js                plan symbols drawn in code, object sprites, portraits, stamp pictures (window.ART)
  world-land.js         outline of the world's land for the hemispheres map (Natural Earth 1:110m, public domain)
  game/                 the game itself, 13 classic scripts loaded in order; they share one scope
    01-world.js         the island grid, objects, gates, items, scenery, bridges, rivers
    02-state.js         game state, saving and loading, sight and step costs
    03-plan.js          the hand-drawn plan as SVG
    04-lessons.js       keepers and the texts of every lesson and task
    05-tasks.js         interactive task widgets, the textbook plan for symbol tasks
    06-diagrams.js      lesson diagrams: azimuth, surveying, relief, routes
    07-tasks-more.js    more task types, answer shuffling, secret notes
    08-card.js          the side panel card: lessons, quizzes, rewards
    09-map.js           modals and toasts, drawing the plan, movement, shortcuts, surprises, auto-walk
    10-campfire.js      the evening by the campfire: stories, constellations, review questions
    11-notebook.js      compass rose, plan pieces, header, backpack, field notebook, star chart, end of an area
    12-finale.js        orienteering, the finale (torn map puzzle, treasure map walk), the surveyor's ruler
    13-main.js          panning, the big card, the top bar, the test hook window.__om, the start
  storybook.js          builds the storybook from window.__om.sb()
img/
  heroes/  objects/  items/  ranks/  stamps/  ui/   illustrations (.webp, .jpg)
docs/DESIGN.md          game design: areas, keepers, topics, tasks, pictures, design rules
tools/
  i18n.py               extract / check / prune translations
  make_storybook.py     rebuilds storybook.html from index.html
tests/
  run.sh                runs every check (translations, storybook, playthroughs)
  play_area_1.py        playthrough from the start through area 1
  play_areas_4_5.py     playthrough of areas 4–5, the finale and the treasure
  storybook_check.py    the storybook renders, saves nothing, has no errors
robots.txt  sitemap.xml  LICENSE  .nojekyll
```

There is no build step: the site is plain HTML, CSS and JavaScript, served as is by GitHub Pages.
To run it locally: `python3 -m http.server 8765` in the project folder, then open http://localhost:8765/.

## Storybook and design system

`storybook.html` shows every visual element of the game on one page, drawn by the game's own code: colours, fonts, type and spacing scales (read from `:root` in `css/style.css`), logos, heroes and keepers, items, terrain tiles and map symbols, map objects, the whole island plan, ranks and stamps, UI components (buttons, chips, tips, feedback, notes, speech blocks, the rank row), all lesson diagrams (`AZ`, `SURV`, `RL`, `RT`, `SC`, `DG`, `ST`, `ORI`, …), the Treasure Island map with its torn pieces, and buttons that open the finale scenes live. Each card names the file or function to use. There is a search box and a RU/EN switch.

- The page loads the game in storybook mode (`window.__omSB`): a fresh state, nothing read or saved, no intro, statistics off. The catalog comes from `window.__om.sb()` in `js/game/13-main.js`.
- After changing `index.html`, rebuild the page: `python3 tools/make_storybook.py`. New diagrams, tiles, people or stamps appear by themselves.
- The page is `noindex` and not in the sitemap.

The design system (tokens, components and their rules) is kept as a separate Design System artifact built from the same `:root` values; when a token changes in `css/style.css`, change it there too.

## Adding or changing text

Russian is the source language. Write a new text in the code with both languages:

```js
toast(_t('Гать пройдена!','The boardwalk is behind you!'))
```

then run `python3 tools/i18n.py extract`: the English goes to `js/lang-en.js` and the code keeps `_t('Гать пройдена!')`.
`python3 tools/i18n.py check` lists missing translations; `prune` removes unused ones. Placeholders `{0}`, `{1}` are filled with `F()`.
Static texts of `index.html` are translated by their exact text in the `h` part of `js/lang-en.js`.

## Checks

```
pip install playwright && python3 -m playwright install chromium
sh tests/run.sh
```

The playthroughs walk the game in Russian at 1280×860 and in English at 390×844 and print the final state and any page errors.
For quick manual tests the page exposes `window.__om` (for example `__om.finale()`, `__om.certificate()`).

## The plan

An area is a list of strings, one letter per tile (`~` sea, `y` sand, `.` meadow, `f` deciduous forest, `c` coniferous forest,
`o` shrubs, `s` swamp, `r` river, `l` lake, `=` road, `b` bridge). Heights come from the function `hgt(x, y)`;
contour lines are drawn every 5 m by marching squares (`js/game/03-plan.js`). A step costs the terrain cost plus 1 for a gentle slope
(3–10 m height difference) or 2 for a steep one (10 m or more).

## Statistics

GoatCounter (`vkozh.goatcounter.com`): no cookies, no personal data. Events start with `ev/map/` so they are separate from
Captain Coordinates: `start/ru|en`, `open/<object>`, `done/<object>/miss-N`, `night/day-N`, `sky/<constellation>`, `campfire/review-N`, `wake/<camp>`, `event/<id>`, `boat/<pier>`, `tool/<tool>`,
`area-done/aN/days-N`, `area-time/aN/<minutes>`, `fog/<azimuth>`, `chest/<note>`, `finale/puzzle`, `finale/map`, `finale/treasure/day-N`, `finale/misses-N` (wrong digs before the treasure, 10 = 10 or more), `restart`, `time/<minutes>`.
Runs on localhost, from a file or inside the Claude preview are not counted. Add `?debug=1` to see events in the console.

## Publishing

GitHub Pages from the repository `vkozh/secret-of-the-old-map`: Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
If the address changes, update `index.html` (canonical, `og:url`, `hreflang`, images), `robots.txt` and `sitemap.xml`.
# secret-of-the-old-map
