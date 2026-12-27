# Inlet

Let the destination tell the map where to park.

Map apps already know that a concert hall has "a paid parking garage." What they don't know is *which* garage the hall uses, where cars turn in, and what visitors pay. Inlet lets a business declare its parking arrangement and routes drivers to that facility's car entrance instead of the front door.

**Try the prototype:** https://tarang-tj.github.io/inlet/
**Read the spec:** [docs/spec.md](docs/spec.md)

| Today | Declared by the venue | Routed to the entrance | Owner setup |
|---|---|---|---|
| ![Place card today](media/place-today.png) | ![Place card with Inlet](media/place-declared.png) | ![Navigation to the garage entrance](media/nav-declared.png) | ![Owner form prefilled from the website](media/owner-setup.png) |

## What the prototype shows

Seven phone screens, two sides of one listing, using Benaroya Hall in Seattle:

1. **Driver, today:** Google's four parking tags, a route to the front door, and no idea where to park.
2. **Venue owner:** a form prefilled from the venue's own website. Each field says where its value came from, and fields the site doesn't cover (garage hours) are flagged for the owner.
3. **Driver, after the venue publishes:** the card names the garage, the entrance, the rates and the height limit, and navigation turns into the garage.
4. **After parking:** the driver confirms the info or reports a change, which lands on the owner's side for a fix or a reconfirm.

State is kept in your browser's localStorage, so you can open the driver in one tab and the owner in another. "Reset demo" starts over.

## Where the facts come from

- Garage, car entrance, event rates and the 6'8" height limit: [Seattle Symphony parking page](https://seattlesymphony.org/planyourvisit/directions/park), read Dec 27, 2026.
- Today's parking tags: Benaroya Hall's Google listing, read Dec 26, 2026.
- 2nd Ave is one-way southbound past the hall: OpenStreetMap way geometry, checked Dec 27, 2026.
- Garage hours aren't published by the venue, so the owner fills them in. Trip times are simulated from the current clock.

The spec's numbers come from the files in [docs/data](docs/data) and [docs/scripts](docs/scripts). OpenStreetMap data is © OpenStreetMap contributors, available under the [ODbL](https://www.openstreetmap.org/copyright). Seattle street parking data is from the [City of Seattle open data portal](https://data.seattle.gov/).

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

## Test it

`tests/e2e.cjs` drives the prototype in real Chrome with Playwright: the full driver, owner and report loop, two tabs, escaping of driver notes, saved-state recovery, a 390px phone width, and a check that no screen overflows the phone.

```sh
npm install playwright-core   # once, anywhere
PW=/path/to/node_modules/playwright-core sh tests/run-e2e.sh
```

Screenshots of every screen are written to `shots/`.

## Layout

```
index.html            page and phone frame
css/                  page.css (around the phone), screens.css (inside it)
js/data.js            venue facts, each with its source
js/store.js           shared demo state in localStorage
js/maps.js            schematic SVG maps of the block
js/screens-*.js       driver screens 1-4, owner screens 5-7
js/app.js             hash router, events, side panel
docs/                 product spec, raw data, OSM coverage script
```
