// Demo state shared by the driver and owner screens, kept in localStorage
// so a publish on the owner side survives a reload on the driver side.
Inlet.store = (function () {
  var KEY = 'inlet-demo-v1';
  var subs = [];

  function fresh() {
    return {
      listing: null, // what drivers see; null until the venue publishes
      draft: Object.assign({}, Inlet.venue.fromWebsite), // owner's form
      flags: [], // driver reports that something changed
      spot: '', // driver's saved parking spot
      answer: null, // null | 'yes' | 'changed' | 'sent'
      flagNote: ''
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return fresh();
      var saved = JSON.parse(raw), base = fresh();
      // Merge field by field so older or partial saved state cannot break rendering.
      return Object.assign(base, saved, {
        draft: Object.assign(base.draft, saved.draft || {}),
        flags: Array.isArray(saved.flags) ? saved.flags : [],
        listing: saved.listing && saved.listing.confirmedAt ? Object.assign({}, base.draft, saved.listing) : null
      });
    } catch (e) {
      return fresh();
    }
  }

  var state = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode: keep in memory */ }
  }

  function emit() { subs.forEach(function (f) { f(state); }); }

  return {
    get: function () { return state; },
    // silent: store the value without re-rendering (used while typing).
    set: function (patch, silent) {
      state = Object.assign({}, state, patch);
      save();
      if (!silent) emit();
    },
    setDraft: function (patch, silent) {
      this.set({ draft: Object.assign({}, state.draft, patch) }, silent);
    },
    publish: function () {
      var clean = {};
      Object.keys(state.draft).forEach(function (k) { clean[k] = String(state.draft[k]).trim(); });
      var listing = Object.assign(clean, { confirmedAt: new Date().toISOString() });
      // Publishing answers open driver reports, so drivers can report again.
      this.set({ listing: listing, draft: Object.assign({}, clean), flags: [], answer: null, flagNote: '' });
    },
    addFlag: function (note) {
      var flags = state.flags.concat([{ at: new Date().toISOString(), note: note }]);
      this.set({ flags: flags, answer: 'sent', flagNote: '' });
    },
    reset: function () { state = fresh(); save(); emit(); },
    // Another tab wrote new state: adopt it.
    reload: function () { state = load(); emit(); },
    key: KEY,
    subscribe: function (f) { subs.push(f); }
  };
})();
