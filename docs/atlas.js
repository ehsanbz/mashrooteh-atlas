const historySource = "https://www.iranicaonline.org/articles/constitutional-revolution-ii/";
const lawSource = "https://www.iranicaonline.org/articles/constitutional-revolution-iii/";
const cities = {
  "تهران": [51.39, 35.69], "تبریز": [46.29, 38.08], "رشت": [49.58, 37.28],
  "اصفهان": [51.67, 32.65]
};

const events = [
  ["sugar", "۱۲ دسامبر ۱۹۰۵", "تهران", 0, "فلک کردن بازرگانان قند", "تنبیه چند بازرگان به دستور حاکم تهران، پس از بالا رفتن بهای قند، اعتراض بازار و گروهی از علما را برانگیخت. گروهی از معترضان در شاه عبدالعظیم بست نشستند و خواستار عدالتخانه شدند.", "علاءالدوله، بهبهانی، طباطبایی", 19],
  ["bast", "ژوئیهٔ ۱۹۰۶", "تهران", 0, "مهاجرت به قم و بست‌نشینی در سفارت", "با بالا گرفتن اعتراض‌ها، جمعی از علما تهران را به مقصد قم ترک کردند. هم‌زمان گروهی از بازاریان و دیگر معترضان در سفارت بریتانیا بست نشستند و مطالبهٔ مجلس قوت گرفت.", "بهبهانی، طباطبایی", 21],
  ["decree", "اوت ۱۹۰۶", "تهران", 0, "فرمان تشکیل مجلس", "مظفرالدین‌شاه در پی اعتراض‌ها فرمان تشکیل مجلس را صادر کرد. پس از آن نظام‌نامهٔ انتخابات نوشته شد و مقدمات گشایش مجلس فراهم آمد.", "مظفرالدین‌شاه", 21],
  ["first", "۷ اکتبر ۱۹۰۶", "تهران", 1, "گشایش مجلس اول", "نخستین مجلس شورای ملی گشایش یافت. نمایندگان دربارهٔ حدود اختیار مجلس و دولت و تدوین قانون اساسی وارد بحث شدند.", "صنیع‌الدوله، مظفرالدین‌شاه", 22],
  ["law", "۳۰ دسامبر ۱۹۰۶", "تهران", 1, "امضای قانون اساسی", "مظفرالدین‌شاه قانون اساسی را امضا کرد. این متن ۵۱ ماده داشت و بخش بزرگی از آن به ساختار و اختیارات مجلس می‌پرداخت.", "مظفرالدین‌شاه", 24, lawSource],
  ["anjoman", "فوریهٔ ۱۹۰۷", "تبریز", 1, "فشار انجمن تبریز برای شناسایی مشروطه", "اختلاف بر سر تعریف حکومت و اختیارات مجلس در تبریز به اعتراض انجامید. در پی فشارها فرمانی صادر شد که حکومت را مشروطه خواند.", "تقی‌زاده، انجمن تبریز، محمدعلی‌شاه", 26],
  ["agreement", "۳۱ اوت ۱۹۰۷", "تهران", 1, "قرارداد ۱۹۰۷ روس و بریتانیا", "روسیه و بریتانیا بیرون از ایران قراردادی بستند که برای منافع دو قدرت در ایران حوزه‌هایی تعریف می‌کرد. نشان تهران محل بازتاب سیاسی قرارداد را نشان می‌دهد.", "روسیه، بریتانیا", 32],
  ["supplement", "اکتبر ۱۹۰۷", "تهران", 1, "امضای متمم قانون اساسی", "متمم، فصل‌هایی دربارهٔ حقوق ملت، تفکیک قوا، سلطنت و دستگاه قضایی افزود. نقش مذهب در نظم حقوقی از موضوع‌های اصلی اختلاف بر سر متن بود.", "محمدعلی‌شاه، شیخ فضل‌الله نوری", 33, lawSource],
  ["coup", "۲۳ ژوئن ۱۹۰۸", "تهران", 2, "به توپ بستن مجلس", "به فرمان محمدعلی‌شاه، بریگاد قزاق به مجلس حمله کرد. مجلس اول تعطیل شد و دورهٔ استبداد صغیر آغاز شد.", "محمدعلی‌شاه، لیاخوف"],
  ["tabriz", "۱۹۰۸ تا ۱۹۰۹", "تبریز", 2, "مقاومت تبریز", "پس از تعطیلی مجلس، مقاومت مشروطه‌خواهان در تبریز ادامه یافت. ستارخان و باقرخان از چهره‌های اصلی مقاومت در دورهٔ محاصره بودند.", "ستارخان، باقرخان"],
  ["isfahan", "ژانویهٔ ۱۹۰۹", "اصفهان", 2, "پیروزی مشروطه‌خواهان در اصفهان", "نیروهای بختیاری و متحدان محلی آنان در اصفهان بر حاکمیت هوادار شاه غلبه کردند. اصفهان یکی از کانون‌های بازگشت مشروطه شد.", "صمصام‌السلطنه، سردار اسعد"],
  ["rasht", "فوریهٔ ۱۹۰۹", "رشت", 2, "خیزش مشروطه‌خواهان گیلان", "مشروطه‌خواهان در رشت قدرت گرفتند. حرکت نیروهای گیلان به‌سوی پایتخت با حرکت بختیاری‌ها از جنوب هم‌زمان شد.", "سپهدار تنکابنی، یپرم‌خان"],
  ["restored", "ژوئیهٔ ۱۹۰۹", "تهران", 2, "فتح تهران و بازگشت مشروطه", "نیروهای مشروطه‌خواه از گیلان و اصفهان به تهران رسیدند. محمدعلی‌شاه از سلطنت خلع شد و احمدمیرزا در خردسالی به سلطنت رسید.", "محمدعلی‌شاه، احمدشاه، سردار اسعد، سپهدار تنکابنی"],
  ["second", "نوامبر ۱۹۰۹", "تهران", 3, "گشایش مجلس دوم", "با بازگشایی مجلس، اختلاف‌ها در قالب تشکل‌ها و فراکسیون‌های پارلمانی دنبال شد. مسئلهٔ مالیه و مداخلهٔ قدرت‌های خارجی همچنان در مرکز سیاست بود.", "تقی‌زاده، مجلس دوم"],
  ["ultimatum", "دسامبر ۱۹۱۱", "تهران", 3, "اولتیماتوم روسیه و انحلال مجلس دوم", "در پی اولتیماتوم روسیه برای برکناری مورگان شوستر و تشدید فشار خارجی، مجلس دوم منحل شد. این رویداد پایان بازهٔ اصلی این اطلس است.", "مورگان شوستر، روسیه"]
].map(([id, date, city, phase, title, description, people, episode, source = historySource]) =>
  ({id, date, city, phase, title, description, people, episode, source}));

const portraits = [
  ["مظفرالدین‌شاه", "شاه قاجار هنگام صدور فرمان تشکیل مجلس و امضای قانون اساسی."],
  ["طباطبایی", "از عالمان فعال در پیگیری خواست عدالتخانه و تشکیل مجلس."],
  ["بهبهانی", "از رهبران مذهبی اعتراض‌های منتهی به تشکیل مجلس اول."],
  ["تقی‌زاده", "نمایندهٔ تبریز در مجلس اول و از چهره‌های پارلمانی دورهٔ مشروطه."],
  ["شیخ فضل‌الله نوری", "از علمای حاضر در مناقشه دربارهٔ نسبت قانون اساسی و شریعت."],
  ["محمدعلی‌شاه", "شاه قاجار در دورهٔ تعطیلی مجلس اول که پس از فتح تهران خلع شد."],
  ["ستارخان", "از رهبران مقاومت مشروطه‌خواهان تبریز در استبداد صغیر."],
  ["باقرخان", "از چهره‌های برجستهٔ مقاومت تبریز در کنار ستارخان."],
  ["سردار اسعد", "از رهبران بختیاری در حرکت مشروطه‌خواهان به تهران."],
  ["سپهدار تنکابنی", "از رهبران نیروهای مشروطه‌خواه گیلان در فتح تهران."],
  ["یپرم‌خان", "از فعالان مشروطه‌خواه گیلان و از فرماندهان نیروهای فاتح تهران."],
  ["مورگان شوستر", "مستشار مالی آمریکایی که برکناری‌اش از خواسته‌های اولتیماتوم روسیه بود."]
];

const get = id => document.getElementById(id);
const search = get("search");
const period = get("period");
const city = get("city");
const pins = get("pins");
const eventList = get("events");
const detail = get("detail");
const number = new Intl.NumberFormat("fa-IR");
const normalize = value => value.normalize("NFKC").toLowerCase().replace(/[يى]/g,"ی").replace(/ك/g,"ک").replace(/[\s\u200c\u064b-\u065f]/g,"").replace(/[۰-۹٠-٩]/g,d => String(d.charCodeAt(0) & 15));
const requested = new URLSearchParams(location.search).get("event");
let selected = events.some(event => event.id === requested) ? requested : "decree";

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = solarDates.text(value);
  if (className) node.className = className;
  return node;
}

function sourceLink(label, url) {
  const link = element("a", label);
  link.href = url;
  return link;
}

for (const [name, [lon, lat]] of Object.entries(cities)) {
  city.add(new Option(name, name));
  const pin = element("button", name, "pin");
  pin.type = "button";
  pin.style.left = `${(lon - 42) / 22 * 100}%`;
  pin.style.top = `${(40 - lat) / 16 * 100}%`;
  pin.addEventListener("click", () => {
    city.value = city.value === name ? "" : name;
    render();
  });
  pins.append(pin);
}

function showDetail(event) {
  detail.replaceChildren();
  if (!event) {
    detail.append(element("p", "برای این جست‌وجو رویدادی پیدا نشد."));
    return;
  }
  detail.append(element("div", `${event.date} · ${event.city}`, "meta"),
    element("h3", event.title), element("p", event.description),
    element("p", event.people), sourceLink("منبع تاریخی", event.source));
  const episode = podcastEpisodes[event.episode - 1];
  if (episode) {
    const row = element("details");
    row.append(element("summary", "ارجاع شنیداری"), sourceLink(episode.title, episode.url));
    detail.append(row);
  }
  const link = new URL(location.href);
  link.searchParams.set("event", event.id);
  link.hash = "explore";
  detail.append(element("br"), sourceLink("پیوند این رویداد", link.href));
}

function render() {
  const query = normalize(search.value);
  const filtered = events.filter(event =>
    (!city.value || event.city === city.value) &&
    (!period.value || event.phase === period.selectedIndex - 1) &&
    normalize([event.title, solarDates.text(event.date), event.description, event.city, event.people].join(" ")).includes(query)
  );
  const current = filtered.find(event => event.id === selected) ?? filtered[0];
  selected = current?.id;
  get("count").textContent = `${number.format(filtered.length)} رویداد`;
  for (const pin of pins.children) pin.setAttribute("aria-pressed", String(pin.textContent === city.value || pin.textContent === current?.city));
  const focusId = document.activeElement?.dataset.event;
  eventList.replaceChildren(...filtered.map(event => {
    const row = element("li");
    const button = element("button", "", "event");
    button.type = "button";
    button.dataset.event = event.id;
    button.setAttribute("aria-current", String(event.id === selected));
    button.append(element("strong", event.title), element("span", `${event.date} · ${event.city}`));
    button.addEventListener("click", () => { selected = event.id; render(); });
    row.append(button);
    return row;
  }));
  if (focusId) eventList.querySelector(`[data-event="${focusId}"]`)?.focus({preventScroll: true});
  showDetail(current);
}

search.addEventListener("input", render);
period.addEventListener("change", render);
city.addEventListener("change", render);
for (const [name, bio] of portraits) {
  const card = element("article", "", "person");
  const photo = portraitPhotos[name];
  if (photo) {
    const frame = element("figure", "", "portrait");
    const image = element("img");
    image.src = photo.image;
    image.alt = photo.caption || name;
    image.loading = "lazy";
    image.width = 480;
    image.height = 320;
    const caption = element("figcaption");
    if (photo.caption) caption.append(photo.caption + " · ");
    caption.append(sourceLink("منبع عکس", photo.source));
    frame.append(image, caption);
    card.append(frame);
  }
  const button = element("a", "رویدادهای مرتبط");
  button.href = "#explore";
  button.addEventListener("click", () => {
    city.value = "";
    period.value = "";
    search.value = name;
    render();
  });
  card.append(element("h3", name), element("p", bio), button);
  get("portraits").append(card);
}

function renderEpisodes() {
  const query = normalize(get("episode-search").value);
  const filtered = podcastEpisodes.filter((episode, index) => normalize(`${index + 1} ${episode.title}`).includes(query));
  const rows = filtered.map(episode => {
    const row = element("li");
    const date = element("time", new Intl.DateTimeFormat("fa-IR").format(new Date(episode.date)));
    date.dateTime = episode.date;
    row.append(sourceLink(episode.title, episode.url), date);
    return row;
  });
  get("episodes").replaceChildren(...(rows.length ? rows : [element("li", "قسمتی پیدا نشد.")]));
}

get("episode-search").addEventListener("input", renderEpisodes);
render();
renderEpisodes();
