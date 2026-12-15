(() => {
  const {chapters} = historyAtlas;
  const {personId,historicalLinks,datedOverride} = historyExpansion;
  const sources = {...historyAtlas.sources,...historyExpansion.sources,...gallerySources};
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

  const galleryNotes = {
    roots: [
      ["قانون در دیوان، قانون در زندگی مردم", "اصلاحات سپهسالار از یک گرفتاری روزمرهٔ حکومت آغاز می‌شد. اگر وظیفهٔ هر وزارتخانه معلوم نبود، از چه کسی می‌شد بابت تصمیمی نادرست بازخواست کرد؟ مستشارالدوله مسئله را از زاویهٔ دیگری پیش کشید. عنوان رساله‌اش، «یک کلمه»، خواننده را به پاسخی می‌رساند که در سراسر کتاب شرح داده می‌شد؛ قانون. هنوز معلوم نبود چه کسی آن قانون را می‌نوشت و چه قدرتی شاه را به رعایتش وامی‌داشت."],
      ["راهی که خبر از شهری به شهر دیگر می‌رفت", "خوانندگان فارسی‌زبان برای آگاهی از اوضاع ایران گاهی روزنامه‌ای می‌خواندند که در خارج از ایران چاپ شده بود. «اختر» در استانبول و «قانون» در لندن منتشر می‌شدند. به این ترتیب، نقد ادارهٔ کشور و خبر تجربه‌های سیاسی دیگر سرزمین‌ها در کنار هم به دست خواننده می‌رسید. مدرسه‌های تازه هم این پرسش را پیش می‌کشیدند که چه کسانی می‌توانند دانش و مهارت لازم برای ورود به زندگی عمومی را بیاموزند."],
      ["از لغو امتیاز تا مناقشه بر سر گمرک", "در اعتراض تنباکو، یک خواستهٔ مشخص گروه‌های متفاوت را به هم پیوند داد. پس از لغو امتیاز، آن اتحاد به نهادی دائمی برای نظارت بر دربار تبدیل نشد. در ۱۲۷۵ ناصرالدین‌شاه در شاه‌عبدالعظیم کشته شد. پسرش مظفرالدین‌شاه با دشواری تأمین مخارج دولت روبه‌رو بود. در سال‌های بعد، درآمد گمرک پشتوانهٔ بازپرداخت وام‌های خارجی شد. تغییر تعرفه‌ها مستقیماً به حساب‌وکتاب تاجران راه یافت و آنان را در برابر دستگاه مالی دولت قرار داد."]
    ],
    assembly: [
      ["از مسجد شاه تا شاه‌عبدالعظیم", "جنگ روسیه و ژاپن به تجارت ایران با روسیه لطمه زده بود. تاجران از شیوهٔ ادارهٔ گمرک به دست ژوزف نوز بلژیکی هم شکایت داشتند. در چنین وضعی، علاءالدوله، حاکم تهران، گرانی قند را به گردن بازرگانان انداخت. فردای مجازات، جمعیت به مسجد شاه رفت. هنگام سخنرانی سید جمال‌الدین واعظ، گروهی از هواداران امام‌جمعه مجلس را به هم زدند. با خروج طباطبایی، بهبهانی و همراهانشان از تهران، اعتراض به حرم شاه‌عبدالعظیم در ری کشیده شد."],
      ["چرا معترضان برای بار دوم از شهر بیرون رفتند؟", "در مهاجرت نخست، وعدهٔ شاه برای بازگشت معترضان کفایت کرد. مسئله در ماه‌های بعد این بود که اجرای همان وعده به دست دولتی افتاده بود که مردم از آن شکایت داشتند. در تابستان ۱۲۸۵ کشته شدن طلبه‌ای به نام سید عبدالحمید بر دامنهٔ اعتراض افزود. این بار علما به قم رفتند و اصناف در باغ سفارت بریتانیا چادر زدند. در جمع‌های صنفی دربارهٔ معنای مجلس و شیوهٔ انتخاب نماینده گفت‌وگو می‌شد."],
      ["چه کسانی پای صندوق رفتند؟", "فرمان ۱۴ مرداد به‌خودی‌خود روشن نمی‌کرد چه کسی حق رأی دارد. نظام‌نامهٔ شهریور برای شاهزادگان و قاجاریان، علما و طلاب، اعیان و اشراف، تجار، مالکان و زارعان و نیز اصناف سهم در نظر گرفت. زنان از انتخاب کردن محروم بودند. تهران زودتر نمایندگانش را برگزید. در ۱۴ مهر ۱۲۸۵ مجلس گشایش یافت و پیش از مرگ شاه، قانون اساسی در ۸ دی به امضای او رسید. از فرمان تا امضای قانون کمتر از پنج ماه گذشته بود."]
    ],
    first: [
      ["چرا تبریز به یک واژه اصرار داشت؟", "مجلس تشکیل شده بود، اما آیا شاه می‌توانست آن را شورایی برای مشورت با خود بداند و هر وقت خواست رأی آن را کنار بگذارد؟ در زمستان ۱۲۸۵، انجمن تبریز و نمایندگان آذربایجان خواهان تصریح عنوان «مشروطه» شدند. این اختلاف در بحث پول هم نمود داشت. وقتی دولت برای رفع تنگنای مالی وام خارجی می‌خواست، پیشنهاد تأسیس بانک ملی راهی برای تأمین اعتبار از داخل کشور پیش پای مجلس می‌گذاشت."],
      ["چه کسی حق قانون‌گذاری داشت؟", "شیخ فضل‌الله نوری که در مهاجرت قم شرکت کرده بود، این بار در شاه‌عبدالعظیم به مخالفت با شیوهٔ قانون‌گذاری برخاست. مسئله این بود که نمایندگان در چه اموری می‌توانند قانون وضع کنند و چه کسی دربارهٔ سازگاری مصوبه با شرع داوری می‌کند. در مقابل، بخشی از مشروطه‌خواهان از حق نمایندگان برای تنظیم امور عمومی دفاع می‌کردند. رد این اختلاف در خود متن متمم باقی ماند."],
      ["دو خبر در یک روز، دو بحران برای مجلس", "در ۹ شهریور ۱۲۸۶ اتابک، صدراعظم، هنگام خروج از مجلس به قتل رسید. همان روز در سن‌پترزبورگ، بریتانیا و روسیه دربارهٔ حوزه‌های نفوذ خود در ایران توافق کردند. ایران در مذاکرات آن دو دولت نماینده‌ای نداشت. در تهران، کشته شدن رئیس دولت مسئلهٔ امنیت سیاسی را پیش کشید. در بیرون مرزها، دو قدرت دربارهٔ امتیازهایی تصمیم می‌گرفتند که طبق قانون ایران تصویبشان به مجلس مربوط بود."],
      ["از میدان توپخانه تا باغ‌شاه", "در آذر ۱۲۸۶ مخالفان مجلس در میدان توپخانه گرد آمدند و حامیان مجلس در بهارستان جمع شدند. این رویارویی با عقب‌نشینی دربار فروکش کرد. چند ماه بعد، سوءقصد به کالسکهٔ شاه بی‌نتیجه ماند و بدگمانی دو طرف افزایش یافت. در خرداد ۱۲۸۷ شاه به باغ‌شاه رفت و خواهان تبعید چند مشروطه‌خواه، از جمله میرزا جهانگیرخان، مدیر صوراسرافیل، شد. مجلس نپذیرفت. فردای رد این خواسته، قزاقان به بهارستان حمله کردند."]
    ],
    resistance: [
      ["پس از خاموش شدن صدای صوراسرافیل", "میرزا جهانگیرخان و ملک‌المتکلمین، خطیب مشروطه‌خواه، پس از حمله به مجلس در باغ‌شاه کشته شدند. برخی نمایندگان و روزنامه‌نگاران پناه گرفتند و برخی راه تبعید را در پیش گرفتند. در تبریز خود شهر هم یکپارچه نبود. در محله‌هایی چون امیرخیز و خیابان هواداران انجمن مقاومت می‌کردند و در بخش‌های دیگر شهر طرفداران شاه دست بالا را داشتند."],
      ["محاصره چگونه پایان یافت؟", "با طولانی شدن محاصره، مسئلهٔ رساندن آذوقه به تبریز فوریت یافت. در بهار ۱۲۸۸ نیروهای روس وارد منطقه شدند و راه ورود خواربار باز شد. حضور نظامی روسیه در آذربایجان ادامه یافت. در همان ماه‌ها، سرنوشت پایتخت به دو جنبش دیگر گره خورده بود که هر یک رهبری و مسیر جداگانه‌ای داشتند."],
      ["دو راه به پایتخت", "در رشت، مشروطه‌خواهان پس از به دست گرفتن شهر به سوی قزوین رفتند. محمدولی‌خان تنکابنی و یپرم‌خان از چهره‌های این حرکت بودند. از سوی دیگر، پس از قیام اصفهان، نیروهای بختیاری به رهبری سردار اسعد از جنوب پیش آمدند. در تیر ۱۲۸۸ دو گروه وارد پایتخت شدند. محمدعلی‌شاه به سفارت روسیه پناه برد. مجلس عالی او را خلع کرد و پسر خردسالش احمدمیرزا را به سلطنت رساند. عضدالملک نیابت سلطنت را بر عهده گرفت."],
      ["جدال بر سر معنای استبداد", "در همین دوره، در نجف نیز بحثی جریان داشت که به زندگی سیاسی ایران مربوط می‌شد. میرزای نائینی در «تنبیه‌الامه» می‌پرسید در روزگار غیبت چگونه می‌شود از خودسری حاکم کاست. او برای محدود کردن اختیار زمامدار و نظارت بر کار او استدلال فقهی آورد. کنار هم گذاشتن نوشتهٔ نائینی و اعتراض‌های شیخ فضل‌الله نشان می‌دهد که از دل سنت فقهی پاسخ‌های متفاوتی به مسئلهٔ مجلس بیرون می‌آمد."]
    ],
    second: [
      ["هم‌پیمانان دیروز، رقیبان امروز", "مجلس دوم در آبان ۱۲۸۸ در شرایطی گشایش یافت که ائتلاف مخالفان محمدعلی‌شاه دیگر هدف مشترک پیشین را نداشت. دموکرات‌ها و اعتدالیون دربارهٔ سرعت اصلاحات و جایگاه دین در سیاست اختلاف داشتند. در تیر ۱۲۸۹ سید عبدالله بهبهانی، از رهبران مهاجرت به شاه‌عبدالعظیم، در خانه‌اش کشته شد. اتهام‌هایی که پس از قتل میان جناح‌ها ردوبدل شد، بر بی‌اعتمادی افزود."],
      ["بیرون از مجلس چه می‌گذشت؟", "برای دنبال کردن زندگی سیاسی زنان باید از فهرست وکلای مجلس بیرون رفت. نام زنان را می‌شود در انجمن‌ها و خبرهای مدارس دنبال کرد. تأسیس یک مدرسه به یافتن محل، تأمین هزینه و جلب اعتماد خانواده‌ها نیاز داشت. تاریخ مدرسه‌های قزوین و رشت نشان می‌دهد که این کوشش‌ها هم در سال‌های درگیری و هم پس از بازگشایی مجلس ادامه داشت."],
      ["پروندهٔ اموال یک شاهزاده", "شوستر در بهار ۱۲۹۰ به ایران آمد. وصول مالیات از صاحبان نفوذ آزمون اختیار خزانه‌داری بود. وقتی برای توقیف اموال شعاع‌السلطنه، برادر محمدعلی‌شاه، به دلیل بدهی مالیاتی اقدام کرد، با مخالفت روسیه روبه‌رو شد. اختلاف دیگری هم بر سر سپردن فرماندهی ژاندارمری خزانه به یک افسر بریتانیایی به نام استوکس درگرفت. اکنون حتی انتخاب مأمور وصول درآمد موضوع مناقشهٔ خارجی بود."],
      ["سه خواسته و یک رأی", "در آذر ۱۲۹۰ روسیه سه خواسته پیش گذاشت. شوستر باید برکنار می‌شد، ایران برای استخدام مستشار خارجی از روسیه و بریتانیا رضایت می‌گرفت و هزینهٔ اعزام نیروهای روس را می‌پرداخت. نمایندگان زیر بار نرفتند. در سوم دی، دولت راه ورود به مجلس را بست و برکناری شوستر را اعلام کرد. تا گشایش مجلس سوم در آذر ۱۲۹۳ نزدیک به سه سال گذشت. پرسش آغاز این سفر همچنان باقی بود. وقتی دولت تصمیم مجلس را اجرا نمی‌کرد، مردم از چه راهی می‌توانستند آن را پاسخ‌گو کنند؟"]
    ]
  };
  Object.assign(sources, {
    merchants: ["ایرانیکا · بازرگانان بزرگ قاجار","https://www.iranicaonline.org/articles/qajar-big-merchants/"],
    voting: ["ایرانیکا · انتخابات در ایران","https://www.iranicaonline.org/articles/elections/elections-i-under-the-qajar-and-pahlavi-monarchies-1906-79/"],
    diplomacy: ["ایرانیکا · نفوذ بریتانیا در ایران","https://www.iranicaonline.org/articles/great-britain/great-britain-iii/"]
  });
  const hallRanges = {
    roots: ["bab","sugar","merchants"], assembly: ["sugar","throne","voting"],
    first: ["throne","coup","diplomacy"], resistance: ["coup","second","sattar"],
    second: ["second","third","diplomacy"]
  };
  function hallChronology(key) {
    const [from,to] = hallRanges[key];
    const at = id => dates.findIndex(event => event.id === id);
    const list = el("ol","","hall-dates");
    for (const event of dates.slice(at(from),at(to))) {
      const row = el("li");
      row.append(el("span",[event.span.label,event.place].filter(Boolean).join(" · "),"meta"),
        el("strong",event.title),el("p",event.description),citationList([...event.refs,...event.records]));
      list.append(row);
    }
    return list;
  }
  function sceneEvidence(ids, keys = "") {
    const records = ids ? ids.split(" ").map(id => catalogRecords.get("ep-" + id)) : [];
    const aside = el("aside","","scene-evidence");
    if (keys) {
      aside.append(el("strong","منابع این بخش"),citationList(keys.split(" ")));
    }
    if (!records.length) return aside;
    const works = new Map();
    for (const record of records) {
      for (const ref of record.references || []) works.set([ref.url,ref.title,ref.locator].join("|"),ref);
    }
    if (works.size) {
      aside.append(el("strong","اسناد و پژوهش‌ها"));
      const list = el("ul");
      for (const ref of works.values()) {
        const row = el("li");
        row.append(ref.url ? link(ref.title,ref.url) : ref.title);
        if (ref.locator) row.append(" · ",ref.locator);
        list.append(row);
      }
      aside.append(list);
    }
    aside.append(el("strong","پرونده‌های شنیداری · ماجرای مشروطه"));
    const audio = el("ul");
    for (const record of records) {
      const row = el("li");
      row.append(link(record.title,recordUrl(record.id)), " · قسمت " + number(record.episode));
      if (record.times?.length) {
        const time = el("bdi");
        time.dir = "ltr";
        time.textContent = record.times[0];
        row.append(" · ",time);
      }
      audio.append(row);
    }
    aside.append(audio);
    return aside;
  }
  const storyNav = get("story-navigation");
  const story = get("story-chapter");
  const halls = {
    roots: [
      "چه کسی می‌توانست جلوی تصمیم شاه را بگیرد؟",
      "تهران، ۱۴ دی ۱۲۷۰. خبر پیچیده که میرزا حسن آشتیانی باید از تهران برود. جمعیت به حرکت درمی‌آید. حکومت از این مجتهد خواسته بود در برابر مردم قلیان بکشد. چرا دربار برای شکستن یک تحریم به قلیان او نیاز داشت؟",
      "چهارده سال بعد، مجازات دو تاجر قند باز هم بازار تهران را به اعتراض کشاند. برای فهمیدن پیوند این دو روز، از روستاها و راه‌های تجارت آغاز می‌کنیم. در طول راه به سراغ کسانی می‌رویم که در دیوان، مدرسه، بازار و انجمن‌ها دربارهٔ حدود اختیار حکومت اختلاف داشتند.",
      "طباطبایی", "سید محمد طباطبایی", "یکی از روحانیانی که سال‌ها بعد در تهران خواستار تأسیس عدالتخانه شد."
    ],
    assembly: [
      "چرا معترضان از عدالتخانه به مجلس رسیدند؟",
      "در آذر ۱۲۸۴، حاکم تهران دو تاجر را به اتهام گران‌فروشی قند به فلک بست. بازار تعطیل شد. گروهی از معترضان در شاه‌عبدالعظیم بست نشستند و با وعدهٔ تأسیس عدالتخانه به تهران برگشتند.",
      "ماه‌ها گذشت و وعده عملی نشد. در تابستان ۱۲۸۵، گروهی از علما راهی قم شدند و هزاران نفر در سفارت بریتانیا بست نشستند. حالا معترضان مجلسی می‌خواستند که نمایندگان مردم در آن قانون بگذارند. مظفرالدین‌شاه در مرداد فرمان تشکیل مجلس را صادر کرد.",
      "مظفرالدین‌شاه", "مظفرالدین‌شاه قاجار", "فرمان تشکیل مجلس را امضا کرد. حدود دو ماه بعد، نخستین مجلس شورای ملی گشایش یافت."
    ],
    first: [
      "اگر شاه با مجلس مخالفت می‌کرد، حرف آخر را چه کسی می‌زد؟",
      "نمایندگان مجلس اول می‌خواستند بدانند دولت از کجا پول می‌آورد و آن را کجا خرج می‌کند. قانون اساسی برای گرفتن وام و واگذاری امتیاز به مجلس حق تصمیم‌گیری داد. با روی کار آمدن محمدعلی‌شاه، حدود همین اختیار محل کشمکش شد.",
      "بیرون مجلس هم روزنامه‌ها و انجمن‌ها دربارهٔ حقوق مردم و قدرت شاه بحث می‌کردند. متمم قانون اساسی در ۱۲۸۶ به امضا رسید، اما نزاع ادامه یافت. در دوم تیر ۱۲۸۷، به فرمان شاه، قزاقان مجلس را به توپ بستند.",
      "habl", "روزنامهٔ حبل‌المتین، شمارهٔ ۲۲۷", "چهار ماه پیش از حمله به مجلس منتشر شد. در سربرگ، بهای اشتراک داخل و خارج ایران را پیدا کنید."
    ],
    resistance: [
      "وقتی مجلس بسته شد، مشروطه کجا زنده ماند؟",
      "در تهران شماری از مشروطه‌خواهان بازداشت یا کشته شدند. در تبریز، ستارخان و باقرخان و همراهانشان مقاومت کردند. با بسته شدن راه‌های شهر، تهیهٔ نان هم به بخشی از مبارزهٔ روزانهٔ مردم تبدیل شد.",
      "در گیلان و اصفهان نیز مخالفان شاه قدرت گرفتند. نیروهای گیلان از شمال و بختیاری‌ها از جنوب به سوی پایتخت رفتند. در تیر ۱۲۸۸ تهران را گرفتند و محمدعلی‌شاه از سلطنت برکنار شد. مجلس دوباره می‌توانست تشکیل شود. اما خزانهٔ دولت در چه وضعی بود؟",
      "باقرخان", "ستارخان و باقرخان", "دو چهرهٔ مقاومت تبریز. هم‌زمان، راه بازگشت مجلس از رشت و اصفهان به تهران می‌رسید."
    ],
    second: [
      "آیا مجلس می‌توانست اختیار خزانه را به دست بگیرد؟",
      "مجلس دوم برای سامان دادن به درآمد دولت به استخدام مورگان شوستر، کارشناس آمریکایی، رأی داد. تلاش او برای وصول مالیات و اجرای تصمیم‌های مالی دولت به تعارض با منافع روسیه انجامید.",
      "در ۱۲۹۰ روسیه با اولتیماتوم خواستار برکناری شوستر شد. مجلس نپذیرفت. زیر فشار پیشروی نیروهای روس، دولت مجلس را منحل کرد. پنج سال پس از فرمان مشروطه، حق نظارت بر خزانه در قانون مانده بود، اما نمایندگان دیگر جایی برای اعمال آن نداشتند.",
      "laws", "قانون اساسی ۱۲۸۵، اصل ۲۵", "در ترجمهٔ ادوارد براون، اصل ۲۵ را بخوانید. برای گرفتن وام داخلی یا خارجی، دولت به تصویب چه نهادی نیاز داشت؟"
    ]
  };
  story.tabIndex = -1;
  function showHall() {
    const index = chapters.findIndex(([id]) => location.hash === "#hall-" + id);
    if (index < 0 && story.childElementCount) return;
    const i = Math.max(0, index);
    const [key,,period,paragraphs,refs] = chapters[i];
    const roots = key === "roots";
    const [question,start,end,object,title,note] = halls[key];
    for (const tab of storyNav.children) {
      if (tab.dataset.chapter === key) tab.setAttribute("aria-current","step");
      else tab.removeAttribute("aria-current");
    }
    const panel = el("div","","hall-panel");
    const text = el("div");
    text.append(el("p", "تالار " + number(i+1) + " از " + number(chapters.length) + " · " + (roots ? "از ایران قاجاری تا آذر ۱۲۸۴" : period),"meta"),
      el("h3",question), el("p",start), el("p",end));
    const exhibit = el("figure","","exhibit");
    const photo = portraitPhotos[object];
    const image = photo?.image || sources[object][4];
    if (image) {
      const zoom = link("",image);
      const img = el("img");
      img.src = image;
      img.alt = title;
      zoom.append(img);
      exhibit.append(zoom);
    }
    const caption = el("figcaption");
    caption.append(el("strong",title),el("p",note),link(photo ? "منبع تصویر" : "مشاهدهٔ سند",photo?.source || sources[object][1]));
    exhibit.append(caption);
    panel.append(text,exhibit);
    const more = el("div","","hall-reading");
    const outline = el("nav","","reading-guide");
    outline.setAttribute("aria-label","فهرست این تالار");
    function section(title, label = title) {
      const heading = el("h4",title);
      heading.tabIndex = -1;
      outline.append(button(label,() => {
        heading.focus({preventScroll:true});
        heading.scrollIntoView();
      },"history-chip"));
      more.append(heading);
    }
    const scenes = roots ? rootsScenes : galleryScenes[key];
    outline.tabIndex = -1;
    scenes.forEach(([label,when,title,ids,body,keys],n) => {
      section(title,number(n+1) + " · " + label);
      more.append(el("p",when,"meta"),...body.map(p => el("p",p)),sceneEvidence(ids,keys));
      const back = button("فهرست بخش‌های تالار",() => {
        outline.focus({preventScroll:true});
        outline.scrollIntoView();
      },"history-chip");
      more.append(back);
    });
    section("گاه‌شمار و پرونده‌های این تالار");
    more.append(hallChronology(key));
    section("یادداشت‌های زمینه‌ای");
    const order = {resistance:[0,null,1,2],second:[0,2,null,1]}[key] || [0,1,2];
    galleryNotes[key].forEach(([title,body],n) => {
      more.append(el("h5",title),el("p",body));
      if (order[n] != null) more.append(el("p",paragraphs[order[n]],"hall-context"));
    });
    if (roots) more.append(sceneEvidence("13-01"));
    section("کتابخانهٔ تالار " + ["اول","دوم","سوم","چهارم","پنجم"][i]);
    if (roots || key === "assembly" || key === "first") {
      const start = roots ? 1 : key === "assembly" ? 19 : 23;
      const books = roots ? rootsReading : galleryReading.slice(start-19,key === "assembly" ? 6 : undefined);
      more.append(el("p","آثار معرفی‌شده و نقدشده در «ماجرای مشروطه» به ترتیب فایل‌های خوراک پادکست آمده‌اند. شمارهٔ فایل‌ها به دلیل وجود قسمت ویژه ممکن است با عنوان صوتی فرق کند. برای پیگیری هر ادعا ارجاع‌های همان بخش را ببینید."));
      books.forEach((titles,index) => {
        if (!titles.length) return;
        const group = el("details","", "hall-books");
        group.append(el("summary","فایل " + number(start+index) + " · " + podcastIndex.episodes.find(e => e.number === start+index).title));
        const list = el("ul");
        for (const title of titles) {
          const row = el("li");
          row.dir = "auto";
          row.textContent = title;
          list.append(row);
        }
        group.append(list);
        more.append(group);
      });
    } else {
      more.append(el("p",key === "resistance" ? "روایت ماهانهٔ صوتی پیش از حمله به مجلس پایان می‌یابد. برای این دوره، گزارش براون و نوشته‌های هم‌زمان را کنار پژوهش‌های مربوط به شهرها و افراد بخوانید. ارجاع‌های شنیداری اینجا به پیشینهٔ اشخاص و جریان‌ها برمی‌گردند." : "شوستر در ۱۲۹۱ خورشیدی شرح مأموریتش را منتشر کرد. او خود یکی از طرف‌های اختلاف بود. برای سنجیدن روایتش، گزارش او را با پژوهش‌های مربوط به نیابت سلطنت، مجلس و سیاست خارجی کنار هم بخوانید."));
      for (const [label,,, , ,keys] of scenes) {
        more.append(el("h5",label),citationList(keys.split(" ")));
      }
    }
    section("اسناد و پژوهش‌ها");
    more.append(citationList([...refs,"revolution",hallRanges[key][2],...(object === "laws" ? ["laws"] : [])]));
    const controls = el("div","","story-controls");
    const next = chapters[i+1];
    const onward = next ? link("تالار بعد · " + next[1],"#hall-" + next[0]) : link("مرور رویدادها روی نوار زمان","#timeline");
    onward.className = "action";
    controls.append(onward);
    controls.append(i ? link("تالار پیشین","#hall-" + chapters[i-1][0]) : link("بازگشت به ورودی","#story"));
    if (!next) controls.append(link("از آغاز","#hall-roots"));
    const top = button("بازگشت به بالای تالار",() => story.scrollIntoView(),"history-chip");
    controls.append(top);
    story.replaceChildren(panel,outline,more,controls);
    if (index >= 0) {
      story.focus({preventScroll:true});
      story.scrollIntoView();
    }
  }
  for (const [i,[id,title]] of chapters.entries()) {
    const item = link(number(i+1) + " · " + title, "#hall-" + id);
    item.dataset.chapter = id;
    storyNav.append(item);
  }
  window.addEventListener("hashchange",showHall);
  for (const anchor of document.querySelectorAll('a[href^="#hall-"]')) {
    anchor.addEventListener("click", () => {
      if (anchor.hash === location.hash) showHall();
    });
  }
  showHall();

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
  const timeSearchTexts = new WeakMap();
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
    function matches(item) {
      if (!query.length) return true;
      if (!timeSearchTexts.has(item)) {
        const text = timeMode === "events"
          ? [item.title,item.place,item.span.label,item.description].filter(Boolean).join(" ")
          : [item.name,item.group,lifeLine(item),...(item.aliases || [])].join(" ");
        timeSearchTexts.set(item, searchKey(text));
      }
      const key = timeSearchTexts.get(item);
      return query.every(word => key.includes(word));
    }
    const entries = timeMode === "events"
      ? dates.filter(item => item.span.end >= first && item.span.start <= last + 0.999 &&
        matches(item))
        .sort((a,b) => a.span.start-b.span.start)
      : knownLives.filter(matches)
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

  function personHeader(person) {
    const header = el("div","","network-person");
    const photo = portraitPhotos[person.name] || portraitPhotos[catalogPeople.get(person.id)?.name];
    if (photo) {
      const img = el("img");
      img.src = photo.image;
      img.alt = photo.caption || person.name;
      img.width = 64;
      img.height = 72;
      const photoLink = link("",photo.source);
      photoLink.setAttribute("aria-label","منبع تصویر " + person.name);
      photoLink.append(img);
      header.append(photoLink);
    }
    const labels = el("div");
    labels.append(el("p",person.group,"meta"),el("h3",person.name));
    if (photo?.caption) labels.append(el("p",photo.caption,"meta"));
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
