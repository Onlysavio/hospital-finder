# Hospital Finder Nigeria

Helps people in Nigeria find a hospital that has the **services and equipment they need before they
travel**, so they don't arrive and hear "we can't treat this here".

Plain HTML, CSS and JavaScript, no framework and no server. It runs on free hosting (GitHub Pages).

> **Safety:** this site cannot see inside a hospital. Every page tells people to phone first and to
> call **112** in an emergency. Wrong information in a medical emergency can hurt people, so every
> entry is confirmed by phone and shows when it was last confirmed.

## How it works

- Visitors search or filter by area, service and equipment. Selected equipment must **all** be present.
- Each card shows services, equipment, the date the equipment was confirmed, and call and map buttons.
- Doctor availability is optional and **expires after 6 hours**. After that the site says
  "Availability unknown: call first". It never shows old information as current.
- The list of hospitals is one file: `data/hospitals.js`.
- Every hospital is either **confirmed** (you phoned them) or **not yet confirmed by phone**. Unconfirmed
  hospitals show only what their own website says, never any equipment, and are clearly labelled.
  The automated tests refuse equipment on an unconfirmed entry.

## Try it

Open `index.html` in a browser. Add `?demo=1` to the address to see fictional demo hospitals
(for example `index.html?demo=1`). Demo mode never shows on the real site unless someone adds it.

## Add a real hospital

1. Pick a hospital from `docs/CALL-LIST.md`. Phone it and ask permission, following `docs/CALL-SCRIPT.md`.
2. Add or upgrade its entry in `data/hospitals.js` using the template at the top of that file.
3. Commit and push. The automated tests check your entry (phone format, dates, duplicates, required
   fields). If something is wrong, the deploy stops and tells you what to fix.

## Files

| Path | What it is |
| --- | --- |
| `index.html`, `css/style.css`, `js/app.js` | The page |
| `js/finder.js` | Logic: search, filters, sorting, availability rules, data validation |
| `data/hospitals.js` | The real hospital list (edit this) |
| `data/sample.js` | Fictional demo data, only used with `?demo=1` |
| `tests/` | 31 automated tests, including a check of the real data |
| `docs/CALL-SCRIPT.md` | What to ask when you phone a hospital |
| `docs/CALL-LIST.md` | Hospitals to phone first, starting with Onitsha |
| `.github/workflows/deploy.yml` | Runs the tests, then publishes to GitHub Pages |

## Run the tests

Needs [Node.js](https://nodejs.org) 18 or newer:

```bash
npm test
```

## Publish

1. In the repository go to **Settings → Pages → Source** and choose **GitHub Actions**.
2. Push to `main`. When the **Actions** tab shows green ticks, the site is live at
   `https://onlysavio.github.io/hospital-finder/`.

## Roadmap

1. **Now:** a directory of hospitals in Anambra, Port Harcourt, Lagos and Abuja, upgraded from "not yet confirmed" to "confirmed" one phone call at a time, starting with Onitsha.
2. **Next:** hospitals send updates (a simple form or WhatsApp message that you apply), and a
   "last confirmed" date on every field.
3. **Later, only if it works:** live availability with a login for hospital staff, which needs a
   database and careful handling of who may edit what.

## Licence

MIT. See `LICENSE`.
