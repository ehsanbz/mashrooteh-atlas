const solarDates = (() => {
  const fa = new Intl.NumberFormat("fa-IR",{useGrouping:false});
  const calendar = new Intl.DateTimeFormat("en-u-ca-persian-nu-latn",{year:"numeric",month:"numeric",day:"numeric",timeZone:"UTC"});
  const months = "فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند".split(" ");
  const seasons = ["بهار","تابستان","پاییز","زمستان"];
  const number = value => fa.format(value);
  const ascii = text => String(text).replace(/[۰-۹٠-٩]/g,digit => String(digit.charCodeAt(0)&15));
  const solar = date => Object.fromEntries(calendar.formatToParts(date)
    .filter(part=>["year","month","day"].includes(part.type)).map(part=>[part.type,Number(part.value)]));
  const gregorianDay = (year,month,day) => new Date(Date.UTC(year,month-1,day));
  const decimal = ({year,month,day}) => year + ((month-1)*31-(month>7 ? month-7 : 0)+day-1)/365;
  const monthDay = date => `${number(date.day)} ${months[date.month-1]}`;
  function label(first,last) {
    if (first.year===last.year && first.month===last.month && first.day===last.day) {
      return `${monthDay(first)} ${number(first.year)}`;
    }
    return `${monthDay(first)} ${number(first.year)} تا ${monthDay(last)} ${number(last.year)}`;
  }

  function gregorian(value) {
    const [year,month,day] = value.split("-").map(Number);
    const start = gregorianDay(year,month || 1,day || 1);
    const end = day ? start : month ? gregorianDay(year,month+1,0) : gregorianDay(year,12,31);
    const first = solar(start);
    const last = solar(end);
    return {start:decimal(first),end:decimal(last),label:day || month ? label(first,last) :
      `حدود ${number(first.year)}–${number(last.year)}`};
  }

  const monthPattern = months.join("|");
  const seasonPattern = seasons.join("|");

  function period(text) {
    const plain = ascii(text);
    const years = [...plain.matchAll(/\b(1[12]\d{2}|1[789]\d{2}|20\d{2})\b/g)].map(result=>Number(result[0]));
    if (!years.length) return null;
    const gregorianEra = years[0]>=1700;
    const startYear = years[0];
    const endYear = years.at(-1);
    const decade = /دهه[‌\s‌هایٔ]*\s*\d/.test(plain);
    if (gregorianEra) {
      const first = gregorian(String(startYear));
      const last = gregorian(String(endYear+(decade ? 9 : 0)));
      return {start:first.start,end:last.end,label: startYear===endYear && !decade ? first.label :
        `حدود ${number(Math.floor(first.start))} تا ${number(Math.floor(last.end))}`};
    }
    if (startYear>1320) return null;
    const stamps = [...plain.matchAll(new RegExp(`(?:(\\d{1,2})(?:\\s+تا\\s+(\\d{1,2}))?\\s+)?(${monthPattern}|${seasonPattern})(?:\\s+(1[12]\\d{2}))?`,"g"))];
    function bound(stamp, year, isEnd) {
      if (!stamp) return isEnd ? year+0.999 : year;
      const [, firstDay, lastDay, word, explicitYear] = stamp;
      const day = isEnd && lastDay ? lastDay : firstDay;
      const month = months.indexOf(word);
      const season = seasons.indexOf(word);
      const m = month>=0 ? month+1 : season*3+(isEnd ? 3 : 1);
      const d = day ? Number(day) : isEnd ? (m<=6 ? 31 : m===12 ? 29 : 30) : 1;
      return decimal({year:Number(explicitYear)||year,month:m,day:d});
    }
    const start = bound(stamps[0],startYear,false);
    const end = bound(stamps.at(-1),endYear+(decade ? 9 : 0),true);
    return {start:Math.min(start,end),end:Math.max(start,end),label:text};
  }

  function text(value) {
    const gregorianMonths = "ژانویه فوریه مارس آوریل مه ژوئن ژوئیه اوت سپتامبر اکتبر نوامبر دسامبر".split(" ");
    const yearPattern = "(?:۱[۷۸۹][۰-۹]{2}|۲۰[۰-۹]{2}|1[789][0-9]{2}|20[0-9]{2})";
    const dated = new RegExp(`(?:(\\d{1,2}|[۰-۹]{1,2})\\s+)?(${gregorianMonths.join("|")})\\s+(${yearPattern})(?:\\s+میلادی)?`,"g");
    return String(value)
      .replace(dated, (_,day,month,year) => gregorian(`${ascii(year)}-${gregorianMonths.indexOf(month)+1}${day ? "-"+ascii(day) : ""}`).label + " خورشیدی")
      .replace(new RegExp(`(?<![۰-۹0-9])${yearPattern}(?![۰-۹0-9])(?:\\s+میلادی)?`,"g"),
        match => gregorian(ascii(match).slice(0,4)).label + " خورشیدی");
  }

  function date(value) {
    if (!value) return null;
    if (/^\d{4}\/\d{4}$/.test(value)) {
      const [from,to] = value.split("/").map(gregorian);
      return {start:from.start,end:to.end,label:`حدود ${number(Math.floor(from.start))} تا ${number(Math.floor(to.end))}`};
    }
    if (!value.startsWith("s:")) return gregorian(value);
    const [year,month,day] = value.slice(2).split("-").map(Number);
    const first = {year,month:month || 1,day:day || 1};
    const last = {year,month:month || 12,day:day || (month && month <= 6 ? 31 : month === 12 || !month ? 29 : 30)};
    return {start:decimal(first),end:decimal(last),label:day ? label(first,last) : month ? `${months[month-1]} ${number(year)}` : number(year)};
  }

  return {gregorian,period,text,number,ascii,date};
})();
