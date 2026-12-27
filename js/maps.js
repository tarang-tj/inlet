// Schematic SVG maps of the Benaroya Hall block. North is up.
// 2nd Ave (west side) is one-way southbound per OpenStreetMap, checked 2026-12-27,
// so a driver coming down 2nd Ave turns left (east) into the garage.
Inlet.maps = (function () {
  var W = 390;
  var X2 = 78; // 2nd Ave centerline
  var X3 = 312; // 3rd Ave centerline
  var HALL = { x: 112, w: 166 };

  function palette(dark) {
    return dark
      ? { bg: '#2A2F37', road: '#3B424C', block: '#323840', hall: '#4A5260', text: '#C9CED6', hallText: '#FFFFFF' }
      : { bg: '#EEF0F3', road: '#FFFFFF', block: '#E3E6EA', hall: '#D5DAE0', text: '#4A5260', hallText: '#1C1F24' };
  }

  // Streets, the hall, and street labels for a map h pixels tall.
  function base(h, dark) {
    var c = palette(dark);
    var top = 34, bottom = h - 34;
    return '<rect width="' + W + '" height="' + h + '" fill="' + c.bg + '"/>' +
      '<rect x="' + (X2 - 18) + '" y="0" width="36" height="' + h + '" fill="' + c.road + '"/>' +
      '<rect x="' + (X3 - 18) + '" y="0" width="36" height="' + h + '" fill="' + c.road + '"/>' +
      '<rect x="0" y="' + (top - 16) + '" width="' + W + '" height="32" fill="' + c.road + '"/>' +
      '<rect x="0" y="' + (bottom - 16) + '" width="' + W + '" height="32" fill="' + c.road + '"/>' +
      '<rect x="' + HALL.x + '" y="' + (top + 26) + '" width="' + HALL.w + '" height="' + (bottom - top - 52) + '" rx="6" fill="' + c.hall + '"/>' +
      '<text x="' + (HALL.x + HALL.w / 2) + '" y="' + (h / 2 + 4) + '" font-size="13" font-weight="600" fill="' + c.hallText + '" text-anchor="middle">Benaroya Hall</text>' +
      '<text x="200" y="' + (top + 4) + '" font-size="10" fill="' + c.text + '" text-anchor="middle">Union St</text>' +
      '<text x="200" y="' + (bottom + 4) + '" font-size="10" fill="' + c.text + '" text-anchor="middle">University St</text>' +
      '<text x="' + (X2 + 4) + '" y="' + (top + 44) + '" font-size="10" fill="' + c.text + '" text-anchor="middle" transform="rotate(-90 ' + (X2 + 4) + ' ' + (top + 44) + ')">2nd Ave</text>' +
      '<text x="' + (X3 + 4) + '" y="' + (top + 44) + '" font-size="10" fill="' + c.text + '" text-anchor="middle" transform="rotate(-90 ' + (X3 + 4) + ' ' + (top + 44) + ')">3rd Ave</text>';
  }

  function pSign(x, y) {
    return '<g><rect x="' + (x - 14) + '" y="' + (y - 14) + '" width="28" height="28" rx="6" fill="#1F5FBF" stroke="#FFFFFF" stroke-width="2"/>' +
      '<text x="' + x + '" y="' + (y + 5) + '" font-size="15" font-weight="700" fill="#FFFFFF" text-anchor="middle">P</text></g>';
  }

  function door(x, y) {
    return '<circle cx="' + x + '" cy="' + y + '" r="7" fill="#F2C230" stroke="#1C1F24" stroke-width="2"/>';
  }

  // Entrance x on the hall's edge for a street side.
  function entranceX(side) { return side === '3rd Ave' ? HALL.x + HALL.w : HALL.x; }

  function svg(h, inner, label, extra) {
    return '<svg class="map" viewBox="0 0 ' + W + ' ' + h + '" width="100%" role="img" aria-label="' + Inlet.ui.esc(label) + '"' + (extra || '') + '>' + inner + '</svg>';
  }

  function place(listing) {
    var h = 250, y = h / 2;
    var inner = base(h, false) + door(HALL.x + HALL.w, y + 28);
    if (listing) inner += pSign(entranceX(listing.entrance), y - 28);
    return svg(h, inner, listing ? 'Map with the garage entrance marked on ' + listing.entrance + ' and the doors on 3rd Ave' : 'Map of Benaroya Hall with its doors on 3rd Ave');
  }

  function nav(listing) {
    var h = 610, y = h / 2 - 28, dy = h / 2 + 28;
    var inner = base(h, true);
    if (listing) {
      var ex = entranceX(listing.entrance), sx = listing.entrance === '3rd Ave' ? X3 : X2;
      inner += '<path d="M' + sx + ' 0 L' + sx + ' ' + y + ' L' + ex + ' ' + y + '" fill="none" stroke="#4C8DF6" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M' + (ex + (ex === HALL.x ? 14 : -14)) + ' ' + y + ' L200 ' + y + ' L200 ' + dy + ' L' + (HALL.x + HALL.w) + ' ' + dy + '" fill="none" stroke="#F2C230" stroke-width="3" stroke-dasharray="6 6"/>' +
        pSign(ex, y) + door(HALL.x + HALL.w, dy);
    } else {
      inner += '<path d="M' + X3 + ' 0 L' + X3 + ' ' + dy + ' L' + (HALL.x + HALL.w + 8) + ' ' + dy + '" fill="none" stroke="#4C8DF6" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
        door(HALL.x + HALL.w, dy);
    }
    var routeLabel = !listing ? 'Route to the front doors on 3rd Ave'
      : listing.entrance === '3rd Ave' ? 'Route on 3rd Ave, turning right into the garage, then a walk to the doors'
        : 'Route south on 2nd Ave, turning left into the garage, then a walk to the 3rd Ave doors';
    return svg(h, inner, routeLabel);
  }

  function walk(listing) {
    var h = 180, y = h / 2 - 22, dy = h / 2 + 22, ex = entranceX(listing.entrance);
    var inner = base(h, false) +
      '<path d="M' + ex + ' ' + y + ' L200 ' + y + ' L200 ' + dy + ' L' + (HALL.x + HALL.w) + ' ' + dy + '" fill="none" stroke="#1C1F24" stroke-width="3" stroke-dasharray="6 6"/>' +
      pSign(ex, y) + door(HALL.x + HALL.w, dy);
    return svg(h, inner, 'Walking path from the garage to the doors on 3rd Ave');
  }

  // Clickable map for the owner to set the car entrance side.
  function picker(side) {
    var h = 112, y = h / 2 + 15, x = side === '3rd Ave' ? HALL.x + HALL.w + 16 : HALL.x - 16;
    var pin = '<path d="M' + x + ' ' + (y - 34) + 'c-9 0-15 6.5-15 14.5C' + (x - 15) + ' ' + (y - 9) + ' ' + x + ' ' + (y + 4) + ' ' + x + ' ' + (y + 4) + 's15-13 15-23.5C' + (x + 15) + ' ' + (y - 27.5) + ' ' + (x + 9) + ' ' + (y - 34) + ' ' + x + ' ' + (y - 34) + 'z" fill="#1F5FBF"/>' +
      '<circle cx="' + x + '" cy="' + (y - 20) + '" r="5" fill="#FFFFFF"/>';
    // Compact block: the two avenues and the hall between them, no cross streets.
    var c = palette(false);
    var block = '<rect width="' + W + '" height="' + h + '" fill="' + c.bg + '"/>' +
      '<rect x="' + (X2 - 18) + '" y="0" width="36" height="' + h + '" fill="' + c.road + '"/>' +
      '<rect x="' + (X3 - 18) + '" y="0" width="36" height="' + h + '" fill="' + c.road + '"/>' +
      '<rect x="' + HALL.x + '" y="14" width="' + HALL.w + '" height="' + (h - 28) + '" rx="6" fill="' + c.hall + '"/>' +
      '<text x="' + (HALL.x + HALL.w / 2) + '" y="' + (h / 2 + 4) + '" font-size="13" font-weight="600" fill="' + c.hallText + '" text-anchor="middle">Benaroya Hall</text>';
    return svg(h, block + pin, 'Car entrance pin on ' + side, ' data-action="pick-entrance"');
  }

  return { place: place, nav: nav, walk: walk, picker: picker, W: W, HALL: HALL };
})();
