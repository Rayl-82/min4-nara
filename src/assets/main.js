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
      if (window.matchMedia('(min-width: 881px)').matches) return;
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

  /* ---------- Loading state gambar kartu posting ---------- */
  document.querySelectorAll('.post-thumb').forEach(function (frame) {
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

  /* ---------- Hero Carousel (dot diamond dinamis + hover arrows + swipe) ---------- */
  var carousel = document.getElementById('heroCarousel') || document.querySelector('.hero-carousel');
  if (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.carousel-slide'));
    var dotsWrap = carousel.querySelector('.carousel-dots');
    var prevBtn = carousel.querySelector('.carousel-prev');
    var nextBtn = carousel.querySelector('.carousel-next');
    var counterEl = carousel.querySelector('.carousel-counter');
    var current = Math.max(0, slides.findIndex(function (s) { return s.classList.contains('is-active'); }));
    var timer = null;
    var INTERVAL = 6000;
    var isPaused = false;
    var dots = [];

    function pad2(n) {
      return n < 10 ? '0' + n : String(n);
    }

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
      if (counterEl) {
        counterEl.textContent = pad2(current + 1) + ' / ' + pad2(slides.length);
      }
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
      if (counterEl) counterEl.style.display = 'none';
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
