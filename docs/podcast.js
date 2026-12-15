const {records, people, episodes} = podcastIndex;
const input = document.getElementById("catalog-search");
const episodeSelect = document.getElementById("catalog-episode");
const kindSelect = document.getElementById("catalog-kind");
const results = document.getElementById("catalog-results");
const count = document.getElementById("catalog-count");
const format = new Intl.NumberFormat("fa-IR");
const byEpisode = new Map(episodes.map(episode => [episode.number, episode]));
const byPerson = new Map(people.map(person => [person.id, person]));
const tabs = Object.fromEntries(["events","people","episodes"].map(mode => [mode, document.getElementById("show-" + mode)]));
const recordKinds = [...new Set(records.map(record => record.kind))];
const personKinds = [...new Set(people.map(person => person.group))];
const recordsByEpisode = new Map(episodes.map(episode => [episode.number, []]));
const recordsByPerson = new Map(people.map(person => [person.id, []]));
for (const record of records) {
  recordsByEpisode.get(record.episode).push(record);
  for (const id of new Set(record.people)) recordsByPerson.get(id).push(record);
}
const parameters = new URLSearchParams(location.search);
let mode = Object.hasOwn(tabs, parameters.get("view")) ? parameters.get("view") : "events";
let player;
let playerLabel;

document.getElementById("coverage").textContent =
  `${format.format(records.length)} مدخل تاریخی و موضوعی · ${format.format(people.length)} شخصیت`;

function node(tag, value, className) {
  const item = document.createElement(tag);
  if (value) item.textContent = solarDates.text(value);
  if (className) item.className = className;
  return item;
}

function link(label, url) {
  const item = node("a", label);
  item.href = url;
  return item;
}

function normalized(text) {
  return String(text).normalize("NFKC").toLowerCase().replace(/[يى]/g,"ی").replace(/ك/g,"ک")
    .replace(/[أإ]/g,"ا").replace(/[\u064b-\u065f\u0640]/g,"").replace(/[۰-۹٠-٩]/g,digit => String(digit.charCodeAt(0) & 15))
    .replace(/[^\p{L}\p{N}]+/gu,"");
}

function urlFor(view, id, episode) {
  const params = new URLSearchParams({view});
  if (episode) params.set("episode", episode);
  return `?${params}#${id || "index"}`;
}

function playAt(host, episode, timestamp) {
  if (!player) {
    player = node("audio", "", "listen-control");
    player.controls = true;
    player.preload = "none";
    playerLabel = node("p", "", "player-label");
  }
  player.pause();
  host.append(playerLabel, player);
  const position = timestamp.split(":").reduce((seconds, value) => seconds * 60 + Number(value), 0);
  playerLabel.textContent = `${episode.title} · ${timestamp}`;
  if (player.dataset.episode !== String(episode.number)) {
    player.src = episode.audio;
    player.dataset.episode = episode.number;
  }
  player.currentTime = position;
  player.play().catch(() => { playerLabel.textContent += " · برای پخش، دکمهٔ پخش را بزنید یا صفحهٔ قسمت را باز کنید."; });
}

function episodeRef(episodeNumber, times = []) {
  const episode = byEpisode.get(episodeNumber);
  const row = node("div", "", "entries");
  row.append("ارجاع شنیداری · ", link(episode.title, episode.url));
  if (times.length) {
    row.append(" · زمان تقریبی");
    const markers = node("span", "", "timestamps");
    for (const timestamp of times) {
      if (!episode.audio) {
        markers.append(node("span", timestamp));
        continue;
      }
      const button = node("button", timestamp, "timestamp");
      button.type = "button";
      button.setAttribute("aria-label", `پخش از ${timestamp}، ${episode.title}`);
      button.addEventListener("click", () => playAt(row, episode, timestamp));
      markers.append(button);
    }
    row.append(markers);
  }
  return row;
}

function eventCard(record) {
  const card = node("article", "", "catalog-card");
  card.id = record.id;
  const account = record.account ? [record.account] : (episodeDetails[record.id] || []);
  const evidence = node("section", "", "record-evidence");
  evidence.append(node("h4", "مآخذ مدخل"), episodeRef(record.episode, record.times));
  if (record.references?.length) {
    const list = node("ul");
    for (const reference of record.references) {
      const citation = node("li");
      citation.append(reference.url ? link(reference.title, reference.url) : node("span",reference.title),
        node("span", " · " + reference.locator));
      list.append(citation);
    }
    evidence.append(list);
  }
  card.append(node("span", `${record.kind} · ${record.period}`, "meta"), node("h3", record.title),
    node("p", record.description), ...account.map(paragraph => node("p",paragraph)));
  if (record.comparison) {
    const comparison = node("section", "", "record-comparison");
    comparison.append(node("h4","خوانش و اختلاف منابع"), node("p",record.comparison.text),
      episodeRef(record.episode,record.comparison.times));
    card.append(comparison);
  }
  card.append(evidence);
  if (record.people.length) {
    const related = node("p", "", "entries");
    record.people.forEach((id, index) => {
      if (index) related.append("، ");
      related.append(link(byPerson.get(id).name, urlFor("people", id)));
    });
    card.append(related);
  }
  const direct = node("p", "", "entries");
  direct.append(link("پیوند مدخل", urlFor("events", record.id, record.episode)));
  card.append(direct);
  return card;
}


function personCard(person) {
  const card = node("article", "", "catalog-card");
  card.id = person.id;
  const photo = portraitPhotos[person.name];
  if (photo) {
    const figure = node("figure", "", "portrait");
    const image = node("img");
    image.src = photo.image;
    image.alt = photo.caption || person.name;
    image.loading = "lazy";
    const caption = node("figcaption");
    if (photo.caption) caption.append(photo.caption + " · ");
    caption.append(link("منبع تصویر", photo.source));
    if (photo.painting) caption.append(" · ", link(photo.painting.caption,photo.painting.source));
    const zoom = link("",photo.image);
    zoom.append(image);
    figure.append(zoom, caption);
    card.append(figure);
  }
  card.append(node("span", person.group, "meta"), node("h3", person.name), node("p", person.description));
  const sources = node("details");
  sources.append(node("summary", `${format.format(person.refs.length)} ارجاع شنیداری`));
  const refs = node("ul");
  for (const ref of person.refs) {
    const row = node("li");
    row.append(episodeRef(ref.episode, ref.times));
    refs.append(row);
  }
  sources.append(refs);
  const related = recordsByPerson.get(person.id);
  if (related.length) {
    const history = node("details");
    history.append(node("summary", `${format.format(related.length)} مدخل مرتبط`));
    const list = node("ul");
    for (const record of related) {
      const row = node("li");
      row.append(link(record.title, urlFor("events", record.id, record.episode)));
      list.append(row);
    }
    history.append(list);
    card.append(history);
  }
  card.append(sources);
  const direct = node("p", "", "entries");
  direct.append(link("پیوند شخصیت", urlFor("people", person.id)));
  card.append(direct);
  return card;
}

function episodeCard(episode) {
  const card = node("article", "", "catalog-card");
  card.id = "episode-" + episode.number;
  const topics = recordsByEpisode.get(episode.number);
  card.append(node("span", `${format.format(topics.length)} مدخل · ${episode.duration} رونوشت`, "meta"),
    node("h3", episode.title), link("صفحهٔ قسمت پادکست", episode.url));
  const list = node("ul");
  for (const record of topics) {
    const row = node("li");
    row.append(link(record.title, urlFor("events", record.id, episode.number)));
    list.append(row);
  }
  card.append(list);
  if (episode.sources.length) {
    const details = node("details");
    details.append(node("summary", "آثار و اسناد یادشده در گفتار"));
    const citations = node("ul");
    for (const source of episode.sources) {
      const citation = node("li", source.title);
      citation.append(episodeRef(episode.number, [source.time]));
      for (const item of source.links) {
        citation.append(" ", link(item.label, item.url));
      }
      citations.append(citation);
    }
    details.append(citations);
    card.append(details);
  }
  return card;
}

const searchTexts = new WeakMap();
function searchText(item) {
  if (!searchTexts.has(item)) {
    let text;
    if (mode === "people") {
      text = [item.name, item.description, ...item.aliases].join(" ");
    } else if (mode === "episodes") {
      text = item.title + recordsByEpisode.get(item.number).map(record => record.title).join(" ");
    } else {
      text = [item.title, item.description, item.period, solarDates.text(item.period), item.account, item.comparison?.text,
        ...(episodeDetails[item.id] || []), ...item.people.map(id => byPerson.get(id).name)].join(" ");
    }
    searchTexts.set(item, normalized(text));
  }
  return searchTexts.get(item);
}

function render() {
  player?.pause();
  const episode = Number(episodeSelect.value);
  const kind = kindSelect.value;
  const words = input.value.trim().split(/\s+/).map(normalized).filter(Boolean);
  const includes = item => words.every(word => searchText(item).includes(word));
  let cards;
  if (mode === "people") {
    cards = people.filter(person => (!kind || person.group === kind)
      && (!episode || person.refs.some(ref => ref.episode === episode))
      && includes(person)).map(personCard);
  } else if (mode === "episodes") {
    cards = episodes.filter(includes).map(episodeCard);
  } else {
    cards = records.filter(record => (!kind || record.kind === kind) && (!episode || episode === record.episode)
      && includes(record)).map(eventCard);
  }
  count.textContent = `${format.format(cards.length)} نتیجه`;
  results.replaceChildren(...(cards.length ? cards : [node("p", "نتیجه‌ای با این جست‌وجو و فیلترها پیدا نشد.")]));
}

function switchTo(view) {
  mode = view;
  kindSelect.replaceChildren(new Option(view === "people" ? "همهٔ گروه‌ها" : "همهٔ انواع", ""),
    ...(view === "people" ? personKinds : recordKinds).map(group => new Option(group)));
  document.getElementById("by-kind").hidden = view === "episodes";
  document.getElementById("by-episode").hidden = view === "episodes";
  for (const [key, tab] of Object.entries(tabs)) tab.setAttribute("aria-pressed", String(key === view));
  render();
}

for (const episode of episodes) episodeSelect.add(new Option(episode.title, episode.number));
if (byEpisode.has(Number(parameters.get("episode")))) episodeSelect.value = parameters.get("episode");
for (const [view, tab] of Object.entries(tabs)) tab.addEventListener("click", () => {
  const next = new URL(location.href);
  next.searchParams.set("view", view);
  next.hash = "";
  history.replaceState(null, "", next);
  switchTo(view);
});
for (const [control, event] of [[input, "input"], [episodeSelect, "change"], [kindSelect, "change"]]) {
  control.addEventListener(event, render);
}
switchTo(mode);
const target = document.getElementById(location.hash.slice(1));
if (target?.classList.contains("catalog-card")) requestAnimationFrame(() => target.scrollIntoView());
