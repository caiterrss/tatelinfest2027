// About page: line the top disco ball up so its middle sits level with "James".
(function () {
  var disco = document.querySelector('.story__disco-right');
  var james = document.querySelector('.story__james');
  if (!disco || !james) return;
  var story = disco.offsetParent || disco.parentElement;
  function place() {
    if (getComputedStyle(disco).display === 'none') return;
    var s = story.getBoundingClientRect(), j = james.getBoundingClientRect();
    var mid = (j.top + j.bottom) / 2 - s.top;
    disco.style.top = Math.round(mid - disco.offsetHeight / 2) + 'px';
  }
  window.addEventListener('resize', place);
  window.addEventListener('load', place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  if (disco.complete) place(); else disco.addEventListener('load', place);
})();
