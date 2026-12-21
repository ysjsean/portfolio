// Use the final session or end of a range. Equal dates retain editor order.
function latestDate(schedule = "") {
  if (/^\d{4}$/.test(schedule.trim())) return Number(schedule) * 10000;
  const academicYear = /^AY (\d{4})\/\d{2}$/i.exec(schedule);
  if (academicYear) return (Number(academicYear[1]) + 1) * 10000;
  const months = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
  const dates = schedule
    .toLowerCase()
    .matchAll(
      /\b(?:(\d{1,2})\s+)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{4})\b/g,
    );
  let latest = 0;
  for (const [, day, month, year] of dates) {
    latest = Math.max(
      latest,
      Number(year) * 10000 +
        (months.indexOf(month) + 1) * 100 +
        Number(day || 0),
    );
  }
  return latest;
}

export function newestFirst(a: { schedule?: string }, b: { schedule?: string }) {
  return latestDate(b.schedule) - latestDate(a.schedule);
}
