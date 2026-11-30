/*
 * FICTIONAL demo data so you can see how the site looks and behaves.
 * It is only loaded when the page address ends with ?demo=1.
 * None of these hospitals exist. Times are generated when the page opens.
 */
(function () {
  'use strict';
  var hoursAgo = function (h) { return new Date(Date.now() - h * 3600000).toISOString(); };
  var today = new Date().toISOString().slice(0, 10);

  window.HOSPITALS_SAMPLE = [
    {
      id: 'sample-alpha',
      name: 'Sample Hospital Alpha (fictional)',
      city: 'Sample City',
      area: 'Sample Area 1',
      address: '1 Example Street',
      phone: '+234 800 000 0001',
      services: ['Emergency', 'Surgery', 'Maternity'],
      equipment: ['X-ray', 'CT scan', 'Ultrasound', 'Laboratory'],
      equipmentConfirmedOn: today,
      availability: { status: 'available', confirmedAt: hoursAgo(1), note: 'Two doctors free (demo)' },
      source: 'Demo data',
    },
    {
      id: 'sample-beta',
      name: 'Sample Clinic Beta (fictional)',
      city: 'Sample City',
      area: 'Sample Area 2',
      address: '2 Example Road',
      phone: '+234 800 000 0002',
      services: ['Emergency', 'Pediatrics'],
      equipment: ['X-ray', 'Oxygen supply'],
      equipmentConfirmedOn: today,
      availability: { status: 'busy', confirmedAt: hoursAgo(2), note: 'Long waiting time (demo)' },
      source: 'Demo data',
    },
    {
      id: 'sample-gamma',
      name: 'Sample Medical Centre Gamma (fictional)',
      city: 'Second Sample City',
      area: 'Sample Area 1',
      address: '3 Example Avenue',
      phone: '+234 800 000 0003',
      services: ['Dialysis', 'Surgery'],
      equipment: ['Dialysis machine', 'Ultrasound', 'ECG'],
      equipmentConfirmedOn: today,
      availability: { status: 'available', confirmedAt: hoursAgo(20), note: 'Too old to trust (demo)' },
      source: 'Demo data',
    },
    {
      id: 'sample-delta',
      name: 'Sample Teaching Hospital Delta (fictional)',
      city: 'Second Sample City',
      area: 'Sample Area 3',
      website: 'https://example.com',
      services: ['Emergency'],
      equipment: [],
      source: 'Demo data: from the hospital website, not yet confirmed by phone',
    },
  ];
})();
