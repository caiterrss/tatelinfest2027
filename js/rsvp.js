(function () {
  var form = document.getElementById('rsvp-form');
  if (!form) return;
  var status = form.querySelector('.form__status');
  var submit = form.querySelector('button[type="submit"]');
  var attendingOnly = form.querySelector('.when-attending');
  var extraCount = document.getElementById('extraCount');
  var holders = document.getElementById('holders');
  var template = document.getElementById('holder-template');
  var terms = document.getElementById('terms');
  var ticket = document.getElementById('rsvp-ticket');
  var confirm = document.getElementById('rsvp-confirm');
  var MAX_EXTRA = 5;

  function attendingValue() {
    var c = form.querySelector('input[name="attending"]:checked');
    return c ? c.value : '';
  }

  // Ticket holders 2..6: build as many sections as chosen, keeping anything already typed.
  function renderHolders() {
    var want = Math.min(MAX_EXTRA, parseInt(extraCount.value, 10) || 0);
    while (holders.children.length > want) holders.removeChild(holders.lastElementChild);
    while (holders.children.length < want) {
      var n = holders.children.length + 2;
      var node = template.content.firstElementChild.cloneNode(true);
      node.querySelector('[data-n]').textContent = n;
      node.querySelectorAll('[data-name]').forEach(function (el) {
        el.name = el.dataset.name + n;
        el.id = el.dataset.name + n;
      });
      node.querySelectorAll('[data-for]').forEach(function (el) {
        el.htmlFor = el.dataset.for + n;
      });
      holders.appendChild(node);
    }
  }

  function syncAttending() {
    var yes = attendingValue() === 'yes';
    attendingOnly.hidden = !yes;
    terms.required = yes;
    // Hidden ticket-holder fields must not block a "not going" reply.
    holders.querySelectorAll('input[required]').forEach(function (el) { el.disabled = !yes; });
    submit.textContent = yes ? 'Get my wristband' : attendingValue() === 'no' ? 'Send my regrets' : 'Send my RSVP';
  }

  form.addEventListener('change', function (e) {
    if (e.target.name === 'attending') syncAttending();
    if (e.target === extraCount) { renderHolders(); syncAttending(); }
  });

  function setStatus(msg, isError) {
    status.textContent = msg;
    status.classList.toggle('is-error', !!isError);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;

    var endpoint = window.TATELINFEST_RSVP_ENDPOINT;
    if (!endpoint) {
      setStatus('RSVPs aren’t switched on yet. Please email tatelinfest@gmail.com.', true);
      return;
    }

    var data = new FormData(form);
    var yes = data.get('attending') === 'yes';
    if (!yes) data.set('extraCount', '0');
    var label = submit.textContent;
    submit.disabled = true;
    submit.textContent = 'Sending…';
    setStatus('');

    fetch(endpoint, { method: 'POST', body: new URLSearchParams(data) })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.error || 'Something went wrong.');
        var first = String(data.get('firstName') || '').trim();
        var count = 1 + (parseInt(data.get('extraCount'), 10) || 0);
        var title = confirm.querySelector('[data-confirm-title]');
        var body = confirm.querySelector('[data-confirm-body]');
        if (yes) {
          title.textContent = 'You’re on the list, ' + first + '!';
          body.textContent = (count > 1 ? count + ' wristbands booked. ' : 'Your wristband is booked. ') +
            'We’ve sent a confirmation to ' + data.get('email') + '.';
        } else {
          title.textContent = 'Sorry you can’t make it!';
          body.textContent = 'Your RSVP has been received. We’re sorry to hear you can’t make it to Tatelinfest 2027! ' +
            'Your ticket has been returned to the box office, but we’ll make sure the headliners know you’re sending your love from afar.';
        }
        confirm.querySelector('.wristband').hidden = !yes;
        ticket.hidden = true;
        confirm.hidden = false;
        confirm.focus();
      })
      .catch(function (err) {
        var msg = err && err.message;
        // A network/CORS failure ("Failed to fetch") means the RSVP script didn't answer properly.
        if (!msg || /fetch|network|load failed/i.test(msg)) msg = 'We couldn’t reach the box office.';
        setStatus(msg + ' Please try again, or email tatelinfest@gmail.com.', true);
        submit.disabled = false;
        submit.textContent = label;
      });
  });
})();

// Phones: put the disco ball over the Good to know blob, in the gap under "information" and right of "details!)",
// 10px clear of any text. Same size as before; the blob itself is not changed.
(function () {
  var img = document.querySelector('.know-disco');
  if (!img) return;
  var blob = img.parentNode, ps = blob.querySelectorAll('p'), layout = document.querySelector('.rsvp-layout');
  function rows(el) {
    var r = document.createRange(); r.selectNodeContents(el); var out = [];
    Array.prototype.forEach.call(r.getClientRects(), function (q) {
      var row = out.filter(function (o) { return Math.abs(o.top - q.top) < 4; })[0];
      if (row) { row.right = Math.max(row.right, q.right); row.bottom = Math.max(row.bottom, q.bottom); row.left = Math.min(row.left, q.left); }
      else out.push({ top: q.top, bottom: q.bottom, left: q.left, right: q.right });
    });
    return out.sort(function (a, b) { return a.top - b.top; });
  }
  function place() {
    if (getComputedStyle(img).display === 'none') { layout.style.paddingBottom = ''; return; }
    var B = blob.getBoundingClientRect(), GAP = 10, size = img.offsetWidth, edge = document.documentElement.clientWidth - 8;
    var r1 = rows(ps[0]), r2 = rows(ps[1]);
    var last = r1[r1.length - 1], above = r1[r1.length - 2] || last;
    var noUnder = Math.max.apply(null, r2.map(function (q) { return q.right; }));
    var left = Math.max(last.right, noUnder) + GAP, top = above.bottom + GAP;
    if (left + size > edge) { left = noUnder + GAP; top = last.bottom + GAP; }  // narrow phones: drop just below the "details!)" line
    img.style.left = (left - B.left) + 'px';
    img.style.top = (top - B.top) + 'px';
    // room under the layout for the part of the ball that hangs below the blob (the blob itself is untouched)
    layout.style.paddingBottom = Math.max(0, top + size - B.bottom + 16) + 'px';
  }
  window.addEventListener('resize', place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  window.addEventListener('load', place);
  place();
})();
