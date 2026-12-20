(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Video gallery ---------- */
  const grid = document.getElementById('videoGrid');
  const empty = document.getElementById('videoEmpty');
  const entries = Array.isArray(window.portfolioVideos) ? window.portfolioVideos : [];
  const safeText = (value, fallback = '') => (typeof value === 'string' && value.trim() ? value.trim() : fallback);

  function embedDetails(source) {
    try {
      const url = new URL(source);
      const host = url.hostname.toLowerCase().replace(/^www\./, '');
      if (host === 'youtu.be') {
        const id = url.pathname.split('/').filter(Boolean)[0];
        if (id) return { type: 'embed', src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` };
      }
      if (host === 'youtube.com' || host === 'm.youtube.com') {
        const parts = url.pathname.split('/').filter(Boolean);
        const id = url.searchParams.get('v') || (['embed', 'shorts', 'live'].includes(parts[0]) ? parts[1] : null);
        if (id) return { type: 'embed', src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` };
      }
      if (host === 'vimeo.com' || host === 'player.vimeo.com') {
        const id = url.pathname.split('/').filter(Boolean).find(part => /^\d+$/.test(part));
        if (id) return { type: 'embed', src: `https://player.vimeo.com/video/${id}` };
      }
      if (host === location.hostname && /\.mp4(?:$|[?#])/i.test(url.pathname + url.search)) return { type: 'file', src: url.href };
    } catch (_) {
      if (/^(?!\/)(?:[\w./-]+)\.mp4(?:[?#].*)?$/i.test(source) && !source.includes('..')) return { type: 'file', src: source };
    }
    return null;
  }

  function buildCard(item, media) {
    const card = document.createElement('article');
    card.className = 'video-card reveal';
    const titleText = safeText(item.title, 'Video demonstration');

    const frame = document.createElement('div');
    frame.className = 'video-frame';
    if (media.type === 'embed') {
      const iframe = document.createElement('iframe');
      iframe.src = media.src;
      iframe.title = titleText;
      iframe.loading = 'lazy';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      frame.appendChild(iframe);
    } else {
      const video = document.createElement('video');
      video.src = media.src;
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      if (typeof item.poster === 'string' && item.poster) video.poster = item.poster;
      video.setAttribute('aria-label', titleText);
      // Pause other local videos when one starts playing.
      video.addEventListener('play', () => {
        grid.querySelectorAll('video').forEach(other => { if (other !== video) other.pause(); });
      });
      frame.appendChild(video);
    }

    const info = document.createElement('div');
    info.className = 'video-info';
    const project = document.createElement('p');
    project.className = 'video-project';
    project.textContent = safeText(item.project, 'Project demonstration');
    const title = document.createElement('h3');
    title.textContent = titleText;
    info.append(project, title);
    const description = safeText(item.description);
    if (description) {
      const summary = document.createElement('p');
      summary.textContent = description;
      info.appendChild(summary);
    }

    card.append(frame, info);
    return card;
  }

  if (grid) {
    for (const item of entries) {
      if (!item || typeof item.source !== 'string') continue;
      const media = embedDetails(item.source);
      if (media) grid.appendChild(buildCard(item, media));
    }
    if (empty) empty.hidden = grid.children.length > 0;
  }

  /* ---------- Header: scrolled state + mobile menu ---------- */
  const topbar = document.getElementById('topbar');
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('siteNav');

  const onScroll = () => topbar && topbar.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
    nav.classList.toggle('is-open', open);
    topbar.classList.toggle('menu-open', open);
  }

  if (toggle && nav) {
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
    document.addEventListener('click', e => {
      if (toggle.getAttribute('aria-expanded') === 'true' && !topbar.contains(e.target)) setMenu(false);
    });
    window.matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  }

  /* ---------- Active section highlight in nav ---------- */
  if ('IntersectionObserver' in window && nav) {
    const links = new Map();
    nav.querySelectorAll('a[href^="#"]').forEach(a => {
      const section = document.querySelector(a.getAttribute('href'));
      if (section) links.set(section, a);
    });
    const spy = new IntersectionObserver(observed => {
      observed.forEach(entry => {
        const link = links.get(entry.target);
        if (!link) return;
        if (entry.isIntersecting) {
          links.forEach(l => l.removeAttribute('aria-current'));
          link.setAttribute('aria-current', 'true');
        } else if (link.getAttribute('aria-current')) {
          link.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((_, section) => spy.observe(section));
  }

  /* ---------- Scroll reveal ---------- */
  const revealables = document.querySelectorAll('.reveal');
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    revealables.forEach(el => el.classList.add('is-visible'));
  } else {
    const reveal = new IntersectionObserver((observed, obs) => {
      observed.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const siblings = el.parentElement ? [...el.parentElement.children].filter(c => c.classList.contains('reveal')) : [];
        const index = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = `${Math.min(index, 4) * 70}ms`;
        el.classList.add('is-visible');
        obs.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealables.forEach(el => reveal.observe(el));
  }
})();
