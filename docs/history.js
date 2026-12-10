(() => {
  const {chapters} = historyAtlas;
  const {personId,historicalLinks,datedOverride} = historyExpansion;
  const sources = {...historyAtlas.sources,...historyExpansion.sources};
  const catalogRecords = new Map(podcastIndex.records.map(record => [record.id,record]));
  const catalogPeople = new Map(podcastIndex.people.map(person => [personId(Number(person.id.slice(7))),person]));
  const byId = new Map([...historyAtlas.people,...historyExpansion.family].map(person => [person.id,person]));
  for (const [id,person] of catalogPeople) {
    if (!byId.has(id)) byId.set(id,{...person,id,refs:[]});
  }
  for (const [id,person] of byId) {
    const catalogPerson = catalogPeople.get(id);
    const life = historicalLifespans[id] || historicalLifespans[catalogPerson?.id.slice(7)];
    if (life) {
      person.birth = solarDates.date(life[0]);
      person.death = solarDates.date(life[1]);
      person.lifeSource = life[2];
    }
    if (catalogPerson) {
      person.indexId = catalogPerson.id;
      person.aliases = catalogPerson.aliases;
    }
  }
  const people = [...byId.values()];
  const edges = [...historyAtlas.edges,...historyExpansion.ties];
  const qajar = historyAtlas.trees.qajar.flat();
  const mozaffarBranch = ["shoa","azod","nosrat","naseri","ezzat","hassanMirza"];
  const trees = {...historyAtlas.trees,qajar:[qajar[0],[...qajar.slice(1),...mozaffarBranch]],
    mozaffar:["mozaffar",["mohammadali","salar","ahmad",...mozaffarBranch]],
    foroughi:[personId(58),[personId(59)]]};
  const linkedRecords = new Set(Object.values(historicalLinks).flat());
  const dates = historyAtlas.dates.map(event => ({...event,span:solarDates.gregorian(event.date),records:historicalLinks[event.id] || []}));
  for (const record of catalogRecords.values()) {
    if (linkedRecords.has(record.id)) continue;
    const override = datedOverride[record.id];
    const span = /^\d{4}(?:-\d\d){0,2}$/.test(override || "") ? solarDates.gregorian(override) : solarDates.period(override || record.period);
    if (span) dates.push({...record,span,group:record.kind,refs:historyExpansion.recordSources[record.id] || [],records:[record.id]});
  }
  const knownLives = people.filter(person => person.birth && person.death && person.birth.start <= person.death.end);
  const get = id => document.getElementById(id);
  const number = solarDates.number;
  const typeNames = {"خویشاوندی":"family","همکاری":"alliance","تقابل":"opposition","جانشینی":"succession","تأثیر فکری":"influence"};
  const groups = {"زمینهٔ فکری":"ink","اعتراض":"opposition","دربار":"family","حقوق و نهادها":"alliance","سیاست خارجی":"succession"};
  const eventBounds = [Math.floor(Math.min(...dates.map(event=>event.span.start))),Math.floor(Math.max(...dates.map(event=>event.span.end)))];
  const lifeBounds = [Math.floor(Math.min(...knownLives.map(person=>person.birth.start))),Math.floor(Math.max(...knownLives.map(person=>person.death.end)))];
  const ranges = {all:[...eventBounds,10],leadup:[eventBounds[0],1283,10],revolution:[1284,1290,1],aftermath:[1291,eventBounds[1],2]};
  let timeMode = "events";
  let activeTime;
  const mapEventIds = new Set(["sugar","decree","first","laws","anjoman","treaty","supplement","coup","tabriz","isfahan","rasht","restored","second","ultimatum"]);
  const mapIds = {laws:"law",treaty:"agreement"};

  function el(tag, label, cls) {
    const node = document.createElement(tag);
    if (label) node.textContent = solarDates.text(label);
    if (cls) node.className = cls;
    return node;
  }

  function link(label, url) {
    const node = el("a", label);
    node.href = url;
    return node;
  }

  function button(label, action, cls) {
    const node = el("button", label, cls);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }

  function citationList(keys) {
    const list = el("ul", "", "history-citations");
    for (const key of new Set(keys)) {
      const row = el("li");
      if (catalogRecords.has(key)) {
        row.append(link(catalogRecords.get(key).title, recordUrl(key)));
      } else {
        row.append(link(sources[key][0], sources[key][1]));
      }
      list.append(row);
    }
    return list;
  }

  const storyNav = get("story-navigation");
  const story = get("story-chapter");
  function chapterAt(id) {
    const [key,title,period,paragraphs,refs] = chapters.find(chapter => chapter[0] === id) || chapters[0];
    for (const tab of storyNav.children) tab.setAttribute("aria-pressed", String(tab.dataset.chapter === key));
    story.replaceChildren(el("p",period,"meta"), el("h3",title), ...paragraphs.map(text => el("p",text)),
      el("h4","اسناد و پژوهش‌های این فصل"), citationList(refs));
    const controls = el("div", "", "story-controls");
    const index = chapters.findIndex(chapter => chapter[0] === key);
    if (index > 0) controls.append(button("فصل پیشین", () => selectChapter(chapters[index-1][0]), "history-chip"));
    if (index < chapters.length-1) controls.append(button("فصل بعد", () => selectChapter(chapters[index+1][0]), "history-chip"));
    story.append(controls);
  }

  function selectChapter(id) {
    chapterAt(id);
    storyNav.querySelector(`[data-chapter="${id}"]`).focus({preventScroll:true});
  }

  for (const [id,title] of chapters) {
    const item = button(title, () => chapterAt(id), "history-chip");
    item.dataset.chapter = id;
    storyNav.append(item);
  }
  chapterAt(chapters[0][0]);

  const sourceCards = get("source-cards");
  for (const [name,url,kind,description,preview] of Object.values(sources).filter(source => source[2])) {
    const card = el("article", "", "source-card");
    if (preview) {
      const image = el("img", "", "source-preview");
      image.src = preview;
      image.alt = "سربرگ " + name;
      image.width = 700;
      image.height = 260;
      card.append(image);
    }
    card.append(el("small",kind),el("h3",name),el("p",description),link("دیدن نسخه یا مأخذ",url));
    sourceCards.append(card);
  }
  const bibliography = el("details", "", "secondary-source");
  bibliography.append(el("summary", "پژوهش‌ها و مدخل‌های مرجع"),
    citationList(Object.keys(sources).filter(key => !sources[key][2])));
  sourceCards.after(bibliography);

  const chart = get("time-chart");
  const timeRange = get("time-range");
  const timeDetail = get("time-detail");
  const timelineScroll = get("time-scroll");
  const timeSearch = get("time-search");
  function recordUrl(id) {
    return `history-index.html?view=events&episode=${catalogRecords.get(id).episode}#${id}`;
  }
  function lifeLine(person) {
    if (!person.birth && !person.death) return "";
    return `تولد ${person.birth?.label || "نامشخص"} · مرگ ${person.death?.label || "ثبت نشده"}`;
  }
  function searchKey(text) {
    return solarDates.ascii(text).normalize("NFKC").replace(/[يى]/g,"ی").replace(/ك/g,"ک").replace(/[^\p{L}\p{N}]+/gu,"");
  }
  function showRecords(ids) {
    for (const id of ids) {
      const record = catalogRecords.get(id);
      const notes = el("details","","secondary-source");
      notes.append(el("summary",record.title));
      for (const paragraph of record.account ? [record.account] : (episodeDetails[id] || [record.description])) {
        notes.append(el("p",paragraph));
      }
      if (record.comparison) {
        const comparison = el("section","","record-comparison");
        comparison.append(el("h4","خوانش و اختلاف منابع"),el("p",record.comparison.text),
          el("p",record.comparison.times.join("، "),"history-note"));
        notes.append(comparison);
      }
      const episode = podcastIndex.episodes[record.episode-1];
      const ref = el("p","","history-note");
      ref.append(link("مدخل کامل و ارجاع به گفتار",recordUrl(id))," · ",
        link(episode.title,episode.url)," · " + record.times.join("، "));
      notes.append(ref);
      if (record.references?.length) {
        const refs = el("ul", "", "history-citations");
        for (const reference of record.references) {
          const item = el("li");
          item.append(reference.url ? link(reference.title,reference.url) : el("span",reference.title),
            el("span"," · " + reference.locator));
          refs.append(item);
        }
        notes.append(refs);
      }
      timeDetail.append(notes);
    }
  }
  function appendLifeSource(host,person) {
    if (person.lifeSource && (person.birth || person.death)) {
      host.append(link("مأخذ تاریخ تولد و مرگ",person.lifeSource));
    }
  }

  function showTime(item) {
    activeTime = item.id;
    for (const row of chart.querySelectorAll("button[data-time]")) {
      row.setAttribute("aria-pressed",String(row.dataset.time === item.id));
    }
    if (timeMode === "people") {
      timeDetail.replaceChildren(el("p",item.group,"meta"), el("h3",item.name),
        el("p",lifeLine(item)),
        el("p",item.description), citationList(item.refs));
      appendLifeSource(timeDetail,item);
      const actions = el("div","","story-controls");
      actions.append(button("نمایش در شبکهٔ شخصیت‌ها", () => {
        openNetwork(item.id);
        get("relations").scrollIntoView();
        get("network-person").focus({preventScroll:true});
      }, "history-chip"));
      timeDetail.append(actions);
    } else {
      timeDetail.replaceChildren(el("p", [item.span.label,item.place,item.group].filter(Boolean).join(" · "),"meta"),
        el("h3",item.title), el("p",item.description),citationList(item.refs));
      if (mapEventIds.has(item.id)) timeDetail.append(link("دیدن رویداد روی نقشه", `?event=${mapIds[item.id] || item.id}#explore`));
      showRecords(item.records);
    }
  }

  function drawTime() {
    const [first,last,interval] = timeMode === "people" ? [...lifeBounds,25] : ranges[timeRange.value];
    const end = last+1;
    const position = value => Math.max(0,Math.min(100,(value-first)/(end-first)*100));
    const years = [first];
    for (let year = Math.ceil((first+1)/interval)*interval; year <= last; year+=interval) years.push(year);
    const ticks = el("div","","time-axis");
    const axisLabel = el("span","هجری خورشیدی","time-name");
    const scale = el("div","","time-track");
    for (const year of years) {
      const tick = el("span",number(year),"time-tick");
      tick.style.left = position(year)+"%";
      scale.append(tick);
    }
    ticks.append(axisLabel,scale);
    const query = timeSearch.value.trim().split(/\s+/).map(searchKey).filter(Boolean);
    const matches = text => query.every(word => searchKey(text).includes(word));
    const entries = timeMode === "events"
      ? dates.filter(item => item.span.end >= first && item.span.start <= last + 0.999 &&
        matches([item.title,item.place,item.span.label,item.description].filter(Boolean).join(" ")))
        .sort((a,b) => a.span.start-b.span.start)
      : knownLives.filter(item => matches([item.name,item.group,lifeLine(item),...(item.aliases || [])].join(" ")))
        .sort((a,b) => a.birth.start-b.birth.start || a.name.localeCompare(b.name,"fa"));
    const rows = entries.map(item => {
      const row = button("",() => showTime(item),"time-row");
      row.dataset.time = item.id;
      const title = timeMode === "events" ? item.title : item.name;
      const name = el("span",title,"time-name");
      const track = el("span","","time-track");
      for (const year of years) {
        const rule = el("i","","time-grid");
        rule.style.left = position(year)+"%";
        track.append(rule);
      }
      const marker = el("span","","time-marker");
      if (timeMode === "events") {
        marker.classList.add(groups[item.group] || "ink");
        const left = position(item.span.start);
        const right = position(item.span.end);
        marker.style.left = (right-left<1.6 ? (right+left)/2 : left)+"%";
        if (right-left>=1.6) {
          marker.classList.add("date-band");
          marker.style.width = (right-left)+"%";
        }
      } else {
        marker.classList.add("activity");
        const left = position(item.birth.start);
        const right = position(item.death.end);
        marker.style.left = left+"%";
        marker.style.width = (right-left)+"%";
      }
      track.append(marker);
      const time = timeMode === "events" ? item.span.label : lifeLine(item);
      row.setAttribute("aria-label",`${title}، ${time}`);
      row.setAttribute("aria-controls","time-detail");
      name.append(el("small",time,"time-summary"));
      row.append(name,track);
      return row;
    });
    chart.replaceChildren(ticks,...rows);
    if (entries.length) showTime(entries.find(item => item.id === activeTime) || entries[0]);
    else timeDetail.replaceChildren(el("p","در این بازه مدخلی ثبت نشده است."));
    get("time-note").textContent = timeMode === "people"
      ? `${number(entries.length)} از ${number(knownLives.length)} زندگی‌نامهٔ تاریخ‌دار. نوارها از تولد تا مرگ‌اند. حدود سال، دقت کمتر منبع را نشان می‌دهد. شخصیت‌های بدون هر دو تاریخ در نمایه در دسترس‌اند.`
      : `${number(entries.length)} از ${number(dates.length)} مدخل تاریخ‌دار. تاریخ تقریبی یا بازه با توجه به دقت مأخذ نمایش داده شده است.`;
  }

  get("time-modes").addEventListener("click",event => {
    const option = event.target.closest("button[data-mode]");
    if (!option) return;
    timeMode = option.dataset.mode;
    get("time-range-label").hidden = timeMode === "people";
    timeSearch.value = "";
    activeTime = undefined;
    for (const tab of get("time-modes").children) tab.setAttribute("aria-pressed",String(tab === option));
    drawTime();
  });
  timeRange.addEventListener("change",() => {timelineScroll.scrollTop=0; drawTime();});
  timeSearch.addEventListener("input",() => {timelineScroll.scrollTop=0; drawTime();});
  drawTime();

  const networkMode = get("network-mode");
  const networkPerson = get("network-person");
  const networkFilter = get("network-filter");
  const diagram = get("network-diagram");
  const networkDetail = get("network-detail");
  for (const person of people.slice().sort((a,b)=>a.name.localeCompare(b.name,"fa"))) networkPerson.add(new Option(person.name,person.id));
  networkPerson.value = "mohammadali";
  let treeFocus;

  const photoNames = {mozaffar:"مظفرالدین‌شاه",behbahani:"بهبهانی",tabatabai:"طباطبایی",taqi:"تقی‌زاده",sattar:"ستارخان",baqer:"باقرخان"};
  function personHeader(person) {
    const header = el("div","","network-person");
    const photo = portraitPhotos[photoNames[person.id]];
    if (photo) {
      const img = el("img");
      img.src = photo.image;
      img.alt = photo.caption || person.name;
      img.width = 64;
      img.height = 72;
      const photoLink = link("",photo.source);
      photoLink.setAttribute("aria-label","منبع عکس " + person.name);
      photoLink.append(img);
      header.append(photoLink);
    }
    const labels = el("div");
    labels.append(el("p",person.group,"meta"),el("h3",person.name));
    header.append(labels);
    return header;
  }

  function connectionsFor(id,type, allowed) {
    return edges.filter(edge => (edge.from === id || edge.to === id) &&
      (!type || edge.type === type) && (!allowed || (allowed.has(edge.from) && allowed.has(edge.to))));
  }

  function renderPerson(person, connections, tree) {
    networkDetail.replaceChildren(personHeader(person), el("p",person.description),citationList(person.refs));
    if (lifeLine(person)) {
      networkDetail.append(el("p",lifeLine(person),"history-note"));
      appendLifeSource(networkDetail,person);
    }
    if (person.indexId || tree) {
      const actions = el("div", "", "person-actions");
      if (person.indexId) actions.append(link("پرونده و ارجاع‌های شخصیت", `history-index.html?view=people#${person.indexId}`));
      if (tree) actions.append(button("پیوندهای سیاسی و اجتماعی", () => {
        openNetwork(person.id);
        networkPerson.focus({preventScroll:true});
      }, "text-button"));
      networkDetail.append(actions);
    }
    if (!connections.length) {
      networkDetail.append(el("p","در این دسته پیوندی برای این شخصیت ثبت نشده است."));
      return;
    }
    const list = el("ul","","connection-list");
    for (const edge of connections) {
      const other = byId.get(edge.from === person.id ? edge.to : edge.from);
      const row = el("li");
      row.append(el("span",edge.type,"relation-key "+typeNames[edge.type])," ",
        button(other.name,() => tree ? chooseTree(other.id) : openNetwork(other.id,true),"text-button"),
        el("p",edge.description),citationList(edge.refs));
      list.append(row);
    }
    networkDetail.append(list);
  }

  function focusGraphNode(id) {
    diagram.querySelector(`[data-person="${id}"]`)?.focus({preventScroll:true});
  }

  function openNetwork(id, focus = false) {
    networkMode.value = "network";
    if (networkPerson.value !== id) networkFilter.value = "";
    networkPerson.value = id;
    drawNetwork();
    if (focus) focusGraphNode(id);
  }

  function graph(id, connections) {
    const visible = new Map();
    for (const edge of connections) {
      const other = edge.from === id ? edge.to : edge.from;
      if (!visible.has(other)) visible.set(other,new Set());
      visible.get(other).add(edge.type);
    }
    const stage = el("div","","orbit");
    const ns = "http://www.w3.org/2000/svg";
    const lines = document.createElementNS(ns,"svg");
    lines.setAttribute("viewBox","0 0 100 100");
    lines.setAttribute("preserveAspectRatio","none");
    lines.setAttribute("aria-hidden","true");
    stage.append(lines);
    const current = el("span",byId.get(id).name,"orbit-node orbit-center");
    current.dataset.person = id;
    current.tabIndex = -1;
    stage.append(current);
    const count = visible.size;
    [...visible].forEach(([other,types],i) => {
      const angle = -Math.PI/2 + i*2*Math.PI/count;
      const x = 50 + 34*Math.cos(angle);
      const y = 50 + 35*Math.sin(angle);
      const color = typeNames[[...types][0]];
      const line = document.createElementNS(ns,"line");
      for (const [key,value] of Object.entries({x1:50,y1:50,x2:x,y2:y})) line.setAttribute(key,value);
      line.setAttribute("class",color);
      lines.append(line);
      const node = button(byId.get(other).name,() => openNetwork(other,true),"orbit-node "+color);
      node.style.left=x+"%";
      node.style.top=y+"%";
      node.dataset.person=other;
      node.setAttribute("aria-label",byId.get(other).name+"، "+[...types].join("، "));
      stage.append(node);
    });
    const legend = el("div","","relation-legend");
    for (const type of new Set(connections.map(connection => connection.type))) legend.append(el("span",type,"relation-key "+typeNames[type]));
    if (count) diagram.replaceChildren(stage,legend);
    else diagram.replaceChildren(el("p",byId.get(id).name+" · در این دسته پیوندی ثبت نشده است.","network-empty"));
  }

  function chooseTree(id, focus = true) {
    treeFocus = id;
    drawNetwork();
    if (focus) focusGraphNode(id);
  }

  function buildTree(id, allowed) {
    const branch = el("li","","tree-branch");
    const trigger = button(byId.get(id).name,() => chooseTree(id),"tree-node");
    trigger.dataset.person=id;
    trigger.setAttribute("aria-pressed",String(treeFocus === id));
    branch.append(trigger);
    const children = edges.filter(edge => edge.from === id && allowed.has(edge.to) && edge.type === "خویشاوندی");
    if (children.length) {
      const list = el("ul","","tree-children");
      for (const edge of children) list.append(buildTree(edge.to, allowed));
      branch.append(list);
    }
    return branch;
  }

  function drawNetwork() {
    const tree = trees[networkMode.value];
    get("network-person-label").hidden = Boolean(tree);
    get("network-filter-label").hidden = Boolean(tree);
    if (tree) {
      const [root,children,descendants = []] = tree;
      const allowed = new Set([root,...children,...descendants]);
      if (!allowed.has(treeFocus)) treeFocus = root;
      const list = el("ul","","family-tree");
      list.append(buildTree(root,allowed));
      diagram.replaceChildren(list,el("p","خطوط، پیوند پدر و فرزند را میان اعضای برگزیده نشان می‌دهند.","history-note"));
      renderPerson(byId.get(treeFocus),connectionsFor(treeFocus,"خویشاوندی",allowed),true);
      return;
    }
    const person = byId.get(networkPerson.value);
    const connections = connectionsFor(person.id,networkFilter.value);
    graph(person.id,connections);
    renderPerson(person,connections,false);
  }

  networkMode.addEventListener("change",drawNetwork);
  networkPerson.addEventListener("change",drawNetwork);
  networkFilter.addEventListener("change",drawNetwork);
  drawNetwork();
})();
