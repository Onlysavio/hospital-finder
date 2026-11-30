/*
 * finder.js: pure logic for the Hospital Finder (no DOM access).
 * Runs in the browser (as `Finder`) and in Node for the automated tests.
 *
 * Hospital record:
 * {
 *   id: "unique-slug",
 *   name: "Hospital name",
 *   city: "Onitsha",
 *   area: "Fegge",                       // neighbourhood
 *   address: "Street, Onitsha",          // optional
 *   phone: "+234 ...",                   // official line (phone and/or website is required)
 *   website: "https://...",              // optional, the hospital's official website
 *   services: ["Emergency", "Maternity"],
 *   equipment: ["X-ray", "CT scan"],     // only after you confirmed it by phone
 *   equipmentConfirmedOn: "2026-11-30",  // date you confirmed it. Leave out if NOT confirmed
 *   availability: {                      // optional; changes often
 *     status: "available" | "busy",
 *     confirmedAt: "2026-11-30T09:00:00+01:00",
 *     note: "Two doctors on duty"
 *   },
 *   source: "Phoned the reception on 2026-11-30"
 * }
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Finder = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /** Live availability is only trusted for this many hours; after that it counts as unknown. */
  var AVAILABILITY_TTL_HOURS = 6;
  var STATUSES = ['available', 'busy'];

  function isValidDate(text) {
    return typeof text === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(text) && !isNaN(Date.parse(text));
  }

  function isStringArray(value) {
    return Array.isArray(value) && value.every(function (x) { return typeof x === 'string' && x.trim() !== ''; });
  }

  /** Return a list of problems with one record (empty list = valid). Used by the data tests. */
  function validateHospital(h, now) {
    var errors = [];
    now = now || new Date();
    if (!h || typeof h !== 'object') return ['record is not an object'];

    if (typeof h.id !== 'string' || !/^[a-z0-9-]+$/.test(h.id)) errors.push('id must be lowercase letters, numbers and dashes');
    if (typeof h.name !== 'string' || h.name.trim() === '') errors.push('name is required');
    if (typeof h.city !== 'string' || h.city.trim() === '') errors.push('city is required');
    if (typeof h.area !== 'string' || h.area.trim() === '') errors.push('area is required');

    var hasPhone = h.phone !== undefined && h.phone !== '';
    var hasWebsite = h.website !== undefined && h.website !== '';
    if (!hasPhone && !hasWebsite) errors.push('add a phone number or an official website');
    if (hasPhone && (typeof h.phone !== 'string' || !/^\+?[0-9 ()-]{7,20}$/.test(h.phone))) errors.push('phone must look like +234 80 1234 5678');
    if (hasWebsite && (typeof h.website !== 'string' || !/^https:\/\/[^\s]+\.[^\s]+$/.test(h.website))) errors.push('website must start with https://');

    if (!isStringArray(h.services)) errors.push('services must be a list of text');
    if (!isStringArray(h.equipment)) errors.push('equipment must be a list of text');

    if (h.equipmentConfirmedOn === undefined) {
      // Not confirmed by phone yet: we must not claim any equipment.
      if (Array.isArray(h.equipment) && h.equipment.length > 0) {
        errors.push('equipment can only be listed after you confirm it by phone (then add equipmentConfirmedOn)');
      }
    } else if (!isValidDate(h.equipmentConfirmedOn)) {
      errors.push('equipmentConfirmedOn must be a date like 2026-11-30');
    } else if (Date.parse(h.equipmentConfirmedOn) > now.getTime() + 24 * 3600 * 1000) {
      errors.push('equipmentConfirmedOn is in the future');
    }
    if (typeof h.source !== 'string' || h.source.trim() === '') errors.push('source is required (how did you find or confirm this?)');

    if (h.availability !== undefined) {
      var a = h.availability;
      if (!a || STATUSES.indexOf(a.status) === -1) errors.push('availability.status must be "available" or "busy"');
      if (!a || isNaN(Date.parse(a && a.confirmedAt))) errors.push('availability.confirmedAt must be a date and time');
    }
    return errors;
  }

  /** Validate the whole list: every record plus unique ids. Returns { id: [errors] } for the bad ones. */
  function validateAll(list, now) {
    var problems = {};
    var seen = {};
    list.forEach(function (h, i) {
      var key = (h && h.id) || 'record-' + (i + 1);
      var errors = validateHospital(h, now);
      if (seen[key]) errors.push('duplicate id');
      seen[key] = true;
      if (errors.length) problems[key] = errors;
    });
    return problems;
  }

  /** True once the equipment list has been confirmed by phone or in person. */
  function isConfirmed(h) {
    return !!(h && h.equipmentConfirmedOn);
  }

  /**
   * What can we honestly say about doctors being free right now?
   * Old confirmations are never shown as "available": they become "unknown".
   */
  function availabilityState(h, now) {
    now = now || new Date();
    var a = h && h.availability;
    if (!a) return { status: 'unknown', ageHours: null, note: '' };

    var confirmed = Date.parse(a.confirmedAt);
    if (isNaN(confirmed)) return { status: 'unknown', ageHours: null, note: '' };

    var ageHours = (now.getTime() - confirmed) / 3600000;
    if (ageHours < 0 || ageHours > AVAILABILITY_TTL_HOURS) {
      return { status: 'unknown', ageHours: ageHours < 0 ? null : ageHours, note: '' };
    }
    return { status: a.status, ageHours: ageHours, note: a.note || '' };
  }

  /** Human-friendly age: "just now", "45 minutes ago", "3 hours ago", "2 days ago". */
  function ageLabel(hours) {
    if (hours === null || hours === undefined || hours < 0) return '';
    if (hours < 1 / 6) return 'just now';
    if (hours < 1) return Math.round(hours * 60) + ' minutes ago';
    if (hours < 24) {
      var h = Math.round(hours);
      return h + (h === 1 ? ' hour ago' : ' hours ago');
    }
    var d = Math.round(hours / 24);
    return d + (d === 1 ? ' day ago' : ' days ago');
  }

  function includesAll(have, need) {
    return need.every(function (item) { return have.indexOf(item) !== -1; });
  }

  /**
   * Filter hospitals.
   * filters: { query, city, area, services: [], equipment: [], onlyAvailable }
   * Selected services/equipment must ALL be present (you need that machine AND that service).
   */
  function filterHospitals(list, filters, now) {
    var f = filters || {};
    var query = (f.query || '').trim().toLowerCase();
    var services = f.services || [];
    var equipment = f.equipment || [];

    return list.filter(function (h) {
      if (query) {
        var haystack = [h.name, h.city, h.area, h.address || ''].join(' ').toLowerCase();
        if (haystack.indexOf(query) === -1) return false;
      }
      if (f.city && h.city !== f.city) return false;
      if (f.area && h.area !== f.area) return false;
      if (!includesAll(h.services, services)) return false;
      if (!includesAll(h.equipment, equipment)) return false;
      if (f.onlyAvailable && availabilityState(h, now).status !== 'available') return false;
      return true;
    });
  }

  /** Lower rank = shown first. */
  function rank(h, now) {
    var status = availabilityState(h, now).status;
    if (status === 'available') return 0;
    if (status === 'busy') return 3;
    return isConfirmed(h) ? 1 : 2;
  }

  /** Available first, then confirmed, then not-yet-confirmed, then busy; ties by name. Input unchanged. */
  function sortHospitals(list, now) {
    return list.slice().sort(function (a, b) {
      var diff = rank(a, now) - rank(b, now);
      return diff !== 0 ? diff : a.name.localeCompare(b.name);
    });
  }

  /** Sorted list of distinct values of a field (string or list of strings) across hospitals. */
  function uniqueValues(list, key) {
    var set = {};
    list.forEach(function (h) {
      [].concat(h[key] || []).forEach(function (v) { set[v] = true; });
    });
    return Object.keys(set).sort(function (a, b) { return a.localeCompare(b); });
  }

  return {
    AVAILABILITY_TTL_HOURS: AVAILABILITY_TTL_HOURS,
    validateHospital: validateHospital,
    validateAll: validateAll,
    isConfirmed: isConfirmed,
    availabilityState: availabilityState,
    ageLabel: ageLabel,
    filterHospitals: filterHospitals,
    sortHospitals: sortHospitals,
    uniqueValues: uniqueValues,
  };
});
