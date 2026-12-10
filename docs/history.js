(() => {
  const {sources, chapters, people, dates, edges, trees} = historyAtlas;
  const byId = new Map(people.map(person => [person.id, person]));
  const get = id => document.getElementById(id);
  const number = new Intl.NumberFormat("fa-IR", {useGrouping:false});
  const dateFormat = new Intl.DateTimeFormat("fa-IR-u-ca-gregory", {dateStyle:"long", timeZone:"UTC"});
  const monthFormat = new Intl.DateTimeFormat("fa-IR-u-ca-gregory", {year:"numeric",month:"long", timeZone:"UTC"});
  const typeNames = {"خویشاوندی":"family","همکاری":"alliance","تقابل":"opposition","جانشینی":"succession"};
  const groups = {"زمینهٔ فکری":"ink","اعتراض":"opposition","دربار":"family","حقوق و نهادها":"alliance","سیاست خارجی":"succession"};
  const ranges = {all:[1844,1921,10],leadup:[1844,1904,10],revolution:[1905,1911,1],aftermath:[1912,1921,2]};
  let timeMode = "events";
  let activeTime;
  const mapEventIds = new Set(["sugar","decree","first","laws","anjoman","treaty","supplement","coup","tabriz","isfahan","rasht","restored","second","ultimatum"]);
  const mapIds = {laws:"law",treaty:"agreement"};

  function el(tag, label, cls) {
    const node = document.createElement(tag);
    if (label) node.textContent = label;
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
      row.append(link(sources[key][0], sources[key][1]));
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
  function formatDate(date) {
    if (date.length === 4) return number.format(Number(date));
    if (date.length === 7) return monthFormat.format(new Date(date + "-01"));
    return dateFormat.format(new Date(date));
  }

  function decimalYear(date) {
    const [year,month,day] = date.split("-").map(Number);
    if (!month) return year + 0.5;
    const start = Date.UTC(year,0,1);
    return year + (Date.UTC(year,month-1,day || 15)-start)/(Date.UTC(year+1,0,1)-start);
  }

  function showTime(item) {
    activeTime = item.id;
    for (const row of chart.querySelectorAll("button[data-time]")) {
      row.setAttribute("aria-pressed",String(row.dataset.time === item.id));
    }
    if (timeMode === "people") {
      timeDetail.replaceChildren(el("p",item.group,"meta"), el("h3",item.name),
        el("p",`بازهٔ برگزیدهٔ فعالیت · ${number.format(item.from)} تا ${number.format(item.to)}`),
        el("p",item.description), citationList(item.refs));
      timeDetail.append(button("نمایش در شبکهٔ شخصیت‌ها", () => {
        openNetwork(item.id);
        get("relations").scrollIntoView();
        get("network-person").focus({preventScroll:true});
      }, "history-chip"));
    } else {
      timeDetail.replaceChildren(el("p", [formatDate(item.date),item.place,item.group].join(" · "),"meta"),
        el("h3",item.title), el("p",item.description),citationList(item.refs));
      if (mapEventIds.has(item.id)) timeDetail.append(link("دیدن رویداد روی نقشه", `?event=${mapIds[item.id] || item.id}#explore`));
    }
  }

  function drawTime() {
    const [first,last,interval] = ranges[timeRange.value];
    const end = last+1;
    const position = value => Math.max(0,Math.min(100,(value-first)/(end-first)*100));
    const years = [first];
    for (let year = Math.ceil((first+1)/interval)*interval; year <= last; year+=interval) years.push(year);
    const ticks = el("div","","time-axis");
    const axisLabel = el("span","سال میلادی","time-name");
    const scale = el("div","","time-track");
    for (const year of years) {
      const tick = el("span",number.format(year),"time-tick");
      tick.style.left = position(year)+"%";
      scale.append(tick);
    }
    ticks.append(axisLabel,scale);
    const entries = timeMode === "events"
      ? dates.filter(item => Number(item.date.slice(0,4)) >= first && Number(item.date.slice(0,4)) <= last)
        .sort((a,b) => decimalYear(a.date)-decimalYear(b.date))
      : people.filter(item => item.to >= first && item.from <= last)
        .sort((a,b) => a.from-b.from || a.name.localeCompare(b.name,"fa"));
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
      marker.classList.add(timeMode === "events" ? groups[item.group] : "activity");
      if (timeMode === "events") marker.style.left = position(decimalYear(item.date))+"%";
      else {
        const left = position(item.from);
        const right = position(item.to+1);
        marker.style.left = left+"%";
        marker.style.width = (right-left)+"%";
      }
      track.append(marker);
      const time = timeMode === "events" ? formatDate(item.date) : `${number.format(item.from)} تا ${number.format(item.to)}`;
      row.setAttribute("aria-label",`${title}، ${time}`);
      row.setAttribute("aria-controls","time-detail");
      name.append(el("small",time,"time-summary"));
      row.append(name,track);
      return row;
    });
    chart.replaceChildren(ticks,...rows);
    if (entries.length) showTime(entries.find(item => item.id === activeTime) || entries.find(item => item.id === "decree") || entries[0]);
    else timeDetail.replaceChildren(el("p","در این بازه مدخلی ثبت نشده است."));
    get("time-note").textContent = timeMode === "people"
      ? "هر نوار بازهٔ برگزیدهٔ فعالیت تاریخی را نشان می‌دهد. برای دیدن بخش دیگر نمودار، آن را افقی پیمایش کنید."
      : "نقطه‌ها بر حسب سال میلادی‌اند. برای تاریخ‌های ماهانه یا سالانه، جای نقطه تقریبی است.";
  }

  get("time-modes").addEventListener("click",event => {
    const option = event.target.closest("button[data-mode]");
    if (!option) return;
    timeMode = option.dataset.mode;
    activeTime = undefined;
    for (const tab of get("time-modes").children) tab.setAttribute("aria-pressed",String(tab === option));
    drawTime();
  });
  timeRange.addEventListener("change",() => {timelineScroll.scrollTop=0; drawTime();});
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
    if (tree) networkDetail.append(button("دیدن پیوندهای سیاسی و اجتماعی", () => openNetwork(person.id), "history-chip"));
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
      const [root,children,descendants] = tree;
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
