(function () {
  const state = {
    data: null,
    cart: [],
    wishlist: []
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const money = (amount) => new Intl.NumberFormat("vi-VN").format(Number(amount) || 0) + "đ";

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const appUrl = (path) => {
    return new URL(path, document.baseURI).href;
  };

  const isActiveNav = (href) => {
    const path = location.pathname.replace(/\/+$/, "");
    if (href === "index.html") return path.endsWith("/Yuncha") || path.endsWith("/Yuncha/index.html") || path === "" || path.endsWith("/");
    return path.endsWith("/" + href.replace(/^\.\//, ""));
  };

  const loadJson = async () => {
    const response = await fetch("assets/data/site.json");
    if (!response.ok) throw new Error("Không tải được dữ liệu site");
    return response.json();
  };

  const safeLoad = (key, fallback) => {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || "null");
      return Array.isArray(parsed) ? parsed : fallback;
    } catch (error) {
      localStorage.removeItem(key);
      return fallback;
    }
  };

  const save = () => {
    localStorage.setItem("yuncha_cart", JSON.stringify(state.cart));
    localStorage.setItem("yuncha_wishlist", JSON.stringify(state.wishlist));
  };

  const productById = (id) => state.data.products.find((item) => item.id === id);
  const cartCount = () => state.cart.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = () => state.cart.reduce((sum, item) => {
    const product = productById(item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);

  const showToast = (message) => {
    let toast = $(".toast");
    if (!toast) {
      toast = el("div", "toast");
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-open");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("is-open"), 2400);
  };

  const renderHeader = () => {
    const target = $("#siteHeader");
    if (!target) return;
    const { brand, nav } = state.data;
    target.innerHTML = "";

    const promo = el("div", "promo");
    const promoInner = el("div", "container promo__inner");
    promo.setAttribute("aria-label", "Thông tin mua hàng");
    const promoTrack = el("div", "promo-marquee");
    const promoItems = [
      `Miễn phí vận chuyển từ ${money(brand.freeShipAt)} trong nội thành TP. HCM`,
      "Giao lạnh trong ngày tại TP. HCM",
      "Bảo quản lạnh từ 2-8°C",
      `Hotline đặt hàng ${brand.phoneDisplay}`
    ];
    const promoGroup = (isDuplicate = false) => {
      const group = el("div", "promo-marquee__group");
      if (isDuplicate) group.setAttribute("aria-hidden", "true");
      promoItems.forEach((text, index) => {
        const item = el("span", "promo-marquee__item");
        item.appendChild(el("span", "promo-marquee__dot", ""));
        if (index === 0) {
          item.append("Miễn phí vận chuyển từ ");
          item.appendChild(el("strong", null, money(brand.freeShipAt)));
          item.append(" trong nội thành TP. HCM");
        } else {
          item.append(text);
        }
        group.appendChild(item);
      });
      return group;
    };
    promoTrack.append(promoGroup(), promoGroup(true));
    promoInner.appendChild(promoTrack);
    promo.appendChild(promoInner);

    const header = el("header", "site-header");
    const wrap = el("div", "container header-grid");

    const brandLink = el("a", "brand-link");
    brandLink.href = "index.html";
    brandLink.setAttribute("aria-label", "YunCha trang chủ");
    const logo = el("img");
    logo.src = "assets/images/logo-yuncha.png";
    logo.alt = "YunCha";
    logo.width = 54;
    logo.height = 54;
    brandLink.appendChild(logo);
    const word = el("span", "brand-word");
    word.appendChild(el("strong", null, brand.name));
    word.appendChild(el("small", null, brand.tagline));
    brandLink.appendChild(word);

    const navNode = el("nav", "nav");
    navNode.setAttribute("aria-label", "Menu chính");
    nav.forEach((item) => {
      const navItem = el("div", item.children?.length ? "nav-item has-dropdown" : "nav-item");
      const a = el("a", "nav-link", item.label);
      a.href = item.href;
      if (isActiveNav(item.href)) {
        a.classList.add("is-active");
      }
      navItem.appendChild(a);

      if (item.children?.length) {
        a.setAttribute("aria-haspopup", "true");
        a.setAttribute("aria-expanded", "false");
        a.appendChild(el("span", "nav-chevron", ""));
        const dropdown = el("div", "mega-dropdown");
        const dropdownInner = el("div", "mega-dropdown__inner");
        item.children.forEach((group) => {
          const column = el("div", "mega-column");
          column.appendChild(el("h3", null, group.title));
          group.links.forEach((link) => {
            const child = el("a", null, link.label);
            child.href = link.href;
            column.appendChild(child);
          });
          dropdownInner.appendChild(column);
        });
        dropdown.appendChild(dropdownInner);
        navItem.appendChild(dropdown);

        const setDropdownState = (isOpen) => {
          navItem.classList.toggle("is-open", isOpen);
          a.setAttribute("aria-expanded", String(isOpen));
        };
        navItem.addEventListener("mouseenter", () => setDropdownState(true));
        navItem.addEventListener("mouseleave", () => setDropdownState(false));
        navItem.addEventListener("focusin", () => setDropdownState(true));
        navItem.addEventListener("focusout", (event) => {
          if (!navItem.contains(event.relatedTarget)) setDropdownState(false);
        });
      }

      navNode.appendChild(navItem);
    });

    const actions = el("div", "header-actions");
    actions.appendChild(headerActionLink("pages/wishlist.html", "heart", "Yêu thích"));
    actions.appendChild(headerActionLink("pages/account.html", "user-round", "Tài khoản"));
    const cartBtn = el("button", "cart-toggle header-action");
    cartBtn.type = "button";
    cartBtn.setAttribute("aria-label", "Mở giỏ hàng");
    const cartIcon = headerActionIcon("shopping-bag");
    cartIcon.appendChild(el("span", "cart-count", String(cartCount())));
    cartBtn.append(cartIcon, el("span", "header-action__label", "Giỏ hàng"));
    cartBtn.addEventListener("click", openCart);
    actions.appendChild(cartBtn);
    const menuBtn = el("button", "menu-toggle", "☰");
    menuBtn.type = "button";
    menuBtn.setAttribute("aria-label", "Mở menu");
    menuBtn.addEventListener("click", openMenu);
    actions.appendChild(menuBtn);

    const navBar = el("div", "nav-bar");
    const navWrap = el("div", "container nav-wrap");
    navWrap.appendChild(navNode);
    navBar.appendChild(navWrap);
    wrap.append(brandLink, searchBox(), actions);
    header.append(wrap, navBar);
    target.append(promo, header, mobileMenu(nav));
  };

  const headerActionIcon = (name) => {
    const wrap = el("span", "header-action__icon-wrap");
    const icon = el("img", "header-action__icon");
    icon.src = `assets/icons/${name}.svg`;
    icon.alt = "";
    icon.setAttribute("aria-hidden", "true");
    wrap.appendChild(icon);
    return wrap;
  };

  const headerActionLink = (href, icon, label) => {
    const link = el("a", "header-action header-action--link");
    link.href = href;
    link.setAttribute("aria-label", label);
    link.append(headerActionIcon(icon), el("span", "header-action__label", label));
    return link;
  };

  const searchBox = () => {
    const wrap = el("div", "search-wrap");
    const form = el("form", "search-form");
    form.setAttribute("role", "search");
    const input = el("input");
    input.type = "search";
    input.name = "q";
    input.placeholder = "Tìm vị YunCha";
    input.setAttribute("aria-label", "Tìm kiếm sản phẩm");
    const button = el("button", null, "→");
    button.type = "submit";
    button.setAttribute("aria-label", "Tìm kiếm");
    const results = el("div", "search-results");
    form.append(input, button);
    wrap.append(form, results);

    const renderResults = () => {
      const query = input.value.trim().toLowerCase();
      results.innerHTML = "";
      if (!query) {
        results.classList.remove("is-open");
        return;
      }
      const found = state.data.products.filter((product) => {
        return (product.name + " " + product.flavor).toLowerCase().includes(query);
      }).slice(0, 4);
      if (!found.length) {
        results.appendChild(el("p", "muted", "Không tìm thấy sản phẩm phù hợp."));
      }
      found.forEach((product) => results.appendChild(searchResult(product)));
      results.classList.add("is-open");
    };

    input.addEventListener("input", renderResults);
    input.addEventListener("focus", renderResults);
    document.addEventListener("click", (event) => {
      if (!wrap.contains(event.target)) results.classList.remove("is-open");
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const query = input.value.trim();
      location.href = appUrl(query ? `pages/shop.html?q=${encodeURIComponent(query)}` : "pages/shop.html");
    });

    return wrap;
  };

  const searchResult = (product) => {
    const a = el("a", "search-item");
    a.href = `pages/product.html?id=${product.id}`;
    const img = el("img");
    img.src = product.image;
    img.alt = product.name;
    const text = el("span");
    text.appendChild(el("strong", null, product.shortName));
    text.appendChild(el("small", "muted", money(product.price)));
    a.append(img, text);
    return a;
  };

  const mobileMenu = (nav) => {
    const panel = el("aside", "mobile-panel");
    panel.id = "mobilePanel";
    panel.setAttribute("aria-label", "Menu mobile");
    const close = el("button", "icon-btn mobile-close", "");
    close.type = "button";
    close.setAttribute("aria-label", "Đóng menu");
    close.addEventListener("click", closeMenu);
    const links = el("nav", "mobile-nav");
    nav.forEach((item) => {
      const a = el("a", "mobile-nav__primary", item.label);
      a.href = item.href;
      links.appendChild(a);
      if (item.children?.length) {
        const children = el("div", "mobile-nav__children");
        item.children.forEach((group) => {
          children.appendChild(el("strong", null, group.title));
          group.links.forEach((link) => {
            const child = el("a", null, link.label);
            child.href = link.href;
            children.appendChild(child);
          });
        });
        links.appendChild(children);
      }
    });
    [["Giỏ hàng", "pages/cart.html"], ["Thanh toán", "pages/checkout.html"]].forEach(([label, href]) => {
      const link = el("a", "mobile-nav__primary", label);
      link.href = href;
      links.appendChild(link);
    });
    panel.append(close, links);
    return panel;
  };

  const openMenu = () => {
    $("#mobilePanel")?.classList.add("is-open");
    document.body.classList.add("menu-open");
  };

  const closeMenu = () => {
    $("#mobilePanel")?.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  };

  const renderFooter = () => {
    const target = $("#siteFooter");
    if (!target) return;
    const { brand } = state.data;
    target.innerHTML = "";
    const footer = el("footer", "site-footer");
    const grid = el("div", "container footer-grid");

    const colBrand = el("div", "footer-col");
    const footerLogo = el("a", "footer-logo");
    footerLogo.href = "index.html";
    const logo = el("img");
    logo.src = "assets/images/logo-yuncha.png";
    logo.alt = "YunCha";
    footerLogo.appendChild(logo);
    colBrand.append(footerLogo, el("p", null, "Kombucha 330ml từ lá trà và trái cây bản địa. Hương vị tươi, cân bằng và dễ uống hằng ngày."));

    const colShop = footerColumn("Cửa hàng", [
      ["Sản phẩm", "pages/shop.html"],
      ["Combo", "pages/combo.html"],
      ["Giỏ hàng", "pages/cart.html"],
      ["Thanh toán", "pages/checkout.html"]
    ]);
    const colInfo = footerColumn("Thông tin", [
      ["Câu chuyện", "pages/about.html"],
      ["Blog", "pages/blog/index.html"],
      ["Đổi trả", "pages/policies/returns.html"],
      ["Vận chuyển", "pages/policies/shipping.html"],
      ["Bảo mật", "pages/policies/privacy.html"]
    ]);
    const colContact = el("div", "footer-col");
    colContact.append(el("h3", null, "Liên hệ"));
    colContact.append(el("p", null, brand.address));
    const phone = el("a", null, brand.phoneDisplay);
    phone.href = `tel:${brand.phone}`;
    const mail = el("a", null, brand.email);
    mail.href = `mailto:${brand.email}`;
    colContact.append(phone, mail, el("p", null, brand.hours));

    grid.append(colBrand, colShop, colInfo, colContact);
    const bottom = el("div", "footer-bottom");
    const bottomInner = el("div", "container", "© 2026 YunCha. Bảo quản lạnh theo hướng dẫn trên chai.");
    bottom.appendChild(bottomInner);
    footer.append(grid, bottom);
    target.appendChild(footer);
  };

  const footerColumn = (title, links) => {
    const col = el("div", "footer-col");
    col.appendChild(el("h3", null, title));
    links.forEach(([label, href]) => {
      const a = el("a", null, label);
      a.href = href;
      col.appendChild(a);
    });
    return col;
  };

  const renderHero = () => {
    const target = $("[data-render='hero']");
    if (!target) return;
    const hero = state.data.hero;
    const slides = hero.slides && hero.slides.length ? hero.slides : [hero];
    target.innerHTML = "";
    const section = el("section", "hero");
    section.id = "heroSection";
    section.setAttribute("aria-label", "Banner chính");

    const track = el("div", "hero-slides");
    slides.forEach((slide, index) => {
      const item = el("article", index === 0 ? "hero-slide active" : "hero-slide");
      item.setAttribute("aria-hidden", index === 0 ? "false" : "true");
      const media = el("div", "hero-media");
      media.style.backgroundImage = `url("${slide.image}")`;
      const overlay = el("div", "hero-overlay");
      const container = el("div", "container");
      const copy = el("div", "hero-content");
      copy.appendChild(el("span", "hero-tag", slide.eyebrow || hero.eyebrow));
      const title = el("h1", "hero-title");
      title.append(slide.title || hero.title);
      if (slide.emphasis) {
        title.appendChild(document.createElement("br"));
        title.appendChild(el("em", null, slide.emphasis));
      }
      copy.appendChild(title);
      copy.appendChild(el("p", "hero-desc", slide.description || hero.description));
      const actions = el("div", "hero-btns");
      const primary = el("a", "btn btn-primary", slide.primaryCta || hero.primaryCta);
      primary.href = slide.primaryHref || "pages/shop.html";
      const secondary = el("a", "btn btn-ghost", slide.secondaryCta || hero.secondaryCta);
      secondary.href = slide.secondaryHref || "pages/about.html#process";
      actions.append(primary, secondary);
      copy.appendChild(actions);
      container.appendChild(copy);
      item.append(media, overlay, container);
      track.appendChild(item);
    });

    const prev = el("button", "hero-prev", "‹");
    prev.type = "button";
    prev.setAttribute("aria-label", "Slide trước");
    const next = el("button", "hero-next", "›");
    next.type = "button";
    next.setAttribute("aria-label", "Slide sau");
    const dots = el("div", "hero-dots");
    dots.setAttribute("role", "tablist");
    slides.forEach((_, index) => {
      const dot = el("button", index === 0 ? "hero-dot active" : "hero-dot");
      dot.type = "button";
      dot.dataset.slide = String(index);
      dot.setAttribute("aria-label", `Slide ${index + 1}`);
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-selected", index === 0 ? "true" : "false");
      dots.appendChild(dot);
    });

    const stats = el("div", "hero-stats");
    const statsInner = el("div", "container stats");
    [["4", "Vị kombucha"], ["330ml", "Mỗi chai"], ["2-8°C", "Bảo quản lạnh"], ["0.5%", "Ngưỡng ABV tham chiếu"]].forEach(([num, label]) => {
      const stat = el("div", "stat");
      stat.append(el("strong", null, num), el("span", null, label));
      statsInner.appendChild(stat);
    });
    stats.appendChild(statsInner);
    section.append(track, prev, next, dots, stats);
    target.appendChild(section);

    let current = 0;
    let timer;
    let transitionTimer;
    let transitioning = false;
    const slideNodes = $$(".hero-slide", section);
    const dotNodes = $$(".hero-dot", section);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const setDots = (previousIndex, nextIndex) => {
      dotNodes[previousIndex]?.classList.remove("active");
      dotNodes[previousIndex]?.setAttribute("aria-selected", "false");
      dotNodes[nextIndex]?.classList.add("active");
      dotNodes[nextIndex]?.setAttribute("aria-selected", "true");
    };
    const goTo = (index, requestedDirection) => {
      const nextIndex = (index + slideNodes.length) % slideNodes.length;
      if (nextIndex === current || transitioning) return;
      const previousIndex = current;
      const outgoing = slideNodes[previousIndex];
      const incoming = slideNodes[nextIndex];
      const forwardDistance = (nextIndex - previousIndex + slideNodes.length) % slideNodes.length;
      const direction = requestedDirection || (forwardDistance <= slideNodes.length / 2 ? "next" : "prev");
      const directionClass = direction === "prev" ? "from-left" : "from-right";

      setDots(previousIndex, nextIndex);
      current = nextIndex;
      incoming.setAttribute("aria-hidden", "false");
      outgoing.setAttribute("aria-hidden", "true");

      if (reduceMotion) {
        outgoing.classList.remove("active");
        incoming.classList.add("active");
        return;
      }

      transitioning = true;
      section.dataset.slideDirection = direction;
      outgoing.classList.add("is-leaving");
      incoming.classList.add("is-preparing", directionClass);
      void incoming.offsetWidth;
      incoming.classList.remove("is-preparing");
      incoming.classList.add("active", "is-entering");
      outgoing.classList.remove("active");

      clearTimeout(transitionTimer);
      transitionTimer = window.setTimeout(() => {
        outgoing.classList.remove("is-leaving");
        incoming.classList.remove("is-entering", directionClass);
        delete section.dataset.slideDirection;
        transitioning = false;
      }, 980);
    };
    const start = () => {
      if (slideNodes.length > 1) timer = setInterval(() => goTo(current + 1), 5200);
    };
    const restart = () => {
      clearInterval(timer);
      start();
    };
    prev.addEventListener("click", () => {
      goTo(current - 1, "prev");
      restart();
    });
    next.addEventListener("click", () => {
      goTo(current + 1, "next");
      restart();
    });
    dotNodes.forEach((dot, index) => dot.addEventListener("click", () => {
      goTo(index);
      restart();
    }));
    section.addEventListener("mouseenter", () => clearInterval(timer));
    section.addEventListener("mouseleave", restart);
    section.addEventListener("focusin", () => clearInterval(timer));
    section.addEventListener("focusout", (event) => {
      if (!section.contains(event.relatedTarget)) restart();
    });
    start();
  };

  const renderStats = () => {
    const target = $("[data-render='stats']");
    if (!target) return;
    target.innerHTML = "";
    const stats = [["4", "Vị kombucha"], ["330ml", "Mỗi chai"], ["2-8°C", "Bảo quản lạnh"], ["0.5%", "Ngưỡng ABV tham chiếu"]];
    const wrap = el("div", "container stats");
    stats.forEach(([num, label]) => {
      const item = el("div", "stat");
      item.append(el("strong", null, num), el("span", null, label));
      wrap.appendChild(item);
    });
    target.appendChild(wrap);
  };

  const productCard = (product, compact = false) => {
    const card = el("article", compact ? "product-card product-card--compact" : "product-card");
    card.style.setProperty("--product-color", product.color || "#177344");
    const imgWrap = el("a", "product-img");
    imgWrap.href = `pages/product.html?id=${product.id}`;
    const img = el("img");
    img.src = product.image;
    img.alt = product.name;
    img.loading = "lazy";
    img.width = 420;
    img.height = 525;
    imgWrap.appendChild(img);
    const body = el("div", "product-body");
    body.append(el("span", "product-meta", `${product.volume} / ${product.flavor}`));
    const title = el("h3");
    const titleLink = el("a", null, product.name);
    titleLink.href = `pages/product.html?id=${product.id}`;
    title.appendChild(titleLink);
    const desc = el("p", "muted", compact ? product.flavor : product.description);
    const price = el("div", "price-row");
    price.appendChild(el("span", "price", money(product.price)));
    if (product.compareAt && !compact) price.appendChild(el("span", "compare", money(product.compareAt)));
    const actions = el("div", "card-actions");
    const add = el("button", "btn btn-primary btn-wide", "Thêm vào giỏ");
    add.type = "button";
    add.addEventListener("click", () => addToCart(product.id, img));
    const row = el("div", "actions");
    const quick = el("a", "quick-link", compact ? "Xem vị" : "Xem chi tiết");
    quick.href = `pages/product.html?id=${product.id}`;
    row.appendChild(quick);
    if (!compact) {
      const wish = el("button", "quick-link", state.wishlist.includes(product.id) ? "Đã lưu" : "Lưu");
      wish.type = "button";
      wish.addEventListener("click", () => toggleWishlist(product.id));
      row.appendChild(wish);
    }
    actions.append(compact ? row : add, compact ? add : row);
    body.append(title, desc, price, actions);
    card.append(imgWrap, body);
    return card;
  };

  const renderProducts = () => {
    $$("[data-render='products']").forEach((target) => {
      const limit = Number(target.dataset.limit || 0);
      const compact = target.dataset.variant === "compact";
      const params = new URLSearchParams(location.search);
      const query = (params.get("q") || "").toLowerCase();
      let products = state.data.products;
      if (query) {
        products = products.filter((product) => (product.name + " " + product.flavor + " " + product.description).toLowerCase().includes(query));
      }
      if (limit) products = products.slice(0, limit);
      target.innerHTML = "";
      if (!products.length) {
        target.appendChild(el("div", "empty-state", "Không có sản phẩm phù hợp."));
        return;
      }
      const grid = el("div", compact ? "product-grid product-grid--compact" : "product-grid");
      products.forEach((product) => grid.appendChild(productCard(product, compact)));
      target.appendChild(grid);
    });
  };

  const renderBundles = () => {
    $$("[data-render='bundles']").forEach((target) => {
      const selector = target.dataset.variant === "selector";
      target.innerHTML = "";
      const grid = el("div", selector ? "bundle-grid bundle-grid--selector" : "bundle-grid");
      state.data.bundles.forEach((bundle) => {
        const card = el("article", selector ? "bundle-card bundle-card--selector" : "bundle-card");
        const img = el("img");
        img.src = bundle.image;
        img.alt = bundle.name;
        img.loading = "lazy";
        const body = el("div", "bundle-body");
        body.append(el("h3", null, bundle.name));
        body.appendChild(el("p", "muted", selector ? `${bundle.cart.reduce((sum, item) => sum + item.qty, 0)} chai 330ml` : bundle.description));
        const price = el("div", "price-row");
        price.append(el("span", "price", money(bundle.price)), el("span", "compare", money(bundle.compareAt)));
        const add = el("button", selector ? "btn bundle-select" : "btn btn-primary btn-wide", selector ? "Chọn combo" : "Thêm combo");
        add.type = "button";
        add.addEventListener("click", () => addBundle(bundle, img));
        body.append(price, add);
        card.append(img, body);
        grid.appendChild(card);
      });
      target.appendChild(grid);
    });
  };

  const renderProcess = () => {
    const target = $("[data-render='process']");
    if (!target) return;
    target.innerHTML = "";
    const grid = el("div", "process-grid");
    state.data.process.forEach((step, index) => {
      const card = el("article", "process-card");
      card.style.setProperty("--step-delay", `${index * 140}ms`);
      const visual = el("div", "process-visual");
      const image = el("img");
      image.src = step.image;
      image.alt = "";
      image.loading = "lazy";
      visual.append(image, el("span", "process-number", step.number || String(index + 1).padStart(2, "0")));
      const copy = el("div", "process-copy");
      copy.append(el("h3", null, step.title), el("p", null, step.body));
      card.append(visual, copy);
      grid.appendChild(card);
    });
    target.appendChild(grid);
  };

  const bindReveal = () => {
    const nodes = $$(".reveal");
    if (!nodes.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.14 });
    nodes.forEach((node) => observer.observe(node));
  };

  const renderPosts = () => {
    $$("[data-render='posts']").forEach((target) => {
      const limit = Number(target.dataset.limit || 0);
      const posts = limit ? state.data.posts.slice(0, limit) : state.data.posts;
      target.innerHTML = "";
      const grid = el("div", "blog-grid");
      posts.forEach((post) => {
        const card = el("article", "post-card");
        const link = el("a");
        link.href = `pages/blog/post.html?id=${post.id}`;
        const img = el("img");
        img.src = post.image;
        img.alt = post.title;
        img.loading = "lazy";
        link.appendChild(img);
        const body = el("div", "post-body");
        body.append(el("span", "product-meta", post.date), el("h3", null, post.title), el("p", "muted", post.excerpt));
        const more = el("a", "quick-link", "Đọc bài");
        more.href = `pages/blog/post.html?id=${post.id}`;
        body.appendChild(more);
        card.append(link, body);
        grid.appendChild(card);
      });
      target.appendChild(grid);
    });
  };

  const renderProductDetail = () => {
    const target = $("[data-render='product-detail']");
    if (!target) return;
    const id = new URLSearchParams(location.search).get("id") || state.data.products[0].id;
    const product = productById(id) || state.data.products[0];
    document.title = `${product.name} | YunCha`;
    target.innerHTML = "";
    const layout = el("section", "section");
    const grid = el("div", "container split");
    const media = el("div", "split-media");
    const img = el("img");
    img.src = product.image;
    img.alt = product.name;
    media.appendChild(img);
    const copy = el("div");
    copy.append(el("h1", null, product.name), el("p", "muted", product.description));
    const price = el("div", "price-row");
    price.appendChild(el("span", "price", money(product.price)));
    if (product.compareAt) price.appendChild(el("span", "compare", money(product.compareAt)));
    const list = el("ul", "check-list");
    product.notes.forEach((note) => list.appendChild(el("li", null, note)));
    const add = el("button", "btn btn-primary", "Thêm vào giỏ");
    add.type = "button";
    add.addEventListener("click", () => addToCart(product.id, img));
    copy.append(price, list, add, el("p", "muted", product.ingredients), el("p", "muted", product.storage));
    grid.append(media, copy);
    layout.appendChild(grid);
    target.appendChild(layout);
  };

  const renderPostDetail = () => {
    const target = $("[data-render='post-detail']");
    if (!target) return;
    const id = new URLSearchParams(location.search).get("id") || state.data.posts[0].id;
    const post = state.data.posts.find((item) => item.id === id) || state.data.posts[0];
    document.title = `${post.title} | YunCha`;
    target.innerHTML = "";
    const article = el("article", "section");
    const wrap = el("div", "container");
    const head = el("div", "section-head");
    const published = el("time", "post-meta", post.date);
    published.dateTime = post.date;
    head.append(el("h1", null, post.title), published, el("p", null, post.excerpt));
    const image = el("img");
    image.src = post.image;
    image.alt = post.title;
    image.loading = "lazy";
    image.style.borderRadius = "var(--radius)";
    image.style.marginBottom = "28px";
    const body = el("div", "section-head");
    post.body.forEach((paragraph) => body.appendChild(el("p", null, paragraph)));
    wrap.append(head, image, body);
    article.appendChild(wrap);
    target.appendChild(article);
  };

  const renderPolicy = () => {
    const target = $("[data-render='policy']");
    if (!target) return;
    const key = target.dataset.policy || "terms";
    const policy = state.data.policies[key] || state.data.policies.terms;
    document.title = `${policy.title} | YunCha`;
    target.innerHTML = "";
    const card = el("div", "container section");
    const inner = el("div", "policy-card");
    inner.append(el("h1", null, policy.title));
    const list = el("ul", "check-list");
    policy.items.forEach((item) => list.appendChild(el("li", null, item)));
    inner.appendChild(list);
    card.appendChild(inner);
    target.appendChild(card);
  };

  const renderSources = () => {
    const target = $("[data-render='sources']");
    if (!target) return;
    target.innerHTML = "";
    const list = el("div", "source-list");
    state.data.sources.forEach((source) => {
      const a = el("a", null, source.label);
      a.href = source.url;
      a.target = "_blank";
      a.rel = "noopener";
      list.appendChild(a);
    });
    target.appendChild(list);
  };

  const pulseCart = () => {
    const cart = $(".cart-toggle");
    if (!cart) return;
    clearTimeout(pulseCart.timer);
    cart.classList.remove("is-receiving");
    requestAnimationFrame(() => cart.classList.add("is-receiving"));
    pulseCart.timer = window.setTimeout(() => cart.classList.remove("is-receiving"), 520);
  };

  const animateToCart = (sourceImage) => {
    const cartTarget = $(".cart-toggle .header-action__icon-wrap");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!sourceImage || !cartTarget || reduceMotion || typeof sourceImage.animate !== "function") {
      pulseCart();
      return;
    }

    const sourceRect = sourceImage.getBoundingClientRect();
    const targetRect = cartTarget.getBoundingClientRect();
    const sourceVisible = sourceRect.bottom > 0 && sourceRect.top < window.innerHeight && sourceRect.right > 0 && sourceRect.left < window.innerWidth;
    if (!sourceVisible || !targetRect.width) {
      pulseCart();
      return;
    }

    const size = Math.min(104, sourceRect.width, sourceRect.height);
    const startX = sourceRect.left + sourceRect.width / 2 - size / 2;
    const startY = sourceRect.top + sourceRect.height / 2 - size / 2;
    const endX = targetRect.left + targetRect.width / 2 - size / 2;
    const endY = targetRect.top + targetRect.height / 2 - size / 2;
    const deltaX = endX - startX;
    const deltaY = endY - startY;
    const flyer = sourceImage.cloneNode();
    flyer.className = "cart-flyer";
    flyer.removeAttribute("loading");
    flyer.setAttribute("aria-hidden", "true");
    Object.assign(flyer.style, {
      left: `${startX}px`,
      top: `${startY}px`,
      width: `${size}px`,
      height: `${size}px`
    });
    document.body.appendChild(flyer);

    const animation = flyer.animate([
      { transform: "translate3d(0, 0, 0) scale(.82)", opacity: 0 },
      { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1, offset: .12 },
      {
        transform: `translate3d(${deltaX * .52}px, ${deltaY * .48 - 90}px, 0) scale(.68) rotate(5deg)`,
        opacity: 1,
        offset: .58
      },
      { transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(.12) rotate(10deg)`, opacity: .2 }
    ], {
      duration: 760,
      easing: "cubic-bezier(.22, .75, .2, 1)",
      fill: "forwards"
    });

    const finish = () => {
      flyer.remove();
      pulseCart();
    };
    animation.addEventListener("finish", finish, { once: true });
    animation.addEventListener("cancel", () => flyer.remove(), { once: true });
  };

  const addToCart = (id, sourceImage) => {
    const product = productById(id);
    if (!product) return;
    const found = state.cart.find((item) => item.id === id);
    if (found) found.qty = Math.min(found.qty + 1, 99);
    else state.cart.push({ id, qty: 1 });
    save();
    updateCartUI();
    animateToCart(sourceImage);
    showToast(`Đã thêm ${product.shortName} vào giỏ.`);
  };

  const addBundle = (bundle, sourceImage) => {
    (bundle.cart || []).forEach((entry) => {
      const product = productById(entry.id);
      if (!product) return;
      const found = state.cart.find((item) => item.id === entry.id);
      if (found) found.qty = Math.min(found.qty + entry.qty, 99);
      else state.cart.push({ id: entry.id, qty: entry.qty });
    });
    save();
    updateCartUI();
    animateToCart(sourceImage);
    showToast(`Đã thêm ${bundle.name}. Bạn có thể chỉnh số lượng trong giỏ hàng.`);
  };

  const toggleWishlist = (id) => {
    if (state.wishlist.includes(id)) state.wishlist = state.wishlist.filter((item) => item !== id);
    else state.wishlist.push(id);
    save();
    renderProducts();
    renderWishlist();
    showToast(state.wishlist.includes(id) ? "Đã lưu sản phẩm." : "Đã bỏ lưu sản phẩm.");
  };

  const changeQty = (id, delta) => {
    const item = state.cart.find((entry) => entry.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) state.cart = state.cart.filter((entry) => entry.id !== id);
    save();
    updateCartUI();
  };

  const removeCart = (id) => {
    state.cart = state.cart.filter((item) => item.id !== id);
    save();
    updateCartUI();
  };

  const cartItemNode = (item) => {
    const product = productById(item.id);
    if (!product) return null;
    const row = el("div", "cart-item");
    const img = el("img");
    img.src = product.image;
    img.alt = product.name;
    const info = el("div");
    info.append(el("strong", null, product.shortName), el("div", "muted", money(product.price)));
    const qty = el("div", "qty");
    const dec = el("button", null, "-");
    dec.type = "button";
    dec.setAttribute("aria-label", "Giảm số lượng");
    dec.addEventListener("click", () => changeQty(product.id, -1));
    const count = el("span", null, String(item.qty));
    const inc = el("button", null, "+");
    inc.type = "button";
    inc.setAttribute("aria-label", "Tăng số lượng");
    inc.addEventListener("click", () => changeQty(product.id, 1));
    qty.append(dec, count, inc);
    info.appendChild(qty);
    const remove = el("button", "quick-link remove", "Xóa");
    remove.type = "button";
    remove.addEventListener("click", () => removeCart(product.id));
    row.append(img, info, remove);
    return row;
  };

  const renderCartList = (target) => {
    target.innerHTML = "";
    if (!state.cart.length) {
      const empty = el("div", "empty-state");
      empty.append(el("h3", null, "Giỏ hàng đang trống"), el("p", "muted", "Hãy chọn một vị kombucha để bắt đầu."));
      const shop = el("a", "btn btn-primary", "Mua ngay");
      shop.href = "pages/shop.html";
      empty.appendChild(shop);
      target.appendChild(empty);
      return;
    }
    const list = el("div", "cart-list");
    state.cart.forEach((item) => {
      const node = cartItemNode(item);
      if (node) list.appendChild(node);
    });
    target.appendChild(list);
  };

  const renderSummary = (target) => {
    target.innerHTML = "";
    const total = cartTotal();
    const shipping = total >= state.data.brand.freeShipAt || total === 0 ? 0 : 25000;
    const wrap = el("div", "summary");
    wrap.append(summaryRow("Tạm tính", money(total)));
    wrap.append(summaryRow("Vận chuyển", shipping ? money(shipping) : "0d"));
    wrap.append(summaryRow("Tổng", money(total + shipping), true));
    const checkout = el("a", "btn btn-primary btn-wide", "Thanh toán");
    checkout.href = "pages/checkout.html";
    wrap.appendChild(checkout);
    target.appendChild(wrap);
  };

  const summaryRow = (label, value, total) => {
    const row = el("div", total ? "summary-row total" : "summary-row");
    row.append(el("span", null, label), el("strong", null, value));
    return row;
  };

  const renderCartPage = () => {
    const list = $("[data-render='cart-list']");
    const summary = $("[data-render='cart-summary']");
    if (list) renderCartList(list);
    if (summary) renderSummary(summary);
  };

  const renderWishlist = () => {
    const target = $("[data-render='wishlist']");
    if (!target) return;
    target.innerHTML = "";
    const products = state.data.products.filter((product) => state.wishlist.includes(product.id));
    if (!products.length) {
      target.appendChild(el("div", "empty-state", "Chưa có sản phẩm yêu thích."));
      return;
    }
    const grid = el("div", "product-grid");
    products.forEach((product) => grid.appendChild(productCard(product)));
    target.appendChild(grid);
  };

  const injectCartDrawer = () => {
    if ($("#cartDrawer")) return;
    const overlay = el("div", "drawer-overlay");
    overlay.id = "drawerOverlay";
    overlay.addEventListener("click", closeCart);
    const drawer = el("aside", "cart-drawer");
    drawer.id = "cartDrawer";
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-label", "Giỏ hàng");
    const head = el("div", "drawer-head");
    head.appendChild(el("strong", null, "Giỏ hàng"));
    const close = el("button", "icon-btn", "×");
    close.type = "button";
    close.setAttribute("aria-label", "Đóng giỏ hàng");
    close.addEventListener("click", closeCart);
    head.appendChild(close);
    const body = el("div", "drawer-body");
    body.id = "drawerCartList";
    const foot = el("div", "drawer-foot");
    foot.id = "drawerCartSummary";
    drawer.append(head, body, foot);
    document.body.append(overlay, drawer);
  };

  const openCart = () => {
    injectCartDrawer();
    updateCartUI();
    $("#drawerOverlay").classList.add("is-open");
    $("#cartDrawer").classList.add("is-open");
    document.body.classList.add("cart-open");
  };

  const closeCart = () => {
    $("#drawerOverlay")?.classList.remove("is-open");
    $("#cartDrawer")?.classList.remove("is-open");
    document.body.classList.remove("cart-open");
  };

  const updateCartUI = () => {
    $$(".cart-count").forEach((node) => {
      node.textContent = String(cartCount());
    });
    const drawerList = $("#drawerCartList");
    const drawerSummary = $("#drawerCartSummary");
    if (drawerList) renderCartList(drawerList);
    if (drawerSummary) renderSummary(drawerSummary);
    renderCartPage();
  };

  const bindCheckout = () => {
    const form = $("#checkoutForm");
    if (!form) return;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      showToast("Đã ghi nhận thông tin. YunCha sẽ liên hệ xác nhận đơn.");
    });
  };

  const bindKeys = () => {
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeCart();
        closeMenu();
      }
    });
  };

  const init = async () => {
    state.cart = safeLoad("yuncha_cart", []).filter((item) => item && typeof item.id === "string" && Number.isFinite(Number(item.qty)));
    state.wishlist = safeLoad("yuncha_wishlist", []).filter((id) => typeof id === "string");
    state.data = await loadJson();
    renderHeader();
    renderFooter();
    renderHero();
    renderStats();
    renderProducts();
    renderBundles();
    renderProcess();
    renderPosts();
    renderProductDetail();
    renderPostDetail();
    renderPolicy();
    renderSources();
    renderCartPage();
    renderWishlist();
    bindCheckout();
    bindKeys();
    bindReveal();
    updateCartUI();
  };

  document.addEventListener("DOMContentLoaded", () => {
    init().catch((error) => {
      console.error(error);
      const main = $("#main");
      if (main) main.prepend(el("div", "container empty-state", "Không tải được dữ liệu. Vui lòng thử lại."));
    });
  });
})();
