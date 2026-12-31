/* MIN 4 Nagan Raya — interaksi ringan tanpa dependensi */
(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Navbar overlay -> detach saat scroll ---------- */
  var header = document.getElementById('siteHeader') || document.querySelector('.site-header');
  function updateHeader() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* ---------- Drawer menu mobile ---------- */
  var nav = document.getElementById('mainNav') || document.querySelector('.main-nav');
  var toggle = document.querySelector('.nav-toggle');
  var closeBtn = document.querySelector('.drawer-close');
  var backdrop = document.querySelector('.nav-backdrop');

  function setDrawer(open) {
    if (!nav) return;
    nav.classList.toggle('open', open);
    document.body.classList.toggle('nav-open', open);
    if (backdrop) backdrop.classList.toggle('show', open);
    if (toggle) toggle.setAttribute('aria-expanded', String(open));
  }
  if (toggle) toggle.addEventListener('click', function () { setDrawer(true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setDrawer(false); });
  if (backdrop) backdrop.addEventListener('click', function () { setDrawer(false); });

  /* Tutup drawer ketika link menuju anchor / halaman di-klik */
  if (nav) {
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setDrawer(false); });
    });
  }

  /* Dropdown accordion untuk mobile */
  var triggers = document.querySelectorAll('.drop-trigger');
  triggers.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      if (window.matchMedia('(min-width: 961px)').matches) return;
      e.preventDefault();
      var item = btn.closest('.has-drop');
      var wasOpen = item.classList.contains('open');
      triggers.forEach(function (b) {
        var li = b.closest('.has-drop');
        if (li) li.classList.remove('open');
        b.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen && item) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setDrawer(false);
  });

  /* ---------- Feedback loading pada form pencarian ---------- */
  document.querySelectorAll('.nav-search').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      var input = form.querySelector('input[type="search"]');
      if (!input || !input.value.trim()) {
        e.preventDefault();
        if (input) input.focus();
        return;
      }
      form.classList.add('is-submitting');
      window.setTimeout(function () {
        form.classList.remove('is-submitting');
      }, 3000);
    });
  });

  /* ---------- Active state navbar otomatis untuk halaman /p/... ---------- */
  (function markActiveNav() {
    if (!nav) return;
    var path = window.location.pathname.replace(/\/+$/, '') || '/';
    var alreadyActive = nav.querySelector('.nav-list li.active');
    if (alreadyActive) return;
    nav.querySelectorAll('.nav-list a[href]').forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#') return;
      try {
        var linkPath = new URL(href, window.location.origin).pathname.replace(/\/+$/, '') || '/';
        if (linkPath === path) {
          var li = link.closest('li');
          if (li) li.classList.add('active');
        }
      } catch (err) { /* ignore invalid URLs */ }
    });
  })();

  /* ---------- Loading state gambar kartu posting ---------- */
  function bindThumbLoad(root) {
    (root || document).querySelectorAll('.post-thumb, .home-lead-card, .home-side-thumb, .home-strip-card').forEach(function (frame) {
      var img = frame.querySelector('img');
      if (!img) {
        frame.classList.remove('is-loading');
        return;
      }
      function done() {
        frame.classList.remove('is-loading');
        frame.classList.add('is-loaded');
      }
      if (img.complete && img.naturalWidth > 0) {
        done();
      } else {
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      }
    });
  }
  bindThumbLoad(document);

  /* ---------- Hero Carousel (dot diamond dinamis + hover arrows + swipe) ---------- */
  var carousel = document.getElementById('heroCarousel') || document.querySelector('.hero-carousel');
  if (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.carousel-slide'));
    var dotsWrap = carousel.querySelector('.carousel-dots');
    var prevBtn = carousel.querySelector('.carousel-prev');
    var nextBtn = carousel.querySelector('.carousel-next');
    var current = Math.max(0, slides.findIndex(function (s) { return s.classList.contains('is-active'); }));
    var timer = null;
    var INTERVAL = 6000;
    var isPaused = false;
    var dots = [];

    function renderDots() {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = '';
      dots = slides.map(function (_, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'carousel-dot' + (idx === current ? ' is-active' : '');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-label', 'Tampilkan slide ' + (idx + 1) + ' dari ' + slides.length);
        btn.setAttribute('aria-selected', idx === current ? 'true' : 'false');
        btn.addEventListener('click', function () {
          goTo(idx);
          restartTimer();
        });
        dotsWrap.appendChild(btn);
        return btn;
      });
    }

    function goTo(index) {
      if (!slides.length) return;
      var target = (index + slides.length) % slides.length;
      slides.forEach(function (slide, idx) {
        var active = idx === target;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      dots.forEach(function (dot, idx) {
        var active = idx === target;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      current = target;
    }

    function stopTimer() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    function startTimer() {
      if (prefersReducedMotion || slides.length < 2 || isPaused) return;
      stopTimer();
      timer = window.setInterval(function () {
        goTo(current + 1);
      }, INTERVAL);
    }

    function restartTimer() {
      stopTimer();
      startTimer();
    }

    /* Sembunyikan navigasi bila hanya 1 slide */
    if (slides.length < 2) {
      if (prevBtn) prevBtn.style.display = 'none';
      if (nextBtn) nextBtn.style.display = 'none';
      if (dotsWrap) dotsWrap.style.display = 'none';
    } else {
      renderDots();
      goTo(current);
      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          goTo(current - 1);
          restartTimer();
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          goTo(current + 1);
          restartTimer();
        });
      }

      /* Pause saat hover atau fokus keyboard */
      carousel.addEventListener('mouseenter', function () { isPaused = true; stopTimer(); });
      carousel.addEventListener('mouseleave', function () { isPaused = false; startTimer(); });
      carousel.addEventListener('focusin', function () { isPaused = true; stopTimer(); });
      carousel.addEventListener('focusout', function () { isPaused = false; startTimer(); });

      /* Navigasi keyboard saat fokus di dalam carousel */
      carousel.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); restartTimer(); }
        if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); restartTimer(); }
      });

      /* Swipe sentuh / pointer */
      var startX = 0;
      var deltaX = 0;
      var tracking = false;
      carousel.addEventListener('pointerdown', function (e) {
        if (e.target.closest('button, a')) return;
        tracking = true;
        startX = e.clientX;
        deltaX = 0;
      });
      carousel.addEventListener('pointermove', function (e) {
        if (!tracking) return;
        deltaX = e.clientX - startX;
      });
      carousel.addEventListener('pointerup', function () {
        if (!tracking) return;
        tracking = false;
        if (Math.abs(deltaX) > 48) {
          goTo(deltaX < 0 ? current + 1 : current - 1);
          restartTimer();
        }
      });
      carousel.addEventListener('pointercancel', function () { tracking = false; });

      /* Pause saat tab tidak aktif */
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) stopTimer(); else startTimer();
      });

      startTimer();
    }
  }

  /* ---------- Fitur Berita Otomatis (terhubung ke Postingan Blogger) ---------- */
  var ARROW_RIGHT_SVG = '<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var ARROW_LEFT_SVG = '<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  var LINK_SVG = '<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
  var MONTHS_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  function formatDateId(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.getDate() + ' ' + MONTHS_ID[d.getMonth()] + ' ' + d.getFullYear();
  }

  function upgradeThumbUrl(url, size) {
    if (!url) return '';
    var target = size || 'w640-h360-p-k-no-nu';
    if (/blogger\.googleusercontent\.com|bp\.blogspot\.com/.test(url)) {
      return url.replace(/\/(?:s\d+|w\d+-h\d+)(?:-[a-z0-9-]+)?\//i, '/' + target + '/');
    }
    return url;
  }

  function cleanText(str) {
    return String(str || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function truncateAtWord(text, maxLen) {
    if (text.length <= maxLen) return text;
    var cut = text.slice(0, maxLen);
    var lastSpace = cut.lastIndexOf(' ');
    if (lastSpace > maxLen * 0.6) cut = cut.slice(0, lastSpace);
    return cut.replace(/[,:;.\s-]+$/, '') + '…';
  }

  function extractHeadingCandidate(html) {
    if (!html) return '';
    var doc = new DOMParser().parseFromString(html, 'text/html');
    doc.body.querySelectorAll('br').forEach(function (br) { br.replaceWith(' '); });
    var candidates = doc.body.querySelectorAll('h1, h2, h3, h4, b, strong, p, div');
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (el.tagName === 'DIV' && el.querySelector('p, h1, h2, h3, h4, div, table')) continue;
      var txt = cleanText(el.textContent);
      if (txt.length >= 12) {
        return txt;
      }
    }
    return '';
  }

  function extractTitleFromHtml(html) {
    var candidate = extractHeadingCandidate(html);
    if (candidate) return truncateAtWord(candidate, 110);
    var full = extractPlainText(html);
    return full ? truncateAtWord(full, 110) : '';
  }

  function extractPlainText(html) {
    if (!html) return '';
    var doc = new DOMParser().parseFromString(html, 'text/html');
    doc.body.querySelectorAll('script, style').forEach(function (n) { n.remove(); });
    doc.body.querySelectorAll('br').forEach(function (br) { br.replaceWith(' '); });
    doc.body.querySelectorAll('p, div, li, h1, h2, h3, h4, h5, h6, tr, blockquote').forEach(function (el) {
      el.insertAdjacentText('beforebegin', ' ');
      el.insertAdjacentText('afterend', ' ');
    });
    return cleanText(doc.body.textContent);
  }

  function normalizeEntry(entry, detailHref) {
    var linkObj = (entry.link || []).find(function (l) { return l.rel === 'alternate'; });
    var realUrl = linkObj ? linkObj.href : '#';
    var rawHtml = (entry.content && entry.content.$t) || (entry.summary && entry.summary.$t) || '';
    var rawTitle = cleanText(entry.title && entry.title.$t);
    var derivedTitle = !rawTitle;
    var fullCandidate = derivedTitle ? extractHeadingCandidate(rawHtml) : '';
    var title = rawTitle || (fullCandidate ? truncateAtWord(fullCandidate, 110) : extractTitleFromHtml(rawHtml)) || 'Berita MIN 4 Nagan Raya';
    var plain = extractPlainText(rawHtml);
    if (derivedTitle && fullCandidate && plain.toLowerCase().indexOf(fullCandidate.toLowerCase()) === 0) {
      plain = cleanText(plain.slice(fullCandidate.length));
    }
    var snippet = plain ? truncateAtWord(plain, 140) : '';
    var featuredSnippet = plain ? truncateAtWord(plain, 240) : '';
    var thumbRaw = entry.media$thumbnail ? entry.media$thumbnail.url : '';
    if (!thumbRaw && rawHtml) {
      var imgMatch = rawHtml.match(/<img[^>]+src=["']([^"']+)["']/i);
      if (imgMatch) thumbRaw = imgMatch[1];
    }
    var thumb = upgradeThumbUrl(thumbRaw, 'w640-h360-p-k-no-nu');
    var thumbLarge = upgradeThumbUrl(thumbRaw, 'w1200-h675-p-k-no-nu');
    var labels = (entry.category || []).map(function (c) { return c.term; }).filter(Boolean);
    var published = (entry.published && entry.published.$t) || '';
    var href = detailHref
      ? detailHref + (detailHref.indexOf('?') === -1 ? '?' : '&') + 'url=' + encodeURIComponent(realUrl)
      : realUrl;

    return {
      title: title,
      snippet: snippet,
      featuredSnippet: featuredSnippet,
      thumb: thumb,
      thumbLarge: thumbLarge,
      labels: labels,
      published: published,
      dateLabel: formatDateId(published),
      url: realUrl,
      href: href,
      html: rawHtml
    };
  }

  function fetchBloggerFeed(feedBase, params) {
    var base = (feedBase || '').replace(/\/+$/, '');
    var query = Object.keys(params || {}).map(function (k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
    }).join('&');
    var isSameOrigin = !base || base === window.location.origin;

    if (isSameOrigin) {
      var url = '/feeds/posts/default?alt=json' + (query ? '&' + query : '');
      return fetch(url).then(function (r) {
        if (!r.ok) throw new Error('Gagal memuat berita.');
        return r.json();
      });
    }

    return new Promise(function (resolve, reject) {
      var cbName = '__min4FeedCb_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
      var script = document.createElement('script');
      var done = false;
      var timeoutId = window.setTimeout(function () {
        if (done) return;
        done = true;
        cleanup();
        reject(new Error('Waktu memuat berita habis.'));
      }, 12000);

      function cleanup() {
        window.clearTimeout(timeoutId);
        if (script.parentNode) script.parentNode.removeChild(script);
        try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
      }

      window[cbName] = function (data) {
        if (done) return;
        done = true;
        cleanup();
        resolve(data);
      };
      script.onerror = function () {
        if (done) return;
        done = true;
        cleanup();
        reject(new Error('Gagal terhubung ke feed Blogger.'));
      };
      script.src = base + '/feeds/posts/default?alt=json-in-script&callback=' + cbName + (query ? '&' + query : '');
      document.head.appendChild(script);
    });
  }

  function renderPostCard(post) {
    var thumbHtml = post.thumb
      ? '<a class="post-thumb is-loading" href="' + escapeHtml(post.href) + '">' +
          '<img src="' + escapeHtml(post.thumb) + '" alt="' + escapeHtml(post.title) + '" loading="lazy"/>' +
        '</a>'
      : '';
    var labelsHtml = post.labels.length
      ? '<div class="post-card-labels">' +
          post.labels.slice(0, 2).map(function (lb) { return '<span>' + escapeHtml(lb) + '</span>'; }).join('') +
        '</div>'
      : '';
    return (
      '<article class="post-card">' +
        thumbHtml +
        '<div class="post-card-body">' +
          labelsHtml +
          '<div class="post-meta"><time datetime="' + escapeHtml(post.published) + '">' + escapeHtml(post.dateLabel) + '</time></div>' +
          '<h3 class="post-title"><a href="' + escapeHtml(post.href) + '">' + escapeHtml(post.title) + '</a></h3>' +
          '<p class="post-snippet">' + escapeHtml(post.snippet) + '</p>' +
          '<a class="read-more" href="' + escapeHtml(post.href) + '">' +
            '<span>Baca selengkapnya</span>' + ARROW_RIGHT_SVG +
          '</a>' +
        '</div>' +
      '</article>'
    );
  }

  function renderFeaturedCard(post) {
    var imgSrc = post.thumbLarge || post.thumb;
    var thumbHtml = imgSrc
      ? '<a class="post-thumb is-loading" href="' + escapeHtml(post.href) + '">' +
          '<img src="' + escapeHtml(imgSrc) + '" alt="' + escapeHtml(post.title) + '" decoding="async" fetchpriority="high"/>' +
        '</a>'
      : '';
    var labelsHtml = post.labels.length
      ? '<div class="post-card-labels">' +
          post.labels.slice(0, 3).map(function (lb) { return '<span>' + escapeHtml(lb) + '</span>'; }).join('') +
        '</div>'
      : '';
    return (
      '<article class="post-card post-card-featured">' +
        thumbHtml +
        '<div class="post-card-body">' +
          labelsHtml +
          '<div class="post-meta"><time datetime="' + escapeHtml(post.published) + '">' + escapeHtml(post.dateLabel) + '</time></div>' +
          '<h2 class="post-title"><a href="' + escapeHtml(post.href) + '">' + escapeHtml(post.title) + '</a></h2>' +
          '<p class="post-snippet">' + escapeHtml(post.featuredSnippet || post.snippet) + '</p>' +
          '<a class="read-more" href="' + escapeHtml(post.href) + '">' +
            '<span>Baca selengkapnya</span>' + ARROW_RIGHT_SVG +
          '</a>' +
        '</div>' +
      '</article>'
    );
  }

  function renderSkeletonCards(count) {
    var html =
      '<div role="status" aria-label="Memuat berita">' +
        '<div class="berita-skeleton-featured">' +
          '<div class="berita-skeleton-thumb"></div>' +
          '<div class="berita-skeleton-body">' +
            '<div class="skeleton-line meta"></div>' +
            '<div class="skeleton-line title"></div>' +
            '<div class="skeleton-line"></div>' +
            '<div class="skeleton-line"></div>' +
            '<div class="skeleton-line short"></div>' +
          '</div>' +
        '</div>' +
        '<div class="post-grid">';
    for (var i = 0; i < count; i++) {
      html +=
        '<div class="berita-skeleton-card">' +
          '<div class="berita-skeleton-thumb"></div>' +
          '<div class="berita-skeleton-body">' +
            '<div class="skeleton-line meta"></div>' +
            '<div class="skeleton-line title"></div>' +
            '<div class="skeleton-line"></div>' +
            '<div class="skeleton-line short"></div>' +
          '</div>' +
        '</div>';
    }
    html += '</div></div>';
    return html;
  }

  function bindCopyLinkButtons(root) {
    (root || document).querySelectorAll('.copy-link-btn').forEach(function (btn) {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', function () {
        var targetUrl = btn.getAttribute('data-copy-url') || window.location.href;
        var label = btn.querySelector('span');
        function markCopied() {
          btn.classList.add('is-copied');
          if (label) label.textContent = 'Tautan disalin';
          window.setTimeout(function () {
            btn.classList.remove('is-copied');
            if (label) label.textContent = 'Salin tautan';
          }, 2200);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(targetUrl).then(markCopied).catch(function () {});
        } else {
          var ta = document.createElement('textarea');
          ta.value = targetUrl;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); markCopied(); } catch (e) {}
          document.body.removeChild(ta);
        }
      });
    });
  }

  function renderRelatedNews(mount, posts, excludeUrl) {
    if (!mount) return;
    var items = posts.filter(function (p) { return p.url !== excludeUrl; }).slice(0, 3);
    if (!items.length) return;
    var beritaHref = mount.getAttribute('data-berita-href') || '/p/berita.html';
    mount.hidden = false;
    mount.innerHTML =
      '<div class="section-head">' +
        '<h2 class="section-title">Berita Lainnya</h2>' +
        '<a class="section-link" href="' + escapeHtml(beritaHref) + '">' +
          '<span>Semua berita</span>' + ARROW_RIGHT_SVG +
        '</a>' +
      '</div>' +
      '<div class="post-grid">' + items.map(renderPostCard).join('') + '</div>';
    bindThumbLoad(mount);
  }

  function sanitizeArticleHtml(html) {
    var doc = new DOMParser().parseFromString(html || '', 'text/html');
    doc.body.querySelectorAll('script, iframe[src^="javascript:"]').forEach(function (n) { n.remove(); });
    doc.body.querySelectorAll('[style]').forEach(function (el) {
      el.style.removeProperty('background-color');
      el.style.removeProperty('font-family');
      if (!el.getAttribute('style')) el.removeAttribute('style');
    });
    return doc.body.innerHTML;
  }

  /* Mount otomatis daftar Berita di /p/berita.html atau elemen #berita-root */
  var isBeritaPage = /\/p\/berita\.html\/?$/i.test(window.location.pathname);
  var beritaRoot = document.getElementById('berita-root');
  if (!beritaRoot && isBeritaPage) {
    var postBodyEl = document.querySelector('.single-post .post-body');
    if (postBodyEl) {
      beritaRoot = document.createElement('div');
      beritaRoot.id = 'berita-root';
      beritaRoot.className = 'berita-app';
      postBodyEl.appendChild(beritaRoot);
    }
  }

  if (beritaRoot) {
    document.body.classList.add('berita-list-view');
    var feedBase = beritaRoot.getAttribute('data-feed-base') || '';
    var detailHref = beritaRoot.getAttribute('data-detail-href') || '';
    var PAGE_SIZE = 10; /* 1 berita utama (3 kolom) + 9 berita grid (3x3) */
    var allPosts = [];
    var activeLabel = '';
    var visibleCount = PAGE_SIZE;

    beritaRoot.innerHTML =
      '<div class="berita-header-row">' +
        '<p class="berita-intro">Kumpulan informasi, kegiatan, pengumuman, dan capaian terbaru MIN 4 Nagan Raya.</p>' +
        '<span class="berita-count" id="beritaCount">Memuat berita…</span>' +
      '</div>' +
      '<div class="berita-labels" id="beritaLabels" hidden></div>' +
      '<div id="beritaListMount">' + renderSkeletonCards(6) + '</div>' +
      '<div class="berita-footer-bar" id="beritaFooterBar"></div>';

    var listMount = document.getElementById('beritaListMount');
    var countEl = document.getElementById('beritaCount');
    var labelsEl = document.getElementById('beritaLabels');
    var footerBarEl = document.getElementById('beritaFooterBar');

    function renderLabels() {
      var counts = {};
      allPosts.forEach(function (p) {
        p.labels.forEach(function (lb) { counts[lb] = (counts[lb] || 0) + 1; });
      });
      var names = Object.keys(counts).sort();
      if (!names.length) {
        labelsEl.hidden = true;
        return;
      }
      labelsEl.hidden = false;
      labelsEl.innerHTML =
        '<button type="button" class="berita-label-btn' + (activeLabel === '' ? ' is-active' : '') + '" data-label="">Semua</button>' +
        names.map(function (name) {
          return '<button type="button" class="berita-label-btn' + (activeLabel === name ? ' is-active' : '') + '" data-label="' + escapeHtml(name) + '">' + escapeHtml(name) + '</button>';
        }).join('');
      labelsEl.querySelectorAll('.berita-label-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeLabel = btn.getAttribute('data-label') || '';
          visibleCount = PAGE_SIZE;
          renderLabels();
          renderFiltered();
        });
      });
    }

    function renderFiltered() {
      var filtered = allPosts.filter(function (p) {
        if (activeLabel && p.labels.indexOf(activeLabel) === -1) return false;
        return true;
      });

      if (!filtered.length) {
        countEl.textContent = '0 berita';
        listMount.innerHTML =
          '<div class="empty-state">' +
            '<h2>Belum ada berita</h2>' +
            '<p>Belum ada berita pada kategori ini.</p>' +
          '</div>';
        footerBarEl.innerHTML = '';
        return;
      }

      var slice = filtered.slice(0, visibleCount);
      var featured = slice[0];
      var rest = slice.slice(1);
      countEl.textContent = filtered.length === allPosts.length
        ? allPosts.length + ' berita'
        : filtered.length + ' dari ' + allPosts.length + ' berita';

      var markup = '<div class="berita-layout">';
      if (featured) markup += renderFeaturedCard(featured);
      if (rest.length) {
        markup += '<div class="post-grid">' + rest.map(renderPostCard).join('') + '</div>';
      }
      markup += '</div>';

      listMount.innerHTML = markup;
      bindThumbLoad(listMount);

      if (filtered.length > visibleCount) {
        footerBarEl.innerHTML =
          '<button type="button" class="btn btn-cta" id="loadMoreBerita">Muat berita lainnya</button>' +
          '<span class="berita-count">Menampilkan ' + slice.length + ' dari ' + filtered.length + ' berita</span>';
        var moreBtn = document.getElementById('loadMoreBerita');
        if (moreBtn) {
          moreBtn.addEventListener('click', function () {
            visibleCount += 9;
            renderFiltered();
          });
        }
      } else {
        footerBarEl.innerHTML = '';
      }
    }

    function loadBerita() {
      listMount.innerHTML = renderSkeletonCards(6);
      countEl.textContent = 'Memuat berita…';
      fetchBloggerFeed(feedBase, { 'max-results': 100 })
        .then(function (data) {
          var entries = (data && data.feed && data.feed.entry) || [];
          allPosts = entries.map(function (e) { return normalizeEntry(e, detailHref); });
          if (!allPosts.length) {
            countEl.textContent = '0 berita';
            listMount.innerHTML =
              '<div class="empty-state">' +
                '<h2>Belum ada berita</h2>' +
                '<p>Postingan berita MIN 4 Nagan Raya akan tampil otomatis di sini.</p>' +
              '</div>';
            return;
          }
          renderLabels();
          renderFiltered();
        })
        .catch(function (err) {
          countEl.textContent = 'Gagal memuat';
          listMount.innerHTML =
            '<div class="empty-state">' +
              '<h2>Gagal memuat daftar berita</h2>' +
              '<p>' + escapeHtml(err.message) + '</p>' +
              '<div class="page-actions" style="justify-content:center;margin-top:16px">' +
                '<button type="button" class="btn btn-cta" id="retryBerita">Coba lagi</button>' +
              '</div>' +
            '</div>';
          var retryBtn = document.getElementById('retryBerita');
          if (retryBtn) retryBtn.addEventListener('click', loadBerita);
        });
    }

    loadBerita();
  }

  /* Mount detail Berita untuk preview lokal (src/preview-berita-detail.html) */
  var detailRoot = document.getElementById('berita-detail-root');
  if (detailRoot) {
    var detailFeedBase = detailRoot.getAttribute('data-feed-base') || '';
    var detailListHref = detailRoot.getAttribute('data-berita-href') || 'preview-berita.html';
    var selfDetailHref = detailRoot.getAttribute('data-detail-href') || 'preview-berita-detail.html';
    var relatedMountPreview = document.getElementById('related-news');
    var targetUrlParam = new URLSearchParams(window.location.search).get('url') || '';

    detailRoot.innerHTML =
      '<div class="berita-detail-loading" role="status" aria-label="Memuat detail berita">' +
        '<div class="skeleton-line meta" style="width:140px;height:14px"></div>' +
        '<div class="skeleton-line hero-line"></div>' +
        '<div class="skeleton-line cover"></div>' +
        '<div class="skeleton-line"></div>' +
        '<div class="skeleton-line"></div>' +
        '<div class="skeleton-line short"></div>' +
      '</div>';

    fetchBloggerFeed(detailFeedBase, { 'max-results': 50 })
      .then(function (data) {
        var entries = (data && data.feed && data.feed.entry) || [];
        var posts = entries.map(function (e) { return normalizeEntry(e, selfDetailHref); });
        if (!posts.length) throw new Error('Belum ada postingan berita.');
        var currentPost = targetUrlParam
          ? posts.find(function (p) { return p.url === targetUrlParam; }) || posts[0]
          : posts[0];

        document.title = currentPost.title + ' — MIN 4 Nagan Raya';
        var labelsMarkup = currentPost.labels.length
          ? '<div class="post-labels">' +
              currentPost.labels.map(function (lb) {
                return '<span class="label-chip">' + escapeHtml(lb) + '</span>';
              }).join('') +
            '</div>'
          : '';

        detailRoot.innerHTML =
          '<a class="post-back" href="' + escapeHtml(detailListHref) + '">' + ARROW_LEFT_SVG + '<span>Kembali ke Berita</span></a>' +
          '<div class="article-meta-row">' +
            '<div class="post-meta"><time datetime="' + escapeHtml(currentPost.published) + '">' + escapeHtml(currentPost.dateLabel) + '</time></div>' +
            '<button class="copy-link-btn" type="button" data-copy-url="' + escapeHtml(currentPost.url) + '">' + LINK_SVG + '<span>Salin tautan</span></button>' +
          '</div>' +
          '<h1 class="post-title">' + escapeHtml(currentPost.title) + '</h1>' +
          labelsMarkup +
          '<div class="post-body">' + sanitizeArticleHtml(currentPost.html) + '</div>';

        bindCopyLinkButtons(detailRoot);
        renderRelatedNews(relatedMountPreview, posts, currentPost.url);
      })
      .catch(function (err) {
        detailRoot.innerHTML =
          '<a class="post-back" href="' + escapeHtml(detailListHref) + '">' + ARROW_LEFT_SVG + '<span>Kembali ke Berita</span></a>' +
          '<div class="empty-state">' +
            '<h2>Gagal memuat detail berita</h2>' +
            '<p>' + escapeHtml(err.message) + '</p>' +
          '</div>';
      });
  }

  /* Enhancement detail Berita pada Blogger live (data:view.isPost) */
  bindCopyLinkButtons(document);
  var liveRelatedMount = document.getElementById('related-news');
  if (liveRelatedMount && !detailRoot) {
    var liveTitle = document.querySelector('.single-post h1.post-title');
    if (liveTitle && !cleanText(liveTitle.textContent)) {
      var liveBody = document.querySelector('.single-post .post-body');
      var inferredTitle = liveBody ? extractTitleFromHtml(liveBody.innerHTML) : '';
      if (inferredTitle) liveTitle.textContent = inferredTitle;
    }
    var currentPageUrl = window.location.origin + window.location.pathname;
    fetchBloggerFeed('', { 'max-results': 6 })
      .then(function (data) {
        var entries = (data && data.feed && data.feed.entry) || [];
        var posts = entries.map(function (e) { return normalizeEntry(e, ''); });
        renderRelatedNews(liveRelatedMount, posts, currentPageUrl);
      })
      .catch(function () { /* Biarkan tersembunyi bila gagal */ });
  }

  /* ---------- Strip scroll horizontal Berita Terbaru di Beranda ---------- */
  document.querySelectorAll('.home-news-strip').forEach(function (strip) {
    var track = strip.querySelector('.home-news-strip-track');
    var prev = strip.querySelector('.home-strip-arrow.is-prev');
    var next = strip.querySelector('.home-strip-arrow.is-next');
    if (!track || !track.children.length) {
      strip.hidden = true;
      return;
    }

    function updateArrows() {
      var maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 4) {
        if (prev) prev.classList.add('is-disabled');
        if (next) next.classList.add('is-disabled');
        return;
      }
      if (prev) prev.classList.toggle('is-disabled', track.scrollLeft <= 4);
      if (next) next.classList.toggle('is-disabled', track.scrollLeft >= maxScroll - 4);
    }

    function stepBy(dir) {
      var firstCard = track.firstElementChild;
      var cardWidth = firstCard ? firstCard.getBoundingClientRect().width + 18 : track.clientWidth * 0.75;
      track.scrollBy({ left: dir * cardWidth * 2, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }

    if (prev) prev.addEventListener('click', function () { stepBy(-1); });
    if (next) next.addEventListener('click', function () { stepBy(1); });
    track.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows, { passive: true });
    updateArrows();
  });

  /* Isi otomatis judul kartu beranda yang kosong di Blogger */
  var homeNewsEl = document.querySelector('.home-news');
  if (homeNewsEl) {
    var emptyTitles = Array.prototype.slice.call(
      homeNewsEl.querySelectorAll('.home-lead-title, .home-side-title a, .home-strip-title')
    ).filter(function (el) { return !cleanText(el.textContent); });
    if (emptyTitles.length) {
      fetchBloggerFeed('', { 'max-results': 20 })
        .then(function (data) {
          var entries = (data && data.feed && data.feed.entry) || [];
          var byUrl = {};
          entries.forEach(function (e) {
            var p = normalizeEntry(e, '');
            try {
              var key = new URL(p.url, window.location.origin).pathname;
              byUrl[key] = p;
            } catch (err) { /* ignore */ }
          });
          homeNewsEl.querySelectorAll('a[href]').forEach(function (anchor) {
            var pathname = '';
            try { pathname = new URL(anchor.href, window.location.origin).pathname; } catch (err) { return; }
            var matched = byUrl[pathname];
            if (!matched) return;
            var heading = anchor.matches('.home-side-title a')
              ? anchor
              : anchor.querySelector('.home-lead-title, .home-strip-title');
            if (heading && !cleanText(heading.textContent)) {
              heading.textContent = matched.title;
            }
            var card = anchor.closest('.home-side-card');
            if (card) {
              var snip = card.querySelector('.home-side-snippet');
              if (snip && matched.snippet && cleanText(snip.textContent).indexOf(matched.title.replace(/…$/, '')) === 0) {
                snip.textContent = matched.snippet;
              }
            }
          });
        })
        .catch(function () { /* silent fallback */ });
    }
  }

  /* ---------- Tahun di footer ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Utilitas opsional: muat tabel nilai dari JSON ---------- */
  window.MIN4 = {
    loadNilai: function (url, targetId) {
      var mount = document.getElementById(targetId || 'nilai-root');
      if (!mount) return Promise.resolve();
      mount.innerHTML =
        '<div class="data-skeleton" role="status" aria-label="Memuat data">' +
          '<div class="skeleton-line"></div>' +
          '<div class="skeleton-line"></div>' +
          '<div class="skeleton-line short"></div>' +
        '</div>';
      return fetch(url)
        .then(function (r) { if (!r.ok) throw new Error('Gagal memuat data nilai.'); return r.json(); })
        .then(function (rows) {
          if (!Array.isArray(rows) || !rows.length) {
            mount.textContent = 'Belum ada data nilai yang tersedia.';
            return;
          }
          var cols = Object.keys(rows[0]);
          var html = '<div class="table-wrap"><table class="data-table"><thead><tr>';
          cols.forEach(function (c) { html += '<th>' + escapeHtml(c) + '</th>'; });
          html += '</tr></thead><tbody>';
          rows.forEach(function (row) {
            html += '<tr>';
            cols.forEach(function (c) { html += '<td>' + escapeHtml(row[c]) + '</td>'; });
            html += '</tr>';
          });
          html += '</tbody></table></div>';
          mount.innerHTML = html;
        })
        .catch(function (err) {
          mount.textContent = err.message;
        });
    }
  };

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
})();
