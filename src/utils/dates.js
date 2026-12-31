/**
 * One shared way to read a calendar day like "2026-12-31".
 *
 * new Date('2026-12-31') reads that as midnight in London, which is still
 * Dec 30 in the US, so gifts showed up a day early. parseDay reads it as
 * that day where the user is. Anything that isn't a plain day (a full date
 * and time, a Date, a number) is read the usual way.
 */
(function (global) {
  const DAY_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

  function parseDay(value) {
    if (value instanceof Date) return value;
    const m = DAY_ONLY.exec(String(value == null ? '' : value).trim());
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return new Date(value);
  }

  // A Date as "YYYY-MM-DD" for the day it is where the user is.
  function dayKey(date) {
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${mm}-${dd}`;
  }

  // Today as "YYYY-MM-DD" where the user is (not London's date).
  function todayDay() {
    return dayKey(new Date());
  }

  // Sort gifts newest first. Gifts on the same day go by when they were logged.
  function newestGiftFirst(a, b) {
    const byDay = parseDay(b && b.date) - parseDay(a && a.date);
    if (byDay) return byDay;
    return (Date.parse(b && b.createdAt) || 0) - (Date.parse(a && a.createdAt) || 0);
  }

  global.parseDay = parseDay;
  global.newestGiftFirst = newestGiftFirst;
  global.dayKey = dayKey;
  global.todayDay = todayDay;
})(window);
