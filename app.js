(function () {
  var root = document.documentElement;
  var colorScheme = window.matchMedia('(prefers-color-scheme: light)');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function savedTheme() {
    try {
      var saved = localStorage.getItem('theme');
      return saved === 'light' || saved === 'dark' ? saved : null;
    } catch (error) {
      return null;
    }
  }

  function preferred() {
    return savedTheme() || (colorScheme.matches ? 'light' : 'dark');
  }
  function apply(t) {
    root.setAttribute('data-theme', t);
    document.querySelectorAll('.theme-toggle').forEach(function (b) {
      b.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    });
  }
  window.toggleTheme = function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    apply(next);
    try {
      localStorage.setItem('theme', next);
    } catch (error) {
      // The theme still works when the browser blocks persistent storage.
    }
  };

  apply(preferred());
  colorScheme.addEventListener('change', function () {
    if (!savedTheme()) apply(preferred());
  });

  document.addEventListener('DOMContentLoaded', function () {
    apply(root.getAttribute('data-theme'));
    document.querySelectorAll('.theme-toggle').forEach(function (button) {
      button.addEventListener('click', window.toggleTheme);
    });
    root.classList.add('js-theme');

    var menu = document.querySelector('.menu-btn');
    var links = document.querySelector('nav .navlinks');
    if (menu && links) {
      var nav = menu.closest('nav');
      function setMenu(open, restoreFocus) {
        links.classList.toggle('open', open);
        menu.setAttribute('aria-expanded', String(open));
        menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        if (restoreFocus) menu.focus();
      }
      menu.addEventListener('click', function () {
        var open = menu.getAttribute('aria-expanded') !== 'true';
        setMenu(open);
        var firstLink = links.querySelector('a');
        if (open && firstLink) firstLink.focus();
      });
      links.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () { setMenu(false); });
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
          setMenu(false, true);
        }
      });
      document.addEventListener('click', function (event) {
        if (!nav.contains(event.target)) setMenu(false);
      });
      document.addEventListener('focusin', function (event) {
        if (!nav.contains(event.target)) setMenu(false);
      });
      window.matchMedia('(min-width: 681px)').addEventListener('change', function () {
        setMenu(false);
      });
      setMenu(false);
      root.classList.add('js-nav');
    }

    var pagePath = window.location.pathname.replace(/\/$/, '/index.html');
    document.querySelectorAll('nav .navlinks a').forEach(function (link) {
      var linkPath = new URL(link.href).pathname;
      if (linkPath === pagePath && !link.hash) link.setAttribute('aria-current', 'page');
      if (pagePath.indexOf('/privacy/') !== -1 && /\/privacy\.html$/.test(linkPath)) {
        link.classList.add('active');
      }
    });

    var reveals = document.querySelectorAll('.hero .reveal');
    if ('IntersectionObserver' in window && !reducedMotion.matches) {
      var ro = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            ro.unobserve(e.target);
          }
        });
      }, { threshold: 0 });
      root.classList.add('js-reveal');
      reveals.forEach(function (el) { ro.observe(el); });

      var counters = document.querySelectorAll('[data-count]');
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var el = e.target;
          var target = parseFloat(el.dataset.count);
          var prefix = el.dataset.prefix || '';
          var suffix = el.dataset.suffix || '';
          var group = el.dataset.group;
          var dur = 900, start = performance.now();
          function step(now) {
            var p = Math.min((now - start) / dur, 1);
            var ease = 1 - Math.pow(1 - p, 3);
            var val = target * ease;
            var txt = group ? Math.round(val).toLocaleString('en-IN') : (target % 1 ? val.toFixed(0) : String(Math.round(val)));
            el.textContent = prefix + txt + suffix;
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
          co.unobserve(el);
        });
      }, { threshold: 0.4 });
      counters.forEach(function (c) { co.observe(c); });
    } else {
      reveals.forEach(function (el) { el.classList.add('in'); });
      document.querySelectorAll('[data-count]').forEach(function (el) {
        var count = Number(el.dataset.count);
        el.textContent = (el.dataset.prefix || '') + (el.dataset.group ? count.toLocaleString('en-IN') : String(count)) + (el.dataset.suffix || '');
      });
    }
  });
})();
