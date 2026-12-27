// Hash router, event wiring and the side panel.
(function () {
  var store = Inlet.store;
  var phone = document.getElementById('screen');
  var nav = document.getElementById('screen-list');
  var status = document.getElementById('demo-status');

  function current() {
    var id = (location.hash.match(/^#\/(\w+)/) || [])[1];
    return Inlet.screens[id] ? id : 'place';
  }

  function render() {
    var id = current(), s = store.get();
    phone.innerHTML = Inlet.screens[id](s);
    phone.scrollTop = 0;
    phone.setAttribute('data-screen', id);
    renderSide(id, s);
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
      ? 'The venue has declared its parking (confirmed ' + Inlet.ui.fmtDate(s.listing.confirmedAt) + ').' + (s.flags.length ? ' ' + s.flags.length + ' driver report open.' : '')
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
    'publish': function () { store.publish(); },
    'pick-entrance': function (el, e) {
      var box = el.getBoundingClientRect();
      var x = e && e.clientX ? (e.clientX - box.left) / box.width * Inlet.maps.W : null;
      var side = x === null ? (store.get().draft.entrance === '2nd Ave' ? '3rd Ave' : '2nd Ave') : (x < Inlet.maps.W / 2 ? '2nd Ave' : '3rd Ave');
      store.setDraft({ entrance: side });
    }
  };

  phone.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (el && !el.disabled && actions[el.getAttribute('data-action')]) actions[el.getAttribute('data-action')](el, e);
  });

  // Keyboard users toggle the entrance side with Enter or Space on the map.
  phone.addEventListener('keydown', function (e) {
    var el = e.target.closest('[data-action="pick-entrance"]');
    if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); actions['pick-entrance'](el, null); }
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

  store.subscribe(render);
  window.addEventListener('hashchange', render);
  render();
})();
