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

// Phones: tuck the disco ball into the gap under "information", right of "details!)", 10px clear of any text.
(function () {
  var img = document.querySelector('.know-disco');
  if (!img) return;
  var blob = img.parentNode, ps = blob.querySelectorAll('p');
  function lines(el) { var r = document.createRange(); r.selectNodeContents(el); return Array.prototype.slice.call(r.getClientRects()); }
  function place() {
    if (getComputedStyle(img).display === 'none') { blob.style.marginBottom = ''; return; }
    var B = blob.getBoundingClientRect(), GAP = 10;
    var l1 = lines(ps[0]), l2 = lines(ps[1]);
    // group fragments into visual lines by their top
    var rows = [];
    l1.forEach(function (q) { var row = rows.filter(function (r) { return Math.abs(r.top - q.top) < 4; })[0];
      if (row) { row.right = Math.max(row.right, q.right); row.bottom = Math.max(row.bottom, q.bottom); } else rows.push({ top: q.top, bottom: q.bottom, right: q.right }); });
    rows.sort(function (a, b) { return a.top - b.top; });
    var last = rows[rows.length - 1], above = rows[rows.length - 2] || last;
    var left = Math.max(last.right, Math.max.apply(null, l2.map(function (q) { return q.right; }))) + GAP;
    var top = above.bottom + GAP;
    var room = B.right - 14 - left;
    var size = Math.max(90, Math.min(156, room));
    img.style.width = size + 'px';
    img.style.left = (left - B.left + Math.max(0, (room - size) / 2)) + 'px';
    img.style.top = (top - B.top) + 'px';
    // keep room below the blob for any part of the ball hanging out of it
    blob.style.marginBottom = Math.max(0, top + size - B.bottom + 16) + 'px';
  }
  window.addEventListener('resize', place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  window.addEventListener('load', place);
  place();
})();
