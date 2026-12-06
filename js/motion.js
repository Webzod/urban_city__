(() => {
  const sectionLinks = Array.from(
    document.querySelectorAll('.mobile-bottom-nav a[href^="#"]'),
  )
    .map((link) => ({
      link,
      section: document.getElementById(link.hash.slice(1)),
    }))
    .filter((entry) => entry.section);

  if (sectionLinks.length) {
    let updateFrame = 0;
    const updateCurrentSection = () => {
      updateFrame = 0;
      const marker = window.innerHeight * 0.34;
      let current = sectionLinks[0];

      sectionLinks.forEach((entry) => {
        if (entry.section.getBoundingClientRect().top <= marker) current = entry;
      });

      sectionLinks.forEach(({ link }) => {
        if (link === current.link) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
    };
    const scheduleUpdate = () => {
      if (updateFrame) return;
      updateFrame = window.requestAnimationFrame(updateCurrentSection);
    };

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);
    updateCurrentSection();
  }

  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) return;

  const selector = [
    ".hero-content",
    ".hero-visual",
    ".section-header",
    ".explorer-top",
    ".catalog-card",
    ".product-card",
    ".identity-copy",
    ".feature-box",
    ".online-shipping-card",
    ".contact-left",
    ".contact-form-card",
  ].join(",");
  const observed = new WeakSet();
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -24px 0px" },
  );

  const observeElement = (element) => {
    if (observed.has(element)) return;
    observed.add(element);
    element.classList.add("motion-reveal");
    revealObserver.observe(element);
  };

  const scan = (root) => {
    if (root instanceof Element && root.matches(selector)) observeElement(root);
    if (root.querySelectorAll) {
      root.querySelectorAll(selector).forEach(observeElement);
    }
  };

  scan(document);

  const grids = document.querySelectorAll(".catalogs-grid, .products-grid");
  if (!grids.length || !("MutationObserver" in window)) return;

  const contentObserver = new MutationObserver((records) => {
    records.forEach((record) => {
      record.addedNodes.forEach((node) => {
        if (node instanceof Element) scan(node);
      });
    });
  });

  grids.forEach((grid) => contentObserver.observe(grid, { childList: true }));
})();
