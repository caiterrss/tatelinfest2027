// A pretend festival ticket queue: the entrance to the site.
// It shows on the first page someone opens in a visit, then takes them to the About page.
// It only shows once per visit (closing the browser resets it).

// ---- Easy to edit -------------------------------------------------------
var QUEUE_SECONDS = 10; // roughly how long the queue lasts

// Status lines, shown one after another while the queue runs.
var QUEUE_MESSAGES = [
  'Counting wristbands…',
  'Putting up the festival tents…',
  'Tuning the headliners’ guitars…',
  'Restocking the jaeger-bombs…',
  'Polishing the disco ball…',
];

// Shown when it's someone's turn, just before the About page opens.
var QUEUE_DONE_MESSAGE = 'It’s your turn! Letting you in…';
// -------------------------------------------------------------------------

(function () {
  var KEY = 'tatelinfest-queued';
  var root = document.documentElement;
  if (!root.classList.contains('in-queue')) return;

  var queue = document.createElement('div');
  queue.className = 'queue';
  queue.setAttribute('role', 'dialog');
  queue.setAttribute('aria-modal', 'true');
  queue.setAttribute('aria-labelledby', 'queue-title');
  queue.setAttribute('aria-describedby', 'queue-note');
  queue.innerHTML =
    '<img class="queue__smiley" src="images/smiley.svg" alt="">' +
    '<h1 class="queue__title" id="queue-title">You’re in the queue for Tatelinfest 2027</h1>' +
    '<p class="queue__note" id="queue-note">Please do not refresh this page. You’ll be let in automatically when it’s your turn.</p>' +
    '<dl class="queue__stats">' +
    '<div><dt>Your place in the queue</dt><dd class="queue__pos"></dd></div>' +
    '<div><dt>Estimated wait</dt><dd class="queue__wait"></dd></div>' +
    '</dl>' +
    '<div class="queue__bar" role="progressbar" aria-label="Queue progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="queue__fill"></span></div>' +
    '<p class="queue__status" aria-live="polite"></p>' +
    '<button class="queue__skip" type="button">Got a VIP wristband? Skip the queue</button>';
  document.body.prepend(queue);

  var pos = queue.querySelector('.queue__pos');
  var wait = queue.querySelector('.queue__wait');
  var bar = queue.querySelector('.queue__bar');
  var fill = queue.querySelector('.queue__fill');
  var status = queue.querySelector('.queue__status');
  var page = document.querySelectorAll('body > :not(.queue)');
  page.forEach(function (el) { el.inert = true; });

  var duration = QUEUE_SECONDS * 1000;
  var STEP_MS = 650; // the number updates a few times a second, in chunks
  var steps = Math.max(4, Math.round(duration / STEP_MS));
  var start = 1200 + Math.floor(Math.random() * 3600);
  var place = start;
  var step = 0;
  var done = false;

  function show() {
    var t = step / steps;
    pos.textContent = place.toLocaleString('en-GB');
    var secs = Math.max(1, Math.ceil((1 - t) * QUEUE_SECONDS));
    wait.textContent = secs > 1 ? secs + ' seconds' : 'any moment';
    var pct = Math.round((1 - place / start) * 100);
    fill.style.width = pct + '%';
    bar.setAttribute('aria-valuenow', String(pct));
    var m = Math.min(QUEUE_MESSAGES.length - 1, Math.floor(t * QUEUE_MESSAGES.length));
    if (status.textContent !== QUEUE_MESSAGES[m]) status.textContent = QUEUE_MESSAGES[m];
  }

  function next() {
    if (done) return;
    step++;
    if (step >= steps) return letIn();
    // Big early jumps that shrink towards the front, with a little randomness.
    var target = Math.round(start * Math.pow(1 - step / steps, 1.6));
    var jitter = Math.round((Math.random() - 0.5) * 0.25 * (place - target));
    place = Math.max(1, Math.min(place - 1, target + jitter));
    show();
    setTimeout(next, STEP_MS);
  }

  function letIn() {
    if (done) return;
    done = true;
    place = 0;
    pos.textContent = '0';
    wait.textContent = 'none!';
    fill.style.width = '100%';
    bar.setAttribute('aria-valuenow', '100');
    status.textContent = QUEUE_DONE_MESSAGE;
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    var onAbout = /(^|\/)(index\.html)?$/.test(location.pathname);
    setTimeout(function () {
      if (!onAbout) { location.href = 'index.html'; return; }
      queue.classList.add('is-leaving');
      setTimeout(function () {
        root.classList.remove('in-queue');
        queue.remove();
        page.forEach(function (el) { el.inert = false; });
      }, 450);
    }, 1100);
  }

  queue.querySelector('.queue__skip').addEventListener('click', letIn);
  show();
  setTimeout(next, STEP_MS);
})();
