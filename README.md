# harrisbasra.com: The Lifeline

My life drawn as a transit map. Every part of it (work, study, builds, games, writing, PS5, running, travel) is a **line**, and every milestone is a **station**.

No framework and no build step: plain HTML, CSS and JS that GitHub Pages serves as-is.

```
index.html        page shell
css/style.css     design system (day and night service)
js/app.js         router, map engine, tickets, search, timetable, CV
data/life.js      ← ALL content lives here
assets/           photos
CNAME             custom domain for GitHub Pages
```

## Adding something to my life

Open `data/life.js`, copy a station, edit it and push. It shows up everywhere: on the map, its line page, the timetable, search and (for work, awards and education) the CV.

```js
{ id: "first-10k", lines: ["stride"], date: "2027-03-14",
  title: "First 10K", place: "Lahore Marathon",
  body: "What happened, in a sentence or three.",
  tags: ["10K", "Race"],
  links: [{ label: "Strava", href: "https://…" }] }
```

| field    | meaning |
|----------|---------|
| `lines`  | one or more line ids. Two or more makes an interchange. |
| `date`   | `YYYY`, `YYYY-MM` or `YYYY-MM-DD` |
| `until`  | end date, or `"present"` |
| `approx` | prints `c. 2025` |
| `draft`  | dashed "under construction" station |
| `tba`    | hides the date (used only for map placement) |
| `play`   | on the Arcade line, adds a playable cartridge |

The departures board is `now`, the PS5 cabinet is `trophies`, the run log and heatmap is `runs`, and the rooms are `languages`, `bunny`, `subjects` and `garage`.

## Running locally

```sh
python3 -m http.server 4173   # then open http://localhost:4173
```

## Keyboard

`/` or `⌘K` search · `Esc` close · `Enter` on a station opens its ticket.
