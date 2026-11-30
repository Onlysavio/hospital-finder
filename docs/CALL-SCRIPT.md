# Phone script for confirming a hospital

Every hospital on the site must be confirmed by you, by phone or in person. Never copy details
from Google, Facebook or another website without checking them.

## Before you call

- Use the hospital's **official reception or emergency line**, not a staff member's private number.
- Call during the day, and note the date. You will write it in `equipmentConfirmedOn` and `source`.
- Be polite and short. You are asking for permission to list them, not selling anything.

## What to say

> "Good day. My name is Emmanuel. I am building a free website that helps people in Onitsha find
> which hospital has the service or equipment they need, so they don't travel to the wrong place.
> May I ask a few quick questions, and may I list your hospital on it?"

If they say **no**, thank them and do not list the hospital.

## Questions (write the answers down)

1. Do you accept walk-in emergencies, and is the emergency unit open 24 hours?
2. Which of these services do you have **working today**? (Emergency, Maternity, Pediatrics, Surgery, Dialysis, Eye care, Dental, other)
3. Which equipment is **working today**? (X-ray, Ultrasound, CT scan, MRI, ECG, Laboratory, Dialysis machine, Oxygen supply, Ventilator, Blood bank, Ambulance)
4. Is this the best number for people to call before they come?
5. May we publish this information, and may we call you again to update it?

## How to write it into `data/hospitals.js`

If the hospital is already listed as "not yet confirmed", edit that entry: fill in `equipment`, add
`equipmentConfirmedOn`, and replace `source` with how you confirmed it. Otherwise add a new entry:

```js
{
  id: "hospital-name-area",
  name: "Hospital name",
  city: "Onitsha",
  area: "Fegge",
  address: "Street, Onitsha",
  phone: "+234 80 0000 0000",
  services: ["Emergency", "Maternity"],
  equipment: ["X-ray", "Ultrasound"],
  equipmentConfirmedOn: "2026-12-01",
  source: "Phoned reception on 2026-12-01, spoke to the matron"
},
```

Use the same spelling every time (for example always `X-ray`, never `Xray`), so the filters work.

## Rules

- Only list what they told you is working. If they are not sure, leave it out.
- Re-confirm each hospital at least every 3 months and update `equipmentConfirmedOn`.
- Leave `availability` out unless a hospital really gives you live updates. It expires after 6 hours.
- If a hospital asks to be removed, remove it the same day.
