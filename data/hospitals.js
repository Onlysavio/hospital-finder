/*
 * THE HOSPITAL LIST: the only file you edit to add or update hospitals.
 *
 * Rules (the automated tests check these, and a bad entry stops the deploy):
 *  - Only add what you have CONFIRMED yourself (phone call or visit). Never guess.
 *  - Use the hospital's official reception number, never a staff member's private number.
 *  - Ask permission before listing a hospital (see docs/CALL-SCRIPT.md).
 *  - Update `equipmentConfirmedOn` whenever you re-check the equipment.
 *  - `availability` is optional and goes stale after 6 hours, so leave it out unless
 *    a hospital really updates you live.
 *
 * Copy this template for each hospital (remove the leading // on every line):
 *
 * {
 *   id: "hospital-name-fegge",
 *   name: "Hospital name",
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
  // Add confirmed hospitals here.
];

if (typeof module === 'object' && module.exports) {
  module.exports = HOSPITALS;
} else {
  window.HOSPITALS = HOSPITALS;
}
