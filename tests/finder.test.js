'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../js/finder.js');

const NOW = new Date('2026-12-01T12:00:00+01:00');
const hoursAgo = (h) => new Date(NOW.getTime() - h * 3600000).toISOString();

function hospital(overrides = {}) {
  return Object.assign({
    id: 'test-hospital',
    name: 'Test Hospital',
    city: 'Onitsha',
    area: 'Fegge',
    address: '1 Test Street',
    phone: '+234 80 1234 5678',
    services: ['Emergency', 'Maternity'],
    equipment: ['X-ray', 'Ultrasound'],
    equipmentConfirmedOn: '2026-12-01',
    source: 'Phoned reception',
  }, overrides);
}

// ----- validation -----
test('validateHospital: accepts a complete record', () => {
  assert.deepEqual(F.validateHospital(hospital(), NOW), []);
});

test('validateHospital: reports every missing field', () => {
  const errors = F.validateHospital({}, NOW);
  assert.ok(errors.length >= 6);
});

test('validateHospital: needs a phone number or a website', () => {
  const h = hospital();
  delete h.phone;
  assert.ok(F.validateHospital(h, NOW).some((e) => e.includes('phone number or an official website')));
  assert.deepEqual(F.validateHospital(Object.assign(h, { website: 'https://example.org' }), NOW), []);
});

test('validateHospital: website must be https', () => {
  assert.ok(F.validateHospital(hospital({ website: 'http://example.org' }), NOW).some((e) => e.includes('https')));
});

test('validateHospital: unconfirmed entry is valid only with NO equipment claims', () => {
  const base = hospital({ equipment: [] });
  delete base.equipmentConfirmedOn;
  assert.deepEqual(F.validateHospital(base, NOW), []);
  const claim = Object.assign({}, base, { equipment: ['MRI'] });
  assert.ok(F.validateHospital(claim, NOW).some((e) => e.includes('confirm it by phone')));
});

test('isConfirmed: depends on equipmentConfirmedOn', () => {
  assert.equal(F.isConfirmed(hospital()), true);
  const h = hospital({ equipment: [] });
  delete h.equipmentConfirmedOn;
  assert.equal(F.isConfirmed(h), false);
});

test('validateHospital: rejects a bad phone number', () => {
  assert.ok(F.validateHospital(hospital({ phone: 'call us' }), NOW).some((e) => e.includes('phone')));
});

test('validateHospital: rejects a bad id', () => {
  assert.ok(F.validateHospital(hospital({ id: 'Bad Id!' }), NOW).some((e) => e.includes('id')));
});

test('validateHospital: rejects a confirmation date in the future', () => {
  assert.ok(F.validateHospital(hospital({ equipmentConfirmedOn: '2030-01-01' }), NOW).some((e) => e.includes('future')));
});

test('validateHospital: rejects an unknown availability status', () => {
  const h = hospital({ availability: { status: 'maybe', confirmedAt: hoursAgo(1) } });
  assert.ok(F.validateHospital(h, NOW).some((e) => e.includes('status')));
});

test('validateAll: finds duplicate ids', () => {
  const problems = F.validateAll([hospital(), hospital()], NOW);
  assert.ok(problems['test-hospital'].includes('duplicate id'));
});

test('validateAll: empty list is fine', () => {
  assert.deepEqual(F.validateAll([], NOW), {});
});

// ----- availability -----
test('availabilityState: recent confirmation is trusted', () => {
  const s = F.availabilityState(hospital({ availability: { status: 'available', confirmedAt: hoursAgo(1), note: 'ok' } }), NOW);
  assert.equal(s.status, 'available');
  assert.equal(s.note, 'ok');
});

test('availabilityState: old confirmation becomes unknown, never "available"', () => {
  const s = F.availabilityState(hospital({ availability: { status: 'available', confirmedAt: hoursAgo(7) } }), NOW);
  assert.equal(s.status, 'unknown');
});

test('availabilityState: no availability data is unknown', () => {
  assert.equal(F.availabilityState(hospital(), NOW).status, 'unknown');
});

test('availabilityState: a time in the future is not trusted', () => {
  const s = F.availabilityState(hospital({ availability: { status: 'available', confirmedAt: hoursAgo(-3) } }), NOW);
  assert.equal(s.status, 'unknown');
});

test('ageLabel: readable text', () => {
  assert.equal(F.ageLabel(0.01), 'just now');
  assert.equal(F.ageLabel(0.5), '30 minutes ago');
  assert.equal(F.ageLabel(1), '1 hour ago');
  assert.equal(F.ageLabel(3), '3 hours ago');
  assert.equal(F.ageLabel(48), '2 days ago');
  assert.equal(F.ageLabel(null), '');
});

// ----- filtering -----
const list = [
  hospital({ id: 'a', name: 'Alpha', area: 'Fegge', services: ['Emergency', 'Surgery'], equipment: ['X-ray', 'CT scan'],
    availability: { status: 'available', confirmedAt: hoursAgo(1) } }),
  hospital({ id: 'b', name: 'Beta', area: 'Odoakpu', services: ['Maternity'], equipment: ['Ultrasound'],
    availability: { status: 'busy', confirmedAt: hoursAgo(1) } }),
  hospital({ id: 'c', name: 'Gamma', area: 'Fegge', services: ['Dialysis'], equipment: ['Dialysis machine', 'X-ray'] }),
];

test('filterHospitals: no filters returns everything', () => {
  assert.equal(F.filterHospitals(list, {}, NOW).length, 3);
});

test('filterHospitals: text search matches name and area, ignoring case', () => {
  assert.deepEqual(F.filterHospitals(list, { query: 'ALPHA' }, NOW).map((h) => h.id), ['a']);
  assert.deepEqual(F.filterHospitals(list, { query: 'odoakpu' }, NOW).map((h) => h.id), ['b']);
});

test('filterHospitals: area filter', () => {
  assert.deepEqual(F.filterHospitals(list, { area: 'Fegge' }, NOW).map((h) => h.id), ['a', 'c']);
});

test('filterHospitals: city filter', () => {
  const mixed = [hospital({ id: 'x', city: 'Lagos' }), hospital({ id: 'y', city: 'Abuja' })];
  assert.deepEqual(F.filterHospitals(mixed, { city: 'Lagos' }, NOW).map((h) => h.id), ['x']);
  assert.deepEqual(F.filterHospitals(mixed, { query: 'abuja' }, NOW).map((h) => h.id), ['y']);
});

test('filterHospitals: unconfirmed hospitals never match an equipment filter', () => {
  const u = hospital({ id: 'u', equipment: [] });
  delete u.equipmentConfirmedOn;
  assert.deepEqual(F.filterHospitals([u], { equipment: ['X-ray'] }, NOW), []);
});

test('filterHospitals: equipment must ALL be present', () => {
  assert.deepEqual(F.filterHospitals(list, { equipment: ['X-ray'] }, NOW).map((h) => h.id), ['a', 'c']);
  assert.deepEqual(F.filterHospitals(list, { equipment: ['X-ray', 'CT scan'] }, NOW).map((h) => h.id), ['a']);
});

test('filterHospitals: service and equipment combine', () => {
  assert.deepEqual(F.filterHospitals(list, { services: ['Dialysis'], equipment: ['X-ray'] }, NOW).map((h) => h.id), ['c']);
});

test('filterHospitals: onlyAvailable hides busy and unknown', () => {
  assert.deepEqual(F.filterHospitals(list, { onlyAvailable: true }, NOW).map((h) => h.id), ['a']);
});

test('filterHospitals: no match returns an empty list', () => {
  assert.deepEqual(F.filterHospitals(list, { equipment: ['MRI'] }, NOW), []);
});

// ----- sorting and helpers -----
test('sortHospitals: confirmed hospitals come before unconfirmed ones', () => {
  const u = hospital({ id: 'u', name: 'Aaa Unconfirmed', equipment: [] });
  delete u.equipmentConfirmedOn;
  const c = hospital({ id: 'c', name: 'Zzz Confirmed' });
  assert.deepEqual(F.sortHospitals([u, c], NOW).map((h) => h.id), ['c', 'u']);
});

test('sortHospitals: available, then unknown, then busy; input unchanged', () => {
  const before = list.map((h) => h.id).join();
  assert.deepEqual(F.sortHospitals(list, NOW).map((h) => h.id), ['a', 'c', 'b']);
  assert.equal(list.map((h) => h.id).join(), before);
});

test('uniqueValues: sorted and de-duplicated', () => {
  assert.deepEqual(F.uniqueValues(list, 'area'), ['Fegge', 'Odoakpu']);
  assert.deepEqual(F.uniqueValues(list, 'city'), ['Onitsha']);
  assert.deepEqual(F.uniqueValues(list, 'equipment'), ['CT scan', 'Dialysis machine', 'Ultrasound', 'X-ray']);
});
