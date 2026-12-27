// Hash router, event wiring and the side panel.
(function () {
  var store = Inlet.store;
  var phone = document.getElementById('screen');
  var nav = document.getElementById('screen-list');
  var status = document.getElementById('demo-status');

  function current() {
    var id = (location.hash.match(/^#\/(\w+)/) || [])[1];
    return id && Object.prototype.hasOwnProperty.call(Inlet.screens, id) ? id : 'place';
  }

  var lastRoute = null;

  // Re-render the phone. On a route change: scroll to top and move focus to the
  // screen's heading. On a state change: keep scroll and refocus the control used.
  function render() {
    var id = current(), s = store.get();
    var routeChanged = id !== lastRoute;
    var active = document.activeElement;
    var keep = !routeChanged && active && phone.contains(active) && active.getAttribute('data-action')
      ? '[data-action="' + active.getAttribute('data-action') + '"]' + (active.getAttribute('data-value') ? '[data-value="' + active.getAttribute('data-value') + '"]' : '')
      : null;
    var top = phone.scrollTop;
    phone.innerHTML = Inlet.screens[id](s);
    phone.setAttribute('data-screen', id);
    renderSide(id, s);
    if (routeChanged) {
      phone.scrollTop = 0;
      var h = phone.querySelector('h1');
      if (h && lastRoute !== null) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    } else {
      phone.scrollTop = top;
      var note = s.answer === 'changed' && phone.querySelector('#flag-note');
      var target = note || (keep && phone.querySelector(keep));
      if (target) { target.focus({ preventScroll: !note }); if (note) note.scrollIntoView({ block: 'center' }); }
    }
    lastRoute = id;
  }

  function renderSide(id, s) {
    var groups = {};
    Inlet.routes.forEach(function (r, i) {
      (groups[r.group] = groups[r.group] || []).push(
        '<li><a href="#/' + r.id + '"' + (r.id === id ? ' aria-current="page"' : '') + '><span>' + (i + 1) + '</span>' + r.label + '</a></li>');
    });
    nav.innerHTML = Object.keys(groups).map(function (g) {
      return '<h3>' + g + '</h3><ol>' + groups[g].join('') + '</ol>';
    }).join('');
    status.textContent = s.listing
      ? 'The venue has declared its parking (confirmed ' + Inlet.ui.fmtDate(s.listing.confirmedAt) + ').' + (s.flags.length ? ' ' + s.flags.length + ' driver report' + (s.flags.length > 1 ? 's' : '') + ' open.' : '')
      : 'The venue has not declared its parking yet. The driver screens show today\'s listing.';
  }

  // Keep the "From your website / Edited / Not on your website" tags live while typing.
  function refreshTag(field, value) {
    var el = phone.querySelector('[data-tag-for="' + field + '"]');
    if (!el) return;
    var t = Inlet.sourceTag(field, value);
    el.textContent = t.text;
    el.className = 'tag ' + t.cls;
  }

  var actions = {
    'answer': function (el) { store.set({ answer: el.getAttribute('data-value') }); },
    'send-flag': function () { store.addFlag(store.get().flagNote.trim()); },
    'relation': function (el) { store.setDraft({ relation: el.getAttribute('data-value') }); },
    'entrance': function (el) { store.setDraft({ entrance: el.getAttribute('data-value') }); },
    'publish': function () { store.publish(); },
    // Mouse and touch shortcut; keyboard and screen reader users get the side buttons.
    'pick-entrance': function (el, e) {
      var box = el.getBoundingClientRect();
      var x = (e.clientX - box.left) / box.width * Inlet.maps.W;
      store.setDraft({ entrance: x < Inlet.maps.W / 2 ? '2nd Ave' : '3rd Ave' });
    }
  };

  phone.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (el && !el.disabled && actions[el.getAttribute('data-action')]) actions[el.getAttribute('data-action')](el, e);
  });


  phone.addEventListener('input', function (e) {
    var f = e.target.getAttribute('data-field');
    if (!f) return;
    if (f === 'spot' || f === 'flagNote') {
      var p = {}; p[f] = e.target.value; store.set(p, true);
    } else {
      var d = {}; d[f] = e.target.value; store.setDraft(d, true);
      refreshTag(f, e.target.value);
    }
  });

  document.getElementById('reset').addEventListener('click', function () {
    store.reset();
    location.hash = '#/place';
  });

  // Keep two open tabs (driver in one, owner in the other) in step.
  window.addEventListener('storage', function (e) { if (e.key === store.key) store.reload(); });

  store.subscribe(render);
  window.addEventListener('hashchange', render);
  render();
})();
