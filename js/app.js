/* app.js: user interface for the Hospital Finder. The logic lives in finder.js. */
(function () {
  'use strict';

  var CONTACT_EMAIL = 'onesavio.emmanuel@gmail.com';
  var demo = /[?&]demo=1\b/.test(window.location.search);
  var hospitals = demo ? window.HOSPITALS_SAMPLE : window.HOSPITALS;

  var $ = function (id) { return document.getElementById(id); };

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (attrs[key] === false || attrs[key] == null) return;
      node.setAttribute(key, attrs[key]);
    });
    [].concat(children || []).forEach(function (child) {
      if (child == null || child === false) return;
      node.appendChild(typeof child === 'object' ? child : document.createTextNode(String(child)));
    });
    return node;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  // ----- filter controls -----
  function buildChecks(containerId, values, name) {
    var box = $(containerId);
    clear(box);
    if (!values.length) {
      box.appendChild(el('span', { class: 'muted' }, 'Nothing to choose yet.'));
      return;
    }
    values.forEach(function (value, i) {
      var id = name + '-' + i;
      box.appendChild(el('label', { class: 'check', for: id }, [
        el('input', { type: 'checkbox', id: id, name: name, value: value }),
        el('span', {}, value),
      ]));
    });
  }

  function checked(name) {
    return [].map.call(document.querySelectorAll('input[name="' + name + '"]:checked'), function (n) { return n.value; });
  }

  function readFilters() {
    return {
      query: $('q').value,
      city: $('city').value,
      services: checked('service'),
      equipment: checked('equipment'),
      onlyAvailable: $('available').checked,
    };
  }

  // ----- results -----
  var STATUS_TEXT = {
    available: 'Doctors available',
    busy: 'Busy right now',
    unknown: 'Availability unknown: call first',
  };

  function chips(list) {
    return el('ul', { class: 'chips' }, list.map(function (x) { return el('li', { class: 'chip' }, x); }));
  }

  function card(h, now) {
    var state = Finder.availabilityState(h, now);
    var confirmed = Finder.isConfirmed(h);
    var age = Finder.ageLabel(state.ageHours);
    var mapsQuery = encodeURIComponent([h.name, h.address || '', h.area, h.city].join(', '));
    var correction = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent('Correction: ' + h.name);

    var badge = confirmed
      ? el('div', { class: 'badge ' + state.status }, [
          el('span', {}, STATUS_TEXT[state.status]),
          state.status !== 'unknown' && age ? el('small', {}, ' · confirmed ' + age) : null,
        ])
      : el('div', { class: 'badge unconfirmed' }, 'Not yet confirmed by phone');

    var detail = confirmed
      ? [
          el('h3', {}, 'Equipment'),
          h.equipment.length ? chips(h.equipment) : el('p', { class: 'muted' }, 'None listed.'),
          el('p', { class: 'muted small' }, 'Equipment last confirmed on ' + h.equipmentConfirmedOn + '.'),
        ]
      : [
          el('h3', {}, 'Equipment'),
          el('p', { class: 'warn' }, 'Not confirmed. Call and ask whether the machine you need is working before you travel.'),
        ];

    var buttons = [];
    if (h.phone) buttons.push(el('a', { class: 'btn', href: 'tel:' + h.phone.replace(/[^+\d]/g, '') }, 'Call ' + h.phone));
    if (h.website) buttons.push(el('a', { class: 'btn' + (h.phone ? ' secondary' : ''), href: h.website, target: '_blank', rel: 'noopener noreferrer' }, 'Official website'));
    buttons.push(el('a', { class: 'btn secondary', href: 'https://www.google.com/maps/search/?api=1&query=' + mapsQuery, target: '_blank', rel: 'noopener noreferrer' }, 'Open in Maps'));
    buttons.push(el('a', { class: 'link', href: correction }, 'Report a correction'));

    return el('article', { class: 'card' }, [
      badge,
      el('h2', {}, h.name),
      el('p', { class: 'muted' }, [h.city, ', ', h.area, h.address ? ', ' + h.address : ''].join('')),
      state.note ? el('p', { class: 'note' }, state.note) : null,
      h.services.length ? el('h3', {}, confirmed ? 'Services' : 'Services (from the hospital\'s own website)') : null,
      h.services.length ? chips(h.services) : null,
    ].concat(detail, [
      el('p', { class: 'muted small' }, 'Source: ' + h.source),
      el('div', { class: 'actions' }, buttons),
    ]));
  }

  function render() {
    var now = new Date();
    var results = $('results');
    var count = $('count');
    clear(results);

    if (!hospitals.length) {
      count.textContent = '';
      results.appendChild(el('div', { class: 'empty' }, [
        el('h2', {}, 'No hospitals have been added yet'),
        el('p', {}, 'This directory is being built one hospital at a time, and every entry is confirmed by phone before it is published. Please check back soon. In an emergency call 112.'),
        el('p', {}, el('a', { href: '?demo=1' }, 'See how it will look with fictional demo data')),
      ]));
      return;
    }

    var matches = Finder.sortHospitals(Finder.filterHospitals(hospitals, readFilters(), now), now);
    count.textContent = matches.length + (matches.length === 1 ? ' hospital found' : ' hospitals found');

    if (!matches.length) {
      results.appendChild(el('div', { class: 'empty' }, [
        el('h2', {}, 'No hospital matches all your choices'),
        el('p', {}, 'Try removing a filter. If this is an emergency, call 112 or go to the nearest hospital.'),
      ]));
      return;
    }
    matches.forEach(function (h) { results.appendChild(card(h, now)); });
  }

  // ----- start -----
  buildChecks('services', Finder.uniqueValues(hospitals, 'services'), 'service');
  buildChecks('equipment', Finder.uniqueValues(hospitals, 'equipment'), 'equipment');
  Finder.uniqueValues(hospitals, 'city').forEach(function (city) {
    $('city').appendChild(el('option', { value: city }, city));
  });

  $('filters').addEventListener('input', render);
  $('filters').addEventListener('submit', function (e) { e.preventDefault(); });
  $('filters').addEventListener('reset', function () { setTimeout(render, 0); });
  $('report-link').href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent('Hospital Finder: correction or new hospital');
  if (demo) $('demo-banner').hidden = false;

  render();
  // "confirmed 3 hours ago" and the 6-hour limit must stay correct while the page stays open.
  setInterval(render, 60 * 1000);
})();
