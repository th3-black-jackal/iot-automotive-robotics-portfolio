/* Applies config.js to the page. There are no settings in here: edit config.js instead. */
(function () {
  'use strict';
  const C = window.SITE_CONFIG || {};

  /* fonts */
  if (C.fontsHost) {
    const early = document.createElement('link');
    early.rel = 'preconnect';
    early.href = C.fontsHost;
    early.crossOrigin = 'anonymous';
    document.head.appendChild(early);
  }
  if (C.fontsUrl) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = C.fontsUrl;
    document.head.appendChild(css);
  }

  /* page('home#work') -> 'index.html#work' */
  function page(ref) {
    const [name, hash] = ref.split('#'), p = (C.pages || {})[name];
    if (!p) { console.warn('config.js has no page called "' + name + '"'); return '#'; }
    return p.file + (hash === undefined ? '' : '#' + hash);
  }

  /* fill in everything marked with data-link, data-page, data-image, data-site-name or data-home-label */
  function fill(root) {
    const each = (sel, fn) => root.querySelectorAll(sel).forEach(fn);
    each('a[data-link]', a => {
      const url = (C.links || {})[a.dataset.link];
      if (url) a.href = url;
      else console.warn('config.js has no link called "' + a.dataset.link + '"');
    });
    each('a[data-page]', a => { a.href = page(a.dataset.page); });
    each('img[data-image]', i => {
      const name = i.dataset.image, src = (C.images || {})[name] || ((C.pages || {})[name] || {}).image;
      if (src) i.src = src;
      else console.warn('config.js has no image called "' + name + '"');
    });
    each('[data-site-name]', e => { e.textContent = C.siteName; e.style.textTransform = 'lowercase'; });
    each('[data-home-label]', e => e.setAttribute('aria-label', C.siteName + ', home'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => fill(document));
  else fill(document);

  /* Load scripts in order, then start the page. Names from config.js "libraries" or plain file names.
     The page starts even if one fails, so it can show its own error message. */
  function load(list, start) {
    let left = list.length;
    const done = () => { if (--left === 0) start(); };
    list.forEach(name => {
      const s = document.createElement('script');
      s.src = (C.libraries || {})[name] || name;
      s.async = false;
      s.onload = s.onerror = done;
      document.body.appendChild(s);
    });
  }
  window.Site = { load, page };
})();
