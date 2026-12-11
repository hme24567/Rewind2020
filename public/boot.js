// Runs before first paint so the saved theme/era never flashes.
(function () {
  try {
    var s = JSON.parse(localStorage.getItem('rw.settings') || '{}');
    var dark = s.theme ? s.theme === 'dark' : false;
    var y = Number(s.year) || 2020;
    if (dark) document.documentElement.classList.add('dark');
    if (y <= 2018) document.documentElement.classList.add('era-blue');
  } catch (e) {}
})();
