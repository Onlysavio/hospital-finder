'use strict';

/*
 * Checks the REAL hospital list (data/hospitals.js).
 * If you add an entry with a mistake, this test fails and the site is not deployed.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../js/finder.js');
const hospitals = require('../data/hospitals.js');

test('data/hospitals.js is a list', () => {
  assert.ok(Array.isArray(hospitals));
});

test('every hospital entry is complete and valid', () => {
  const problems = F.validateAll(hospitals);
  assert.deepEqual(problems, {}, 'Fix these entries in data/hospitals.js: ' + JSON.stringify(problems, null, 2));
});
