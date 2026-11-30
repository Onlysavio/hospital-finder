/*
 * THE HOSPITAL LIST: the only file you edit to add or update hospitals.
 *
 * Two kinds of entries:
 *
 *  1. CONFIRMED: you phoned or visited. Add `equipment` and `equipmentConfirmedOn`.
 *  2. NOT YET CONFIRMED: found on the hospital's own website or a government list.
 *     Leave out `equipmentConfirmedOn` and keep `equipment: []`. The site then tells visitors
 *     "Not yet confirmed by phone". The automated tests REFUSE equipment on an unconfirmed entry.
 *
 * Rules (the tests check what they can, and a bad entry stops the deploy):
 *  - Never guess. Never copy equipment or availability from Google, Facebook or news articles.
 *  - A phone number is only listed if the hospital's OWN website publishes it, or you confirmed it.
 *  - Ask permission before listing a hospital as confirmed (see docs/CALL-SCRIPT.md).
 *  - When you phone a hospital, fill in `equipment`, add `equipmentConfirmedOn` and update `source`.
 *  - `availability` is optional and goes stale after 6 hours, so leave it out unless
 *    a hospital really updates you live.
 *
 * Template for a CONFIRMED hospital (remove the leading // on every line):
 *
 * {
 *   id: "hospital-name-fegge",
 *   name: "Hospital name",
 *   city: "Onitsha",
 *   area: "Fegge",
 *   address: "Street, Onitsha",
 *   phone: "+234 80 0000 0000",
 *   services: ["Emergency", "Maternity"],
 *   equipment: ["X-ray", "Ultrasound"],
 *   equipmentConfirmedOn: "2026-12-01",
 *   source: "Phoned reception on 2026-12-01, spoke to [name/role]"
 * },
 */
var HOSPITALS = [
  // ---- Not yet confirmed by phone. Details below come from each hospital's own website. ----

  // Anambra
  {
    id: 'coouth-amaku-awka',
    name: 'Chukwuemeka Odumegwu Ojukwu University Teaching Hospital (COOUTH)',
    city: 'Awka (Anambra State)',
    area: 'Amaku',
    website: 'https://coouth.anambrastate.gov.ng',
    services: [],
    equipment: [],
    source: 'Hospital website (coouth.anambrastate.gov.ng), read 2026-11-30. No phone listed there. Not yet confirmed by phone.',
  },

  // Port Harcourt
  {
    id: 'upth-port-harcourt',
    name: 'University of Port Harcourt Teaching Hospital (UPTH)',
    city: 'Port Harcourt',
    area: 'Alakahia',
    address: 'East-West Road, opposite Alakahia Junction',
    phone: '+234 701 020 7377',
    website: 'https://upthng.com',
    services: ['Emergency', 'Dialysis', 'Surgery', 'Radiology'],
    equipment: [],
    source: 'Hospital website (upthng.com), read 2026-11-30: emergency line, 24-hour Accident & Emergency, and department list. Not yet confirmed by phone.',
  },

  // Lagos
  {
    id: 'luth-idi-araba',
    name: 'Lagos University Teaching Hospital (LUTH)',
    city: 'Lagos',
    area: 'Idi-Araba',
    website: 'https://luth.gov.ng',
    services: [],
    equipment: [],
    source: 'Hospital website (luth.gov.ng), read 2026-11-30. No phone read from it. Not yet confirmed by phone.',
  },
  {
    id: 'lasuth-ikeja',
    name: 'Lagos State University Teaching Hospital (LASUTH)',
    city: 'Lagos',
    area: 'Ikeja',
    address: '1-5 Oba Akinjobi Way, Ikeja',
    website: 'https://lasuth.org.ng',
    services: ['Emergency'],
    equipment: [],
    source: 'Hospital website (lasuth.org.ng), read 2026-11-30: emergency medicine department. No phone read from it. Not yet confirmed by phone.',
  },

  // Abuja
  {
    id: 'national-hospital-abuja',
    name: 'National Hospital Abuja',
    city: 'Abuja',
    area: 'Central Business District',
    website: 'https://nationalhospital.gov.ng',
    services: ['Emergency'],
    equipment: [],
    source: 'Hospital website (nationalhospital.gov.ng), read 2026-11-30: 24-hour emergency care. No phone read from it. Not yet confirmed by phone.',
  },
  {
    id: 'cedarcrest-hospitals-apo',
    name: 'Cedarcrest Hospitals',
    city: 'Abuja',
    area: 'Apo',
    address: 'No. 2 Sam Mbakwe Street, Gudu District, Apo',
    phone: '+234 809 515 7906',
    website: 'https://cedarcresthospitals.com',
    services: ['Dialysis', 'Surgery'],
    equipment: [],
    source: 'Hospital website (cedarcresthospitals.com), read 2026-11-30. The site said phone service was being restored, so calls may fail. Not yet confirmed by phone.',
  },
  {
    id: 'garki-hospital-abuja',
    name: 'Garki Hospital Abuja',
    city: 'Abuja',
    area: 'Garki',
    phone: '+234 817 217 5200',
    website: 'https://garkihospital.com',
    services: ['Emergency', 'Pediatrics'],
    equipment: [],
    source: 'Hospital website (garkihospital.com), read 2026-11-30. Not yet confirmed by phone.',
  },
];

if (typeof module === 'object' && module.exports) {
  module.exports = HOSPITALS;
} else {
  window.HOSPITALS = HOSPITALS;
}
