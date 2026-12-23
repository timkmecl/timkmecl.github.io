# kmecl.eu

Plain HTML, CSS and JavaScript. No framework, no build step. Push the folder as is to GitHub Pages.

| File | What it holds |
|---|---|
| `index.html` | All the page's text and layout. Edit copy here. |
| `site.css` | Shared classes, keyframes and phone breakpoints. Most styling is still inline in `index.html`. |
| `site.js` | The moving parts: the loader, the falls and the loop, every canvas, Still, the Plain view, the phone menu, the NLI tabs, the mirror plot and the receipt. |
| `fonts/` | Newsreader, Archivo and IBM Plex Mono (woff2), declared at the top of `site.css`. The three that the hero needs are preloaded in `index.html`. |
| `404.html` | Old-terminal page for wrong addresses: typed text on a canvas, one WebGL shader for the bad lens, plain HTML as the fallback. Uses `fonts/vt323.woff2`. |
| `CNAME`, `robots.txt`, `sitemap.xml`, `.nojekyll`, images | Unchanged from the previous build. |

## How the HTML and JS connect

- `data-ref="name"`: an element `site.js` needs (canvases, overlays, labels).
- `data-click="handler"`: a button wired to a method of the same name in `site.js`.
- `data-nli="0|1|2"`: the three NLI tabs. `data-play`: CSS animations that pause in Still mode (the Pause button).
- `class="off"`: hidden until `site.js` shows it (loader, fall overlay, phone menu, Plain view).

State changes go through `setState()` in `site.js`, which updates only the affected elements in `render()`.

## Plain view

The Plain view is built when it opens, from the page's own text. Anything with `class="noplain"`, `aria-hidden="true"`, or that is a canvas, button or nav is skipped. A new section needs no changes there. `?view=plain` opens it directly.

## Testing locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000. The loader plays on a first visit and again when it was last seen over 7 days ago. Add `?intro` or `#intro` to the address to always see it.

## Versions of site.css and site.js

`index.html` loads both with `?v=` and the first 8 characters of the file's MD5. Change it whenever the file changes, or browsers may mix a new page with old files for up to 10 minutes.
