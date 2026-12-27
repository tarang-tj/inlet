// Driver screens 1-4. Each render(state) returns the screen's HTML.
// With no published listing they show what a driver gets today.
Inlet.screens = Inlet.screens || {};

(function () {
  var ui = Inlet.ui, v = Inlet.venue, esc = ui.esc;

  // Today's listing: four parking types, none tied to the venue.
  function todayBlock() {
    return '<section class="today"><h2>Parking</h2>' + ui.chips(v.todayChips) +
      '<p class="muted">Four options listed. None says which one the venue uses or where cars turn in.</p></section>';
  }

  function flagNotice(s) {
    if (!s.flags.length) return '';
    return '<p class="notice" role="status">' + s.flags.length + ' driver' + (s.flags.length > 1 ? 's' : '') +
      ' reported a change. ' + esc(v.name) + ' has been asked to check.</p>';
  }

  Inlet.screens.place = function (s) {
    var L = s.listing;
    return Inlet.maps.place(L) +
      '<div class="sheet"><h1 class="title">' + esc(v.name) + '</h1>' +
      '<p class="muted">' + esc(v.kind) + ' · ' + esc(v.address) + '</p>' +
      (L ? ui.parkingCard(L) + flagNotice(s) : todayBlock()) +
      '<div class="row-btns"><a class="btn" href="#/park">Where to park</a>' +
      '<a class="btn ghost" href="#/nav">Directions</a></div></div>';
  };

  Inlet.screens.park = function (s) {
    var L = s.listing, body;
    if (L) {
      body = '<section class="rec"><p class="eyebrow">Recommended by the venue</p>' +
        '<h2>' + esc(L.facility) + '</h2>' +
        '<p class="muted">' + esc(ui.relationLabel(L.relation)) + ' · Car entrance on ' + esc(L.entrance) + '</p>' +
        '<p>' + esc(L.terms) + '</p>' + ui.facts(L) + '</section>' +
        '<h3 class="sub">Other options</h3>' +
        '<div class="opt"><strong>Nearby public garages</strong><span>Suggested by the map, not by the venue</span></div>' +
        '<div class="opt"><strong>Street parking</strong><span>Paid. Check the posted limit on each block.</span></div>' +
        '<a class="btn wide" href="#/nav">Route to the ' + esc(L.entrance) + ' entrance</a>';
    } else {
      body = '<h3 class="sub">Listed for this place</h3>' +
        v.todayChips.map(function (c) {
          return '<div class="opt"><strong>' + esc(c) + '</strong><span>No location, entrance or rate given</span></div>';
        }).join('') +
        '<p class="muted">The venue has not said where its visitors park.</p>' +
        '<a class="btn wide" href="#/nav">Directions to the front door</a>';
    }
    return ui.header('place', 'Where to park', v.name) + '<div class="pad">' + body + '</div>';
  };

  Inlet.screens.nav = function (s) {
    var L = s.listing;
    var turn = L && L.entrance === '3rd Ave' ? 'Turn right into the garage' : 'Turn left into the garage';
    var banner = L
      ? '<div class="banner"><span class="dist">400 ft</span><div><strong>' + turn + '</strong><span>Entrance on ' + esc(L.entrance) + '</span></div></div>'
      : '<div class="banner"><span class="dist">400 ft</span><div><strong>Arrive at ' + esc(v.name) + '</strong><span>Doors on ' + esc(v.doors) + '</span></div></div>';
    var chip = L
      ? '<p class="nav-chip">Inlet · routing to the car entrance, not the front door</p>'
      : '<p class="nav-chip warn">No parking declared · you will look for it on arrival</p>';
    var tiles = L
      ? tile('Park by', ui.clockIn(4)) + tile('Walk in by', ui.clockIn(8)) + tile('Max height', L.height || 'Not given')
      : tile('Arrive', ui.clockIn(4)) + tile('Parking', 'Unknown') + tile('Walk in', 'Unknown');
    return '<div class="nav-wrap">' + Inlet.maps.nav(L) + banner + chip +
      '<div class="nav-panel"><p class="sim">Simulated trip · times count from now</p><div class="tiles">' + tiles + '</div>' +
      '<a class="btn wide" href="#/arrive">' + (L ? 'I\'ve parked' : 'I\'ve arrived') + '</a>' +
      '<a class="link-sm" href="#/park">Back to parking options</a></div></div>';
  };

  function tile(k, val) {
    return '<div class="tile"><span>' + esc(k) + '</span><strong>' + esc(val) + '</strong></div>';
  }

  function feedback(s) {
    if (s.answer === 'yes') return '<p class="ok" role="status">Thanks. That keeps the listing confirmed.</p>';
    if (s.answer === 'sent') return '<p class="ok" role="status">Sent. ' + esc(v.name) + ' will be asked to check. <a href="#/owner">See the owner side</a></p>';
    if (s.answer === 'changed') {
      return '<label class="lbl" for="flag-note">What changed?</label>' +
        '<textarea id="flag-note" data-field="flagNote" rows="2" placeholder="For example: the rate was $28">' + esc(s.flagNote) + '</textarea>' +
        '<button class="btn wide" type="button" data-action="send-flag">Send to the venue</button>';
    }
    return '<div class="row-btns"><button class="btn ghost" type="button" data-action="answer" data-value="yes">Yes</button>' +
      '<button class="btn ghost" type="button" data-action="answer" data-value="changed">Something changed</button></div>';
  }

  Inlet.screens.arrive = function (s) {
    var L = s.listing;
    if (!L) {
      return ui.header('nav', 'You\'ve arrived', v.name) + '<div class="pad">' +
        '<p class="lead">You\'re at the ' + esc(v.doors) + ' doors. Now find parking.</p>' +
        '<p class="muted">The listing names four kinds of parking but not which one serves this hall, where to turn in, or what it costs.</p>' +
        '<a class="btn wide" href="#/owner">See what the venue could tell you</a></div>';
    }
    return ui.header('nav', 'You\'re parked', L.facility) + '<div class="pad">' +
      '<label class="lbl" for="spot">Save your spot</label>' +
      '<input id="spot" data-field="spot" type="text" placeholder="Level and row, for example P2 row C" value="' + esc(s.spot) + '">' +
      Inlet.maps.walk(L) +
      '<p>The garage is beneath the hall. The public doors are on ' + esc(v.doors) + '.</p>' +
      '<section class="fb"><h2>Was the parking info right?</h2>' + feedback(s) + '</section></div>';
  };
})();
