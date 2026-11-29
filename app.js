(() => {
  const grid = document.getElementById('videoGrid');
  const empty = document.getElementById('videoEmpty');
  const entries = Array.isArray(window.portfolioVideos) ? window.portfolioVideos : [];
  const safeText = (value, fallback = '') => typeof value === 'string' ? value : fallback;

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

  for (const item of entries) {
    if (!item || typeof item.source !== 'string') continue;
    const media = embedDetails(item.source);
    if (!media) continue;
    const card = document.createElement('article');
    card.className = 'video-card';
    const frame = document.createElement('div');
    frame.className = 'video-frame';
    if (media.type === 'embed') {
      const iframe = document.createElement('iframe');
      iframe.src = media.src;
      iframe.title = safeText(item.title, 'Portfolio video');
      iframe.loading = 'lazy';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      frame.appendChild(iframe);
    } else {
      const video = document.createElement('video');
      video.src = media.src;
      video.controls = true;
      video.preload = 'metadata';
      if (typeof item.poster === 'string' && item.poster) video.poster = item.poster;
      video.setAttribute('aria-label', safeText(item.title, 'Portfolio video'));
      frame.appendChild(video);
    }
    const info = document.createElement('div');
    info.className = 'video-info';
    const project = document.createElement('div');
    project.className = 'video-project';
    project.textContent = safeText(item.project, 'Project demonstration');
    const title = document.createElement('h3');
    title.textContent = safeText(item.title, 'Video demonstration');
    info.append(project, title);
    const description = safeText(item.description);
    if (description) {
      const summary = document.createElement('p');
      summary.textContent = description;
      info.appendChild(summary);
    }
    card.append(frame, info);
    grid.appendChild(card);
  }
  if (grid.children.length) empty.hidden = true;
})();
