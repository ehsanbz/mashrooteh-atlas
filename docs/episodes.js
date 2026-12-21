const podcastEpisodes = [
  {
    "title": "یکم: زمین",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/1/",
    "date": "2023-10-06"
  },
  {
    "title": "دوم: باب",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/2/",
    "date": "2023-11-04"
  },
  {
    "title": "سوم: بها و ازل",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/3/",
    "date": "2023-12-05"
  },
  {
    "title": "چهارم: عثمانی",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/4/",
    "date": "2024-01-04"
  },
  {
    "title": "پنجم: تنظیمات",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/5/",
    "date": "2024-02-02"
  },
  {
    "title": "ششم: فراماسون",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/6/",
    "date": "2024-03-03"
  },
  {
    "title": "هفتم: جمال‌الدین",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/7/",
    "date": "2024-04-02"
  },
  {
    "title": "هشتم: تنباکو، بخش 1",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/8/",
    "date": "2024-05-02"
  },
  {
    "title": "نهم: تنباکو، بخش 2",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/9/",
    "date": "2024-06-02"
  },
  {
    "title": "دهم: روسیه",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/10/",
    "date": "2024-08-03"
  },
  {
    "title": "یازدهم: مدرسه",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/11/",
    "date": "2024-09-03"
  },
  {
    "title": "دوازدهم: ایلات",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/12/",
    "date": "2024-10-05"
  },
  {
    "title": "ویژه پاسخ به شنوندگان",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/special/",
    "date": "2024-10-06"
  },
  {
    "title": "سیزدهم: پول",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/13/",
    "date": "2024-11-03"
  },
  {
    "title": "چهاردهم: بهمن 1281 تا شهریور 1282",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/14/",
    "date": "2024-12-03"
  },
  {
    "title": "پانزدهم: مهر 1282 تا خرداد 1283",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/15/",
    "date": "2025-01-02"
  },
  {
    "title": "شانزدهم: تیر تا اسفند 1283",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/16/",
    "date": "2025-02-01"
  },
  {
    "title": "هفدهم: فروردین تا مرداد 1284",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/17/",
    "date": "2025-03-03"
  },
  {
    "title": "هجدهم: شهریور تا آذر 1284",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/18/",
    "date": "2025-04-02"
  },
  {
    "title": "نوزدهم: دی 1284 تا اردیبهشت 1285",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/19/",
    "date": "2025-06-03"
  },
  {
    "title": "بیستم: خرداد تا مرداد 1285",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/20/",
    "date": "2025-07-04"
  },
  {
    "title": "بیست‌ویکم: شهریور و مهر 1285",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/21/",
    "date": "2025-08-04"
  },
  {
    "title": "بیست‌ودوم: آبان تا دی 1285",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/22/",
    "date": "2025-09-04"
  },
  {
    "title": "بیست‌وسوم: مرور قانون اساسی",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/23/",
    "date": "2025-10-05"
  },
  {
    "title": "بیست‌وچهارم: مشروطه و ما",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/24/",
    "date": "2025-11-04"
  },
  {
    "title": "بیست‌وپنجم: بهمن و اسفند 1285",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/25/",
    "date": "2025-12-04"
  },
  {
    "title": "بیست‌وششم: فروردین و اردیبهشت 1286",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/26/",
    "date": "2026-01-03"
  },
  {
    "title": "بیست‌وهفتم: خرداد 1286",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/27/",
    "date": "2026-03-04"
  },
  {
    "title": "بیست‌وهشتم: حقوق و وظایف ملت",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/28/",
    "date": "2026-04-02"
  },
  {
    "title": "بیست‌ونهم: اصول علم ثروت ملل",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/29/",
    "date": "2026-05-03"
  },
  {
    "title": "سی‌ام: تیر و مرداد 1286",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/30/",
    "date": "2026-06-04"
  },
  {
    "title": "سی‌ویکم: شهریور 1286",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/31/",
    "date": "2026-07-10"
  },
  {
    "title": "سی‌ودوم: مهر و آبان 1286",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/32/",
    "date": "2026-09-04"
  },
  {
    "title": "سی‌وسوم: آذر و دی 1286",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/33/",
    "date": "2026-10-05"
  },
  {
    "title": "سی‌وچهارم: بهمن و اسفند 1286",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/34/",
    "date": "2026-11-04"
  },
  {
    "title": "سی‌وپنجم: فروردین و اردیبهشت 1287",
    "url": "https://majera.xyz/podcasts/mashruteh/episodes/35/",
    "date": "2026-12-04"
  }
];
