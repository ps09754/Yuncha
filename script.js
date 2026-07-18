/* ================================================================
   YUNCHA TEA — Main JavaScript
   ================================================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* ============================================================
     1. PROMO BAR — Auto-rotate & close
  ============================================================ */
  (function initPromoBar() {
    const items = document.querySelectorAll('.promo-item');
    const closeBtn = document.getElementById('promoClose');
    const promoBar = document.getElementById('promoBar');
    let currentPromo = 0;
    let promoTimer;

    function showPromo(idx) {
      items.forEach(el => el.classList.remove('active'));
      items[idx].classList.add('active');
    }

    function nextPromo() {
      currentPromo = (currentPromo + 1) % items.length;
      showPromo(currentPromo);
    }

    if (items.length > 1) {
      promoTimer = setInterval(nextPromo, 4000);
    }

    if (closeBtn && promoBar) {
      closeBtn.addEventListener('click', function () {
        promoBar.style.height = promoBar.offsetHeight + 'px';
        requestAnimationFrame(() => {
          promoBar.style.transition = 'height 0.3s ease, opacity 0.3s ease';
          promoBar.style.height = '0';
          promoBar.style.opacity = '0';
          promoBar.style.overflow = 'hidden';
        });
        clearInterval(promoTimer);
        setTimeout(() => promoBar.remove(), 350);
      });
    }
  })();


  /* ============================================================
     2. HEADER — Sticky + scroll effect
  ============================================================ */
  (function initStickyHeader() {
    const header = document.getElementById('mainHeader');
    if (!header) return;

    function onScroll() {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
  })();


  /* ============================================================
     3. MOBILE NAVIGATION — Hamburger + overlay
  ============================================================ */
  (function initMobileNav() {
    const hamburger = document.getElementById('hamburger');
    const mainNav   = document.getElementById('mainNav');
    const overlay   = document.getElementById('navOverlay');
    if (!hamburger || !mainNav) return;

    function openNav() {
      hamburger.classList.add('open');
      hamburger.setAttribute('aria-expanded', 'true');
      mainNav.classList.add('open');
      overlay && overlay.classList.add('show');
      document.body.style.overflow = 'hidden';
    }

    function closeNav() {
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      mainNav.classList.remove('open');
      overlay && overlay.classList.remove('show');
      document.body.style.overflow = '';
    }

    hamburger.addEventListener('click', function () {
      mainNav.classList.contains('open') ? closeNav() : openNav();
    });

    overlay && overlay.addEventListener('click', closeNav);

    // Mobile dropdown toggle
    document.querySelectorAll('.nav-item.has-dropdown .nav-link').forEach(link => {
      link.addEventListener('click', function (e) {
        if (window.innerWidth <= 768) {
          e.preventDefault();
          const parent = link.closest('.nav-item');
          parent.classList.toggle('open');
        }
      });
    });

    // Close nav on resize to desktop
    window.addEventListener('resize', function () {
      if (window.innerWidth > 768) closeNav();
    });
  })();


  /* ============================================================
     4. HERO SLIDESHOW
  ============================================================ */
  (function initHeroSlider() {
    const slides = document.querySelectorAll('.hero-slide');
    const dots   = document.querySelectorAll('.hero-dot');
    const prevBtn = document.getElementById('heroPrev');
    const nextBtn = document.getElementById('heroNext');
    if (!slides.length) return;

    let current = 0;
    let autoTimer;
    let isTransitioning = false;

    function goTo(idx) {
      if (isTransitioning || idx === current) return;
      isTransitioning = true;

      slides[current].classList.remove('active');
      slides[current].classList.add('prev');
      dots[current] && dots[current].classList.remove('active');

      setTimeout(() => {
        slides[current] && slides[current].classList.remove('prev');
        current = (idx + slides.length) % slides.length;
        slides[current].classList.add('active');
        dots[current] && dots[current].classList.add('active');
        isTransitioning = false;
      }, 50);
    }

    function startAuto() {
      autoTimer = setInterval(() => {
        goTo(current + 1);
      }, 5500);
    }
    function stopAuto() { clearInterval(autoTimer); }

    prevBtn && prevBtn.addEventListener('click', () => { stopAuto(); goTo(current - 1); startAuto(); });
    nextBtn && nextBtn.addEventListener('click', () => { stopAuto(); goTo(current + 1); startAuto(); });

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => { stopAuto(); goTo(i); startAuto(); });
    });

    // Touch/swipe support
    let touchStartX = 0;
    const heroEl = document.getElementById('heroSection');
    if (heroEl) {
      heroEl.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
      heroEl.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 50) {
          stopAuto();
          goTo(dx < 0 ? current + 1 : current - 1);
          startAuto();
        }
      }, { passive: true });
    }

    startAuto();
  })();


  /* ============================================================
     5. SEARCH DROPDOWN
  ============================================================ */
  (function initSearch() {
    const form     = document.getElementById('searchForm');
    const input    = document.getElementById('searchInput');
    const dropdown = document.getElementById('searchDropdown');
    if (!form || !input || !dropdown) return;

    input.addEventListener('focus', () => dropdown.style.display = 'block');
    document.addEventListener('click', e => {
      if (!form.contains(e.target)) dropdown.style.display = 'none';
    });

    document.querySelectorAll('.search-tag').forEach(tag => {
      tag.addEventListener('click', e => {
        e.preventDefault();
        input.value = tag.textContent;
        dropdown.style.display = 'none';
      });
    });
  })();


  /* ============================================================
     6. PRODUCT TABS — filter by category
  ============================================================ */
  (function initProductTabs() {
    const tabBtns  = document.querySelectorAll('.tab-btn');
    const products = document.querySelectorAll('.product-card');
    if (!tabBtns.length) return;

    tabBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.tab;
        products.forEach((card, i) => {
          const cat = card.dataset.category || '';
          const show = filter === 'all' || cat === filter;
          card.style.transition = 'opacity 0.3s, transform 0.3s';
          if (show) {
            card.classList.remove('hidden');
            setTimeout(() => {
              card.style.opacity = '1';
              card.style.transform = '';
            }, i * 30);
          } else {
            card.style.opacity = '0';
            card.style.transform = 'scale(0.95)';
            setTimeout(() => card.classList.add('hidden'), 300);
          }
        });
      });
    });
  })();


  /* ============================================================
     7. WISHLIST TOGGLE
  ============================================================ */
  (function initWishlist() {
    document.querySelectorAll('.wishlist-icon').forEach(btn => {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        btn.classList.toggle('active');
        if (btn.classList.contains('active')) {
          btn.style.transform = 'scale(1.25)';
          setTimeout(() => btn.style.transform = '', 300);
          showToast('Đã thêm vào danh sách yêu thích ❤️');
        } else {
          showToast('Đã xóa khỏi danh sách yêu thích');
        }
      });
    });
  })();


  /* ============================================================
     8. MINI CART
  ============================================================ */
  let cart = JSON.parse(localStorage.getItem('yuncha_cart') || '[]');

  function saveCart() {
    localStorage.setItem('yuncha_cart', JSON.stringify(cart));
  }

  function formatPrice(amount) {
    return new Intl.NumberFormat('vi-VN').format(amount) + 'đ';
  }

  function calcTotal() {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function calcCount() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function updateBadge() {
    const badge = document.getElementById('cartBadge');
    const count = calcCount();
    if (badge) {
      badge.textContent = count;
      if (count > 0) badge.classList.add('show');
      else badge.classList.remove('show');
    }
  }

  function updateCartHeader() {
    const countEl = document.getElementById('cartCount');
    if (countEl) countEl.textContent = '(' + calcCount() + ')';
  }

  function updateCartFooter() {
    const footer     = document.getElementById('cartFooter');
    const totalEl    = document.getElementById('cartTotalPrice');
    const noteEl     = document.getElementById('cartFreeShipNote');
    const total      = calcTotal();
    const FREE_SHIP  = 199000;

    if (footer)  footer.style.display  = cart.length ? 'block' : 'none';
    if (totalEl) totalEl.textContent = formatPrice(total);

    if (noteEl) {
      if (total > 0 && total < FREE_SHIP) {
        const remain = FREE_SHIP - total;
        noteEl.textContent = `🚚 Mua thêm ${formatPrice(remain)} để được miễn phí vận chuyển!`;
        noteEl.classList.add('show');
      } else if (total >= FREE_SHIP) {
        noteEl.textContent = '🎉 Bạn đã đạt điều kiện miễn phí vận chuyển!';
        noteEl.classList.add('show');
      } else {
        noteEl.classList.remove('show');
      }
    }
  }

  function updateEmptyState() {
    const emptyEl   = document.getElementById('cartEmpty');
    const listEl    = document.getElementById('cartItemsList');
    if (!emptyEl || !listEl) return;
    if (cart.length === 0) {
      emptyEl.style.display = 'flex';
      listEl.innerHTML = '';
    } else {
      emptyEl.style.display = 'none';
    }
  }

  function renderCartItem(item) {
    const listEl = document.getElementById('cartItemsList');
    if (!listEl) return;

    // Remove existing
    const existing = document.getElementById('cart-item-' + item.id);
    if (existing) existing.remove();

    if (item.qty <= 0) return;

    const el = document.createElement('div');
    el.className = 'cart-item';
    el.id = 'cart-item-' + item.id;
    el.innerHTML = `
      <img src="${item.img}" alt="${item.name}" class="cart-item-img" />
      <div class="cart-item-info">
        <p class="cart-item-name">${item.name}</p>
        <p class="cart-item-price">${formatPrice(item.price)}</p>
        <div class="cart-item-controls">
          <button class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="Giảm số lượng">−</button>
          <input type="number" class="qty-input" value="${item.qty}" min="1" max="99" data-id="${item.id}" aria-label="Số lượng" readonly />
          <button class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="Tăng số lượng">+</button>
        </div>
      </div>
      <button class="cart-item-remove" data-id="${item.id}" aria-label="Xóa sản phẩm" title="Xóa">✕</button>
    `;

    // Qty buttons
    el.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', function () {
        const id     = btn.dataset.id;
        const action = btn.dataset.action;
        const ci     = cart.find(c => String(c.id) === String(id));
        if (!ci) return;
        if (action === 'inc') ci.qty++;
        else ci.qty = Math.max(0, ci.qty - 1);
        saveCart();
        if (ci.qty <= 0) {
          cart = cart.filter(c => String(c.id) !== String(id));
          el.style.animation = 'none';
          el.style.opacity = '0';
          el.style.transform = 'translateX(20px)';
          el.style.transition = 'opacity 0.25s, transform 0.25s';
          setTimeout(() => el.remove(), 260);
        } else {
          el.querySelector('.qty-input').value = ci.qty;
        }
        updateBadge();
        updateCartHeader();
        updateCartFooter();
        updateEmptyState();
      });
    });

    // Remove button
    el.querySelector('.cart-item-remove').addEventListener('click', function () {
      const id = this.dataset.id;
      cart = cart.filter(c => String(c.id) !== String(id));
      saveCart();
      el.style.transition = 'opacity 0.25s, transform 0.25s';
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      setTimeout(() => el.remove(), 260);
      updateBadge();
      updateCartHeader();
      updateCartFooter();
      updateEmptyState();
    });

    listEl.appendChild(el);
  }

  function renderCart() {
    const listEl = document.getElementById('cartItemsList');
    if (!listEl) return;
    listEl.innerHTML = '';
    cart.forEach(item => renderCartItem(item));
    updateEmptyState();
    updateCartHeader();
    updateCartFooter();
    updateBadge();
  }

  function openCart() {
    const drawer  = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');
    drawer  && drawer.classList.add('open');
    overlay && overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
    renderCart();
  }

  function closeCart() {
    const drawer  = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');
    drawer  && drawer.classList.remove('open');
    overlay && overlay.classList.remove('show');
    document.body.style.overflow = '';
  }

  function addToCart(id, name, price, img) {
    price = parseInt(price, 10);
    const existing = cart.find(c => String(c.id) === String(id));
    if (existing) {
      existing.qty++;
      // Update rendered item if cart is open
      const qtyInput = document.querySelector(`[data-id="${id}"].qty-input`);
      if (qtyInput) qtyInput.value = existing.qty;
    } else {
      cart.push({ id: String(id), name, price, img, qty: 1 });
    }
    saveCart();
    updateBadge();
    updateCartHeader();
    updateCartFooter();
    showToast('Đã thêm "' + name.slice(0, 30) + '..." vào giỏ!');

    // Animate badge
    const badge = document.getElementById('cartBadge');
    if (badge) {
      badge.classList.remove('show');
      void badge.offsetWidth; // reflow
      badge.classList.add('show');
    }
  }

  // Cart toggle
  document.getElementById('cartToggle')  && document.getElementById('cartToggle').addEventListener('click', openCart);
  document.getElementById('cartClose')   && document.getElementById('cartClose').addEventListener('click', closeCart);
  document.getElementById('cartOverlay') && document.getElementById('cartOverlay').addEventListener('click', closeCart);
  document.getElementById('cartEmptyShop') && document.getElementById('cartEmptyShop').addEventListener('click', closeCart);

  // Add to cart buttons
  document.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      const id    = btn.dataset.id;
      const name  = btn.dataset.name;
      const price = btn.dataset.price;
      const img   = btn.dataset.img;
      addToCart(id, name, price, img);

      // Button animation
      const originalText = btn.innerHTML;
      btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><polyline points="20 6 9 17 4 12"/></svg> Đã thêm!`;
      btn.style.background = 'var(--primary-dark)';
      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.background = '';
      }, 1500);
    });
  });

  // Init cart badge on load
  updateBadge();


  /* ============================================================
     9. TOAST NOTIFICATION
  ============================================================ */
  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById('toastNotif');
    const msgEl = document.getElementById('toastMsg');
    if (!toast || !msgEl) return;
    msgEl.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
  }


  /* ============================================================
     10. BACK TO TOP BUTTON
  ============================================================ */
  (function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;

    window.addEventListener('scroll', function () {
      if (window.scrollY > 300) btn.classList.add('show');
      else btn.classList.remove('show');
    }, { passive: true });

    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  })();


  /* ============================================================
     11. INTERSECTION OBSERVER — Animate elements on scroll
  ============================================================ */
  (function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          entry.target.style.animationDelay = (i * 0.08) + 's';
          entry.target.classList.add('animate-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.cat-card, .product-card, .blog-card, .why-card, .stat-item').forEach(el => {
      el.style.opacity = '0';
      observer.observe(el);
    });
  })();


  /* ============================================================
     12. PHONE BUTTON — Pulse label on mobile
  ============================================================ */
  (function initPhoneBtn() {
    const phoneBtn = document.getElementById('phoneBtn');
    if (!phoneBtn) return;

    let phoneLabelTimer;
    function showPhoneLabel() {
      const label = phoneBtn.querySelector('.float-label');
      if (label) {
        label.style.opacity = '1';
        label.style.transform = 'translateX(0)';
        clearTimeout(phoneLabelTimer);
        phoneLabelTimer = setTimeout(() => {
          label.style.opacity = '';
          label.style.transform = '';
        }, 3000);
      }
    }
    // Show phone label after 3s on mobile
    if (window.innerWidth <= 768) {
      setTimeout(showPhoneLabel, 3000);
    }
  })();


  /* ============================================================
     13. SMOOTH SCROLL — for anchor links
  ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', function (e) {
      const href = link.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const headerHeight = document.getElementById('mainHeader')?.offsetHeight || 120;
        const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });


  /* ============================================================
     14. KEYBOARD ACCESSIBILITY
  ============================================================ */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeCart();
      const nav = document.getElementById('mainNav');
      if (nav && nav.classList.contains('open')) {
        nav.classList.remove('open');
        document.getElementById('hamburger')?.classList.remove('open');
        document.getElementById('navOverlay')?.classList.remove('show');
        document.body.style.overflow = '';
      }
    }
  });


  console.log('%c☘ YunCha — Trà Lên Men Thủ Công ✓ | Trà thơm, vị đượm', 'color:#177344; font-size:14px; font-weight:bold;');

});
