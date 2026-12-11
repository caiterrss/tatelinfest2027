(function () {
  var form = document.getElementById('rsvp-form');
  if (!form) return;
  var status = form.querySelector('.form__status');
  var submit = form.querySelector('button[type="submit"]');
  var attendingOnly = form.querySelector('.when-attending');
  var ticket = document.getElementById('rsvp-ticket');
  var confirm = document.getElementById('rsvp-confirm');

  function attendingValue() {
    var c = form.querySelector('input[name="attending"]:checked');
    return c ? c.value : '';
  }

  form.addEventListener('change', function (e) {
    if (e.target.name !== 'attending') return;
    var yes = attendingValue() === 'yes';
    attendingOnly.hidden = !yes;
    submit.textContent = yes ? 'Get my wristband' : 'Send my regrets';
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
    var label = submit.textContent;
    submit.disabled = true;
    submit.textContent = 'Sending…';
    setStatus('');

    fetch(endpoint, { method: 'POST', body: new URLSearchParams(data) })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.error || 'Something went wrong.');
        var yes = data.get('attending') === 'yes';
        var first = String(data.get('firstName') || '').trim();
        confirm.querySelector('[data-confirm-title]').textContent = yes ? 'You’re on the list, ' + first + '!' : 'We’ll miss you, ' + first + '!';
        confirm.querySelector('[data-confirm-body]').textContent = yes
          ? 'Your wristband is booked. We’ve sent a confirmation to ' + data.get('email') + '.'
          : 'Thanks for letting us know. If plans change, just RSVP again.';
        confirm.querySelector('.wristband').hidden = !yes;
        ticket.hidden = true;
        confirm.hidden = false;
        confirm.focus();
      })
      .catch(function (err) {
        setStatus((err && err.message ? err.message + ' ' : '') + 'Please try again, or email tatelinfest@gmail.com.', true);
        submit.disabled = false;
        submit.textContent = label;
      });
  });
})();
