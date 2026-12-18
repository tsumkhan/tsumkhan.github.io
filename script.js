// ---- Mobile nav ----
(function () {
  var toggle = document.querySelector('.top__toggle');
  var nav = document.querySelector('.top__nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();

// ---- Project filtering (only runs on the projects page) ----
(function () {
  var bar = document.querySelector('.filterbar');
  if (!bar) return;

  var chips = Array.prototype.slice.call(bar.querySelectorAll('.chip'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.pcard'));
  var countEl = document.querySelector('.filter-count');
  var emptyEl = document.querySelector('.empty-note');

  function apply(tag) {
    var shown = 0;
    cards.forEach(function (card) {
      var tags = (card.getAttribute('data-tags') || '').split(/\s+/);
      var match = tag === 'all' || tags.indexOf(tag) !== -1;
      card.classList.toggle('is-hidden', !match);
      if (match) shown++;
    });
    if (countEl) {
      countEl.textContent = tag === 'all'
        ? shown + ' projects'
        : shown + (shown === 1 ? ' project' : ' projects') + ' · ' + tag;
    }
    if (emptyEl) emptyEl.style.display = shown ? 'none' : 'block';
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('is-active'); });
      chip.classList.add('is-active');
      apply(chip.getAttribute('data-filter'));
    });
  });

  // initial state
  apply('all');
})();

// ---- Image slot preview ----
// Add ?slots to any page URL (e.g. tsumkhan.github.io/?slots) to show the
// grey placeholder boxes for images you haven't uploaded yet, with the
// exact filename each one expects. Without ?slots, missing images are hidden.
(function () {
  if (/[?&]slots\b/.test(window.location.search)) {
    document.documentElement.classList.add('show-slots');
  }
})();

// ---- Photo viewer (lightbox) ----
// Any link with class "gallery__item" opens its photo (or .mp4 video) full size
// in an overlay instead of leaving the page. Arrow keys / buttons move between
// photos in the same gallery; Esc or a click outside closes it.
// Without JavaScript the links still work: they just open the photo directly.
(function () {
  var items = document.querySelectorAll('.gallery__item');
  if (!items.length || typeof HTMLDialogElement === 'undefined') return;

  var dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.setAttribute('aria-label', 'Photo viewer');
  dlg.innerHTML =
    '<figure class="lightbox__fig"><div class="lightbox__media"></div>' +
    '<figcaption class="lightbox__cap"></figcaption></figure>' +
    '<button class="lightbox__btn lightbox__prev" aria-label="Previous photo">&#8249;</button>' +
    '<button class="lightbox__btn lightbox__next" aria-label="Next photo">&#8250;</button>' +
    '<button class="lightbox__btn lightbox__close" aria-label="Close">&#10005;</button>';
  document.body.appendChild(dlg);

  var box = dlg.querySelector('.lightbox__media');
  var cap = dlg.querySelector('.lightbox__cap');
  var prev = dlg.querySelector('.lightbox__prev');
  var next = dlg.querySelector('.lightbox__next');
  var group = [], index = 0;

  function visible(list) {
    // skip photos that haven't been uploaded yet
    return Array.prototype.filter.call(list, function (a) {
      var im = a.querySelector('img');
      return !(im && im.classList.contains('is-missing'));
    });
  }

  function show(i) {
    index = (i + group.length) % group.length;
    var a = group[index];
    var href = a.getAttribute('href');
    box.innerHTML = '';
    var el;
    if (/\.mp4$/i.test(href)) {
      el = document.createElement('video');
      el.src = href; el.controls = true; el.autoplay = true; el.loop = true; el.playsInline = true;
    } else {
      el = document.createElement('img');
      el.src = href; el.alt = a.getAttribute('data-caption') || '';
    }
    box.appendChild(el);
    cap.innerHTML = a.getAttribute('data-caption') || '';
    prev.hidden = next.hidden = group.length < 2;
  }

  Array.prototype.forEach.call(items, function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      group = visible(a.closest('.gallery').querySelectorAll('.gallery__item'));
      show(group.indexOf(a));
      dlg.showModal();
    });
  });

  prev.addEventListener('click', function () { show(index - 1); });
  next.addEventListener('click', function () { show(index + 1); });
  dlg.querySelector('.lightbox__close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });   // click outside
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  dlg.addEventListener('close', function () { box.innerHTML = ''; });   // stops any video
})();
