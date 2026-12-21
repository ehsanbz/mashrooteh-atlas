// Keep native hash navigation clear of the header after wrapping or font changes.
(() => {
  const bar = document.querySelector("body > header");
  function measure() {
    document.documentElement.style.setProperty("--header-height", bar.offsetHeight + "px");
  }
  measure();
  new ResizeObserver(measure).observe(bar);

  const home = document.getElementById("story") ? "" : "index.html";
  const catalog = "history-index.html?view=";
  const routes = [
    ["شخصیت‌ها", [
      ["چهره‌های منتخب", home+"#people"],
      ["جست‌وجوی شخصیت‌ها", catalog+"people#index"],
      ["شبکهٔ روابط و خاندان‌ها", home+"#relations"]
    ]],
    ["پنج تالار مشروطه", [
      ["۱ · زمینه‌های قانون‌خواهی", home+"#hall-roots"],
      ["۲ · از عدالتخانه تا مجلس", home+"#hall-assembly"],
      ["۳ · مجلس اول و کشاکش قانون", home+"#hall-first"],
      ["۴ · استبداد صغیر و مقاومت", home+"#hall-resistance"],
      ["۵ · مجلس دوم و بحران استقلال", home+"#hall-second"]
    ]],
    ["رویدادها و منابع", [
      ["نوار زمان", home+"#timeline"],
      ["نقشهٔ رویدادها", home+"#explore"],
      ["نمایهٔ رویدادها", catalog+"events#index"],
      ["اسناد و منابع تاریخی", home+"#sources"],
      ["قسمت‌های پادکست", "https://majera.xyz/podcasts/mashruteh/"],
      ["روش ارجاع و پوشش منابع", "history-index.html#method"]
    ]]
  ];
  const directory = document.createElement("section");
  directory.id = "site-map";
  directory.className = "wrap section";
  directory.innerHTML = '<h2>نقشهٔ سایت</h2><nav class="route-grid" aria-label="نقشهٔ سایت"></nav>';
  const grid = directory.querySelector("nav");
  for (const [heading, links] of routes) {
    const column = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = heading;
    column.append(title);
    for (const [label, url] of links) {
      const a = document.createElement("a");
      a.textContent = label;
      a.href = url;
      column.append(a);
    }
    grid.append(column);
  }
  document.querySelector("footer").before(directory);
  const modal = document.createElement("dialog");
  if (!modal.showModal) return;
  modal.className = "site-dialog";
  modal.setAttribute("aria-labelledby","map-title");
  modal.innerHTML = '<div class="map-bar"><h2 id="map-title">نقشهٔ سایت</h2><button type="button" autofocus>بستن ×</button></div>';
  modal.append(grid.cloneNode(true));
  document.body.append(modal);
  const opener = bar.querySelector(".menu-jump");
  opener.setAttribute("aria-haspopup","dialog");
  opener.addEventListener("click",event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    modal.showModal();
    modal.scrollTop = 0;
  });
  modal.addEventListener("click",event => {
    if (event.target.closest("button,a") || event.target === modal) modal.close();
  });
})();
