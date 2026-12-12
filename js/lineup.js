// Line-up countdown. At the reveal time the countdown hides, the heading changes
// and the blurred times and acts become readable. Edit the timetable in lineup.html.
(function () {
  var REVEAL_AT = new Date('2027-05-31T17:00:00+01:00').getTime(); // 5pm UK time, 31 May 2027
  var page = document.getElementById('lineup');
  if (!page) return;
  var preview = /[?&]preview-reveal\b/.test(location.search);
  function tick() {
    var left = preview ? 0 : Math.max(0, REVEAL_AT - Date.now());
    if (left === 0) {
      page.classList.add('revealed');
      document.getElementById('lede').textContent = 'The line-up is here!';
      return true;
    }
    var vals = {
      d: String(Math.floor(left / 864e5)),
      h: String(Math.floor(left / 36e5) % 24).padStart(2, '0'),
      m: String(Math.floor(left / 6e4) % 60).padStart(2, '0')
    };
    page.querySelectorAll('[data-k]').forEach(function (el) { el.textContent = vals[el.dataset.k]; });
  }
  if (!tick()) { var t = setInterval(function () { if (tick()) clearInterval(t); }, 15000); }
})();
