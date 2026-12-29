(function () {
  "use strict";

  const PACKAGES = {
    starter: {
      badge: "Starter", period: "7 Hari", prefix: "Rp",
      anchorPrefix: "Rp", anchorPrice: 180000, price: 150000,
      discount: "Hemat 17%", promoSub: "Harga promo terbatas",
      savings: "Hemat Rp30.000 — kuota mingguan terbatas",
      desc: "Setup Ads, Riset Hook, 2 Variasi Creative, Script Balasan WA (ad spend & pajak terpisah).",
      waLabel: "Starter Test (7 Hari) — Rp150.000"
    },
    growth: {
      badge: "Growth", period: "30 Hari", prefix: "Rp",
      anchorPrefix: "Rp", anchorPrice: 550000, price: 450000,
      discount: "Hemat 18%", promoSub: "Retainer bulanan",
      savings: "Hemat Rp100.000 — laporan rutin",
      desc: "Optimasi mingguan, rotasi hingga 4 variasi creative, laporan performa rutin (tersedia opsi tiered fee 10%-15%).",
      waLabel: "Growth Retainer (30 Hari) — Rp450.000"
    },
    bundle: {
      badge: "Add-on", period: "Spotlight", prefix: "+Rp",
      anchorPrefix: "+Rp", anchorPrice: 140000, price: 100000,
      discount: "Hemat 29%", promoSub: "Tambahan sorotan brand",
      savings: "Hemat Rp40.000 — 1 konten feature",
      desc: "Tambahan 1 konten feature/sorotan brand di kanal Start Up Talk.",
      waLabel: "Bundle Spotlight (Add-on) — +Rp100.000"
    }
  };

  const WA_NUMBER = "6285971762555";
  const TAB_ORDER = ["starter", "growth", "bundle"];

  const welcome = document.getElementById("welcome");
  const drawer = document.getElementById("drawer");
  const drawerOverlay = document.getElementById("drawerOverlay");
  const menuBtn = document.getElementById("menuBtn");
  const drawerClose = document.getElementById("drawerClose");
  const drawerLinks = Array.from(document.querySelectorAll(".drawer-link"));
  const pages = Array.from(document.querySelectorAll(".page"));

  const tabs = Array.from(document.querySelectorAll(".tab"));
  const tabIndicator = document.getElementById("tabIndicator");
  const packageCard = document.getElementById("packageCard");

  const promoPill = document.getElementById("promoPill");
  const promoSub = document.getElementById("promoSub");
  const anchorPriceEl = document.getElementById("anchorPrice");
  const strikeLine = document.getElementById("strikeLine");
  const priceValueEl = document.getElementById("priceValue");
  const pricePrefixEl = document.getElementById("pricePrefix");
  const savingsNoteEl = document.getElementById("savingsNote");
  const packagePeriodEl = document.getElementById("packagePeriod");
  const packageBadgeEl = document.getElementById("packageBadge");
  const packageDescEl = document.getElementById("packageDesc");
  const ctaMain = document.getElementById("ctaMain");

  let activePackage = "starter";
  let rollRaf = null;

  function hideWelcome() {
    welcome.classList.add("is-hidden");
    welcome.setAttribute("aria-hidden", "true");
    document.body.classList.remove("welcome-open");
    setTimeout(function () { welcome.style.display = "none"; }, 750);
  }
  function initWelcome() {
    document.body.classList.add("welcome-open");
    const shown = sessionStorage.getItem("gd_welcomed");
    if (shown) {
      setTimeout(hideWelcome, 500);
    } else {
      sessionStorage.setItem("gd_welcomed", "1");
      setTimeout(hideWelcome, 2100);
    }
  }
  welcome.addEventListener("click", hideWelcome);

  function openDrawer() {
    drawer.classList.add("is-open");
    drawerOverlay.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    drawerOverlay.setAttribute("aria-hidden", "false");
    menuBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("drawer-open");
  }
  function closeDrawer() {
    drawer.classList.remove("is-open");
    drawerOverlay.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    drawerOverlay.setAttribute("aria-hidden", "true");
    menuBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("drawer-open");
  }
  menuBtn.addEventListener("click", openDrawer);
  drawerClose.addEventListener("click", closeDrawer);
  drawerOverlay.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && drawer.classList.contains("is-open")) closeDrawer();
  });

  function getRoute() {
    const hash = window.location.hash.replace(/^#\/?/, "");
    return hash.split("?")[0] || "beranda";
  }
  function showPage(route) {
    const target = document.getElementById("page-" + route);
    if (!target) return false;
    pages.forEach(function (page) {
      const isActive = page.dataset.page === route;
      page.classList.toggle("is-active", isActive);
      page.setAttribute("aria-hidden", isActive ? "false" : "true");
    });
    drawerLinks.forEach(function (link) {
      link.classList.toggle("is-current", link.dataset.route === route);
    });
    window.scrollTo({ top: 0, behavior: "auto" });
    closeDrawer();
    refreshReveals();
    return true;
  }
  function handleRoute() {
    const route = getRoute();
    if (!showPage(route)) window.location.hash = "#/beranda";
  }
  window.addEventListener("hashchange", handleRoute);

  function formatNumber(n) {
    return Math.round(n).toLocaleString("id-ID");
  }

  function runPromoAnimation(pkg) {
    if (rollRaf) cancelAnimationFrame(rollRaf);

    anchorPriceEl.textContent = pkg.anchorPrefix + formatNumber(pkg.anchorPrice);
    anchorPriceEl.classList.add("is-old");

    strikeLine.classList.remove("is-striking");
    void strikeLine.offsetWidth;
    strikeLine.classList.add("is-striking");

    packageCard.classList.remove("is-sweeping");
    void packageCard.offsetWidth;
    packageCard.classList.add("is-sweeping");

    promoPill.classList.remove("is-pop");
    void promoPill.offsetWidth;
    promoPill.classList.add("is-pop");

    const el = priceValueEl;
    el.classList.remove("is-revealed");
    el.classList.add("is-rolling");

    const start = performance.now();
    const duration = 680;
    const scrambleChars = "0123456789";
    const target = pkg.price;

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      if (progress < 0.72) {
        const targetStr = formatNumber(target);
        let scrambled = "";
        for (let i = 0; i < targetStr.length; i++) {
          const ch = targetStr[i];
          scrambled += ch === "." ? "." : scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
        }
        el.textContent = scrambled;
      } else {
        el.textContent = formatNumber(target * eased);
      }

      if (progress < 1) {
        rollRaf = requestAnimationFrame(frame);
      } else {
        el.textContent = formatNumber(target);
        el.classList.remove("is-rolling");
        el.classList.add("is-revealed");
        rollRaf = null;
      }
    }
    rollRaf = requestAnimationFrame(frame);

    setTimeout(function () { promoPill.classList.remove("is-pop"); }, 500);
  }

  function buildWaLink(pkgKey) {
    const pkg = PACKAGES[pkgKey];
    const text = "Halo Start Up Talk Growth Desk, saya ingin memilih paket " + pkg.waLabel + ". Mohon info langkah selanjutnya. Terima kasih.";
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
  }

  function updatePackage(pkgKey, animate) {
    const pkg = PACKAGES[pkgKey];
    if (!pkg) return;
    activePackage = pkgKey;

    packagePeriodEl.textContent = pkg.period;
    packageBadgeEl.textContent = pkg.badge;
    packageDescEl.textContent = pkg.desc;
    pricePrefixEl.textContent = pkg.prefix;
    promoPill.textContent = pkg.discount;
    promoSub.textContent = pkg.promoSub;
    savingsNoteEl.textContent = pkg.savings;
    ctaMain.href = buildWaLink(pkgKey);

    if (animate) {
      runPromoAnimation(pkg);
    } else {
      anchorPriceEl.textContent = pkg.anchorPrefix + formatNumber(pkg.anchorPrice);
      anchorPriceEl.classList.add("is-old");
      strikeLine.classList.add("is-striking");
      priceValueEl.textContent = formatNumber(pkg.price);
      priceValueEl.classList.add("is-revealed");
    }

    tabs.forEach(function (tab) {
      const isActive = tab.dataset.package === pkgKey;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    const idx = TAB_ORDER.indexOf(pkgKey);
    tabIndicator.style.transform = "translateX(" + (idx * 100) + "%)";
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      const pkgKey = tab.dataset.package;
      if (pkgKey === activePackage) return;
      updatePackage(pkgKey, true);
    });
  });

  let revealObserver = null;
  function initRevealObserver() {
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    document.querySelectorAll(".reveal").forEach(function (el) { revealObserver.observe(el); });
  }
  function refreshReveals() {
    const activePage = document.querySelector(".page.is-active");
    if (!activePage) return;
    activePage.querySelectorAll(".reveal:not(.is-visible)").forEach(function (el) {
      el.classList.remove("is-visible");
      if (revealObserver) revealObserver.observe(el);
    });
  }

  function init() {
    initWelcome();
    updatePackage("starter", false);
    setTimeout(function () { runPromoAnimation(PACKAGES.starter); }, 650);
    if (!window.location.hash) window.location.hash = "#/beranda";
    else handleRoute();
    initRevealObserver();
  }

  const scrollBtn = document.getElementById("scrollToPaket");
  if (scrollBtn) {
    scrollBtn.addEventListener("click", function () {
      const target = document.getElementById("sectionPaket");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
  init();
})();
