/* Shared behaviour: menu, scroll reveal, card tilt, portrait tilt, hero parallax. No libraries. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* mobile menu */
  var btn = document.querySelector('.menu-btn');
  var menu = document.querySelector('.mobile-menu');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { menu.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* reveal on scroll */
  var items = [].slice.call(document.querySelectorAll('.reveal'));
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* year */
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- 3D: tilt, parallax and glow ----------
     Only on a real pointer and a wide screen, never with reduced motion.
     On phones and tablets nothing here runs, so the page stays flat and fast. */
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
             (!('ontouchstart' in window) && !window.matchMedia('(pointer: coarse)').matches);
  var wide = window.matchMedia('(min-width: 900px)').matches;
  if (!fine || !wide || reduce) return;

  var MAX = 6; /* degrees of tilt, keep it small */

  [].slice.call(document.querySelectorAll('.card')).forEach(function (card) {
    var raf = null;

    card.addEventListener('pointerenter', function () {
      card.classList.add('is-tilting');
    });

    card.addEventListener('pointermove', function (e) {
      if (raf) return;
      raf = window.requestAnimationFrame(function () {
        raf = null;
        var r = card.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var x = (e.clientX - r.left) / r.width;
        var yy = (e.clientY - r.top) / r.height;
        card.style.setProperty('--ry', ((x - 0.5) * 2 * MAX).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - yy) * 2 * MAX).toFixed(2) + 'deg');
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (yy * 100).toFixed(1) + '%');
      });
    });

    card.addEventListener('pointerleave', function () {
      card.classList.remove('is-tilting');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });

  /* the photo frame leans a little toward the pointer, like the cards */
  [].slice.call(document.querySelectorAll('.portrait')).forEach(function (frame) {
    var raf = null;
    frame.addEventListener('pointerenter', function () { frame.classList.add('is-tilting'); });
    frame.addEventListener('pointermove', function (e) {
      if (raf) return;
      raf = window.requestAnimationFrame(function () {
        raf = null;
        var r = frame.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var x = (e.clientX - r.left) / r.width;
        var yy = (e.clientY - r.top) / r.height;
        frame.style.setProperty('--ry', ((x - 0.5) * 2 * 4).toFixed(2) + 'deg');
        frame.style.setProperty('--rx', ((0.5 - yy) * 2 * 4).toFixed(2) + 'deg');
      });
    });
    frame.addEventListener('pointerleave', function () {
      frame.classList.remove('is-tilting');
      frame.style.setProperty('--rx', '0deg');
      frame.style.setProperty('--ry', '0deg');
    });
  });

  var portrait = document.querySelector('.portrait');
  var hero = document.querySelector('.hero');
  if (portrait && hero) {
    var pRaf = null;
    hero.addEventListener('pointermove', function (e) {
      if (pRaf) return;
      pRaf = window.requestAnimationFrame(function () {
        pRaf = null;
        var r = hero.getBoundingClientRect();
        if (!r.width || !r.height) return;
        portrait.style.setProperty('--px', (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
        portrait.style.setProperty('--py', (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
      });
    });
    hero.addEventListener('pointerleave', function () {
      portrait.style.setProperty('--px', '0');
      portrait.style.setProperty('--py', '0');
    });

    /* a few pixels of depth as the hero scrolls past */
    var sRaf = null;
    window.addEventListener('scroll', function () {
      if (sRaf) return;
      sRaf = window.requestAnimationFrame(function () {
        sRaf = null;
        var r = portrait.getBoundingClientRect();
        if (r.bottom < -80 || r.top > window.innerHeight + 80) return;
        var p = (window.innerHeight - r.top) / (window.innerHeight + r.height) - 0.5;
        portrait.style.setProperty('--sy', (p * -18).toFixed(1));
      });
    }, { passive: true });
  }
})();
