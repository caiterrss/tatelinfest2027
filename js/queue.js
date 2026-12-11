// A pretend festival ticket queue in front of the RSVP page.
// Shown once per browser session; takes about QUEUE_SECONDS; "Skip the queue" lets anyone straight in.
(function () {
  var QUEUE_SECONDS = 10;
  var KEY = 'tatelinfest-queued';
  var root = document.documentElement;
  var queue = document.getElementById('queue');
  if (!queue || !root.classList.contains('in-queue')) return;

  var pos = document.getElementById('queue-pos');
  var wait = document.getElementById('queue-wait');
  var bar = queue.querySelector('.queue__bar');
  var fill = queue.querySelector('.queue__fill');
  var status = document.getElementById('queue-status');
  var skip = queue.querySelector('.queue__skip');
  var page = document.querySelectorAll('body > :not(.queue)');

  var MESSAGES = [
    'Counting wristbands…',
    'Mopping the sticky floors…',
    'Tuning the headliners’ guitars…',
    'Restocking the jaeger-bombs…',
    'Polishing the disco ball…',
  ];

  var start = 1200 + Math.floor(Math.random() * 3600);
  var started = performance.now();
  var duration = QUEUE_SECONDS * 1000;
  var lastMsg = -1;
  var done = false;

  page.forEach(function (el) { el.inert = true; });
  pos.textContent = start.toLocaleString('en-GB');

  function tick(now) {
    if (done) return;
    var t = Math.min(1, (now - started) / duration);
    // Starts brisk, slows down near the front, like every ticket queue ever.
    var eased = 1 - Math.pow(1 - t, 2.2);
    var place = Math.max(1, Math.round(start * (1 - eased)));
    pos.textContent = place.toLocaleString('en-GB');
    var secs = Math.ceil((1 - t) * QUEUE_SECONDS);
    wait.textContent = secs > 1 ? secs + ' seconds' : 'any moment now';
    var pct = Math.round(eased * 100);
    fill.style.width = pct + '%';
    bar.setAttribute('aria-valuenow', String(pct));
    var m = Math.min(MESSAGES.length - 1, Math.floor(t * MESSAGES.length));
    if (m !== lastMsg) { lastMsg = m; status.textContent = MESSAGES[m]; }
    if (t < 1) requestAnimationFrame(tick);
    else letIn();
  }

  function letIn() {
    if (done) return;
    done = true;
    pos.textContent = '1';
    fill.style.width = '100%';
    bar.setAttribute('aria-valuenow', '100');
    status.textContent = 'It’s your turn! Letting you in…';
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    setTimeout(function () {
      queue.classList.add('is-leaving');
      setTimeout(function () {
        root.classList.remove('in-queue');
        page.forEach(function (el) { el.inert = false; });
        var h1 = document.querySelector('main h1');
        if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
      }, 450);
    }, 900);
  }

  skip.addEventListener('click', letIn);
  requestAnimationFrame(tick);
})();
