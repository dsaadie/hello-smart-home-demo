# Night House

A demo smart home dashboard on a made-up household. Plain HTML, CSS and JavaScript, no build step: open `index.html` from any web server.

- `app.js` the dashboard. `style.css` the look. `layers.js` where each picture sits, written by the picture tool.
- `img/sky-*.webp` the house by day, at sunset and at night. `img/l-*.webp` one picture per light, laid over the house so a dimmer really lights the room. `img/b-*.webp` where the blinds show.
- Links: `?page=rooms|climate|security|energy`, `?room=living`, `?when=day|sunset|night`, `?page=rooms&view=list`, `?rest` for the resting screen.
- On the website it shares one household with the other dashboards through `hsh` messages (`loading`, `drawn`, `home`, `set`).
- Nothing here controls a real home. No oven, heater, fire or pool pump control, and no automation that opens, unlocks or heats.
