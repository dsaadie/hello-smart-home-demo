# Night House demo

A dashboard for a made-up household. Nothing here is connected to a real home.

- `index.html`, `style.css`, `app.js`: the page. No build step, no outside services.
- `layers.js`, `img/`: the house. `house.webp` is the house in the dark; each `l-*.webp` holds only what one room's lights add, and is laid over it in "screen" mode with its opacity set by that room's brightness. The house is our own 3D model.
- `fonts/`: Archivo and Gilda Display, both under the SIL Open Font License.
- Add `?page=devices` (or climate, energy, security) or `?room=living` to open on that view.
