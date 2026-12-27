// Shared helpers and the components more than one screen uses.
Inlet.ui = (function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fmtDate(iso) {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function addDays(iso, n) {
    var d = new Date(iso);
    d.setDate(d.getDate() + n);
    return d.toISOString();
  }

  // Clock time n minutes from now, for the simulated trip.
  function clockIn(n) {
    return new Date(Date.now() + n * 60000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }

  function relationLabel(id) {
    var r = Inlet.relations.filter(function (x) { return x.id === id; })[0];
    return r ? r.short : '';
  }

  // Top bar with a back button.
  function header(back, title, sub) {
    return '<header class="bar">' +
      '<a class="icon-btn" href="#/' + back + '" aria-label="Back">' +
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></a>' +
      '<div><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div></header>';
  }

  // Detail lines (height, hours) shown under the terms.
  function facts(d) {
    var out = [];
    if (d.height) out.push('Max height ' + esc(d.height));
    if (d.hours) out.push('Open ' + esc(d.hours));
    return out.length ? '<p class="facts">' + out.join(' · ') + '</p>' : '';
  }

  // The Inlet parking card. Used on the place card and the owner's preview.
  function parkingCard(d, opts) {
    opts = opts || {};
    var meta = opts.preview
      ? 'Declared by ' + esc(Inlet.venue.name) + ' · Confirmed when you publish'
      : 'Declared by ' + esc(Inlet.venue.name) + ' · Confirmed ' + fmtDate(d.confirmedAt);
    return '<section class="pcard" aria-label="Where to park">' +
      '<div class="pcard-top"><h2>Where to park</h2><span class="badge">INLET</span></div>' +
      '<div class="pcard-row"><span class="p-sign" aria-hidden="true">P</span><div>' +
      '<p class="strong">' + esc(d.facility || 'Parking facility not named') + '. Car entrance on ' + esc(d.entrance) + '.</p>' +
      '<p class="muted">' + esc(d.terms) + ' Doors are on ' + esc(Inlet.venue.doors) + '.</p>' +
      facts(d) + '</div></div>' +
      '<p class="meta">' + meta + '</p></section>';
  }

  function chips(list, cls) {
    return '<ul class="chips ' + (cls || '') + '">' + list.map(function (c) {
      return '<li>' + esc(c) + '</li>';
    }).join('') + '</ul>';
  }

  return {
    esc: esc, fmtDate: fmtDate, addDays: addDays, clockIn: clockIn,
    relationLabel: relationLabel, header: header, facts: facts,
    parkingCard: parkingCard, chips: chips
  };
})();
