// Venue facts for the demo. Every value here is sourced; nothing is invented.
window.Inlet = window.Inlet || {};

Inlet.venue = {
  name: 'Benaroya Hall',
  kind: 'Concert hall',
  address: '200 University St, Seattle',
  doors: '3rd Ave',
  // Seattle Symphony parking page, read 2026-12-27.
  source: {
    label: 'seattlesymphony.org',
    url: 'https://seattlesymphony.org/planyourvisit/directions/park',
    checked: 'Dec 27, 2026'
  },
  // What the venue's own website says. Hours are not published there.
  fromWebsite: {
    facility: 'Benaroya Hall garage, beneath the hall',
    relation: 'own',
    terms: 'Event rate $24 drive-up. $22 if bought ahead, valid 2 hours before the event to 1 hour after.',
    entrance: '2nd Ave',
    height: '6\'8"',
    hours: ''
  },
  // Parking section of the Google listing, read 2026-12-26 (data/google-listing-parking-sample.csv).
  todayChips: ['Free parking lot', 'Paid parking garage', 'Paid parking lot', 'Paid street parking']
};

Inlet.relations = [
  { id: 'own', label: 'Our own garage', short: 'The venue\'s own garage' },
  { id: 'validated', label: 'We validate', short: 'Validated by the venue' },
  { id: 'partner', label: 'Partner rate', short: 'Partner garage' },
  { id: 'public', label: 'Nearest public', short: 'Nearest public garage' }
];

Inlet.routes = [
  { id: 'place', group: 'Driver', label: 'Place card' },
  { id: 'park', group: 'Driver', label: 'Where to park' },
  { id: 'nav', group: 'Driver', label: 'Route to the entrance' },
  { id: 'arrive', group: 'Driver', label: 'Parked, walk in' },
  { id: 'owner', group: 'Venue owner', label: 'Owner prompt' },
  { id: 'setup', group: 'Venue owner', label: 'Declare parking' },
  { id: 'review', group: 'Venue owner', label: 'Review and publish' }
];
