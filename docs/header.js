// Keep native hash navigation clear of the header after wrapping or font changes.
(() => {
  const bar = document.querySelector("body > header");
  function measure() {
    document.documentElement.style.setProperty("--header-height", bar.offsetHeight + "px");
  }
  measure();
  new ResizeObserver(measure).observe(bar);
})();
