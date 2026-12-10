const podcastEpisodes = [
  {
    "title": "یکم: زمین",
    "url": "https://mashruteh.podbean.com/e/%db%8c%da%a9%d9%85-%d8%b2%d9%85%db%8c%d9%86/",
    "date": "2023-10-06"
  },
  {
    "title": "دوم: باب",
    "url": "https://mashruteh.podbean.com/e/%d8%af%d9%88%d9%85-%d8%a8%d8%a7%d8%a8/",
    "date": "2023-11-04"
  },
  {
    "title": "سوم: بها و ازل",
    "url": "https://mashruteh.podbean.com/e/%d8%b3%d9%88%d9%85-%d8%a8%d9%87%d8%a7-%d9%88-%d8%a7%d8%b2%d9%84/",
    "date": "2023-12-05"
  },
  {
    "title": "چهارم: عثمانی",
    "url": "https://mashruteh.podbean.com/e/%da%86%d9%87%d8%a7%d8%b1%d9%85-%d8%b9%d8%ab%d9%85%d8%a7%d9%86%db%8c/",
    "date": "2024-01-04"
  },
  {
    "title": "پنجم: تنظیمات",
    "url": "https://mashruteh.podbean.com/e/%d9%be%d9%86%d8%ac%d9%85-%d8%aa%d9%86%d8%b8%db%8c%d9%85%d8%a7%d8%aa/",
    "date": "2024-02-02"
  },
  {
    "title": "ششم: فراماسون",
    "url": "https://mashruteh.podbean.com/e/%d8%b4%d8%b4%d9%85-%d9%81%d8%b1%d8%a7%d9%85%d8%a7%d8%b3%d9%88%d9%86/",
    "date": "2024-03-03"
  },
  {
    "title": "هفتم: جمال‌الدین",
    "url": "https://mashruteh.podbean.com/e/%d9%87%d9%81%d8%aa%d9%85-%d8%ac%d9%85%d8%a7%d9%84%e2%80%8c%d8%a7%d9%84%d8%af%db%8c%d9%86/",
    "date": "2024-04-02"
  },
  {
    "title": "هشتم: تنباکو، بخش 1",
    "url": "https://mashruteh.podbean.com/e/%d9%87%d8%b4%d8%aa%d9%85-%d8%aa%d9%86%d8%a8%d8%a7%da%a9%d9%88%d8%8c-%d8%a8%d8%ae%d8%b4-1/",
    "date": "2024-05-02"
  },
  {
    "title": "نهم: تنباکو، بخش 2",
    "url": "https://mashruteh.podbean.com/e/%d9%86%d9%87%d9%85-%d8%aa%d9%86%d8%a8%d8%a7%da%a9%d9%88%d8%8c-%d8%a8%d8%ae%d8%b4-2/",
    "date": "2024-06-02"
  },
  {
    "title": "دهم: روسیه",
    "url": "https://mashruteh.podbean.com/e/%d8%af%d9%87%d9%85-%d8%b1%d9%88%d8%b3%db%8c%d9%87/",
    "date": "2024-08-03"
  },
  {
    "title": "یازدهم: مدرسه",
    "url": "https://mashruteh.podbean.com/e/%db%8c%d8%a7%d8%b2%d8%af%d9%87%d9%85-%d9%85%d8%af%d8%b1%d8%b3%d9%87/",
    "date": "2024-09-03"
  },
  {
    "title": "دوازدهم: ایلات",
    "url": "https://mashruteh.podbean.com/e/%d8%af%d9%88%d8%a7%d8%b2%d8%af%d9%87%d9%85-%d8%a7%db%8c%d9%84%d8%a7%d8%aa/",
    "date": "2024-10-05"
  },
  {
    "title": "ویژه پاسخ به شنوندگان",
    "url": "https://mashruteh.podbean.com/e/%d9%88%db%8c%da%98%d9%87-%d9%be%d8%a7%d8%b3%d8%ae-%d8%a8%d9%87-%d8%b4%d9%86%d9%88%d9%86%d8%af%da%af%d8%a7%d9%86/",
    "date": "2024-10-06"
  },
  {
    "title": "سیزدهم: پول",
    "url": "https://mashruteh.podbean.com/e/%d8%b3%db%8c%d8%b2%d8%af%d9%87-%d9%be%d9%88%d9%84/",
    "date": "2024-11-03"
  },
  {
    "title": "چهاردهم: بهمن 1281 تا شهریور 1282",
    "url": "https://mashruteh.podbean.com/e/%da%86%d9%87%d8%a7%d8%b1%d8%af%d9%87%d9%85-%d8%a8%d9%87%d9%85%d9%86-1281-%d8%aa%d8%a7-%d8%b4%d9%87%d8%b1%db%8c%d9%88%d8%b1-1282/",
    "date": "2024-12-03"
  },
  {
    "title": "پانزدهم: مهر 1282 تا خرداد 1283",
    "url": "https://mashruteh.podbean.com/e/%d9%be%d8%a7%d9%86%d8%b2%d8%af%d9%87%d9%85-%d9%85%d9%87%d8%b1-1282-%d8%aa%d8%a7-%d8%ae%d8%b1%d8%af%d8%a7%d8%af-1283/",
    "date": "2025-01-02"
  },
  {
    "title": "شانزدهم: تیر تا اسفند 1283",
    "url": "https://mashruteh.podbean.com/e/%d8%b4%d8%a7%d9%86%d8%b2%d8%af%d9%87%d9%85-%d8%aa%db%8c%d8%b1-%d8%aa%d8%a7-%d8%a7%d8%b3%d9%81%d9%86%d8%af-1283/",
    "date": "2025-02-01"
  },
  {
    "title": "هفدهم: فروردین تا مرداد 1284",
    "url": "https://mashruteh.podbean.com/e/%d9%87%d9%81%d8%af%d9%87%d9%85-%d9%81%d8%b1%d9%88%d8%b1%d8%af%db%8c%d9%86-%d8%aa%d8%a7-%d9%85%d8%b1%d8%af%d8%a7%d8%af-1284/",
    "date": "2025-03-03"
  },
  {
    "title": "هجدهم: شهریور تا آذر 1284",
    "url": "https://mashruteh.podbean.com/e/%d9%87%d8%ac%d8%af%d9%87%d9%85-%d8%b4%d9%87%d8%b1%db%8c%d9%88%d8%b1-%d8%aa%d8%a7-%d8%a2%d8%b0%d8%b1-1284/",
    "date": "2025-04-02"
  },
  {
    "title": "نوزدهم: دی 1284 تا اردیبهشت 1285",
    "url": "https://mashruteh.podbean.com/e/%d9%86%d9%88%d8%b2%d8%af%d9%87%d9%85-%d8%af%db%8c-1284-%d8%aa%d8%a7-%d8%a7%d8%b1%d8%af%db%8c%d8%a8%d9%87%d8%b4%d8%aa-1285/",
    "date": "2025-06-03"
  },
  {
    "title": "بیستم: خرداد تا مرداد 1285",
    "url": "https://mashruteh.podbean.com/e/%d8%a8%db%8c%d8%b3%d8%aa%d9%85-%d8%ae%d8%b1%d8%af%d8%a7%d8%af-%d8%aa%d8%a7-%d9%85%d8%b1%d8%af%d8%a7%d8%af-1285/",
    "date": "2025-07-04"
  },
  {
    "title": "بیست‌ویکم: شهریور و مهر 1285",
    "url": "https://mashruteh.podbean.com/e/%d8%a8%db%8c%d8%b3%d8%aa%e2%80%8c%d9%88%db%8c%da%a9%d9%85-%d8%b4%d9%87%d8%b1%db%8c%d9%88%d8%b1-%d9%88-%d9%85%d9%87%d8%b1-1285/",
    "date": "2025-08-04"
  },
  {
    "title": "بیست‌ودوم: آبان تا دی 1285",
    "url": "https://mashruteh.podbean.com/e/%d8%a8%db%8c%d8%b3%d8%aa%e2%80%8c%d9%88%d8%af%d9%88%d9%85-%d8%a2%d8%a8%d8%a7%d9%86-%d8%aa%d8%a7-%d8%af%db%8c-1285/",
    "date": "2025-09-04"
  },
  {
    "title": "بیست‌وسوم: مرور قانون اساسی",
    "url": "https://mashruteh.podbean.com/e/%d8%a8%db%8c%d8%b3%d8%aa%e2%80%8c%d9%88%d8%b3%d9%88%d9%85-%d9%85%d8%b1%d9%88%d8%b1-%d9%82%d8%a7%d9%86%d9%88%d9%86-%d8%a7%d8%b3%d8%a7%d8%b3%db%8c/",
    "date": "2025-10-05"
  },
  {
    "title": "بیست‌وچهارم: مشروطه و ما",
    "url": "https://mashruteh.podbean.com/e/%d8%a8%db%8c%d8%b3%d8%aa-%d9%88-%da%86%d9%87%d8%a7%d8%b1%d9%85-%d9%85%d8%b4%d8%b1%d9%88%d8%b7%d9%87-%d9%88-%d9%85%d8%a7/",
    "date": "2025-11-04"
  },
  {
    "title": "بیست‌وپنجم: بهمن و اسفند 1285",
    "url": "https://mashruteh.podbean.com/e/%d8%a8%db%8c%d8%b3%d8%aa%e2%80%8c%d9%88%d9%be%d9%86%d8%ac%d9%85-%d8%a8%d9%87%d9%85%d9%86-%d9%88-%d8%a7%d8%b3%d9%81%d9%86%d8%af-1285/",
    "date": "2025-12-04"
  },
  {
    "title": "بیست‌وششم: فروردین و اردیبهشت 1286",
    "url": "https://mashruteh.podbean.com/e/%d8%a8%db%8c%d8%b3%d8%aa%e2%80%8c%d9%88%d8%b4%d8%b4%d9%85%d9%81%d8%b1%d9%88%d8%b1%d8%af%db%8c%d9%86-%d9%88%d8%a7%d8%b1%d8%af%db%8c/",
    "date": "2026-01-03"
  },
  {
    "title": "بیست‌وهفتم: خرداد 1286",
    "url": "https://mashruteh.podbean.com/e/%d8%a8%db%8c%d8%b3%d8%aa%e2%80%8c%d9%88%d9%87%d9%81%d8%aa%d9%85-%d8%ae%d8%b1%d8%af%d8%a7%d8%af-1286/",
    "date": "2026-03-04"
  },
  {
    "title": "بیست‌وهشتم: حقوق و وظایف ملت",
    "url": "https://mashruteh.podbean.com/e/%d8%a8%db%8c%d8%b3%d8%aa%e2%80%8c%d9%88%d9%87%d8%b4%d8%aa%d9%85-%d8%ad%d9%82%d9%88%d9%82-%d9%88-%d9%88%d8%b8%d8%a7%db%8c%d9%81-%d9%85%d9%84%d8%aa/",
    "date": "2026-04-02"
  },
  {
    "title": "بیست‌ونهم: اصول علم ثروت ملل",
    "url": "https://mashruteh.podbean.com/e/%d8%a8%db%8c%d8%b3%d8%aa%e2%80%8c%d9%88%d9%86%d9%87%d9%85-%d8%a7%d8%b5%d9%88%d9%84-%d8%b9%d9%84%d9%85-%d8%ab%d8%b1%d9%88%d8%aa-%d9%85%d9%84%d9%84/",
    "date": "2026-05-03"
  },
  {
    "title": "سی‌ام: تیر و مرداد 1286",
    "url": "https://mashruteh.podbean.com/e/%d8%b3%db%8c%e2%80%8c%d8%a7%d9%85-%d8%aa%db%8c%d8%b1-%d9%88-%d9%85%d8%b1%d8%af%d8%a7%d8%af-1286/",
    "date": "2026-06-04"
  },
  {
    "title": "سی‌ویکم: شهریور 1286",
    "url": "https://mashruteh.podbean.com/e/%d8%b3%db%8c%e2%80%8c%d9%88%db%8c%da%a9%d9%85-%d8%b4%d9%87%d8%b1%db%8c%d9%88%d8%b1-1286/",
    "date": "2026-07-10"
  },
  {
    "title": "سی‌ودوم: مهر و آبان 1286",
    "url": "https://mashruteh.podbean.com/e/%d8%b3%db%8c%e2%80%8c%d9%88%d8%af%d9%88%d9%85-%d9%85%d9%87%d8%b1-%d9%88-%d8%a2%d8%a8%d8%a7%d9%86-1286/",
    "date": "2026-09-04"
  },
  {
    "title": "سی‌وسوم: آذر و دی 1286",
    "url": "https://shows.acast.com/mashruteh/episodes/33",
    "date": "2026-10-05"
  },
  {
    "title": "سی‌وچهارم: بهمن و اسفند 1286",
    "url": "https://shows.acast.com/mashruteh/episodes/34",
    "date": "2026-11-04"
  },
  {
    "title": "سی‌وپنجم: فروردین و اردیبهشت 1287",
    "url": "https://shows.acast.com/mashruteh/episodes/35",
    "date": "2026-12-04"
  }
];
