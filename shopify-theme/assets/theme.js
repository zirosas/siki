/* Siki theme behaviour: progressive enhancement only. */
(function () {
  'use strict';

  var prefersReducedMotion = function () {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  /* ---------------------------------------------------------------------
     Reveal on scroll
     Classes are added by JS so content stays visible when JS fails.
     --------------------------------------------------------------------- */
  var revealObserver = null;
  var revealObserverReady = false;

  function getRevealObserver() {
    if (revealObserverReady) return revealObserver;
    revealObserverReady = true;
    if (!('IntersectionObserver' in window)) return null;
    revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    return revealObserver;
  }

  function initReveal(root) {
    if (prefersReducedMotion()) return;
    var observer = getRevealObserver();
    if (!observer) return;
    var scope = root && root.querySelectorAll ? root : document;
    var elements = scope.querySelectorAll('[data-reveal]');
    elements.forEach(function (element, index) {
      if (element.dataset.revealReady === 'true') return;
      element.dataset.revealReady = 'true';
      element.classList.add('reveal');
      element.style.transitionDelay = (index % 3) * 70 + 'ms';
      observer.observe(element);
    });
  }

  /* ---------------------------------------------------------------------
     Mobile menu drawer
     --------------------------------------------------------------------- */
  var activeDrawer = null;
  var drawerOpener = null;

  function drawerFocusable(drawer) {
    return Array.prototype.slice
      .call(
        drawer.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      )
      .filter(function (el) {
        return el.offsetParent !== null;
      });
  }

  function openDrawer(button) {
    var id = button.getAttribute('aria-controls');
    var drawer = id ? document.getElementById(id) : null;
    if (!drawer) return;
    var backdrop = document.querySelector('[data-menu-backdrop]');
    drawer.hidden = false;
    if (backdrop) backdrop.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    activeDrawer = drawer;
    drawerOpener = button;
    var focusable = drawerFocusable(drawer);
    if (focusable.length) focusable[0].focus();
  }

  function closeDrawer() {
    if (!activeDrawer) return;
    activeDrawer.hidden = true;
    var backdrop = document.querySelector('[data-menu-backdrop]');
    if (backdrop) backdrop.hidden = true;
    if (drawerOpener) {
      drawerOpener.setAttribute('aria-expanded', 'false');
      drawerOpener.focus();
    }
    document.body.style.overflow = '';
    activeDrawer = null;
    drawerOpener = null;
  }

  document.addEventListener('click', function (event) {
    var openButton = event.target.closest('[data-menu-open]');
    if (openButton) {
      event.preventDefault();
      openDrawer(openButton);
      return;
    }

    var closeButton = event.target.closest('[data-menu-close]');
    if (closeButton) {
      event.preventDefault();
      closeDrawer();
      return;
    }

    if (event.target.closest('[data-menu-backdrop]')) {
      closeDrawer();
      return;
    }

    if (activeDrawer && activeDrawer.contains(event.target) && event.target.closest('a')) {
      closeDrawer();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (!activeDrawer) return;
    if (event.key === 'Escape') {
      closeDrawer();
      return;
    }
    if (event.key !== 'Tab') return;
    var focusable = drawerFocusable(activeDrawer);
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  /* ---------------------------------------------------------------------
     Product variant selection
     --------------------------------------------------------------------- */
  function formatMoney(cents, currency) {
    try {
      return new Intl.NumberFormat(document.documentElement.lang || 'en', {
        style: 'currency',
        currency: currency || 'NZD'
      }).format(cents / 100);
    } catch (error) {
      return (cents / 100).toFixed(2);
    }
  }

  function selectedOptions(root) {
    var checked = root.querySelectorAll('[data-variant-input]:checked');
    return Array.prototype.map.call(checked, function (input) {
      return input.value;
    });
  }

  function variantMatches(variant, options) {
    if (!variant.options || variant.options.length !== options.length) return false;
    return variant.options.every(function (value, index) {
      return value === options[index];
    });
  }

  function updateProduct(root) {
    if (!root) return;
    var dataElement = root.querySelector('[data-product-variants]');
    if (!dataElement) return;

    var variants;
    try {
      variants = JSON.parse(dataElement.textContent);
    } catch (error) {
      return;
    }
    if (!Array.isArray(variants) || !variants.length) return;

    var options = selectedOptions(root);
    var variant = null;
    for (var i = 0; i < variants.length; i += 1) {
      if (variantMatches(variants[i], options)) {
        variant = variants[i];
        break;
      }
    }
    if (!variant) return;

    var idInput = root.querySelector('[data-variant-id]');
    if (idInput) idInput.value = variant.id;

    var currency = (window.Shopify && window.Shopify.currency && window.Shopify.currency.active) || 'NZD';
    var price = root.querySelector('[data-price]');
    if (price) price.textContent = formatMoney(variant.price, currency);

    var compare = root.querySelector('[data-compare-price]');
    if (compare) {
      if (variant.compare_at_price && variant.compare_at_price > variant.price) {
        compare.textContent = formatMoney(variant.compare_at_price, currency);
        compare.hidden = false;
      } else {
        compare.textContent = '';
        compare.hidden = true;
      }
    }

    var submit = root.querySelector('[data-add-button]');
    var addLabel = root.getAttribute('data-add-label') || 'Add to cart';
    var soldOutLabel = root.getAttribute('data-sold-out-label') || 'Sold out';
    if (submit) {
      submit.disabled = !variant.available;
      submit.textContent = variant.available ? addLabel : soldOutLabel;
    }

    var availability = root.querySelector('[data-availability]');
    if (availability) {
      availability.textContent = variant.available
        ? availability.getAttribute('data-in-stock') || ''
        : availability.getAttribute('data-sold-out') || soldOutLabel;
      availability.classList.toggle('is-sold-out', !variant.available);
    }

    if (variant.featured_image && variant.featured_image.src) {
      var mainImage = root.querySelector('[data-gallery-main] img');
      if (mainImage) {
        mainImage.src = variant.featured_image.src;
        mainImage.srcset = '';
      }
    }
  }

  document.addEventListener('change', function (event) {
    var input = event.target.closest('[data-variant-input]');
    if (input) {
      updateProduct(input.closest('[data-product-root]'));
      return;
    }

    var sortSelect = event.target.closest('[data-collection-sort]');
    if (sortSelect && sortSelect.form) sortSelect.form.submit();
  });

  /* Gallery thumbnails */
  document.addEventListener('click', function (event) {
    var thumb = event.target.closest('[data-gallery-thumb]');
    if (!thumb) return;
    var gallery = thumb.closest('[data-product-gallery]');
    if (!gallery) return;
    var main = gallery.querySelector('[data-gallery-main] img');
    var source = thumb.querySelector('img');
    if (!main || !source) return;
    main.src = source.dataset.fullSrc || source.src;
    main.srcset = '';
    gallery.querySelectorAll('[data-gallery-thumb]').forEach(function (button) {
      button.setAttribute('aria-current', button === thumb ? 'true' : 'false');
    });
  });

  /* ---------------------------------------------------------------------
     Boot and Shopify Theme Editor hooks
     --------------------------------------------------------------------- */
  function boot() {
    initReveal(document);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  document.addEventListener('shopify:section:load', function (event) {
    initReveal(event.target);
    var root = event.target.querySelector('[data-product-root]');
    if (root) updateProduct(root);
  });

  document.addEventListener('shopify:section:unload', function () {
    if (activeDrawer) closeDrawer();
  });
})();
