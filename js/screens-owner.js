// Venue owner screens 5-7: prompt, declare parking, review and publish.
(function () {
  var ui = Inlet.ui, v = Inlet.venue, esc = ui.esc;

  // Where a form value came from, shown beside each field.
  Inlet.sourceTag = function (field, value) {
    if (!value) return { text: 'Not on your website', cls: 'missing' };
    if (value === v.fromWebsite[field]) return { text: 'From your website', cls: 'site' };
    return { text: 'Edited by you', cls: 'edited' };
  };

  function tag(field, value) {
    var t = Inlet.sourceTag(field, value);
    return '<span class="tag ' + t.cls + '" data-tag-for="' + field + '">' + t.text + '</span>';
  }

  Inlet.screens.owner = function (s) {
    var L = s.listing;
    var flags = s.flags.length
      ? '<section class="alert" role="status"><strong>' + s.flags.length + ' driver report' + (s.flags.length > 1 ? 's' : '') + '</strong>' +
        s.flags.map(function (f) { return '<p>"' + esc(f.note || 'Something changed') + '" · ' + ui.fmtDate(f.at) + '</p>'; }).join('') +
        '<a href="#/setup">Check your info and reconfirm</a></section>'
      : '';
    var status = L
      ? '<p class="ok">Live on your listing. Confirmed ' + ui.fmtDate(L.confirmedAt) + '. Reconfirm by ' + ui.fmtDate(ui.addDays(L.confirmedAt, 90)) + '.</p>'
      : '';
    return '<header class="bar plain"><div><h1>' + esc(v.name) + '</h1><p>Your business profile</p></div></header>' +
      '<div class="pad"><section class="dark">' +
      '<h2>' + (L ? 'Drivers now know where your visitors park.' : 'Drivers can\'t tell where your visitors park.') + '</h2>' +
      '<p>' + (L ? 'They are routed to the ' + esc(L.entrance) + ' car entrance instead of your front door.'
        : 'Your listing shows four parking types. None says which one is yours or where cars turn in, so drivers head for the front door and circle.') + '</p></section>' +
      flags + status +
      '<h3 class="sub">What drivers see today</h3>' + ui.chips(v.todayChips, 'dim') +
      '<h3 class="sub">What they could see</h3>' +
      ui.chips(['Your garage, by name', 'Car entrance on ' + (L || s.draft).entrance, 'Event rate and prepay', 'Height limit'], 'good') +
      '<a class="btn wide" href="#/setup">' + (L ? 'Edit parking info' : 'Tell visitors where to park') + '</a>' +
      '<p class="muted small">We\'ve filled in what your website says. You check it.</p></div>';
  };

  Inlet.screens.setup = function (s) {
    var d = s.draft;
    var rel = Inlet.relations.map(function (r) {
      var on = d.relation === r.id;
      return '<button type="button" class="seg' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-action="relation" data-value="' + r.id + '">' + esc(r.label) + '</button>';
    }).join('');
    return ui.header('owner', 'Where visitors park', 'Filled in from ' + v.source.label + '. Check each field.') +
      '<div class="pad form">' +
      field('facility', 'Parking facility', '<input id="f-facility" data-field="facility" type="text" value="' + esc(d.facility) + '">', d) +
      '<div class="fld"><div class="fld-top"><span class="lbl">How it relates to you</span></div><div class="segs">' + rel + '</div></div>' +
      field('terms', 'Terms for visitors', '<textarea id="f-terms" data-field="terms" rows="3">' + esc(d.terms) + '</textarea>', d) +
      '<div class="fld"><div class="fld-top"><span class="lbl">Car entrance</span>' + tag('entrance', d.entrance) + '</div>' +
      Inlet.maps.picker(d.entrance) +
      '<div class="segs" role="group" aria-label="Car entrance side">' + ['2nd Ave', '3rd Ave'].map(function (side) {
        var on = d.entrance === side;
        return '<button type="button" class="seg' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-action="entrance" data-value="' + side + '">' + side + ' side</button>';
      }).join('') + '</div>' +
      '</div>' +
      '<div class="two">' +
      field('hours', 'Garage hours', '<input id="f-hours" data-field="hours" type="text" placeholder="e.g. 24 hours" value="' + esc(d.hours) + '">', d) +
      field('height', 'Height limit', '<input id="f-height" data-field="height" type="text" value="' + esc(d.height) + '">', d) +
      '</div><a class="btn wide" href="#/review">Review</a></div>';
  };

  function field(name, label, control, d) {
    return '<div class="fld"><div class="fld-top"><label class="lbl" for="f-' + name + '">' + label + '</label>' + tag(name, d[name]) + '</div>' + control + '</div>';
  }

  // True when the draft differs from what drivers see now.
  function dirty(s) {
    if (!s.listing) return true;
    return ['facility', 'relation', 'terms', 'entrance', 'hours', 'height'].some(function (k) { return String(s.draft[k]).trim() !== s.listing[k]; });
  }

  Inlet.screens.review = function (s) {
    var d = s.draft;
    var missing = ['hours', 'height'].filter(function (k) { return !d[k]; });
    var blocked = !d.facility.trim() || !d.terms.trim();
    var warn = missing.length
      ? '<p class="notice">' + (missing.length === 2 ? 'Garage hours and height limit are' : (missing[0] === 'hours' ? 'Garage hours is' : 'Height limit is')) +
        ' still empty and won\'t show until you add ' + (missing.length === 2 ? 'them' : 'it') + '. <a href="#/setup">Add now</a></p>'
      : '';
    var err = blocked ? '<p class="error" role="alert">Name the facility and the terms before publishing.</p>' : '';
    var isDirty = dirty(s);
    // Open driver reports can be answered by reconfirming unchanged info.
    var reconfirm = s.listing && !isDirty && s.flags.length > 0;
    var label = !s.listing ? 'Publish to my listing' : isDirty ? 'Publish changes' : reconfirm ? 'Reconfirm as correct' : 'Published';
    var done = s.listing && !isDirty && !reconfirm
      ? '<p class="ok" role="status"><strong>Live on your listing.</strong> Drivers heading to ' + esc(v.name) + ' now get routed to the garage entrance. <a href="#/place">See it as a driver</a></p>'
      : '';
    return ui.header('setup', 'Check what drivers see', 'This is the card on your place listing.') +
      '<div class="pad">' + ui.parkingCard(d, { preview: true }) + warn + err +
      '<div class="rows">' +
      row('Routes drivers to', d.entrance + ' car entrance') +
      row('We\'ll ask you to reconfirm', 'Every 90 days') +
      row('Drivers can flag a change', 'After they park') + '</div>' + done +
      '<button type="button" class="btn wide" data-action="publish"' + (blocked || (!isDirty && !reconfirm) ? ' disabled' : '') + '>' +
      label + '</button></div>';
  };

  function row(k, val) {
    return '<div class="kv"><span>' + esc(k) + '</span><strong>' + esc(val) + '</strong></div>';
  }
})();
