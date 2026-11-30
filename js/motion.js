const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function observeRevealElements(root = document) {
  if (reducedMotion.matches) {
    if (root instanceof HTMLElement && root.matches("[data-reveal]")) {
      root.classList.add("is-visible");
    }
    root.querySelectorAll("[data-reveal]").forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.12
  });

  if (root instanceof HTMLElement && root.matches("[data-reveal]:not(.is-visible)")) {
    revealObserver.observe(root);
  }
  root.querySelectorAll("[data-reveal]:not(.is-visible)").forEach((element) => {
    revealObserver.observe(element);
  });
}

document.documentElement.classList.add("motion-ready");

observeRevealElements();

const revealObserver = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    mutation.addedNodes.forEach((node) => {
      if (!(node instanceof HTMLElement)) return;
      observeRevealElements(node);
    });
  });
});

revealObserver.observe(document.body, { childList: true, subtree: true });

reducedMotion.addEventListener("change", () => {
  if (!reducedMotion.matches) return;
  document.querySelectorAll("[data-reveal]").forEach((element) => {
    element.classList.add("is-visible");
  });
});
